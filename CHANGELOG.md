# Changelog

## v2.5.6 — 2026-12-26

- Firebase 同步：新增 `sen-firebase-sync.js`（growth-buddy-4bb06），家長專區加「Google 登入同步進度」掣、登出同同步狀態；唔登入照本機玩，登入後進度（sen-xuexi-v3、sen-xuexi-tools-v1、growth-buddy-extra-v1、sen-bedtime；家長 PIN 唔上傳）自動合併同步，變更自動 queueUpload。
- Android WebView 偵測：App 內提示用瀏覽器網頁版登入同步，唔登入照玩；build workflow 將 `index.html`＋`sen-firebase-sync.js` 複製入 APK assets。
- Android：versionName 2.5.6／versionCode 12，固定簽名，可覆蓋更新。

## v2.5.5 — 2026-12-26

- 識字 85 生字全轉 AI 生成簡單卡通圖（images/vocab/，512x512 WebP，同名覆蓋真相），WebP 細檔載入更快。
- photo-credits.json 移除舊 85 張真相攝影者授權條目；識字圖改標 AI 生成插圖，專為本 app 製作。
- Android versionName 2.5.5、versionCode 11。
