# 変更履歴

## [Unreleased]

- ドキュメントを日本語正本へ統一した: `CONTRIBUTING.md`・`SECURITY.md`・`docs/parity.md` は日本語版を正本ファイル名、英語版を `.en.md` とし、言語切替・参照リンクを更新した（旧 `.ja.md` は廃止）。英語のみだった `docs/parity.md` は日本語訳を新規作成した

- READMEを日本語正本へ統一した: 日本語版を `README.md`、英語版を `README.en.md` とし、言語切替リンクを更新した（旧 `README.ja.md` は廃止）

- 依存関係の安定化機構を追加: CIで `npm run audit`（`npm audit --audit-level=high`）によりロックファイルの依存を監査し、Dependabotは週次でminor/patchをグループ化・majorは個別PRとし、更新・戻し手順をCONTRIBUTINGへ明記した

- イシューフォーム・PRテンプレートの表記を英日併記の統一形へそろえた。あわせて空イシューを無効化した（リポジトリ固有項目は保持）

- イシュー・プルリクエスト運用を全リポジトリ共通の形へ統一した（小さい話題ごとにイシューを一つ作成し、節目ごとにメモコメントを残す。イシューテンプレート3種、PRテンプレート、ラベル体系、CONTRIBUTINGの明記）。

## [2.0.0] - 2026-12-25

### Note

- 生成画像アーカイブは opt-in です。保存したい場合は `PRODUCT_ARCHIVE=on` を設定してください（`index.jsonl` も保持ルールで間引かれます）
- Node.js 22.9.0 以上が必要です（`engines.node` は `>=22.9.0 <27`）

### General

- Enhance: ドキュメントを英日二本立てに（README / CONTRIBUTING / SECURITY、冒頭に言語切替リンク）
- Enhance: バージョン管理を共通形へ統一（SemVer、GPG署名タグ `vX.Y.Z`、タグ起点のReleaseワークフローでタグ・版表記・CHANGELOGの一致を検証）
- Enhance: CIを Node 22 / 24 / 26 と Windows のマトリクスにし、テストの再帰収集と0件ガードを追加
- Enhance: 公開前スキャンは検出値を再掲せず場所と種別だけを表示し、HEAD履歴の追加行も検査（対象0件も失敗扱い）
- Enhance: 境界チェックを Windows でも動く形にし、対象0件ガードと副作用 import の検出を追加。テスト前に古い dist を掃除
- Fix: `engines.node` の下限を実態（`--env-file-if-exists` が使える版）に合わせて是正
- Fix: canvas 描画テストの並列実行による間欠失敗を、テストの直列実行で解消

### Commands

- Enhance: コマンド・日本語文言・描画仕様・データ形式は従来どおりに、内部構造（config / platform / domain / discord）と安全な既定値を再構築（docs/parity.md）

### Server

- Enhance: 設定検証を強化（ID形式、未知キーのタイプミス検出、`LOG_LEVEL`、グレースフルシャットダウン）
- Enhance: サンプル画像のダミー名を汎用化し、フォントのライセンスを THIRD_PARTY_LICENSES.md に明記

### Verification

- テスト59件全通過。本番反映は未実施（初回タグ付けのみ）

## v1.0.0（2026-11-28）

### 追加

- ゼロから再実装した初回リリース（本番稼働していた旧実装の全機能を再現）
- メッセージのコンテキストメニュー「Fake Tweet」: 実発言をツイート風画像にする
- スラッシュコマンド `/tweet`: 指定ユーザー × 任意テキスト（最大300文字）の捏造画像生成。`likes` / `retweets` オプション付き
- X ダークモード風カード描画（幅1200px・可変高さ）: 丸アバター、太字の表示名、灰色の @ユーザー名・時刻・カウント、線画アイコン
- 日本語の折り返しと簡易禁則処理（行頭禁則・行末禁則）、本文は最大12行で … 切り捨て
- カウント表記（1万以上は「万」表記）と Asia/Tokyo 固定の時刻表示
- アバター取得（Discord CDN 限定・5MiB 上限・10秒タイムアウト）と、取得できない場合の頭文字代替アバター
- 実行制限: ユーザー単位10秒クールダウン + 同時生成2件まで
- コマンド実行ログ（`[exec]` 形式、入力テキストは記録しない）
- 生成画像のサーバー内アーカイブ（最大30日／最大1000件、`PRODUCT_ARCHIVE=off` で無効化）
- READY ウォッチドッグ（READY が120秒来なければプロセス終了し pm2 に再起動させる）
- プレゼンス・サイクル（Playing、1分交代で「起動して <経過>」と「現在時刻 HH:MM JST」、境界の200ms前に先行送信）
- 同梱フォント Noto Sans JP（Regular / Bold、SIL Open Font License）
- 統一開発フローの導入（Issue テンプレート、PR テンプレート、CI、CONTRIBUTING）
