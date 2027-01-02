# 成長小夥伴｜兒童發展學習樂園

## v2.9.0（2027-01-02）

- 《今日有幾多電，一齊行幾遠》第三期：主頁入口加多兩個大掣（`growth-energy-ui.js` 接線，語言跟現有設定，保持 28 活動＋6 工具＋13 packs）。
- 🤝 拍檔大冒險（`partner-adventure.js`）：同機兩人合作輪流完成 6 個任務（你揀我搵、角色互換），唔競爭唔淘汰，共同星星；粵／普／英，大按鈕少字多圖；只存本機 `growth-buddy-partner-adventure-v1` 可清除。
- 🧱 句子建築師（`sentence-builder.js`）：圖卡詞語砌句子（主語＋動作＋物件），粵／普／英原創詞卡，砌啱慶祝朗讀，揀錯溫和提示唔扣分；家長揀簡單／挑戰；只存本機 `growth-buddy-sentence-builder-v1` 可清除。
- 現有活動、工具、存檔 key 全部唔郁，唔使登入照玩，唔上傳資料。
- Android versionName 2.9.0／versionCode 20；APK assets 複製新模組需 workflow 更新（GitHub App 無 workflows 權限，待手動加，網頁版不受影響）。

## v2.8.0（2027-01-02）

- 《今日有幾多電，一齊行幾遠》第二期：主頁入口加多兩個大掣（`growth-energy-ui.js` 接線，語言跟現有設定，保持 28 活動＋6 工具＋13 packs）。
- 💬 傾偈接龍小站（`chat-relay.js`）：2–3 人輪流圖卡揀開場白→回應→追問，唔打字；粵／普／英原創句子，家長揀簡單／挑戰，揀錯溫和提示唔扣分，朗讀視乎裝置；只存本機 `growth-buddy-chat-relay-v1` 可清除。
- 🛠️ 小失誤修復站（`mistake-repair.js`）：生活小失誤情境→跟次序揀停一停、講唔好意思、清理補救、搵大人→慶祝；粵／普／英，唔扣分唔羞辱；只存本機 `growth-buddy-mistake-repair-v1` 可清除。
- 現有活動、工具、存檔 key 全部唔郁，唔使登入照玩，唔上傳資料。
- Android versionName 2.8.0／versionCode 19；APK assets 複製新模組需 workflow 更新（GitHub App 無 workflows 權限，待手動加，網頁版不受影響）。

## v2.7.0（2027-01-02）

- 《今日有幾多電，一齊行幾遠》第一期：主頁加三個大掣入口（`growth-energy-ui.js` 接線，語言跟現有設定）。
- 🔋 我嘅能量電池（`energy-battery.js`）：返學前／放學後揀電池格數→原因圖卡→充電選擇，可揀唔想講；低電建議短啲、靜啲任務；一星期走勢家長睇；只存本機 `growth-buddy-energy-battery-v1` 可清除，唔診斷、唔上傳。
- 💛 我鍾意／我唔鍾意偏好小護照（`preference-passport.js`，學習護照加料，唔加活動數）：五類圖卡三選一，小朋友揀／家長補充分開標示，一頁大字卡（「唔鍾意唔使迫、可以再試」＋更新日期）可列印改刪；只存本機 `sen-preference-passport-v1`，卡上無全名／學校／診斷。
- 👂 聽一句，做一步！（`listen-step.js`，工具區，唔加活動數，保持 28 活動＋6 工具＋13 packs）：粵／普／英指示大圖卡，一步揀啱、兩步跟次序，揀錯溫和提示重播、唔扣分唔限時，即時星星；進度只存本機 `listen-step-progress-v1` 可清除，朗讀視乎裝置。
- 現有活動、工具、存檔 key 全部唔郁，唔使登入照玩。
- Android versionName 2.7.0／versionCode 18，固定簽名可覆蓋更新；APK assets 複製新模組需 workflow 更新（GitHub App 無 workflows 權限，待手動加，網頁版不受影響）。

## v2.6.4（2026-12-30）

- 視覺行事曆加「聽日返學要帶」圖卡模式（`school-bag-cards.js`）：家長揀 16 樣物品大圖卡（功課袋、手冊、水樽、體育服、回條、交費封等，簡單卡通圖），小朋友逐樣打勾執書包、進度顯示、完成慶祝、粵語朗讀跟語言設定；只用新 localStorage key `growth-buddy-schoolbag-v1`，有重新執過同清除全部，現有存檔同功能唔郁，唔上傳資料。
- Android versionName 2.6.4／versionCode 17，固定簽名可覆蓋更新；build workflow 將 `school-bag-cards.js`（連 `growth-phase1-ui.js`）複製入 APK assets。

## v2.6.3（2026-12-26）

- 修家長區原生 Google 登入偵測：有 AndroidGoogle bridge 時啟用登入掣、收起舊「內置瀏覽器唔支援」提示，家長區顯示版本 v2.6.3 核對。Android versionName 2.6.3／versionCode 16。

## v2.6.1（2026-12-26）

- 修 bug：按「🌱新活動」再按左上 X 出現空白頁（iframe X 冇通知主頁收起全屏 panel）。左上 X 同右上「✕關閉」都正確返主頁，重複開關新活動唔空白。
- Android：`versionName 2.6.1`／`versionCode 14`，固定簽名可覆蓋更新；`growth-buddy-extra.html` 補入 APK assets。

## v2.6.0（2026-12-26）

- 《成長夥伴地圖》第一期：今日3步成長地圖（熱身→家長重點9類揀最多3→收尾，同日固定、可換同類唔扣分）、低刺激模式、統一完成／星星記錄連舊星遷移（sen-xuexi-v3、sen-xuexi-tools-v1、growth-buddy-extra-v1、sen-bedtime；備份唔刪舊、冪等）、7/28日趨勢。
- 學習護照：6欄、A4一頁、三語（粵／普／英）、本機儲存，可列印。
- 唔舒服邊度痛：3步大掣＋練習＋摘要，預設唔儲存；卡通圖示 inline SVG 白底粗線，唔用真相。
- 主頁／家長區大掣入口，手機 safe-area；唔使登入照玩，舊進度保留。
- Android：`versionName 2.6.0`／`versionCode 13`，固定簽名可覆蓋更新；新檔（icons.js、growth-map.js、passport.js、pain-helper.js、growth-phase1-ui.js、growth-map.css）入 APK assets。

## v2.5.6（2026-12-26）

- Firebase 同步：家長專區「Google 登入同步進度」＋登出＋同步狀態（`sen-firebase-sync.js`，growth-buddy-4bb06）；唔登入照本機玩，登入後進度跨裝置合併同步，家長 PIN 唔上傳。App WebView 提示用瀏覽器網頁版登入。
- Android：`versionName 2.5.6`／`versionCode 12`，固定簽名，可覆蓋更新；build 將 `sen-firebase-sync.js` 入 APK assets。

## v2.5.5（2026-12-26）

- 識字 85 生字全轉簡單卡通圖：換走真相，AI 生成插圖（純白底、單一物件、粗線條），512x512 WebP 同名覆蓋 images/vocab/，WebP 細檔載入更快。
- 圖片來源：識字生字卡通圖（images/vocab/，85張）為 AI 生成插圖，專為本 app 製作，唔再標真相攝影者授權（見 photo-credits.json）。
- Android：`versionName 2.5.5`／`versionCode 11`，固定簽名，可覆蓋更新。

## v2.5.4（2026-12-25）

- 識字活動轉用真實相片：共 94 個詞彙項目（85 個不重複生字），85 個生字改用 Wikimedia Commons 自由授權（CC0／CC BY／CC BY-SA）真實相片，存於 `images/vocab/`（WebP、闊度上限 600px、每張目標 <80KB），離線可用；保留圖示嘅抽象詞：無。
- 相片鳴謝（攝影者、授權、來源連結）見 `photo-credits.json`；家長專區亦有鳴謝說明。
- Android `versionName 2.5.4`／`versionCode 10`；建置時將 `index.html`、`images/`、`data/` 複製入 APK assets。


免費、開源嘅兒童發展學習樂園，適合所有兒童及發展需要支援嘅小朋友，畀家長、老師同治療師免費使用。

Free and open-source child-development learning web app for all children, including children who need extra developmental support (SEN), for parents, teachers and therapists.

## 即刻用 / Try it now

- 🌐 主站：https://sen-kids-learning.vercel.app
- 📄 備份站（GitHub Pages）：https://jackyson123.github.io/sen-kids-learning/
- 📱 Android app：去 [GitHub Releases v2.6.1](https://github.com/jackyson123/sen-kids-learning/releases/tag/v2.6.1) 下載 APK；原始碼喺呢個 repo 嘅 `android/` 資料夾，資料存喺 app 自己度，清 Chrome 唔會冇。

## 版本 / Versions

- **v2.6.0**（2026-12-26）— 《成長夥伴地圖》第一期：成長地圖今日3步＋學習護照＋唔舒服邊度痛，唔使登入照玩。
- **v2.5.6**（2026-12-26）— Firebase Google 登入同步進度（家長專區，唔登入照本機玩）。
- **v2.5.5**（2026-12-26）— 識字 85 生字轉 AI 生成簡單卡通圖。
- **v2.5.4**（2026-12-25）— 識字轉真相（已於 v2.5.5 取代）。
- **v2.5.3**（2026-12-25）— app 內更新通知（有新版會彈出更新內容，可揀下載或唔更新住）。v2.5.2 用戶要先手動安裝 v2.5.3 一次，之後先會收到新版通知。APK：sen-kids-learning-v2.5.3.apk。
- **v2.5.2**（2026-12-25）— 固定簽名，之後可直接覆蓋更新；今次需先匯出備份、卸載舊版再安裝。APK：sen-kids-learning-v2.5.2.apk。
- **v2.5.1**（2026-12-25）— 新 app icon（積木熱氣球），APK：sen-kids-learning-v2.5.1.apk。
- **v2.5.0**（2026-12-23）— 新增10樣活動：認錢、睇鐘搭車、身體界線、天氣著衫、排隊輪流、聲音大小、屋企地圖、心情天氣、手指操、家長5分鐘。
- **v2.4.1**（2026-12-23）— 改名做「成長小夥伴」，定位兒童發展學習樂園，適合所有兒童及發展需要支援嘅小朋友。
- **v2.4.0**（2026-12-05）— 新增 6 樣工具：溝通板（撳字砌句子，即撳即讀）、情緒溫度計（1 至 5 級加冷靜方法）、視覺行事曆（排全日流程）、打印閃卡（印實體卡）、家校溝通手冊（每日一頁）、睡眠飲食記錄（7 日睡眠圖表）；首頁標題改做「SEN 兒童學習｜免費粵語親子學習練習」
- **v2.3.0**（2026-11-24）— 新增 3 個教材包：數字篇、水果蔬菜篇、交通工具篇；闖關地圖（玩完一關開下一關）；語音答題（講出答案）；成長曲線圖（睇進度趨勢）；情緒日記加相；家長自寫社交故事
- **v2.2.0**（2026-11-23）— 新增 3 個教材包：職業篇、天氣篇、節日篇；拍照加圖卡（影屋企實物即變圖卡）；多小朋友檔案（每人獨立星星、進度、徽章）；挑戰模式（計時問答）；睡前模式（畫面變暗、聲音變柔）；進度報告出 PDF
- **v2.1.0**（2026-11-23）— 新增 4 個教材包：動物篇、身體篇、顏色篇、家庭篇；家長錄音（錄自己把聲讀生字同圖卡）；視覺計時器（倒數圓圈，幫小朋友轉換活動）；每日任務打卡（連續七日獎勵）；家長專區 PIN 鎖；成就徽章
- **v2.0**（2026-11-23）— 新增「教材包」頁：交通篇、食物篇、學校篇（生字、圖卡、社交故事）；教材分拆做獨立檔案即場載入，有內置後備；家長自訂內容加「家長共享內容庫」（匯出／匯入分享檔案）；家長專區加意見箱、家長交流區連結、版本紀錄、推廣分享；GitHub Pages 自動部署；意見範本
- **v1.0.0**（2026-11-23）— 首個版本：18 個學習活動、多語言、本地保存、離線安裝、匯入／匯出、打印圖卡、家長專區

## 用法 / How to use

直接喺瀏覽器開 `index.html`，或者用上面嘅網址，唔使安裝、唔使開帳戶、唔會上傳任何資料。

Open `index.html` in a browser, or use the links above. No install, no account, no data uploaded.

## 功能 / Features

28 樣活動＋6 樣工具。28 個學習活動，包括：

- 認情緒、日常流程卡、識字遊戲、數數遊戲、社交故事、冷靜角落
- 溝通圖卡、情緒日記、專注力訓練、生活自理教學、獎勵貼紙簿、語言仿說
- 安全教學、感覺統合遊戲、時間概念、睡眠故事、家長自訂內容、進度報告
- 認錢遊戲、睇鐘搭車、身體界線安全、天氣著衫、排隊輪流、聲音大小、屋企地圖、心情天氣報告、手指操、家長5分鐘親子任務（2026-12-23 新增）

新加 6 樣工具：

- 溝通板、情緒溫度計、視覺行事曆、打印閃卡、家校溝通手冊、睡眠飲食記錄

其他功能：

- **多語言**：粵語、普通話、英文介面同朗讀
- **本地保存**：星星、進度、日記、自訂內容儲存喺裝置瀏覽器
- **離線安裝**：可以加到手機主畫面，冇網絡都用到
- **匯入／匯出**：備份同分享自訂內容
- **打印圖卡**：將溝通圖卡、流程卡印出嚟做實體卡
- **家長專區**：進度統計、能力對應、陪玩貼士、常見問題

## 教材包 / Content packs

教材唔再只係痴喺 `index.html` 入面，而係分拆成 `data/packs/` 嘅 JSON 檔案，app 會讀取佢哋。
現有教材包共十三套：交通、食物、學校、動物、身體、顏色、家庭、職業、天氣、節日、數字、水果蔬菜、交通工具（每個包有識字詞彙、溝通圖卡同社交故事）。
加新教材包只需要喺 `data/packs/` 加一個檔案，格式睇 `data/README.md`。

## 意見同分享 / Feedback & sharing

- 🐛 有 bug 或者有嘢唔 work：開 [Issue](../../issues/new?template=bug_report.md) 話我哋知
- 💡 想加新功能、新教材：開 [Issue](../../issues/new?template=feature_request.md)
- 💬 家長交流、分享自訂圖卡：去 [Discussions](../../discussions) 嘅「家長分享區」
- 分享內容只可以係你自己整嘅圖卡，唔好放小朋友相片或個人資料。

## 貢獻 / Contributing

歡迎家長、老師、治療師幫手加生字、故事、活動建議。開 Issue 或者 Pull Request 就得。

Contributions are welcome — new words, stories, activities and suggestions via Issues or Pull Requests.

## 授權 / License

MIT License — 免費使用、修改同分享。

## v2.6.2（2026-12-26）

- Android 原生 Google 登入：家長區喺 APK 入面㩒「Google 登入同步進度」會開原生 Google 帳戶選擇器，登入後同步照舊；登出同步清原生 session；取消／失敗有中文提示。網頁版照用 popup／redirect。唔登入照玩。
- Android：`versionName 2.6.2`／`versionCode 15`，固定簽名可覆蓋更新；Firebase Android 應用程式 `com.jackyson.senkidslearning`，`google-services.json` 喺 `android/app/`。真機登入待家長驗證。
