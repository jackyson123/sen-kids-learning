/* 《成長夥伴地圖》第一期核心模組
   識我、陪我行、變咗都得
   純 JS，冇外部依賴。可直接合併入 sen-kids-learning，
   或喺現有頁面以 <script src="growth-map.js"></script> 載入。
   瀏覽器：window.GrowthMap；Node 測試：module.exports。 */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'growthMap.v1';
  var BACKUP_KEY = 'growthMap.backup.v1';
  var SCHEMA_VERSION = 1;

  /* 現有 28 活動（18 原有 + 2026-12-23 新增 10），id 穩定唔好改名，
     完成記錄同趨勢都靠 id 對應。合併時如現有 repo 已有 id，
     只需改呢度對照表，唔使改其他邏輯。 */
  var ACTIVITIES = [
    { id: 'emotions',        yue: '認情緒',       zh: '认识情绪',     en: 'Feelings',            area: 'emotion' },
    { id: 'daily-routine',   yue: '日常流程卡',   zh: '日常流程卡',   en: 'Daily Routine',       area: 'life' },
    { id: 'words',           yue: '識字遊戲',     zh: '识字游戏',     en: 'Word Game',           area: 'language' },
    { id: 'counting',        yue: '數數遊戲',     zh: '数数游戏',     en: 'Counting',            area: 'maths' },
    { id: 'social-story',    yue: '社交故事',     zh: '社交故事',     en: 'Social Stories',      area: 'social' },
    { id: 'calm-corner',     yue: '冷靜角落',     zh: '冷静角落',     en: 'Calm Corner',         area: 'emotion' },
    { id: 'comm-cards',      yue: '溝通圖卡',     zh: '沟通图卡',     en: 'Talk Cards',          area: 'language' },
    { id: 'mood-diary',      yue: '情緒日記',     zh: '情绪日记',     en: 'Mood Diary',          area: 'emotion' },
    { id: 'focus',           yue: '專注力訓練',   zh: '专注力训练',   en: 'Focus Training',      area: 'focus' },
    { id: 'self-care',       yue: '生活自理教學', zh: '生活自理教学', en: 'Self Care',           area: 'life' },
    { id: 'sticker-book',    yue: '獎勵貼紙簿',   zh: '奖励贴纸簿',   en: 'Sticker Book',        area: 'reward' },
    { id: 'speech-echo',     yue: '語言仿說',     zh: '语言仿说',     en: 'Say It With Me',      area: 'language' },
    { id: 'safety',          yue: '安全教學',     zh: '安全教学',     en: 'Staying Safe',        area: 'life' },
    { id: 'sensory',         yue: '感覺統合遊戲', zh: '感觉统合游戏', en: 'Sensory Play',        area: 'sensory' },
    { id: 'time-concept',    yue: '時間概念',     zh: '时间概念',     en: 'Time',                area: 'maths' },
    { id: 'bedtime-story',   yue: '睡眠故事',     zh: '睡眠故事',     en: 'Bedtime Stories',     area: 'calm' },
    { id: 'parent-custom',   yue: '家長自訂內容', zh: '家长自订内容', en: 'Made by Family',      area: 'custom' },
    { id: 'progress',        yue: '進度報告',     zh: '进度报告',     en: 'My Progress',         area: 'report' },
    { id: 'money',           yue: '認錢遊戲',     zh: '认钱游戏',     en: 'Money Game',          area: 'maths' },
    { id: 'clock-bus',       yue: '睇鐘搭車',     zh: '看钟乘车',     en: 'Clock and Bus',       area: 'life' },
    { id: 'body-boundary',   yue: '身體界線安全', zh: '身体界线安全', en: 'My Body, My Rules',   area: 'life' },
    { id: 'weather-clothes', yue: '天氣著衫',     zh: '天气穿衣',     en: 'Weather Clothes',     area: 'life' },
    { id: 'queue-turns',     yue: '排隊輪流',     zh: '排队轮流',     en: 'Queue and Take Turns',area: 'social' },
    { id: 'sound-level',     yue: '聲音大小',     zh: '声音大小',     en: 'Loud and Quiet',      area: 'sensory' },
    { id: 'home-map',        yue: '屋企地圖',     zh: '家里地图',     en: 'Home Map',            area: 'life' },
    { id: 'mood-weather',    yue: '心情天氣報告', zh: '心情天气报告', en: 'Mood Weather',        area: 'emotion' },
    { id: 'finger-play',     yue: '手指操',     zh: '手指操',       en: 'Finger Play',         area: 'motor' },
    { id: 'parent-5min',     yue: '家長5分鐘親子任務', zh: '家长5分钟亲子任务', en: '5-Minute Family Task', area: 'social' }
  ];

  var AREAS = [
    { id: 'emotion',  yue: '情緒', zh: '情绪', en: 'Feelings' },
    { id: 'language', yue: '語言', zh: '语言', en: 'Language' },
    { id: 'social',   yue: '社交', zh: '社交', en: 'Social' },
    { id: 'life',     yue: '生活', zh: '生活', en: 'Daily Life' },
    { id: 'maths',    yue: '數學', zh: '数学', en: 'Maths' },
    { id: 'focus',    yue: '專注', zh: '专注', en: 'Focus' },
    { id: 'sensory',  yue: '感覺', zh: '感觉', en: 'Sensory' },
    { id: 'calm',     yue: '平靜', zh: '平静', en: 'Calm' },
    { id: 'motor',    yue: '小手肌', zh: '小手肌', en: 'Fine Motor' }
  ];

  var STRINGS = {
    yue: { routeTitle: '今日三步', step1: '第一步・熱身', step2: '第二步・重點', step3: '第三步・輕鬆收尾',
           pickFocus: '家長揀重點', lowStim: '低刺激模式', trend: '成長趨勢', stars: '星星',
           done: '完成', today: '今日', last7: '最近7日', last28: '最近28日' },
    zh:  { routeTitle: '今日三步', step1: '第一步・热身', step2: '第二步・重点', step3: '第三步・轻松收尾',
           pickFocus: '家长选重点', lowStim: '低刺激模式', trend: '成长趋势', stars: '星星',
           done: '完成', today: '今日', last7: '最近7天', last28: '最近28天' },
    en:  { routeTitle: "Today's 3 Steps", step1: 'Step 1 · Warm up', step2: 'Step 2 · Focus', step3: 'Step 3 · Gentle finish',
           pickFocus: 'Parent picks focus', lowStim: 'Low-stimulation mode', trend: 'Growth Trend', stars: 'Stars',
           done: 'Done', today: 'Today', last7: 'Last 7 days', last28: 'Last 28 days' }
  };

  function emptyState() {
    return {
      schemaVersion: SCHEMA_VERSION,
      createdAt: new Date().toISOString(),
      migratedFrom: null,          /* 遷移來源 key 清單，冇遷移過係 null */
      legacyStars: 0,              /* 由舊格式搬過嚟嘅星星，永遠唔刪 */
      focusAreas: [],              /* 家長揀嘅重點 area id，最多 3 個 */
      lowStim: false,
      lang: 'yue',
      completions: []              /* [{activityId, stars, at}] 統一完成記錄 */
    };
  }

  function loadState(storage) {
    try {
      var raw = storage.getItem(STORAGE_KEY);
      if (!raw) return emptyState();
      var s = JSON.parse(raw);
      var base = emptyState();
      for (var k in base) if (s[k] === undefined) s[k] = base[k];
      return s;
    } catch (e) { return emptyState(); }
  }

  function saveState(storage, state) {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
    return state;
  }

  /* 由舊資料抽星星總數：支援純數字、{stars}、{totalStars}、
     {starCount}、{activities:{id:{stars}}} 幾種常見舊格式。
     合併時 Garfield 確認 repo 實際舊 key 後，傳入 legacyKeys 即可。 */
  function extractStars(raw) {
    if (raw === null || raw === undefined) return 0;
    var n = Number(raw);
    if (!isNaN(n) && String(raw).trim() !== '' && String(raw).trim().charAt(0) !== '{') return Math.max(0, Math.floor(n));
    try {
      var o = JSON.parse(raw);
      if (typeof o === 'number') return Math.max(0, Math.floor(o));
      var direct = o.stars != null ? o.stars : (o.totalStars != null ? o.totalStars : o.starCount);
      if (direct != null) return Math.max(0, Math.floor(Number(direct) || 0));
      var sum = 0, found = false;
      var buckets = [o.activities, o.progress, o.records];
      buckets.forEach(function (b) {
        if (b && typeof b === 'object') {
          Object.keys(b).forEach(function (id) {
            var v = b[id];
            if (v && typeof v === 'object' && v.stars != null) { sum += Math.max(0, Math.floor(Number(v.stars) || 0)); found = true; }
          });
        }
      });
      return found ? sum : 0;
    } catch (e) { return 0; }
  }

  /* 星星遷移：唔見星星嘅四重保障
     1) 遷移前將所有舊 key 原文備份去 BACKUP_KEY（連時間）
     2) 新 state 用 versioned key，legacyStars 同新記錄分開存
     3) 冪等：已遷移過（migratedFrom 非 null）唔會重覆加星
     4) 舊 key 唔刪除；rollback() 可還原備份、移除新 key */
  function migrateLegacyStars(storage, legacyKeys) {
    var state = loadState(storage);
    if (state.migratedFrom) return { state: state, migrated: false, legacyStars: state.legacyStars };
    var backup = { at: new Date().toISOString(), entries: {} };
    var total = 0, used = [];
    (legacyKeys || []).forEach(function (key) {
      var raw = storage.getItem(key);
      if (raw !== null && raw !== undefined) {
        backup.entries[key] = raw;
        total += extractStars(raw);
        used.push(key);
      }
    });
    if (used.length) storage.setItem(BACKUP_KEY, JSON.stringify(backup));
    state.legacyStars = total;
    state.migratedFrom = used;
    saveState(storage, state);
    return { state: state, migrated: true, legacyStars: total, fromKeys: used };
  }

  function rollbackMigration(storage) {
    var raw = storage.getItem(BACKUP_KEY);
    if (raw) {
      var backup = JSON.parse(raw);
      Object.keys(backup.entries).forEach(function (key) {
        storage.setItem(key, backup.entries[key]);
      });
    }
    storage.removeItem(STORAGE_KEY);
    return true;
  }

  function totalStars(state) {
    var sum = state.legacyStars || 0;
    state.completions.forEach(function (c) { sum += c.stars || 0; });
    return sum;
  }

  /* 統一完成記錄：28 活動完成時都叫呢個，唔再各存各嘅 */
  function recordCompletion(storage, activityId, stars, atISO) {
    var state = loadState(storage);
    var entry = { activityId: activityId, stars: Math.max(0, Math.floor(stars || 0)),
                  at: atISO || new Date().toISOString() };
    state.completions.push(entry);
    saveState(storage, state);
    return { entry: entry, totalStars: totalStars(state) };
  }

  function setFocusAreas(storage, areaIds) {
    var state = loadState(storage);
    var valid = AREAS.map(function (a) { return a.id; });
    state.focusAreas = (areaIds || []).filter(function (id) { return valid.indexOf(id) >= 0; }).slice(0, 3);
    return saveState(storage, state);
  }

  function setLowStim(storage, on) {
    var state = loadState(storage);
    state.lowStim = !!on;
    saveState(storage, state);
    applyLowStim(state.lowStim);
    return state;
  }

  /* 低刺激模式真係生效：加 class 畀 CSS 停動畫、降飽和、放大間距；
     音效方面 set data 屬性，現有活動播聲前檢查 GrowthMap.soundAllowed() */
  function applyLowStim(on) {
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.classList.toggle('gm-low-stim', !!on);
      document.documentElement.setAttribute('data-gm-sound', on ? 'soft' : 'normal');
    }
  }
  function soundAllowed(storage) {
    return !loadState(storage).lowStim;
  }

  /* 三步路線：熱身（熟悉／平靜）→ 重點（家長揀嘅 area）→ 輕鬆收尾（獎勵／平靜）
     用日期做種子，同一日路線一致；變咗都得——任何一步可換同 area 其他活動。 */
  function seedFromDate(dateStr) {
    var h = 0;
    for (var i = 0; i < dateStr.length; i++) h = ((h << 5) - h + dateStr.charCodeAt(i)) | 0;
    return Math.abs(h);
  }
  function pick(list, seed) { return list.length ? list[seed % list.length] : null; }

  function buildRoute(state, dateStr) {
    var seed = seedFromDate(dateStr || new Date().toISOString().slice(0, 10));
    var warm = ACTIVITIES.filter(function (a) { return ['calm', 'emotion', 'sensory'].indexOf(a.area) >= 0; });
    var focusPool = state.focusAreas.length
      ? ACTIVITIES.filter(function (a) { return state.focusAreas.indexOf(a.area) >= 0; })
      : ACTIVITIES.filter(function (a) { return ['language', 'social', 'life'].indexOf(a.area) >= 0; });
    var finish = ACTIVITIES.filter(function (a) { return ['reward', 'calm'].indexOf(a.area) >= 0; });
    var step1 = pick(warm, seed);
    var step2 = pick(focusPool.filter(function (a) { return !step1 || a.id !== step1.id; }), seed >> 3);
    var step3 = pick(finish.filter(function (a) { return !step2 || a.id !== step2.id; }), seed >> 6);
    return [
      { step: 1, role: 'warmup', activity: step1 },
      { step: 2, role: 'focus',  activity: step2 },
      { step: 3, role: 'finish', activity: step3 }
    ];
  }

  /* 「變咗都得」：換一步做同 area 另一活動，唔罰、唔斷星 */
  function swapStep(route, stepNumber, seedSalt) {
    var item = route[stepNumber - 1];
    if (!item || !item.activity) return route;
    var pool = ACTIVITIES.filter(function (a) {
      return a.area === item.activity.area && a.id !== item.activity.id;
    });
    if (!pool.length) return route;
    var next = pool[(seedSalt || 0) % pool.length];
    var copy = route.slice();
    copy[stepNumber - 1] = { step: item.step, role: item.role, activity: next, swapped: true };
    return copy;
  }

  /* 趨勢：最近 N 日每日完成次數＋星星，同各活動次數 */
  function trend(state, days, todayStr) {
    var today = todayStr ? new Date(todayStr + 'T00:00:00') : new Date();
    var buckets = [];
    for (var i = days - 1; i >= 0; i--) {
      var d = new Date(today); d.setDate(d.getDate() - i);
      buckets.push({ date: d.toISOString().slice(0, 10), count: 0, stars: 0 });
    }
    var byActivity = {};
    state.completions.forEach(function (c) {
      var day = String(c.at).slice(0, 10);
      buckets.forEach(function (b) {
        if (b.date === day) { b.count++; b.stars += c.stars || 0; }
      });
      byActivity[c.activityId] = (byActivity[c.activityId] || 0) + 1;
    });
    return { days: buckets, byActivity: byActivity, totalStars: totalStars(state) };
  }

  var api = {
    STORAGE_KEY: STORAGE_KEY, BACKUP_KEY: BACKUP_KEY, SCHEMA_VERSION: SCHEMA_VERSION,
    ACTIVITIES: ACTIVITIES, AREAS: AREAS, STRINGS: STRINGS,
    emptyState: emptyState, loadState: loadState, saveState: saveState,
    extractStars: extractStars, migrateLegacyStars: migrateLegacyStars,
    rollbackMigration: rollbackMigration, totalStars: totalStars,
    recordCompletion: recordCompletion, setFocusAreas: setFocusAreas,
    setLowStim: setLowStim, applyLowStim: applyLowStim, soundAllowed: soundAllowed,
    buildRoute: buildRoute, swapStep: swapStep, trend: trend
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.GrowthMap = api;
})(typeof window !== 'undefined' ? window : globalThis);
