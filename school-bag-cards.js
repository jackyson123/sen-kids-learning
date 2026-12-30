/* 成長小夥伴：視覺行事曆「聽日返學要帶」圖卡模式。
   家長揀物品 -> 小朋友大圖卡逐樣勾住執書包。
   只用新 key growth-buddy-schoolbag-v1，唔改現有功能同存檔 key，唔上傳任何資料。 */
(function () {
  'use strict';
  if (window.__schoolBagCards) return;
  window.__schoolBagCards = true;

  var KEY = 'growth-buddy-schoolbag-v1';
  var S = window.localStorage;

  var ITEMS = [
    { id: 'homework-bag', icon: '🎒', yue: '功課袋', zh: '功課袋', en: 'Homework bag' },
    { id: 'handbook', icon: '📒', yue: '手冊', zh: '手冊', en: 'School handbook' },
    { id: 'homework', icon: '📝', yue: '功課', zh: '功課', en: 'Homework' },
    { id: 'water', icon: '💧', yue: '水樽', zh: '水樽', en: 'Water bottle' },
    { id: 'pe-uniform', icon: '👕', yue: '體育服', zh: '體育服', en: 'PE uniform' },
    { id: 'uniform', icon: '🧥', yue: '校服', zh: '校服', en: 'School uniform' },
    { id: 'book', icon: '📚', yue: '圖書', zh: '圖書', en: 'Library book' },
    { id: 'instrument', icon: '🎵', yue: '樂器', zh: '樂器', en: 'Instrument' },
    { id: 'reply-slip', icon: '✉️', yue: '回條', zh: '回條', en: 'Reply slip' },
    { id: 'fee-envelope', icon: '🧧', yue: '交費封', zh: '交費封', en: 'Fee envelope' },
    { id: 'umbrella', icon: '☂️', yue: '雨傘', zh: '雨傘', en: 'Umbrella' },
    { id: 'towel', icon: '🧺', yue: '毛巾', zh: '毛巾', en: 'Towel' },
    { id: 'lunchbox', icon: '🍱', yue: '飯盒', zh: '飯盒', en: 'Lunch box' },
    { id: 'stationery', icon: '✏️', yue: '文具', zh: '文具', en: 'Stationery' },
    { id: 'tissue', icon: '🧻', yue: '紙巾', zh: '紙巾', en: 'Tissues' },
    { id: 'shoes', icon: '👟', yue: '波鞋', zh: '波鞋', en: 'Sports shoes' }
  ];
  var BY_ID = {};
  ITEMS.forEach(function (it) { BY_ID[it.id] = it; });

  var lang = 'yue';
  try {
    var savedLang = S.getItem('growthPhase1.lang');
    if (['yue', 'zh', 'en'].indexOf(savedLang) >= 0) lang = savedLang;
  } catch (e) {}

  var L = {
    yue: { title: '🎒 聽日返學要帶', parent: '家長揀：聽日要帶咩？㩒圖卡揀好', child: '小朋友執書包：逐樣放入書包，㩒一下打勾 ✓', empty: '家長未揀物品，喺上面㩒圖卡揀啦。', done: '🎉 執好晒喇！書包準備好，聽日返學啦！', progress: '已執', resetTicks: '重新執過', resetAll: '清除全部', confirmReset: '清除家長揀好嘅物品同打勾？', listen: '聽一聽' },
    zh: { title: '🎒 明天上學要帶', parent: '家長選：明天要帶什麼？按圖卡選好', child: '小朋友收拾書包：逐樣放入書包，按一下打勾 ✓', empty: '家長還未選物品，在上面按圖卡選吧。', done: '🎉 收拾好了！書包準備好，明天上學啦！', progress: '已收拾', resetTicks: '重新收拾', resetAll: '清除全部', confirmReset: '清除家長選好的物品和打勾？', listen: '聽一聽' },
    en: { title: '🎒 Pack for school tomorrow', parent: 'Parent picks: tap cards to choose what to bring', child: 'Pack your bag: put each item in, then tap to tick ✓', empty: 'No items picked yet. Tap cards above to choose.', done: '🎉 All packed! Your school bag is ready!', progress: 'Packed', resetTicks: 'Pack again', resetAll: 'Clear all', confirmReset: 'Clear picked items and ticks?', listen: 'Listen' }
  };
  function t() { return L[lang] || L.yue; }
  function nm(it) { return it[lang] || it.yue; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function load() {
    try {
      var d = JSON.parse(S.getItem(KEY) || '{}');
      return {
        selected: Array.isArray(d.selected) ? d.selected.filter(function (id) { return BY_ID[id]; }) : [],
        ticked: Array.isArray(d.ticked) ? d.ticked.filter(function (id) { return BY_ID[id]; }) : []
      };
    } catch (e) { return { selected: [], ticked: [] }; }
  }
  function save(state) { try { S.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  var state = load();

  function speak(text) {
    try {
      if (typeof window.speak === 'function') { window.speak(text); return; }
      if (typeof window.speakText === 'function') { window.speakText(text); return; }
      if (!window.speechSynthesis) return;
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = lang === 'en' ? 'en-US' : (lang === 'zh' ? 'zh-HK' : 'yue-Hant-HK');
      u.rate = 0.9;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  var style = document.createElement('style');
  style.textContent =
    '#schoolBagCards{max-width:1100px;margin:14px auto;padding:14px;box-sizing:border-box;background:#fff;border:3px solid #263238;border-radius:20px}' +
    '#schoolBagCards h3{font-size:1.4rem;margin:6px 0 10px}' +
    '.sbc-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:12px;margin:10px 0}' +
    '.sbc-card{min-height:120px;font-size:1.2rem;font-weight:800;border:3px solid #263238;border-radius:20px;background:#fff;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:10px}' +
    '.sbc-card .sbc-icon{font-size:3rem;line-height:1}' +
    '.sbc-card[aria-pressed="true"]{background:#c8e6c9}' +
    '.sbc-child .sbc-card{min-height:150px;font-size:1.4rem}' +
    '.sbc-child .sbc-icon{font-size:4rem}' +
    '.sbc-card.sbc-ticked{background:#c8e6c9;opacity:.75}' +
    '.sbc-card.sbc-ticked .sbc-label{text-decoration:line-through}' +
    '.sbc-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:12px 0}' +
    '.sbc-chip{min-height:56px;font-size:1.1rem;font-weight:700;border:2px solid #263238;border-radius:999px;background:#fff;padding:8px 18px;cursor:pointer}' +
    '.sbc-progress{font-size:1.3rem;font-weight:800}' +
    '.sbc-done{font-size:1.6rem;font-weight:900;text-align:center;padding:16px;background:#fff8e1;border:3px dashed #f9a825;border-radius:20px}' +
    '@media (prefers-reduced-motion: reduce){#schoolBagCards *{animation:none!important;transition:none!important}}';
  document.head.appendChild(style);

  var root = document.createElement('section');
  root.id = 'schoolBagCards';
  root.setAttribute('aria-label', '聽日返學要帶圖卡');

  function render() {
    var selected = state.selected;
    var tickedCount = selected.filter(function (id) { return state.ticked.indexOf(id) >= 0; }).length;
    var allDone = selected.length > 0 && tickedCount === selected.length;
    var h = '<h3>' + esc(t().title) + '</h3>';
    h += '<p style="font-size:1.15rem;font-weight:700">' + esc(t().parent) + '</p><div class="sbc-grid">';
    ITEMS.forEach(function (it) {
      var sel = selected.indexOf(it.id) >= 0;
      h += '<button type="button" class="sbc-card" data-pick="' + it.id + '" aria-pressed="' + sel + '">' +
        '<span class="sbc-icon" aria-hidden="true">' + it.icon + '</span><span class="sbc-label">' + esc(nm(it)) + '</span>' +
        (sel ? '<span aria-hidden="true">✓</span>' : '') + '</button>';
    });
    h += '</div><p style="font-size:1.15rem;font-weight:700">' + esc(t().child) + '</p>';
    if (!selected.length) {
      h += '<p>' + esc(t().empty) + '</p>';
    } else {
      h += '<div class="sbc-row"><span class="sbc-progress" role="status">' + esc(t().progress) + ' ' + tickedCount + ' / ' + selected.length + '</span></div>';
      h += '<div class="sbc-grid sbc-child">';
      selected.forEach(function (id) {
        var it = BY_ID[id];
        var ticked = state.ticked.indexOf(id) >= 0;
        h += '<button type="button" class="sbc-card' + (ticked ? ' sbc-ticked' : '') + '" data-tick="' + id + '" aria-pressed="' + ticked + '">' +
          '<span class="sbc-icon" aria-hidden="true">' + it.icon + '</span><span class="sbc-label">' + esc(nm(it)) + '</span>' +
          '<span aria-hidden="true">' + (ticked ? '✅' : '⬜') + '</span></button>';
      });
      h += '</div>';
      if (allDone) h += '<div class="sbc-done" role="status">' + esc(t().done) + '</div>';
    }
    h += '<div class="sbc-row">' +
      '<button type="button" class="sbc-chip" id="sbc-listen">🔊 ' + esc(t().listen) + '</button>' +
      '<button type="button" class="sbc-chip" id="sbc-reset-ticks">↺ ' + esc(t().resetTicks) + '</button>' +
      '<button type="button" class="sbc-chip" id="sbc-reset-all">🗑 ' + esc(t().resetAll) + '</button></div>';
    root.innerHTML = h;

    root.querySelectorAll('[data-pick]').forEach(function (btn) {
      btn.onclick = function () {
        var id = btn.getAttribute('data-pick');
        var i = state.selected.indexOf(id);
        if (i >= 0) {
          state.selected.splice(i, 1);
          state.ticked = state.ticked.filter(function (x) { return x !== id; });
        } else {
          state.selected.push(id);
          speak(nm(BY_ID[id]));
        }
        save(state); render();
      };
    });
    root.querySelectorAll('[data-tick]').forEach(function (btn) {
      btn.onclick = function () {
        var id = btn.getAttribute('data-tick');
        var i = state.ticked.indexOf(id);
        if (i >= 0) state.ticked.splice(i, 1);
        else { state.ticked.push(id); speak(nm(BY_ID[id])); }
        save(state); render();
        var doneNow = state.selected.length > 0 && state.selected.every(function (x) { return state.ticked.indexOf(x) >= 0; });
        if (doneNow) speak(t().done);
      };
    });
    var listen = root.querySelector('#sbc-listen');
    if (listen) listen.onclick = function () {
      var names = state.selected.map(function (id) { return nm(BY_ID[id]); });
      speak(names.length ? t().title + '：' + names.join('、') : t().empty);
    };
    var rt = root.querySelector('#sbc-reset-ticks');
    if (rt) rt.onclick = function () { state.ticked = []; save(state); render(); };
    var ra = root.querySelector('#sbc-reset-all');
    if (ra) ra.onclick = function () {
      if (window.confirm && !window.confirm(t().confirmReset)) return;
      state = { selected: [], ticked: [] };
      try { S.removeItem(KEY); } catch (e) {}
      render();
    };
  }

  function mount() {
    if (document.getElementById('schoolBagCards')) return;
    var headings = document.querySelectorAll('h1,h2,h3');
    var anchor = null;
    for (var i = 0; i < headings.length; i++) {
      if (/視覺行事曆|Visual Calendar/i.test(headings[i].textContent || '')) { anchor = headings[i]; break; }
    }
    if (anchor && anchor.parentNode) {
      anchor.parentNode.insertBefore(root, anchor.nextSibling);
    } else {
      (document.querySelector('main') || document.body).appendChild(root);
    }
    render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();

  /* 畀測試／整合用嘅細 API，唔影響現有功能 */
  window.SchoolBagCards = { KEY: KEY, ITEMS: ITEMS, load: load, render: render };
})();
