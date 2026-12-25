# 変更履歴

## [Unreleased]

- バージョン管理を全リポジトリ共通の形へ統一した（SemVer、GPG署名タグ `vX.Y.Z`、CHANGELOGの `[Unreleased]` 運用、タグ起点のReleaseワークフローでのタグ・版表記一致検証）。

- テストを直列実行にした（canvas 描画テストの並列実行による
  Node 26 ジョブの間欠失敗対策。makeitaquote-bot と同じ形）。

- `engines.node` を実態に合わせて `>=22 <27` から `>=22.9.0 <27` へ是正（起動スクリプトの `--env-file-if-exists` が Node 22.9.0 からのため）。

- ドキュメントを英日二本立てにした: `README.md`（英語）/ `README.ja.md`（日本語）、`CONTRIBUTING.ja.md`、`SECURITY.ja.md` を追加し、各冒頭に言語切替リンクを付けた

- CI: Node 22 / 24 / 26（engines `>=22 <27` の下限〜上限）と Windows で
  検証するマトリクスにした。テストは再帰収集＋0件ガード付きランナーで
  実行し、サブディレクトリのテスト取りこぼしと0件素通りを防ぐ。
- 公開前スキャン: 検出値をログへ再掲せず場所と種別だけを表示する形にし、
  HEAD 履歴の追加行も検査するようにした（対象0件も失敗扱い）。
- 境界チェックを Windows でも動く形に直し（パス解決・区切り文字）、
  対象0件ガードと副作用 import の検出を追加した。
  古い dist が残らないようテスト前に掃除する。

## v2.0.0 - 2026-12-12

First release of the redesigned implementation. Commands, user-facing
strings, and data formats preserve parity with the previous release,
while the internal structure and safe defaults were rebuilt.

- レイヤー構成へ分割（config / platform / domain / discord）、境界・公開前スキャンを CI に追加
- 設定検証の強化（ID 形式、未知キーのタイプミス検出、`LOG_LEVEL`、グレースフルシャットダウン）
- 生成画像アーカイブを opt-in 化（`PRODUCT_ARCHIVE=on`）。`index.jsonl` も保持ルールで間引くよう変更
- サンプル画像のダミー名を汎用化。フォントのライセンスを THIRD_PARTY_LICENSES.md に明記
- Node.js 22 以上を必須化。コマンド・日本語文言・描画仕様は従来どおり（docs/parity.md）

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
