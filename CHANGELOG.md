# Changelog

## v2.9.0 — 2027-01-02

- 《今日有幾多電，一齊行幾遠》第三期：新增 `partner-adventure.js`《拍檔大冒險》、`sentence-builder.js`《句子建築師》，`growth-energy-ui.js` 加兩入口面板，`index.html` 引入兩模組。
- 拍檔大冒險：同機兩人合作輪流 6 任務、角色互換、共同星星，唔競爭唔淘汰；key `growth-buddy-partner-adventure-v1`。
- 句子建築師：主語＋動作＋物件圖卡砌句、家長難度、慶祝朗讀、溫和提示；key `growth-buddy-sentence-builder-v1`。
- 活動數保持 28，現有 key 同功能唔改動。Android versionName 2.9.0／versionCode 20；workflow 未能 push（無 workflows 權限），APK 新模組複製待手動補。

## v2.8.0 — 2027-01-02

- 《今日有幾多電，一齊行幾遠》第二期：新增 `chat-relay.js`《傾偈接龍小站》、`mistake-repair.js`《小失誤修復站》，`growth-energy-ui.js` 加兩入口面板，`index.html` 引入兩模組。
- 傾偈接龍：2–3 人輪流、開場白→回應→追問、家長難度、溫和提示唔扣分、朗讀；key `growth-buddy-chat-relay-v1`。
- 小失誤修復：情境→四步次序修復→慶祝，唔扣分唔羞辱；key `growth-buddy-mistake-repair-v1`。
- 活動數保持 28，現有 key 同功能唔改動。Android versionName 2.8.0／versionCode 19；workflow 未能 push（無 workflows 權限），APK 新模組複製待手動補。

## v2.7.0 — 2027-01-02

- 《今日有幾多電，一齊行幾遠》第一期合併：新增 `energy-battery.js`、`preference-passport.js`、`listen-step.js`、`growth-energy-ui.js`，`index.html` 模組 script 之後引入，主頁成長地圖區之後加三個大掣入口同面板。
- 能量電池：3 格 check-in、原因／充電圖卡、低電短任務建議、一星期走勢、清除記錄；key `growth-buddy-energy-battery-v1`。
- 偏好小護照：五類三選一、小朋友／家長標示、一頁卡列印；key `sen-preference-passport-v1`；唔加活動數。
- 聽一句做一步：一步／兩步指示、大圖卡、溫和提示、星星進度；key `listen-step-progress-v1`；工具區，活動數保持 28。
- 現有 key 同功能唔寫入唔改動，唔上傳資料。Android versionName 2.7.0／versionCode 18；workflow 未能 push（無 workflows 權限），APK 新模組複製待手動補 workflow。

## v2.6.4 — 2026-12-30

- 視覺行事曆加「聽日返學要帶」圖卡模式：新增 `school-bag-cards.js`，`index.html` 模組 script 之後引入，模組自己搵「視覺行事曆」插入其後（搵唔到加 main 最尾）。
- 家長揀 16 樣物品大圖卡，小朋友逐樣打勾、進度、完成慶祝、朗讀跟語言；只寫新 key `growth-buddy-schoolbag-v1`，現有 key 全部唔寫入，唔上傳資料。
- Android：versionName 2.6.4／versionCode 17，固定簽名可覆蓋更新；workflow paths 同 APK assets 複製加 `school-bag-cards.js`（連之前漏咗嘅 `growth-phase1-ui.js`）。

## v2.6.3 — 2026-12-26

- 修家長區原生登入偵測（真手機回報）：v2.6.2 已有 AndroidGoogle bridge，但 `index.html` 舊邏輯見 WebView UA 就停用登入掣兼顯示「App內置瀏覽器唔支援Google登入」，冇檢查 bridge，令原生登入㩒唔到。現改為有 `AndroidGoogle.signIn` 先啟用原生登入、收起舊提示；WebView 但冇 bridge（舊 APK）先提示更新。
- `sen-firebase-sync.js` 加持續校正同版本標示：家長區顯示「版本 v2.6.3｜App 原生 Google 登入已啟用／網頁版／未偵測到原生登入」，方便核對係咪最新版。
- Android：versionName 2.6.3／versionCode 16，固定簽名可覆蓋更新。



## v2.6.1 — 2026-12-26

- 修 bug（真手機回報）：按「🌱新活動」再按左上 X 後出現空白頁。根因係新活動 iframe 入面嘅 X 只關閉自己 overlay，冇通知主頁收起全屏 iframe panel，主頁俾空白 panel 遮住。
- 修復：`growth-buddy-extra.html` 左上 X 關閉時 `postMessage('gbx-close')` 通知主頁；`index.html` 收到後隱藏 `gbx-panel` 並還原 scroll，右上「✕關閉」同左上 X 兩個路徑都返主頁；每次重開新活動重置 iframe（`?auto=1`），重複開關唔會空白。
- Android：versionName 2.6.1／versionCode 14，固定簽名可覆蓋更新；workflow 補返將 `growth-buddy-extra.html` 複製入 APK assets（之前漏咗）。

## v2.6.0 — 2026-12-26

- 《成長夥伴地圖》第一期合併：新增 `icons.js`、`growth-map.js`、`passport.js`、`pain-helper.js`、`growth-map.css`、`growth-phase1-ui.js`，接入 `index.html` 主頁／家長區大掣入口（手機 safe-area）。
- 成長地圖：今日3步路線（熱身→家長重點9類揀最多3→收尾，同日固定、可換同類唔扣分）、低刺激模式、統一完成／星星記錄、舊星遷移（sen-xuexi-v3、sen-xuexi-tools-v1、growth-buddy-extra-v1、sen-bedtime；備份 growthMap.backup.v1、唔刪舊、冪等）、7/28日趨勢。
- 學習護照：6欄（鍾意／強項／表達／唔舒服／點幫我／目標）、A4一頁列印、粵／普／英三語、本機儲存（passport.v1），唔預填示範名。
- 唔舒服邊度痛：3步大掣（邊度痛→幾痛→想要咩）＋練習＋摘要卡，預設零寫入、唔儲存；圖示 inline SVG 白底粗線卡通風，唔用真相。
- 唔使登入照玩，舊進度保留。Android：versionName 2.6.0／versionCode 13，固定簽名可覆蓋更新；workflow 將新檔複製入 APK assets。

## v2.5.6 — 2026-12-26

- Firebase 同步：新增 `sen-firebase-sync.js`（growth-buddy-4bb06），家長專區加「Google 登入同步進度」掣、登出同同步狀態；唔登入照本機玩，登入後進度（sen-xuexi-v3、sen-xuexi-tools-v1、growth-buddy-extra-v1、sen-bedtime；家長 PIN 唔上傳）自動合併同步，變更自動 queueUpload。
- Android WebView 偵測：App 內提示用瀏覽器網頁版登入同步，唔登入照玩；build workflow 將 `index.html`＋`sen-firebase-sync.js` 複製入 APK assets。
- Android：versionName 2.5.6／versionCode 12，固定簽名，可覆蓋更新。

## v2.5.5 — 2026-12-26

- 識字 85 生字全轉 AI 生成簡單卡通圖（images/vocab/，512x512 WebP，同名覆蓋真相），WebP 細檔載入更快。
- photo-credits.json 移除舊 85 張真相攝影者授權條目；識字圖改標 AI 生成插圖，專為本 app 製作。
- Android versionName 2.5.5、versionCode 11。
## v2.6.2 — 2026-12-26

- Android 原生 Google 登入：家長區喺 APK 入面㩒登入會開原生 Google 帳戶選擇器（play-services-auth），攞 idToken 交返網頁用 Firebase signInWithCredential，同步照舊；登出同步清原生 session；取消／失敗有中文提示，唔會卡死。網頁版照用 popup／redirect。
- Firebase 加 Android 應用程式（com.jackyson.senkidslearning，固定簽名 SHA-1），google-services.json 入 android/app/。
- Android：versionName 2.6.2／versionCode 15，固定簽名可覆蓋更新。唔登入照玩；真機登入待家長驗證。
