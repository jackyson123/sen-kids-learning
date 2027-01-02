/* 《小失誤修復站》第二期：小失誤→跟次序修復→慶祝，唔扣分唔羞辱。 */
(function () {
  'use strict';
  var KEY = 'growth-buddy-mistake-repair-v1';
  var L = {
    yue: { title: '🛠️ 小失誤修復站', pick: '跟次序㩒修復步驟啦', again: '再試一個', clear: '清除記錄', done: '修復好啦，你好叻！', stars: '星星', rounds: '完成次數', hint: '唔緊要，慢慢諗：先停一停，再一步一步嚟。', good: '啱呀！', steps: ['🛑 停一停', '💛 講唔好意思', '🧹 清理／補救', '🧑‍🤝‍🧑 搵大人幫手'] },
    zh: { title: '🛠️ 小失误修复站', pick: '按顺序点修复步骤吧', again: '再试一个', clear: '清除记录', done: '修复好啦，你真棒！', stars: '星星', rounds: '完成次数', hint: '不要紧，慢慢想：先停一停，再一步一步来。', good: '对啦！', steps: ['🛑 停一停', '💛 说对不起', '🧹 清理／补救', '🧑‍🤝‍🧑 找大人帮忙'] },
    en: { title: '🛠️ Mistake Repair Station', pick: 'Tap the repair steps in order', again: 'Try another', clear: 'Clear records', done: 'All fixed. Well done!', stars: 'Stars', rounds: 'Fixed', hint: 'It is OK. Pause first, then go step by step.', good: 'That’s right!', steps: ['🛑 Pause', '💛 Say sorry', '🧹 Clean up / fix it', '🧑‍🤝‍🧑 Ask a grown-up'] }
  };
  var SCENES = [
    { icon: '🥛', text: ['唔小心倒瀉咗水。', '不小心打翻了水。', 'Oops, the water spilled.'] },
    { icon: '🧱', text: ['撞跌咗朋友嘅積木。', '撞倒了朋友的积木。', 'I knocked down my friend’s blocks.'] },
    { icon: '📚', text: ['唔記得帶功課返學。', '忘记带功课回学校。', 'I forgot my homework.'] },
    { icon: '🎨', text: ['整爛咗張畫紙。', '弄破了画纸。', 'The drawing paper tore.'] },
    { icon: '⏰', text: ['今日遲咗起身。', '今天起晚了。', 'I woke up late today.'] },
    { icon: '💬', text: ['唔小心講咗令人唔開心嘅說話。', '不小心说了让人不开心的话。', 'I said something unkind by mistake.'] }
  ];
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  function mount(el, opts) {
    if (!el) return;
    opts = opts || {};
    var lang = L[opts.lang] ? opts.lang : 'yue';
    var t = L[lang], li = lang === 'yue' ? 0 : lang === 'zh' ? 1 : 2;
    var state = load(); state.done = state.done || 0; state.stars = state.stars || 0;
    var scene, next;
    el.innerHTML = '<style>.mr-big{min-height:72px;font-size:1.25rem;font-weight:800;border:3px solid #263238;border-radius:18px;background:#fff;cursor:pointer;padding:12px;width:100%;margin:6px 0}.mr-big:disabled{opacity:.45}.mr-row{display:flex;gap:10px;flex-wrap:wrap}.mr-row button{min-height:52px;font-size:1.1rem;border-radius:14px;padding:8px 16px;cursor:pointer}.mr-msg{font-size:1.3rem;font-weight:800;min-height:2rem}.mr-scene{font-size:1.5rem;font-weight:800}</style>'
      + '<h3 style="font-size:1.6rem;margin:4px 0">' + t.title + '</h3><p class="mr-scene" data-mr="scene"></p>'
      + '<p class="mr-msg" data-mr="msg"></p><div data-mr="opts"></div><p data-mr="score"></p>'
      + '<div class="mr-row"><button data-mr="again">🔁 ' + t.again + '</button><button data-mr="clear">🧹 ' + t.clear + '</button></div>';
    var sceneEl = el.querySelector('[data-mr="scene"]'), msg = el.querySelector('[data-mr="msg"]'), optsEl = el.querySelector('[data-mr="opts"]'), score = el.querySelector('[data-mr="score"]');
    function renderScore() { score.textContent = '⭐ ' + t.stars + ': ' + state.stars + '　' + t.rounds + ': ' + state.done; }
    function start() {
      scene = SCENES[Math.floor(Math.random() * SCENES.length)]; next = 0;
      sceneEl.textContent = scene.icon + ' ' + scene.text[li];
      msg.textContent = t.pick; renderScore(); optsEl.innerHTML = '';
      shuffle([0, 1, 2, 3]).forEach(function (idx) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'mr-big'; b.textContent = t.steps[idx];
        b.onclick = function () {
          if (idx !== next) { msg.textContent = '💛 ' + t.hint; return; }
          b.disabled = true; b.textContent = '✅ ' + t.steps[idx];
          state.stars++; next++;
          if (next >= 4) { state.done++; save(state); renderScore(); msg.textContent = '🎉 ' + t.done + ' ⭐⭐⭐⭐'; }
          else { save(state); renderScore(); msg.textContent = '⭐ ' + t.good; }
        };
        optsEl.appendChild(b);
      });
    }
    el.addEventListener('click', function (ev) {
      var b = ev.target.closest ? ev.target.closest('[data-mr]') : null; if (!b) return;
      var a = b.getAttribute('data-mr');
      if (a === 'again') start();
      else if (a === 'clear') { state = { done: 0, stars: 0 }; try { localStorage.removeItem(KEY); } catch (e) {} save(state); start(); }
    });
    start();
  }
  window.MistakeRepair = { mount: mount, KEY: KEY, SCENES: SCENES };
})();
