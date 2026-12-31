# Parity checklist (fake-tweet-bot)

[English](parity.en.md) | [日本語](parity.md)

Verified against the production copy (`original/`) during the redesign.
Machine-checkable items are covered by `tests/parity.test.ts` using fixtures
extracted from the original code (`tests/fixtures/`).

## Commands (2)

| Item                                                                           | Verification                       |
| ------------------------------------------------------------------------------ | ---------------------------------- |
| Context menu `Fake Tweet` (message)                                            | Command JSON deep-equal vs fixture |
| `/tweet` with `user` / `text` (max 300) / `likes` / `retweets` (0–999,999,999) | Command JSON deep-equal vs fixture |

## Features

| Feature                                                                 | Verification                                |
| ----------------------------------------------------------------------- | ------------------------------------------- |
| Tweet card rendering (1200px, dark theme, counts, timestamp Asia/Tokyo) | Ported render/format/wrap tests (51 total)  |
| Japanese line wrapping + kinsoku, max 12 lines with …                   | Ported wrap tests                           |
| Avatar fetch (Discord CDN only, 5MiB, 10s) + initial-letter fallback    | Ported avatar tests                         |
| Rate gate: 10s cooldown, max 2 concurrent                               | Ported gate tests                           |
| Execution log `[exec]` one-line format (no input text)                  | Ported execution-log tests                  |
| Presence cycle (1-min alternating)                                      | Ported presence tests                       |
| READY watchdog (120s → exit for supervisor restart)                     | Ported watchdog tests                       |
| Generated-image archive (PNG + index.jsonl, prune 30d/1000)             | Ported archive tests + new index-prune test |
| Japanese user-facing strings (37 literals)                              | Fixture string-catalog test                 |
| `npm run sample` offline sample generation                              | Run manually during redesign                |

## Intentional changes (safe defaults)

| Change                                                                                                                                           | Migration                                                                                                                |
| ------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| Archive is now **opt-in** (`PRODUCT_ARCHIVE=on`); previously on by default. It stores generated text + user IDs, so public-ready default is off. | Set `PRODUCT_ARCHIVE=on` to keep production behavior. Existing `data/archive/` files are read/pruned in the same format. |
| `index.jsonl` is now pruned with the same retention rules (previously kept forever).                                                             | None. Old lines beyond retention are dropped on next save.                                                               |
| Config validation: snowflake format, unknown-key typo detection, `LOG_LEVEL`.                                                                    | Fix typos if startup now rejects them.                                                                                   |
| Sample image uses a generic dummy name.                                                                                                          | None.                                                                                                                    |

## Data format

No database. The only persisted data is the optional archive
(`data/archive/*.png` + `index.jsonl`), format unchanged.
