# 開發者說明（DEVELOPER.md）

呢份文件記錄 SEN 兒童學習 Android App（原生 WebView 包裝）嘅技術資料，包括點 build、自動 build 同正式上架流程。

- App 名稱：SEN 兒童學習
- Package：`com.jackyson.senkidslearning`
- Start URL：https://sen-kids-learning.vercel.app/
- 版本：versionName 跟住網頁版（而家係 2.4.0），versionCode 每次上架加 1（而家係 4：開機保護，WebView 開唔到會顯示原因，唔會即閃退）
- App icon：重用網頁版 icon（三個公仔），放喺 `icon-512.png`；app 圖示只留最高解像度 `app/src/main/res/mipmap-xxxhdpi/`（系統會自動縮細，唔使五個密度都放）

## 點解用原生 WebView，唔用 TWA

之前用 Trusted Web Activity（TWA）：app 其實係開 Chrome 嘅分頁，資料（localStorage）全部存喺 Chrome——家長一清 Chrome 緩存／資料，星星、進度、錄音全部冇晒。

2026-12-05 改做原生 WebView（`MainActivity.java`）：網站喺 app 自己嘅 WebView 入面開，localStorage 存喺 app 自己嘅儲存空間（`/data/data/com.jackyson.senkidslearning/`），清 Chrome 唔會掂到。刪 app 或者喺設定清呢個 app 嘅資料先會冇，所以 app 入面有匯出備份功能。

WebView 本身冇以下功能，要另外橋接（全部喺 `MainActivity.java`）：
- **語音辨識**：WebView 冇 webkitSpeechRecognition，語音答題改用 Android 內置 SpeechRecognizer，經 `AndroidSpeech` 橋畀網頁用（廣東話 yue-Hant-HK）。網頁版 `listenForAnswer()` 會優先用呢個橋，冇橋先用返瀏覽器原有方法。
- **下載**：WebView 下載唔到 blob 檔案（PDF 報告、備份 JSON、閃卡 HTML）。`onPageFinished` 注入一段 JS，攔截 `<a download>` 嘅 blob 連結，經 `AndroidDownload` 橋寫入「下載」資料夾；http(s) 下載行返 DownloadManager。
- **影相／揀相**：`onShowFileChooser` 支援影相（FileProvider，`res/xml/file_paths.xml`）同相簿揀相。
- **錄音**：`getUserMedia` 經 `onPermissionRequest` 批出咪權限。
- **站外連結**：GitHub 意見箱等連結用系統瀏覽器開；`target="_blank"` 經 `onCreateWindow` 同樣處理。

## 檔案結構

```
android/
├── app/                        Android app 原始碼（原生 WebView 包裝，唔含網頁內容）
│   ├── build.gradle            applicationId、版本、androidx 依賴
│   └── src/main/
│       ├── java/com/jackyson/senkidslearning/MainActivity.java  WebView、語音／下載橋、影相揀相
│       ├── AndroidManifest.xml MainActivity、權限、FileProvider
│       └── res/                icon（mipmap）、顏色、文字、file_paths.xml
├── icon-512.png / icon-192.png  TWA 用嘅大 icon
├── assetlinks.json             舊 TWA 用嘅 Digital Asset Links 範本，轉咗 WebView 之後唔再需要（未填 fingerprint，留喺度備用）
└── gradlew                     Gradle wrapper（Gradle 8.7 + AGP 8.5.2）
```

## 喺自己電腦 build（debug APK）

需要：JDK 17、Android SDK（Command Line Tools 就可以）。

```bash
# 第一次：話俾 Gradle 知 Android SDK 喺邊
echo "sdk.dir=/path/to/Android/sdk" > local.properties

./gradlew assembleDebug
# APK 喺 app/build/outputs/apk/debug/app-debug.apk
```

## GitHub Actions 自動 build

每次 push 到 `main` 改咗 `android/` 嘅檔案，workflow 會自動 build APK，喺 Actions 頁面下載（artifact 叫 `sen-kids-learning-apk`，入面個檔案名係 `sen-kids-learning-v<版本>.apk`，冇 debug 字眼）。workflow 檔喺 repo 根目錄 `.github/workflows/build-android.yml`——GitHub 只會執行根目錄嘅 workflow，唔會執行 `android/.github/workflows/` 入面嗰啲。
呢個 APK 可以直接裝上電話試，但唔可以用嚟上架 Play Store。

## 正式上架步驟（要用人手做，未做）

1. **開 Google Play Console 帳戶**：一次性 $25 美金。用 Jack 嘅 Google 帳戶登記，
   帳戶類型揀個人帳戶。注意：新個人帳戶上架前要做封閉測試（12 個測試員、14 日）。
2. **生成 upload key（上架簽名鑰匙）**：喺自己電腦跑（需要 JDK）：
   ```bash
   keytool -genkeypair -v -keystore upload-key.keystore -alias upload \
     -keyalg RSA -keysize 2048 -validity 10000
   ```
   個 keystore 檔同密碼**絕對唔可以**放入 repo。密碼要另外安全保存。
3. **攞 SHA-256 fingerprint**：
   ```bash
   keytool -list -v -keystore upload-key.keystore -alias upload
   ```
   將 `SHA256:` 後面嗰串值填入 `assetlinks.json` 嘅
   `REPLACE_WITH_UPLOAD_KEY_SHA256_FINGERPRINT` 位置。或者上架後喺 Play Console
   「App integrity」頁面直接 copy upload key 嘅 SHA-256。
   （注意：而家個 app 係 WebView 包裝，唔係 TWA，assetlinks 只係上架後畀 deep link 驗證用，唔影響全屏。）
4. **放 assetlinks.json 上網站**：將填好咗嘅 `assetlinks.json` 放喺
   `https://sen-kids-learning.vercel.app/.well-known/assetlinks.json`
   （即係要加去 sen-kids-learning 網頁 repo 再 deploy）。
5. **做 release build**：喺 `app/build.gradle` 嘅 `release` 段加 signingConfig，
   用 GitHub Secrets 存 keystore（base64）同密碼，workflow 先可以出 signed AAB。
   呢個 repo 而家只有 debug build，未有 release 簽名設定。
6. **上架 Play Store**：用 Android Studio 或 `./gradlew bundleRelease` 出 `.aab` 檔，
   上傳去 Play Console，填好商店資料、內容分級、目標受眾（兒童）、私隱政策連結。
   SEN app 本身免費、冇廣告，符合 Google Play Families 政策要求。

## 注意事項

- 呢個包裝本身唔儲存任何用戶資料去伺服器；app 內嘅星星、進度、錄音全部存喺呢個 app 自己嘅儲存空間，唔經 Chrome。
- 由舊版 TWA 轉過嚟嘅用戶，舊資料喺 Chrome——要先喺網頁版匯出備份，再喺新版 app 匯入，見 README「資料儲存」。
- WebView 需要部電話有網絡先開到網站；本身唔需要 Chrome。
- 唔好將 keystore、密碼、簽名檔 commit 入 repo，`.gitignore` 已經擋咗佢哋。
