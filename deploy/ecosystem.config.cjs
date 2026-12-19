// ============================================================
// ⚙️ pm2 実行設定
// 起動: pm2 start deploy/ecosystem.config.cjs
// サーバー再起動後も自動で立ち上がるようにするには、pm2 startup が
// 表示するコマンドを実行してから pm2 save する。
//
// 📝 .env は Node の --env-file で読み込む (npm start と同じ方式)。
// 秘密情報は .env (git 管理外) にだけ置き、このファイルには書かない。
// READY ウォッチドッグ (src/discord/watchdog.ts) が停滞を検知してプロセスを
// 終了させた場合は、pm2 の autorestart で再起動する前提の構成。
// ============================================================
module.exports = {
  apps: [
    {
      name: "fake-tweet-bot",
      script: "dist/src/index.js",
      cwd: require("node:path").join(__dirname, ".."),
      instances: 1,
      exec_mode: "fork",
      autorestart: true,
      watch: false,
      max_memory_restart: "200M",
      kill_timeout: 5000,
      node_args: "--env-file=.env",
      env: {
        NODE_ENV: "production",
      },
    },
  ],
};
