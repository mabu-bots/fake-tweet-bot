// ============================================================
// 🗄️ 生成物のサーバー保存（不適切利用の確認用アーカイブ）
// 📝 生成したツイート風画像を Bot のサーバー側に保存し、捏造画像が不適切に
// 使われていないかを後から確認できるようにする。保存先は運営者だけが
// 見られるサーバー内（既定: data/archive）。
//
// - 画像（PNG）と、1行1件の index.jsonl（いつ・誰が・誰の発言として・
// どのサーバー/チャンネルで・本文）をセットで残す
// - 保持は最大30日 かつ 最大1000件。超えた画像は古い順に自動削除する
// （index.jsonl は監査用に残す）
// - 保存に失敗しても画像生成自体は失敗させない（呼び出し側で握る）
// - 既定では無効 (opt-in)。有効化は PRODUCT_ARCHIVE=on。保存先は PRODUCT_ARCHIVE_DIR
// - index.jsonl も画像と同じ保持ルール (期間・件数) で間引く
// ============================================================
import { appendFile, mkdir, readdir, readFile, stat, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";

export const ARCHIVE_MAX_ITEMS = 1000;
export const ARCHIVE_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;
export const DEFAULT_ARCHIVE_DIR = "data/archive";

export interface ProductArchiveEntry {
  route: "slash" | "context";
  guildId: string | null;
  channelId: string | null;
  messageId: string | null;
  requesterId: string;
  targetUserId: string;
  text: string;
}

export function archiveEnabled(env: NodeJS.ProcessEnv = process.env): boolean {
  const v = (env.PRODUCT_ARCHIVE ?? "").trim().toLowerCase();
  return v === "on" || v === "true" || v === "1" || v === "yes";
}

export function archiveDir(env: NodeJS.ProcessEnv = process.env): string {
  return env.PRODUCT_ARCHIVE_DIR?.trim() || DEFAULT_ARCHIVE_DIR;
}

// ------------------------------------------------------------
// 🗂️ ファイル名: 時刻順に並ぶよう UTC タイムスタンプ + 作成者 + 対象ユーザー
// ------------------------------------------------------------
export function buildArchiveFileName(
  date: Date,
  requesterId: string,
  targetUserId: string,
): string {
  const stamp = date
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z$/, "Z")
    .replace("T", "-");
  return `${stamp}_${requesterId}_${targetUserId}.png`;
}

export interface ArchiveFileInfo {
  name: string;
  mtimeMs: number;
}

// ------------------------------------------------------------
// 🧹 削除対象の選定（純ロジック）: 保持期間を超えたものを消し、それでも
// 上限件数を超える場合は古い順に消す。対象は .png のみ。
// ------------------------------------------------------------
export function selectPruneTargets(
  files: ArchiveFileInfo[],
  now: number,
  maxItems: number = ARCHIVE_MAX_ITEMS,
  maxAgeMs: number = ARCHIVE_MAX_AGE_MS,
): string[] {
  const pngs = files
    .filter((f) => f.name.endsWith(".png"))
    .sort((a, b) => a.mtimeMs - b.mtimeMs || a.name.localeCompare(b.name));
  const targets: string[] = [];
  const fresh = pngs.filter((f) => {
    if (now - f.mtimeMs > maxAgeMs) {
      targets.push(f.name);
      return false;
    }
    return true;
  });
  const excess = fresh.length - maxItems;
  if (excess > 0) {
    for (const f of fresh.slice(0, excess)) targets.push(f.name);
  }
  return targets;
}

// ---------------------------------------------------------
// 💾 画像とメタデータを保存し、ついでに古い画像を掃除する。
// ---------------------------------------------------------
export interface ArchiveRetention {
  maxItems?: number;
  maxAgeMs?: number;
}

export async function saveProductArchive(
  dir: string,
  entry: ProductArchiveEntry,
  png: Buffer,
  now: Date = new Date(),
  retention: ArchiveRetention = {},
): Promise<string> {
  await mkdir(dir, { recursive: true });
  const fileName = buildArchiveFileName(now, entry.requesterId, entry.targetUserId);
  await writeFile(join(dir, fileName), png);
  const record = { ts: now.toISOString(), file: fileName, ...entry };
  await appendFile(join(dir, "index.jsonl"), JSON.stringify(record) + "\n", "utf8");
  const names = await readdir(dir);
  const infos: ArchiveFileInfo[] = [];
  for (const name of names) {
    if (!name.endsWith(".png")) continue;
    const s = await stat(join(dir, name));
    infos.push({ name, mtimeMs: s.mtimeMs });
  }
  for (const target of selectPruneTargets(
    infos,
    now.getTime(),
    retention.maxItems,
    retention.maxAgeMs,
  )) {
    await unlink(join(dir, target)).catch(() => {});
  }
  await pruneArchiveIndex(dir, now, retention).catch(() => {});
  return fileName;
}

// ------------------------------------------------------------
// index.jsonl (本文・ID を含む) も画像と同じ保持ルールで間引く。
// 壊れた行は保持せず落とす。
// ------------------------------------------------------------
export async function pruneArchiveIndex(
  dir: string,
  now: Date = new Date(),
  retention: ArchiveRetention = {},
): Promise<void> {
  const maxItems = retention.maxItems ?? ARCHIVE_MAX_ITEMS;
  const maxAgeMs = retention.maxAgeMs ?? ARCHIVE_MAX_AGE_MS;
  const indexPath = join(dir, "index.jsonl");
  let raw: string;
  try {
    raw = await readFile(indexPath, "utf8");
  } catch {
    return;
  }
  const kept = raw
    .split("\n")
    .filter((line) => line.trim() !== "")
    .filter((line) => {
      try {
        const ts = Date.parse((JSON.parse(line) as { ts?: string }).ts ?? "");
        return Number.isFinite(ts) && now.getTime() - ts <= maxAgeMs;
      } catch {
        return false;
      }
    })
    .slice(-maxItems);
  await writeFile(indexPath, kept.length ? kept.join("\n") + "\n" : "", "utf8");
}
