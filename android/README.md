# SEN 兒童學習 — Android App

SEN 兒童學習係一個免費嘅廣東話兒童學習 app，專為 SEN 小朋友設計，有 18 個互動學習活動：認情緒、識字、數數、社交故事、冷靜角落、溝通圖卡、情緒日記、專注力訓練、生活自理、獎勵貼紙簿、語言仿說、安全教學、感覺統合、時間概念、睡眠故事、家長自訂內容、進度報告，加埋 6 樣新工具：溝通板、情緒溫度計、視覺行事曆、打印閃卡、家校溝通手冊、睡眠飲食記錄，仲有家長專區。

最新版本：v2.4.0（2026-12-05）

- 免費，唔收費，冇廣告
- 全廣東話，支援粵語、普通話、英文讀出
- 唔使開帳戶，資料只存喺手機，唔會上傳
- 網頁版：https://sen-kids-learning.vercel.app/

## 資料儲存

星星、進度、錄音同六樣新工具嘅記錄全部存喺呢個 app 自己嘅儲存空間，唔經 Chrome——清 Chrome 緩存／資料唔會清走。刪 app 或者喺手機設定清呢個 app 嘅資料先會冇，建議家長定期用 app 入面「匯出備份」留底。

**由舊版（TWA）轉過嚟：** 舊版嘅資料係存喺 Chrome，裝新版之前先匯出備份：用 Chrome 開網頁版 → 家長專區 → 匯出備份檔；裝好新版 app 之後，喺同一個位置匯入備份，星星同進度就返晒嚟。

## 下載安裝

1. 去 [Actions](https://github.com/jackyson123/sen-kids-learning/actions) 下載最新嘅 APK（artifact 叫 `sen-kids-learning-apk`，入面個檔案叫 `sen-kids-learning-v2.4.0.apk`）
2. 喺 Android 手機安裝 APK 就可以用

正式版會上架 Google Play，到時可以直接喺 Play Store 下載。

## 技術說明

呢個 Android app 係用原生 WebView 將網頁版包裝而成（之前用 Trusted Web Activity，因為資料存喺 Chrome，一清 Chrome 就冇晒；2026-12-05 轉做 WebView，資料改存喺 app 自己度）。開發同上架流程見 [docs/DEVELOPER.md](docs/DEVELOPER.md)。
