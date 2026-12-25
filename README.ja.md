# Fake Tweet Bot

[English](README.md) | [日本語](README.ja.md)

Discord のメッセージや任意のテキストから、**ツイート風の画像**を生成する Bot です。
X（旧 Twitter）のダークモードのツイート表示に寄せたカード画像を作ります。
言っていないことを言ったことにする、お遊び用の捏造画像ジェネレータです。

![サンプル](docs/sample.png)

更新履歴: [CHANGELOG.md](CHANGELOG.md) / 設計: [DESIGN.md](DESIGN.md) /
パリティ確認: [docs/parity.md](docs/parity.md) /
第三者ライセンス: [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md) /
貢献: [CONTRIBUTING.ja.md](CONTRIBUTING.ja.md) /
セキュリティ: [SECURITY.ja.md](SECURITY.ja.md)

## 機能

- **メッセージの右クリック → アプリ →「Fake Tweet」**
  実際の発言を、そのままツイート風画像にします。発言者のアバター・表示名・
  @ユーザー名と、メッセージの日時が入ります。
- **`/tweet`**
  指定したユーザーが投稿したことにして、任意のテキストでツイート画像を
  捏造します。いいね数とリツイート数はオプションで指定できます
  （省略時は控えめな固定値）。日時は実行した時刻になります。

生成画像は幅 1200px の PNG で、高さは本文の量に応じて変わります。
アバター画像を取得できないユーザーは、名前の頭文字の代替画像になります。
連打対策として、ユーザー単位で10秒のクールダウンと同時生成2件の上限があります。

### 生成画像のアーカイブ（任意・既定は無効）

`PRODUCT_ARCHIVE=on` を設定すると、不適切な使用がないか確認できるよう
生成画像を Bot のサーバー内（既定 `data/archive/`）に保存します。
`index.jsonl` に日時・作成者・対象ユーザー・本文が記録されます。
保持は最大30日／最大1000件で、画像と `index.jsonl` の両方が古い順に
自動削除されます（`PRODUCT_ARCHIVE_RETENTION_DAYS` /
`PRODUCT_ARCHIVE_MAX_ITEMS` で変更可）。
**本文とユーザー ID を保存するため、既定では無効です。**
有効化する場合は、保存先が運営者だけ見られる場所であることを確認し、
サーバーのメンバーへその旨を周知してください。

## コマンド

| コマンド     | 種別                             | 説明                                                           |
| ------------ | -------------------------------- | -------------------------------------------------------------- |
| `Fake Tweet` | メッセージのコンテキストメニュー | 対象メッセージの実発言をツイート風画像にする                   |
| `/tweet`     | スラッシュコマンド               | 指定ユーザーの投稿として任意テキストのツイート風画像を捏造する |

`/tweet` のオプション:

| オプション | 必須 | 説明                                             |
| ---------- | ---- | ------------------------------------------------ |
| `user`     | ○    | 投稿者にするユーザー                             |
| `text`     | ○    | 投稿したことにするテキスト（最大300文字）        |
| `likes`    | －   | いいね数（0〜999,999,999。省略時は固定値 37）    |
| `retweets` | －   | リツイート数（0〜999,999,999。省略時は固定値 9） |

## 環境変数

| 変数                             | 必須 | 説明                                                                                      |
| -------------------------------- | ---- | ----------------------------------------------------------------------------------------- |
| `DISCORD_TOKEN`                  | ○    | Bot のトークン                                                                            |
| `CLIENT_ID`                      | ○    | アプリケーションの Application ID（17〜20桁の数字）                                       |
| `GUILD_ID`                       | －   | 設定するとそのサーバーだけにコマンドを即時登録。空ならグローバル登録（反映まで最大1時間） |
| `LOG_LEVEL`                      | －   | `debug` / `info` / `warn` / `error`（既定 `info`）                                        |
| `PRODUCT_ARCHIVE`                | －   | `on` で生成画像のアーカイブ保存を有効化（既定は無効）                                     |
| `PRODUCT_ARCHIVE_DIR`            | －   | アーカイブ保存先（既定 `data/archive`）                                                   |
| `PRODUCT_ARCHIVE_RETENTION_DAYS` | －   | アーカイブ保持日数（既定 30）                                                             |
| `PRODUCT_ARCHIVE_MAX_ITEMS`      | －   | アーカイブ保持件数上限（既定 1000）                                                       |

未知の `DISCORD_*` / `CLIENT_*` / `GUILD_*` / `PRODUCT_*` / `LOG_*` 変数は
タイプミスとして起動時にエラーになります。

## クイックスタート

Node.js 22 以上が必要です。

### 1. Discord アプリを作成する

[Discord Developer Portal](https://discord.com/developers/applications) で
アプリケーションを新規作成し、以下を控えます。

- **Bot** ページ: Bot ユーザーを作成し、トークンをリセットして取得する
  （これが `DISCORD_TOKEN`）。特権 Intent（Privileged Gateway Intents）は
  **すべて不要**です。有効化しないでください。
- **General Information** ページ: Application ID を控える（これが `CLIENT_ID`）。

### 2. Bot をサーバーに招待する

**OAuth2 → URL Generator** で以下を選び、生成された URL から招待します。

- Scopes: `bot` と `applications.commands`
- Bot Permissions: `Send Messages`、`Attach Files`（どちらも画像を返すため）

必要 Intent は `Guilds` のみです。メッセージ内容を読む特権 Intent は
使いません（右クリックの対象メッセージは Discord から直接渡されます）。

### 3. 設定して起動する

```bash
cp .env.example .env   # DISCORD_TOKEN と CLIENT_ID を埋める（試す場合は GUILD_ID も）
npm ci
npm run build
npm start
```

起動時にコマンドは自動登録されます（登録だけ先に行う場合は `npm run deploy`）。
トークンが無い状態で起動すると、設定エラーを表示して何も送信せずに終了します。

## 常駐（任意）

- pm2: `pm2 start deploy/ecosystem.config.cjs` のあと `pm2 save`
- systemd: [deploy/fake-tweet-bot.service](deploy/fake-tweet-bot.service) を
  環境に合わせて編集して配置

READY ウォッチドッグが停滞を検知してプロセスを終了するため、
自動再起動するスーパーバイザ（pm2 / systemd）での常駐を前提としています。

## 開発

```bash
npm ci
npm run typecheck
npm test          # ビルド + 単体テスト（折り返し・禁則・フォーマット・レンダラ・パリティ等）
npm run check     # レイヤー境界 + 公開前スキャン（秘密・個人情報の混入検出）
npm run sample    # Discord に接続せず docs/sample.png を生成
```

構成: `src/config`（環境変数）/ `src/platform`（ログ・アーカイブ・
ウォッチドッグ等）/ `src/domain`（折り返し・フォーマット・実行制限等の
純ロジック）/ `src/discord`（コマンド・レンダラ等、discord.js を import
するのはこの層とエントリポイントだけ）。

描画は `@napi-rs/canvas`、フォントは `assets/fonts/` の Noto Sans JP
（Regular / Bold、SIL Open Font License 1.1）を同梱して使うため、
実行環境のフォントに依存しません。詳細は
[THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md) を参照してください。

## 既存環境からの移行

- 環境変数名は従来どおりです。**アーカイブを使っていた場合は
  `PRODUCT_ARCHIVE=on` の追加が必要です**（既定が無効に変わりました）。
- `data/archive/` の既存ファイルはそのまま使えます（形式変更なし）。
  ただし `index.jsonl` も保持ルールで間引かれるようになりました。
- Node.js 22 以上が必要です（従来は 20 以上）。

## 注意

捏造画像は身内で笑える範囲のお遊びに使ってください。本人が言っていないことを
本当に言ったかのように見せて、誤解やトラブルを招く使い方は避けてください。
実在の人物の発言を装った画像を、冗談と分からない形で拡散してはいけません。
この Bot は X（旧 Twitter）および Discord とは無関係の非公式ツールです。

## ライセンス

MIT（[LICENSE](LICENSE)）。同梱フォントは SIL Open Font License 1.1
（[THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md)）。
