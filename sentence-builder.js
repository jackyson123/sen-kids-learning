/* 《句子建築師》第三期：圖卡詞語砌句子，主語＋動作＋物件，揀錯溫和提示。 */
(function () {
  'use strict';
  var KEY = 'growth-buddy-sentence-builder-v1';
  var L = {
    yue: { title: '🧱 句子建築師', easy: '簡單', hard: '挑戰', hint: '慢慢諗，睇下幅圖，再試下。', good: '砌好啦，好叻！', again: '砌下一句', clear: '清除記錄', stars: '星星', speak: '🔊 聽一次', slots: ['邊個', '做咩', '咩嘢'] },
    zh: { title: '🧱 句子建筑师', easy: '简单', hard: '挑战', hint: '慢慢想，看看图，再试试。', good: '砌好了，真棒！', again: '砌下一句', clear: '清除记录', stars: '星星', speak: '🔊 听一次', slots: ['谁', '做什么', '什么'] },
    en: { title: '🧱 Sentence Builder', easy: 'Easy', hard: 'Challenge', hint: 'Take your time. Look at the picture.', good: 'You built it — great!', again: 'Next sentence', clear: 'Clear records', stars: 'Stars', speak: '🔊 Listen', slots: ['Who', 'Does what', 'What'] }
  };
  /* [icon, yue, zh, en] 原創詞卡 */
  var SUBJ = [['🐱','小貓','小猫','The cat'],['🐶','小狗','小狗','The dog'],['👧','妹妹','妹妹','The girl'],['👦','弟弟','弟弟','The boy'],['🐰','兔仔','兔子','The rabbit'],['🐦','小鳥','小鸟','The bird']];
  var VERB = [['🍽️','食','吃','eats'],['👀','睇','看','sees'],['🤲','拎','拿','holds'],['❤️','鍾意','喜欢','likes'],['🎨','畫','画','draws'],['🧸','玩','玩','plays with']];
  var OBJ = [['🍎','蘋果','苹果','an apple'],['⚽','波','球','a ball'],['📖','圖書','图书','a book'],['🎈','氣球','气球','a balloon'],['🍌','香蕉','香蕉','a banana'],['🚗','玩具車','玩具车','a toy car']];
  var SCENES = [[0,0,0],[1,3,1],[2,4,2],[3,2,3],[4,0,4],[5,1,5],[0,3,2],[2,5,1]];
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || { stars: 0, hard: false }; } catch (e) { return { stars: 0, hard: false }; } }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function mount(el, opts) {
    if (!el) return;
    var lang = (opts && L[opts.lang]) ? opts.lang : 'yue', li = lang === 'yue' ? 1 : lang === 'zh' ? 2 : 3, t = L[lang];
    var store = load(), scene = 0, slot = 0, msg = '', done = false;
    function parts() { var s = SCENES[scene % SCENES.length]; return [SUBJ[s[0]], VERB[s[1]], OBJ[s[2]]]; }
    function startSlot() { return store.hard ? 0 : 1; }
    slot = startSlot();
    function sentence() { return parts().map(function (p) { return p[li]; }).join(lang === 'en' ? ' ' : ''); }
    function speak() {
      try {
        var u = new SpeechSynthesisUtterance(sentence());
        u.lang = lang === 'yue' ? 'zh-HK' : lang === 'zh' ? 'zh-CN' : 'en-US';
        speechSynthesis.cancel(); speechSynthesis.speak(u);
      } catch (e) {}
    }
    function render() {
      var p = parts();
      var html = '<h2 style="font-size:1.6rem;margin:0 0 8px">' + t.title + '</h2>'
        + '<p style="font-size:1.2rem">⭐ ' + t.stars + '：<b>' + store.stars + '</b>　'
        + '<button type="button" data-sb="easy" style="min-height:52px;font-size:1.1rem;padding:8px 16px;border-radius:14px;cursor:pointer;' + (!store.hard ? 'font-weight:800;border:3px solid #263238' : '') + '">' + t.easy + '</button> '
        + '<button type="button" data-sb="hard" style="min-height:52px;font-size:1.1rem;padding:8px 16px;border-radius:14px;cursor:pointer;' + (store.hard ? 'font-weight:800;border:3px solid #263238' : '') + '">' + t.hard + '</button></p>'
        + '<p style="font-size:3.2rem;margin:8px 0">' + p[0][0] + ' ' + p[1][0] + ' ' + p[2][0] + '</p>'
        + '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px">'
        + p.map(function (part, i) {
            var filled = done || i < slot || (!store.hard && i === 0);
            return '<div style="min-height:84px;border:3px ' + (i === slot && !done ? 'solid #1565c0' : 'dashed #90a4ae') + ';border-radius:16px;padding:8px;text-align:center;background:#fff">'
              + '<div style="font-size:1rem">' + t.slots[i] + '</div>'
              + (filled ? '<div style="font-size:2rem">' + part[0] + '</div><div style="font-size:1.25rem;font-weight:700">' + part[li] + '</div>' : '<div style="font-size:2rem">？</div>')
              + '</div>';
          }).join('') + '</div>';
      if (done) {
        html += '<p style="font-size:1.6rem">🎉 ' + t.good + '<br><b>' + sentence() + '</b></p>'
          + '<button type="button" data-sb="speak" style="min-height:60px;font-size:1.25rem;padding:10px 18px;border-radius:16px;cursor:pointer">' + t.speak + '</button> '
          + '<button type="button" data-sb="again" style="min-height:60px;font-size:1.25rem;padding:10px 18px;border-radius:16px;cursor:pointer">' + t.again + '</button>';
      } else {
        var bank = [SUBJ, VERB, OBJ][slot], answer = p[slot];
        var opts3 = shuffle([answer].concat(shuffle(bank.filter(function (x) { return x !== answer; })).slice(0, 2)));
        html += '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:12px;margin-top:14px">'
          + opts3.map(function (o) { return '<button type="button" data-word="' + o[li] + '" style="min-height:96px;font-size:1.3rem;border:3px solid #263238;border-radius:20px;background:#fff;cursor:pointer"><span style="font-size:2.4rem">' + o[0] + '</span><br>' + o[li] + '</button>'; }).join('')
          + '</div>';
      }
      if (msg) html += '<p style="font-size:1.25rem" role="status">' + msg + '</p>';
      html += '<p><button type="button" data-sb="clear" style="min-height:52px;font-size:1.1rem;padding:10px 16px;border-radius:14px;cursor:pointer">' + t.clear + '</button></p>';
      el.innerHTML = html;
    }
    el.addEventListener('click', function (ev) {
      var b = ev.target.closest ? ev.target.closest('button') : null;
      if (!b) return;
      var act = b.getAttribute('data-sb');
      if (act === 'clear') { store = { stars: 0, hard: store.hard }; save(store); msg = ''; render(); return; }
      if (act === 'easy' || act === 'hard') { store.hard = act === 'hard'; save(store); slot = startSlot(); done = false; msg = ''; render(); return; }
      if (act === 'speak') { speak(); return; }
      if (act === 'again') { scene++; slot = startSlot(); done = false; msg = ''; render(); return; }
      var word = b.getAttribute('data-word');
      if (!word || done) return;
      if (word === parts()[slot][li]) {
        slot++; msg = '';
        if (slot >= 3) { done = true; store.stars++; save(store); render(); speak(); return; }
        render();
      } else { msg = t.hint; render(); }
    });
    render();
  }
  window.SentenceBuilder = { mount: mount };
})();
