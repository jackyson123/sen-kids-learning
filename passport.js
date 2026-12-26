/* 《我的學習護照》六欄 A4 打印，三語標題（粵／普／英）
   純 JS 產生 HTML 字串，合併時插入現有頁面即可。
   資料只存本機 localStorage（passport.v1），唔上雲、唔經 server。 */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'passport.v1';

  var FIELDS = [
    { id: 'likes',    icon: 'heart', yue: '我鍾意嘅嘢',       zh: '我喜欢的东西',     en: 'Things I Like' },
    { id: 'strengths',icon: 'star', yue: '我叻嘅嘢',         zh: '我擅长的事情',     en: "Things I'm Good At" },
    { id: 'communicate', icon: 'speech', yue: '我點同你溝通',  zh: '我怎样和你沟通',   en: 'How I Communicate' },
    { id: 'uncomfortable', icon: 'rain', yue: '咩會令我唔舒服', zh: '什么会让我不舒服', en: 'Things That Upset Me' },
    { id: 'helpMe',   icon: 'help', yue: '我唔開心時，請咁幫我', zh: '我不开心时，请这样帮我', en: 'When I Am Upset, Please…' },
    { id: 'goals',    icon: 'target', yue: '我而家學緊',       zh: '我正在学习',       en: "What I'm Learning Now" }
  ];

  var TITLES = {
    yue: { title: '我的學習護照', name: '我嘅名', note: '畀新老師／治療師／照顧者：30 秒認識我' },
    zh:  { title: '我的学习护照', name: '我的名字', note: '给新老师／治疗师／照顾者：30 秒认识我' },
    en:  { title: 'My Learning Passport', name: 'My Name', note: 'For my new teacher / therapist / carer: get to know me in 30 seconds' }
  };

  function emptyPassport() {
    var p = { name: '', lang: 'yue' };
    FIELDS.forEach(function (f) { p[f.id] = []; }); /* 每欄係揀咗嘅短句陣列 */
    return p;
  }

  function load(storage) {
    try {
      var raw = storage.getItem(STORAGE_KEY);
      if (!raw) return emptyPassport();
      var p = JSON.parse(raw), base = emptyPassport();
      for (var k in base) if (p[k] === undefined) p[k] = base[k];
      return p;
    } catch (e) { return emptyPassport(); }
  }

  function save(storage, passport) {
    storage.setItem(STORAGE_KEY, JSON.stringify(passport));
    return passport;
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* 產生 A4 一頁打印 HTML。版面尺寸由 growth-map.css 嘅
     .gm-passport 同 @page 控制：210mm × 297mm，六欄 2×3 grid。 */
  function renderHTML(passport, lang) {
    lang = TITLES[lang] ? lang : 'yue';
    var t = TITLES[lang];
    var cells = FIELDS.map(function (f) {
      var items = (passport[f.id] || []).map(function (v) {
        return '<li>' + esc(v) + '</li>';
      }).join('');
      if (!items) items = '<li class="gm-empty">—</li>';
      return '<section class="gm-passport-cell">' +
        '<h3><span class="gm-icon" aria-hidden="true">' + (global.GrowthIcons ? global.GrowthIcons.svg(f.icon, 44) : '') + '</span> ' + esc(f[lang]) + '</h3>' +
        '<ul>' + items + '</ul></section>';
    }).join('');
    return '<article class="gm-passport" lang="' + (lang === 'en' ? 'en' : 'zh-Hant') + '">' +
      '<header><h2>' + esc(t.title) + '</h2>' +
      '<p class="gm-passport-name">' + esc(t.name) + '：<strong>' + esc(passport.name || '') + '</strong></p>' +
      '<p class="gm-passport-note">' + esc(t.note) + '</p></header>' +
      '<div class="gm-passport-grid">' + cells + '</div></article>';
  }

  var api = { STORAGE_KEY: STORAGE_KEY, FIELDS: FIELDS, TITLES: TITLES,
              emptyPassport: emptyPassport, load: load, save: save, renderHTML: renderHTML };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.GrowthPassport = api;
})(typeof window !== 'undefined' ? window : globalThis);
