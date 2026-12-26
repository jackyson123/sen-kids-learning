/*
 * 《成長小夥伴》Firebase 同步模組（家長區 Google 登入同步進度）
 *
 * 合併方法（Garfield 跟進）：
 * 1. 將 FIREBASE_CONFIG 嘅 placeholder 換成真正 project 設定。
 * 2. 喺主程式載入後呼叫：
 *      SenSync.init({
 *        getLocal: () => loadProgress(),          // 回傳本機進度物件
 *        setLocal: (p) => saveProgress(p),       // 寫返本機（localStorage）
 *        onStatus: (text, user) => renderSyncUI(text, user)
 *      });
 * 3. 家長區按鈕：登入掣 onclick = SenSync.signIn，登出掣 onclick = SenSync.signOut，
 *    進度每次變更後呼叫 SenSync.queueUpload()（防抖自動上傳）。
 *
 * 原則：
 * - 唔登入照本機玩：Firebase 載入失敗／未設定 config 都唔影響本機功能。
 * - 衝突唔靜默覆蓋較新進度：用 updatedAt 時間戳判斷，星星／分數類數字取大，
 *   陣列取聯集，其他欄位以較新嗰邊為準；合併後兩邊都寫返合併結果。
 * - Firestore 只存取 /users/{uid} 自己一份文件（規則已由 Garfield 設定）。
 * - 唔上載小朋友相片、錄音、真名、學校；只同步進度物件本身。
 */
(function (global) {
  "use strict";

  // v2.5.6 已填真設定；(Garfield 合併時填返真正設定，唔好將真 config 寫入公開 repo 以外嘅地方)
  var FIREBASE_CONFIG = {
    apiKey: "AIzaSyB9lyBUg9wjIJbVsAG81k-Tcuii6UwLSz0",
    authDomain: "growth-buddy-4bb06.firebaseapp.com",
    projectId: "growth-buddy-4bb06",
    storageBucket: "growth-buddy-4bb06.firebasestorage.app",
    messagingSenderId: "688802814894",
    appId: "1:688802814894:web:969829659d7772e3d9063f"
  };
  var SDK_VERSION = "10.14.1";
  var CDN = "https://www.gstatic.com/firebasejs/" + SDK_VERSION + "/";

  var opts = null;
  var fb = null;          // {auth, db, mod}
  var user = null;
  var uploadTimer = null;
  var lastSyncAt = 0;

  function status(text) {
    if (opts && typeof opts.onStatus === "function") opts.onStatus(text, user);
  }
  function isPlaceholder() {
    return !FIREBASE_CONFIG.apiKey || FIREBASE_CONFIG.apiKey.indexOf("PLACEHOLDER") === 0;
  }
  function isWebView() {
    var ua = (global.navigator && global.navigator.userAgent) || "";
    // Android WebView 常見標記；APK 內嵌 WebView 嘅 Google 登入通常被 Google 封鎖
    return /; wv\)/.test(ua) || (/Android/.test(ua) && /Version\/[\d.]+/.test(ua) && !/Chrome\/[\d.]+ Mobile/.test(ua));
  }

  /* ---------- 合併邏輯（可獨立測試） ---------- */
  var MAX_KEYS = /(^|_)(stars?|score|best|count|total|level|xp|coins?)$/i;
  function isPlainObject(v) { return v && typeof v === "object" && !Array.isArray(v); }
  function mergeProgress(local, remote) {
    local = isPlainObject(local) ? local : {};
    remote = isPlainObject(remote) ? remote : {};
    var localAt = +local.updatedAt || 0;
    var remoteAt = +remote.updatedAt || 0;
    var newer = remoteAt > localAt ? remote : local;
    var older = remoteAt > localAt ? local : remote;
    var out = {};
    var keys = {};
    Object.keys(local).forEach(function (k) { keys[k] = 1; });
    Object.keys(remote).forEach(function (k) { keys[k] = 1; });
    Object.keys(keys).forEach(function (k) {
      if (k === "updatedAt") return;
      var a = local[k], b = remote[k];
      if (a === undefined) { out[k] = b; return; }
      if (b === undefined) { out[k] = a; return; }
      if (typeof a === "number" && typeof b === "number" && MAX_KEYS.test(k)) {
        out[k] = Math.max(a, b); return;               // 星星／分數取大，唔倒退
      }
      if (Array.isArray(a) && Array.isArray(b)) {
        var seen = {}, merged = [];
        a.concat(b).forEach(function (v) {
          var key = typeof v === "object" ? JSON.stringify(v) : String(v);
          if (!seen[key]) { seen[key] = 1; merged.push(v); }
        });
        out[k] = merged; return;                        // 已完成清單取聯集
      }
      if (isPlainObject(a) && isPlainObject(b)) {
        // 子物件：俾佢哋自己嘅 updatedAt（冇就跟上層新舊）再合併
        var sub = mergeProgress(
          Object.assign({}, a, { updatedAt: a.updatedAt || localAt }),
          Object.assign({}, b, { updatedAt: b.updatedAt || remoteAt })
        );
        delete sub.updatedAt;
        out[k] = sub; return;
      }
      out[k] = newer[k] !== undefined ? newer[k] : older[k]; // 其他欄位較新者勝
    });
    out.updatedAt = Math.max(localAt, remoteAt, Date.now());
    return out;
  }

  /* ---------- Firebase 載入（失敗唔影響本機） ---------- */
  function loadSdk() {
    if (fb) return Promise.resolve(fb);
    if (isPlaceholder()) return Promise.reject(new Error("config-placeholder"));
    return Promise.all([
      import(CDN + "firebase-app.js"),
      import(CDN + "firebase-auth.js"),
      import(CDN + "firebase-firestore.js")
    ]).then(function (mods) {
      var app = mods[0].initializeApp(FIREBASE_CONFIG);
      fb = { auth: mods[1].getAuth(app), db: mods[2].getFirestore(app), authMod: mods[1], fsMod: mods[2] };
      return fb;
    });
  }

  function docRef() {
    return fb.fsMod.doc(fb.db, "users", user.uid);
  }

  function downloadAndMerge() {
    if (!user || !fb) return Promise.resolve();
    status("同步緊…");
    return fb.fsMod.getDoc(docRef()).then(function (snap) {
      var remote = snap.exists() ? (snap.data().progress || {}) : {};
      var local = (opts.getLocal && opts.getLocal()) || {};
      var merged = mergeProgress(local, remote);
      if (opts.setLocal) opts.setLocal(merged);
      return fb.fsMod.setDoc(docRef(), { progress: merged, updatedAt: merged.updatedAt }, { merge: true });
    }).then(function () {
      lastSyncAt = Date.now();
      status("已同步 ✓ " + new Date(lastSyncAt).toLocaleTimeString("zh-HK"));
    }).catch(function (e) {
      status("同步失敗，進度保留喺本機（" + (e && e.code ? e.code : "網絡問題") + "）");
    });
  }

  function queueUpload() {
    if (!user || !fb) return;               // 未登入：只存本機，唔做任何嘢
    clearTimeout(uploadTimer);
    uploadTimer = setTimeout(function () {
      var local = (opts.getLocal && opts.getLocal()) || {};
      if (!local.updatedAt) local.updatedAt = Date.now();
      status("上傳緊…");
      fb.fsMod.setDoc(docRef(), { progress: local, updatedAt: local.updatedAt }, { merge: true })
        .then(function () { lastSyncAt = Date.now(); status("已同步 ✓ " + new Date(lastSyncAt).toLocaleTimeString("zh-HK")); })
        .catch(function () { status("上傳失敗，進度保留喺本機，稍後再試"); });
    }, 1500);
  }

  global.__nativeGoogleError = function (m) { status(m || "登入未完成，請再試一次。"); }; global.__nativeGoogleIdToken = function (tok) { if (!tok) { status("登入失敗，未能取得憑證，請再試一次。"); return; } status("登入緊…"); loadSdk().then(function () { var cred = fb.authMod.GoogleAuthProvider.credential(tok); return fb.authMod.signInWithCredential(fb.auth, cred); }).then(function (r) { user = r.user; status("已登入，同步緊…"); return downloadAndMerge(); }).catch(function (e) { status("登入未完成，進度保留喺本機（" + (e && e.code ? e.code : "請再試") + "）"); }); }; function signIn() {
    if (isPlaceholder()) { status("同步未設定完成，暫時只存本機"); return Promise.resolve(false); }
    if (isWebView()) {
      // APK WebView 限制：Google 封鎖 WebView 內 OAuth，popup／redirect 都唔可靠。
      // 做法：提示家長用外部瀏覽器開網頁版登入同步；APK 本機進度唔受影響。
      // 若日後要 APK 內登入，要用原生 Google Sign-In 插件攞 idToken 再 signInWithCredential，
      // 唔可以靠 WebView 入面嘅網頁登入流程。
      if (global.AndroidGoogle && global.AndroidGoogle.signIn) { status("開緊 Google 帳戶選擇器…"); try { global.AndroidGoogle.signIn(); } catch (e) { status("登入失敗，請再試一次。"); } return Promise.resolve(true); } status("App 版本太舊，未支援原生登入，請更新 App 或用瀏覽器開網頁版登入同步；本機進度照常保存");
      return Promise.resolve(false);
    }
    return loadSdk().then(function () {
      var provider = new fb.authMod.GoogleAuthProvider();
      return fb.authMod.signInWithPopup(fb.auth, provider).catch(function (e) {
        if (e && (e.code === "auth/popup-blocked" || e.code === "auth/popup-closed-by-user" ||
                  e.code === "auth/operation-not-supported-in-this-environment")) {
          return fb.authMod.signInWithRedirect(fb.auth, provider); // 手機瀏覽器後備
        }
        throw e;
      });
    }).then(function () { return true; }).catch(function (e) {
      status("登入未完成，進度保留喺本機（" + (e && e.code ? e.code : "請再試") + "）");
      return false;
    });
  }

  function signOut() { try { if (global.AndroidGoogle && global.AndroidGoogle.signOut) global.AndroidGoogle.signOut(); } catch (e) {}
    if (!fb) { user = null; status("未登入，進度只存本機"); return Promise.resolve(); }
    return fb.authMod.signOut(fb.auth).then(function () {
      user = null; status("已登出，進度保留喺本機");
    });
  }

  function init(options) {
    opts = options || {};
    if (isPlaceholder()) { status("未登入，進度只存本機"); return; }
    loadSdk().then(function () {
      return fb.authMod.getRedirectResult(fb.auth).catch(function () { return null; });
    }).then(function () {
      fb.authMod.onAuthStateChanged(fb.auth, function (u) {
        user = u;
        if (u) { status("已登入：" + (u.email || "家長帳戶")); downloadAndMerge(); }
        else status("未登入，進度只存本機");
      });
    }).catch(function () {
      status("同步服務載入唔到，進度只存本機");  // 離線／CDN 失敗都照玩
    });
  }

  var api = {
    init: init, signIn: signIn, signOut: signOut,
    queueUpload: queueUpload, mergeProgress: mergeProgress,
    isWebView: isWebView,
    _setConfigForTest: function (cfg) { FIREBASE_CONFIG = cfg; }
  };
  global.SenSync = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);

/* v2.6.3: index.html 舊邏輯見 WebView UA 就停用登入掣兼顯示舊提示，冇理原生 bridge。
   呢段喺家長區持續校正：有 AndroidGoogle.signIn 就啟用掣、收起舊提示、顯示版本；
   WebView 但冇 bridge（舊 APK）就提示更新。bridge 喺 loadUrl 前注入，輪詢只係防時序。 */
(function () {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  var VER = "v2.6.3";
  window.SEN_APP_VERSION = VER;
  function hasBridge() { try { return !!(window.AndroidGoogle && typeof window.AndroidGoogle.signIn === "function"); } catch (e) { return false; } }
  function inWebView() { return /; wv\)/.test(navigator.userAgent || ""); }
  function apply() {
    var b = hasBridge(), w = inWebView();
    var btn = document.getElementById("syncLoginBtn");
    var hint = document.getElementById("syncWebviewHint");
    var card = document.getElementById("syncCard");
    var badge = document.getElementById("senVersionBadge");
    if (card && !badge) { badge = document.createElement("p"); badge.id = "senVersionBadge"; badge.style.cssText = "font-size:.85em;opacity:.75;margin:.4em 0"; card.appendChild(badge); }
    if (badge) {
      var t = b ? ("版本 " + VER + "｜App 原生 Google 登入已啟用") : w ? ("版本 " + VER + "（網頁）｜未偵測到 App 原生登入，請更新 App 至 " + VER) : ("版本 " + VER + "｜網頁版");
      if (badge.textContent !== t) badge.textContent = t;
    }
    if (b) {
      if (btn && btn.disabled) btn.disabled = false;
      if (hint) { hint.hidden = true; hint.textContent = "App 原生 Google 登入已啟用，㩒「用 Google 登入同步」即可。"; }
    } else if (w && hint) {
      hint.hidden = false;
      hint.textContent = "未偵測到 App 原生登入（可能係舊版 App）。請更新至 " + VER + " 後再登入同步；唔登入照玩。";
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", apply);
  apply();
  [100, 300, 800, 1500, 3000].forEach(function (ms) { setTimeout(apply, ms); });
  setInterval(apply, 1000);
})();
