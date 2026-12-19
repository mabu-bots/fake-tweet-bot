// ------------------------------------------------------------
// Environment configuration: parsing, validation, typo detection.
// .env is loaded by node --env-file-if-exists=.env (npm start / npm run deploy).
// ------------------------------------------------------------
export type LogLevelName = "debug" | "info" | "warn" | "error";

export interface Config {
  token: string;
  clientId: string;
  // ------------------------------------------------------------
  // Guild-scoped command registration when set; global otherwise.
  // ------------------------------------------------------------
  guildId: string | null;
  logLevel: LogLevelName;
  // ------------------------------------------------------------
  // Generated-image archive. Opt-in only (stores text + user IDs).
  // ------------------------------------------------------------
  archiveEnabled: boolean;
  archiveDir: string;
  archiveRetentionDays: number;
  archiveMaxItems: number;
}

export const KNOWN_ENV_KEYS = [
  "DISCORD_TOKEN",
  "CLIENT_ID",
  "GUILD_ID",
  "LOG_LEVEL",
  "PRODUCT_ARCHIVE",
  "PRODUCT_ARCHIVE_DIR",
  "PRODUCT_ARCHIVE_RETENTION_DAYS",
  "PRODUCT_ARCHIVE_MAX_ITEMS",
] as const;

const SNOWFLAKE = /^\d{17,20}$/;

function checkUnknownKeys(env: NodeJS.ProcessEnv): void {
  const known = new Set<string>(KNOWN_ENV_KEYS);
  const unknown = Object.keys(env).filter(
    (k) => /^(DISCORD|CLIENT|GUILD|PRODUCT|LOG)_/.test(k) && !known.has(k),
  );
  if (unknown.length > 0) {
    throw new Error(
      `未知の環境変数があります (タイプミスの可能性): ${unknown.join(", ")}。` +
        `使用できる変数は .env.example を参照してください。`,
    );
  }
}

function parseBoolOptIn(name: string, value: string | undefined): boolean {
  const v = (value ?? "").trim().toLowerCase();
  if (v === "" || v === "off" || v === "false" || v === "0" || v === "no") return false;
  if (v === "on" || v === "true" || v === "1" || v === "yes") return true;
  throw new Error(`${name} の値が不正です: "${value}" (on/off のいずれか)`);
}

function parsePositiveInt(name: string, value: string | undefined, fallback: number): number {
  const v = (value ?? "").trim();
  if (v === "") return fallback;
  const n = Number(v);
  if (!Number.isInteger(n) || n <= 0) {
    throw new Error(`${name} は正の整数で指定してください: "${value}"`);
  }
  return n;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  checkUnknownKeys(env);
  const token = env.DISCORD_TOKEN?.trim();
  if (!token) {
    throw new Error(
      "DISCORD_TOKEN が未設定です。.env を確認してください (README のセットアップ手順参照)。",
    );
  }
  const clientId = env.CLIENT_ID?.trim();
  if (!clientId) {
    throw new Error(
      "CLIENT_ID が未設定です。.env を確認してください (README のセットアップ手順参照)。",
    );
  }
  if (!SNOWFLAKE.test(clientId)) {
    throw new Error("CLIENT_ID は Discord の Application ID (17〜20桁の数字) で指定してください。");
  }
  const guildId = env.GUILD_ID?.trim() || null;
  if (guildId !== null && !SNOWFLAKE.test(guildId)) {
    throw new Error("GUILD_ID はサーバー ID (17〜20桁の数字) で指定してください。");
  }
  const logLevelRaw = (env.LOG_LEVEL ?? "info").trim().toLowerCase();
  if (!["debug", "info", "warn", "error"].includes(logLevelRaw)) {
    throw new Error(`LOG_LEVEL が不正です: "${env.LOG_LEVEL}" (debug/info/warn/error のいずれか)`);
  }
  return {
    token,
    clientId,
    guildId,
    logLevel: logLevelRaw as LogLevelName,
    archiveEnabled: parseBoolOptIn("PRODUCT_ARCHIVE", env.PRODUCT_ARCHIVE),
    archiveDir: env.PRODUCT_ARCHIVE_DIR?.trim() || "data/archive",
    archiveRetentionDays: parsePositiveInt(
      "PRODUCT_ARCHIVE_RETENTION_DAYS",
      env.PRODUCT_ARCHIVE_RETENTION_DAYS,
      30,
    ),
    archiveMaxItems: parsePositiveInt(
      "PRODUCT_ARCHIVE_MAX_ITEMS",
      env.PRODUCT_ARCHIVE_MAX_ITEMS,
      1000,
    ),
  };
}
