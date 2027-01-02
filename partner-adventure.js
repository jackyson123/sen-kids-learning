/* 《拍檔大冒險》第三期：同機兩人合作，唔競爭唔淘汰，共同星星。 */
(function () {
  'use strict';
  var KEY = 'growth-buddy-partner-adventure-v1';
  var L = {
    yue: { title: '🤝 拍檔大冒險', p: ['拍檔 1', '拍檔 2'], pick: '揀一張任務卡', find: '齊齊搵返佢', turn: '輪到', hint: '慢慢睇，唔啱唔緊要，再試下。', good: '搵到啦，你哋好合拍！', done: '冒險完成，你哋係最佳拍檔！', again: '再冒險一次', clear: '清除記錄', stars: '共同星星', games: '完成冒險', mission: '任務' },
    zh: { title: '🤝 拍档大冒险', p: ['拍档 1', '拍档 2'], pick: '选一张任务卡', find: '一起找回来', turn: '轮到', hint: '慢慢看，不对没关系，再试试。', good: '找到了，你们好合拍！', done: '冒险完成，你们是最佳拍档！', again: '再冒险一次', clear: '清除记录', stars: '共同星星', games: '完成冒险', mission: '任务' },
    en: { title: '🤝 Partner Adventure', p: ['Partner 1', 'Partner 2'], pick: 'Pick a mission card', find: 'Find it together', turn: 'Turn:', hint: 'Take your time. Try again.', good: 'Found it — great teamwork!', done: 'Adventure done — best partners!', again: 'Adventure again', clear: 'Clear records', stars: 'Team stars', games: 'Adventures done', mission: 'Mission' }
  };
  var CARDS = ['🍎','🚗','🐶','🌈','⚽','🎈','🐱','🚂','🍌','🦋','🏠','⭐'];
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || { stars: 0, games: 0 }; } catch (e) { return { stars: 0, games: 0 }; } }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function mount(el, opts) {
    if (!el) return;
    var lang = (opts && L[opts.lang]) ? opts.lang : 'yue', t = L[lang];
    var store = load(), mission = 0, phase = 'pick', target = null, msg = '';
    var TOTAL = 6;
    function picker() { return mission % 2; }
    function render() {
      var html = '<h2 style="font-size:1.6rem;margin:0 0 8px">' + t.title + '</h2>'
        + '<p style="font-size:1.2rem">⭐ ' + t.stars + '：<b>' + store.stars + '</b>　🏁 ' + t.games + '：<b>' + store.games + '</b></p>';
      if (mission >= TOTAL) {
        html += '<p style="font-size:1.5rem">🎉 ' + t.done + '</p>'
          + '<button type="button" data-pa="again" style="min-height:64px;font-size:1.3rem;padding:12px 20px;border-radius:16px;cursor:pointer">' + t.again + '</button>';
      } else {
        var who = phase === 'pick' ? picker() : 1 - picker();
        html += '<p style="font-size:1.3rem">' + t.mission + ' ' + (mission + 1) + '/' + TOTAL + '　' + t.turn + ' <b>' + t.p[who] + '</b>：' + (phase === 'pick' ? t.pick : t.find) + '</p>';
        if (phase === 'find') html += '<p style="font-size:3rem;margin:6px 0">' + target + '</p>';
        var pool = phase === 'pick' ? shuffle(CARDS).slice(0, 3)
          : shuffle([target].concat(shuffle(CARDS.filter(function (c) { return c !== target; })).slice(0, 3)));
        html += '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(96px,1fr));gap:12px">'
          + pool.map(function (c) { return '<button type="button" data-card="' + c + '" style="min-height:96px;font-size:3rem;border:3px solid #263238;border-radius:20px;background:#fff;cursor:pointer">' + c + '</button>'; }).join('')
          + '</div>';
      }
      if (msg) html += '<p style="font-size:1.25rem" role="status">' + msg + '</p>';
      html += '<p><button type="button" data-pa="clear" style="min-height:52px;font-size:1.1rem;padding:10px 16px;border-radius:14px;cursor:pointer">' + t.clear + '</button></p>';
      el.innerHTML = html;
    }
    el.addEventListener('click', function (ev) {
      var b = ev.target.closest ? ev.target.closest('button') : null;
      if (!b) return;
      if (b.getAttribute('data-pa') === 'clear') { store = { stars: 0, games: 0 }; save(store); mission = 0; phase = 'pick'; msg = ''; render(); return; }
      if (b.getAttribute('data-pa') === 'again') { mission = 0; phase = 'pick'; msg = ''; render(); return; }
      var card = b.getAttribute('data-card');
      if (!card) return;
      if (phase === 'pick') { target = card; phase = 'find'; msg = ''; render(); return; }
      if (card === target) {
        store.stars++; mission++; phase = 'pick'; msg = '⭐ ' + t.good;
        if (mission >= TOTAL) store.games++;
        save(store); render();
      } else { msg = t.hint; render(); }
    });
    render();
  }
  window.PartnerAdventure = { mount: mount };
})();
