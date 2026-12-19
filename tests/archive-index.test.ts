import assert from "node:assert/strict";
import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { pruneArchiveIndex } from "../src/platform/product-archive.js";

test("index.jsonl も保持期間・件数で間引かれ、壊れた行は落ちる", async () => {
  const dir = await mkdtemp(join(tmpdir(), "tweet-archive-index-"));
  const now = new Date("2026-12-12T00:00:00Z");
  const lines = [
    JSON.stringify({ ts: "2026-10-01T00:00:00Z", file: "old.png" }),
    "not-json",
    JSON.stringify({ ts: "2026-12-10T00:00:00Z", file: "a.png" }),
    JSON.stringify({ ts: "2026-12-11T00:00:00Z", file: "b.png" }),
  ];
  await writeFile(join(dir, "index.jsonl"), lines.join("\n") + "\n");
  await pruneArchiveIndex(dir, now, { maxItems: 1, maxAgeMs: 30 * 24 * 60 * 60 * 1000 });
  const kept = (await readFile(join(dir, "index.jsonl"), "utf8")).trim().split("\n");
  assert.equal(kept.length, 1);
  assert.equal(JSON.parse(kept[0]).file, "b.png");
});
