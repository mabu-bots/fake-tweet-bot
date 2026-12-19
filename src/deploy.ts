// ------------------------------------------------------------
// Command registration only (npm run deploy). Normally unnecessary:
// the bot registers commands on startup.
// ------------------------------------------------------------
import { loadConfig } from "./config/config.js";
import { registerCommands } from "./discord/commands.js";

try {
  const config = loadConfig();
  await registerCommands(config.token, config.clientId, config.guildId);
  console.log(
    config.guildId
      ? `コマンドをギルド ${config.guildId} に登録しました。`
      : "コマンドをグローバルに登録しました (反映まで最大1時間かかります)。",
  );
} catch (e) {
  console.error(`コマンド登録に失敗しました: ${e instanceof Error ? e.message : String(e)}`);
  process.exit(1);
}
