import assert from "node:assert/strict";
import { test } from "node:test";
import { loadConfig } from "../src/config/config.js";

const BASE = { DISCORD_TOKEN: "dummy", CLIENT_ID: "111111111111111111" };

test("既定値: アーカイブは opt-in で無効、保持30日/1000件", () => {
  const c = loadConfig({ ...BASE });
  assert.equal(c.archiveEnabled, false);
  assert.equal(c.archiveDir, "data/archive");
  assert.equal(c.archiveRetentionDays, 30);
  assert.equal(c.archiveMaxItems, 1000);
  assert.equal(c.guildId, null);
  assert.equal(c.logLevel, "info");
});

test("PRODUCT_ARCHIVE=on で有効化、保持設定を上書きできる", () => {
  const c = loadConfig({
    ...BASE,
    PRODUCT_ARCHIVE: "on",
    PRODUCT_ARCHIVE_RETENTION_DAYS: "7",
    PRODUCT_ARCHIVE_MAX_ITEMS: "50",
  });
  assert.equal(c.archiveEnabled, true);
  assert.equal(c.archiveRetentionDays, 7);
  assert.equal(c.archiveMaxItems, 50);
});

test("トークン・CLIENT_ID 欠落は明確なエラー", () => {
  assert.throws(() => loadConfig({ CLIENT_ID: BASE.CLIENT_ID }), /DISCORD_TOKEN/);
  assert.throws(() => loadConfig({ DISCORD_TOKEN: "x" }), /CLIENT_ID/);
});

test("CLIENT_ID / GUILD_ID の形式と未知キーのタイプミスを検出する", () => {
  assert.throws(() => loadConfig({ ...BASE, CLIENT_ID: "abc" }), /CLIENT_ID/);
  assert.throws(() => loadConfig({ ...BASE, GUILD_ID: "123" }), /GUILD_ID/);
  assert.throws(() => loadConfig({ ...BASE, DISCORD_TOKNE: "x" }), /未知の環境変数/);
});

test("不正な LOG_LEVEL / 保持値 / PRODUCT_ARCHIVE 値を弾く", () => {
  assert.throws(() => loadConfig({ ...BASE, LOG_LEVEL: "verbose" }), /LOG_LEVEL/);
  assert.throws(() => loadConfig({ ...BASE, PRODUCT_ARCHIVE_MAX_ITEMS: "0" }), /正の整数/);
  assert.throws(() => loadConfig({ ...BASE, PRODUCT_ARCHIVE: "maybe" }), /PRODUCT_ARCHIVE/);
});
