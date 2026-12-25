# 成長小夥伴 — Android App

成長小夥伴係一個免費嘅廣東話兒童學習 app，專為 SEN 小朋友設計，有 18 個互動學習活動 + 10 個🌱新活動：認情緒、識字、數數、社交故事、冷靜角落、溝通圖卡、情緒日記、專注力訓練、生活自理、獎勵貼紙簿、語言仿說、安全教學、感覺統合、時間概念、睡眠故事、家長自訂內容、進度報告，加埋 6 樣新工具：溝通板、情緒溫度計、視覺行事曆、打印閃卡、家校溝通手冊、睡眠飲食記錄，仲有家長專區。

最新版本：v2.5.3（2026-12-25）— app 內更新通知（有新版會彈出更新內容，可揀下載或唔更新住）；固定簽名，可直接覆蓋更新。v2.5.2 用戶要先手動安裝 v2.5.3 一次，之後先會收到新版通知。APK：sen-kids-learning-v2.5.3.apk

- 免費，唔收費，冇廣告
- 全廣東話，支援粵語、普通話、英文讀出
- 唔使開帳戶，資料只存喺手機，唔會上傳
- 網頁版：https://sen-kids-learning.vercel.app/

## 資料儲存

星星、進度、錄音同六樣新工具嘅記錄全部存喺呢個 app 自己嘅儲存空間，唔經 Chrome——清 Chrome 緩存／資料唔會清走。刪 app 或者喺手機設定清呢個 app 嘅資料先會冇，建議家長定期用 app 入面「匯出備份」留底。

**由舊版（TWA）轉過嚟：**舊版嘅資料係存喺 Chrome，裝新版之前先匯出備份：用 Chrome 開網頁版 → 家長專區 → 匯出備份檔；裝好新版 app 之後，喺同一個位置匯入備份，星星同進度就返晒嚟。

## 下載安裝

1. 去 [GitHub Releases v2.5.3](https://github.com/jackyson123/sen-kids-learning/releases/tag/v2.5.3) 下載 `sen-kids-learning-v2.5.3.apk`
2. 今次需先匯出備份、卸載舊版，再喺 Android 手機安裝 APK；之後嘅版本可直接覆蓋更新

正式版會上架 Google Play 免費下載。

## 技術說明

呢個 app 用原生 WebView 載入網頁版（https://sen-kids-learning.vercel.app/），所以網頁版更新咗，app 入面即刻有新內容，唔使重新安裝。WebView 嘅 localStorage／IndexedDB 存喺 app 自己嘅沙盒，清 Chrome 緩存唔會影響。APK 由 GitHub Actions 自動 build（見 `.github/workflows/build-android.yml`），推 `android/` 嘅改動或者手動 Run workflow 都會出新 APK。

## v2.5.4

- 識字活動轉用真實相片（Wikimedia Commons，鳴謝見根目錄 `photo-credits.json`）；建置 workflow 會將 `index.html`、`images/`、`data/` 複製入 `assets/www/`。
