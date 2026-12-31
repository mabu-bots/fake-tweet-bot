# Fake Tweet Bot

[日本語](README.md) | [English](README.en.md)

A bot that generates **tweet-style images** from Discord messages or arbitrary
text. It creates card images modeled on the X (formerly Twitter) dark-mode
tweet display — a playful fabricated-image generator for making it look like
someone said something they did not.

![Sample](docs/sample.png)

Changelog: [CHANGELOG.md](CHANGELOG.md) / Design: [DESIGN.md](DESIGN.md) /
Parity notes: [docs/parity.md](docs/parity.en.md) /
Third-party licenses: [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md) /
Contributing: [CONTRIBUTING.en.md](CONTRIBUTING.en.md) /
Security: [SECURITY.en.md](SECURITY.en.md)

Note: the bot's user-facing messages are in Japanese.

## Features

- **Right-click a message → Apps → "Fake Tweet"**
  Turns an actual message into a tweet-style image as-is, with the author's
  avatar, display name, @username, and the message timestamp.
- **`/tweet`**
  Fabricates a tweet image with arbitrary text, as if posted by the specified
  user. Like and retweet counts can be set via options (modest fixed values
  by default). The timestamp is the time the command was run.

Generated images are 1200 px wide PNGs whose height varies with the amount
of text. Users whose avatar cannot be fetched get a placeholder with the
initial of their name. As anti-spam measures, there is a 10-second per-user
cooldown and a limit of 2 concurrent generations.

### Generated image archive (optional, disabled by default)

Setting `PRODUCT_ARCHIVE=on` saves generated images on the bot's server
(default `data/archive/`) so inappropriate use can be checked.
`index.jsonl` records the timestamp, creator, target user, and text.
Retention is at most 30 days / 1000 items, and both images and
`index.jsonl` are auto-deleted oldest-first (changeable via
`PRODUCT_ARCHIVE_RETENTION_DAYS` / `PRODUCT_ARCHIVE_MAX_ITEMS`).
**Because it stores text and user IDs, it is disabled by default.**
If you enable it, make sure the storage location is visible only to the
operator and inform server members.

## Commands

| Command      | Type                 | Description                                                             |
| ------------ | -------------------- | ----------------------------------------------------------------------- |
| `Fake Tweet` | Message context menu | Turn the target message's actual text into a tweet-style image          |
| `/tweet`     | Slash command        | Fabricate a tweet-style image with arbitrary text as the specified user |

`/tweet` options:

| Option     | Required | Description                                             |
| ---------- | -------- | ------------------------------------------------------- |
| `user`     | Yes      | The user to present as the poster                       |
| `text`     | Yes      | The text to present as posted (max 300 characters)      |
| `likes`    | No       | Like count (0-999,999,999; fixed value 37 by default)   |
| `retweets` | No       | Retweet count (0-999,999,999; fixed value 9 by default) |

## Environment variables

| Variable                         | Required | Description                                                                                                             |
| -------------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------------- |
| `DISCORD_TOKEN`                  | Yes      | Bot token                                                                                                               |
| `CLIENT_ID`                      | Yes      | Application ID (17-20 digit number)                                                                                     |
| `GUILD_ID`                       | No       | When set, registers commands instantly to that server only. Empty means global registration (up to 1 hour to propagate) |
| `LOG_LEVEL`                      | No       | `debug` / `info` / `warn` / `error` (default `info`)                                                                    |
| `PRODUCT_ARCHIVE`                | No       | `on` enables generated-image archiving (disabled by default)                                                            |
| `PRODUCT_ARCHIVE_DIR`            | No       | Archive directory (default `data/archive`)                                                                              |
| `PRODUCT_ARCHIVE_RETENTION_DAYS` | No       | Archive retention in days (default 30)                                                                                  |
| `PRODUCT_ARCHIVE_MAX_ITEMS`      | No       | Archive item cap (default 1000)                                                                                         |

Unknown `DISCORD_*` / `CLIENT_*` / `GUILD_*` / `PRODUCT_*` / `LOG_*`
variables are treated as typos and cause a startup error.

## Quick start

Node.js 22 or later is required.

### 1. Create a Discord app

Create a new application in the
[Discord Developer Portal](https://discord.com/developers/applications) and
note the following.

- **Bot** page: create a bot user and reset the token to obtain it (this is
  `DISCORD_TOKEN`). Privileged Gateway Intents are **all unnecessary**; do
  not enable them.
- **General Information** page: note the Application ID (this is
  `CLIENT_ID`).

### 2. Invite the bot to your server

Under **OAuth2 → URL Generator**, select the following and invite via the
generated URL.

- Scopes: `bot` and `applications.commands`
- Bot Permissions: `Send Messages`, `Attach Files` (both to return images)

The only required intent is `Guilds`. The privileged intent for reading
message content is not used (the right-clicked target message is passed
directly from Discord).

### 3. Configure and start

```bash
cp .env.example .env   # fill in DISCORD_TOKEN and CLIENT_ID (and GUILD_ID when testing)
npm ci
npm run build
npm start
```

Commands are registered automatically at startup (run `npm run deploy` to
register them ahead of time). Starting without a token prints a
configuration error and exits without sending anything.

## Running as a service (optional)

- pm2: `pm2 start deploy/ecosystem.config.cjs`, then `pm2 save`
- systemd: adapt [deploy/fake-tweet-bot.service](deploy/fake-tweet-bot.service)
  to your environment and install it

A READY watchdog terminates the process when it detects a stall, so running
under an auto-restarting supervisor (pm2 / systemd) is assumed.

## Development

```bash
npm ci
npm run typecheck
npm test          # build + unit tests (wrapping, line-breaking rules, formatting, renderer, parity, etc.)
npm run check     # layer boundaries + public-readiness scan (secrets/personal data)
npm run sample    # generate docs/sample.png without connecting to Discord
```

Layout: `src/config` (environment variables) / `src/platform` (logging,
archive, watchdog, etc.) / `src/domain` (pure logic such as wrapping,
formatting, and rate limits) / `src/discord` (commands, renderer, etc.; only
this layer and the entry points import discord.js).

Rendering uses `@napi-rs/canvas`, and the fonts are the bundled Noto Sans JP
(Regular / Bold, SIL Open Font License 1.1) in `assets/fonts/`, so it does
not depend on fonts in the runtime environment. See
[THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md) for details.

## Migrating from an existing deployment

- Environment variable names are unchanged. **If you were using the archive,
  adding `PRODUCT_ARCHIVE=on` is required** (the default changed to
  disabled).
- Existing files in `data/archive/` can be used as-is (no format change).
  However, `index.jsonl` is now also pruned by the retention rules.
- Node.js 22 or later is required (previously 20 or later).

## Notes

Use fabricated images only for jokes that stay fun within your circle. Avoid
uses that make it look like someone really said something they did not, in
ways that cause misunderstanding or trouble. Do not spread images
impersonating real people in a form where the joke is not apparent. This bot
is an unofficial tool unrelated to X (formerly Twitter) and Discord.

## License

MIT ([LICENSE](LICENSE)). Bundled fonts are under the SIL Open Font
License 1.1 ([THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md)).
