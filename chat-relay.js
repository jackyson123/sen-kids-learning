/* 《傾偈接龍小站》第二期：輪流圖卡開場白→回應→追問，唔打字、唔扣分。 */
(function () {
  'use strict';
  var KEY = 'growth-buddy-chat-relay-v1';
  var L = {
    yue: { title: '💬 傾偈接龍小站', turn: '輪到', player: '小朋友', players: '人數', easy: '簡單', hard: '挑戰', again: '再傾一輪', clear: '清除記錄', done: '傾完啦，好叻！', stars: '星星', rounds: '完成輪數', speak: '🔊 聽一次', hint: '慢慢揀，揀同朋友傾偈嘅說話啦。', good: '好呀！', stages: ['開場白', '回應', '追問'] },
    zh: { title: '💬 聊天接龙小站', turn: '轮到', player: '小朋友', players: '人数', easy: '简单', hard: '挑战', again: '再聊一轮', clear: '清除记录', done: '聊完啦，真棒！', stars: '星星', rounds: '完成轮数', speak: '🔊 听一次', hint: '慢慢选，选和朋友聊天的话吧。', good: '好呀！', stages: ['开场白', '回应', '追问'] },
    en: { title: '💬 Chat Relay', turn: 'Turn:', player: 'Player', players: 'Players', easy: 'Easy', hard: 'Challenge', again: 'Chat again', clear: 'Clear records', done: 'Great chatting!', stars: 'Stars', rounds: 'Rounds done', speak: '🔊 Listen', hint: 'Take your time. Pick a friendly chat line.', good: 'Great!', stages: ['Start', 'Reply', 'Ask more'] }
  };
  var TOPICS = [
    { icon: '🧸', lines: [['我有架新玩具車！', '我有一辆新玩具车！', 'I have a new toy car!'], ['哇，咩顏色㗎？', '哇，什么颜色的？', 'Wow, what colour is it?'], ['你鍾意同邊個一齊玩？', '你喜欢和谁一起玩？', 'Who do you like playing with?']] },
    { icon: '🌳', lines: [['今日公園好舒服。', '今天公园很舒服。', 'The park feels nice today.'], ['係呀，有好多樹。', '是呀，有很多树。', 'Yes, there are many trees.'], ['你想玩滑梯定鞦韆？', '你想玩滑梯还是秋千？', 'Slide or swing?']] },
    { icon: '🍎', lines: [['我鍾意食蘋果。', '我喜欢吃苹果。', 'I like apples.'], ['蘋果脆脆哋，好好味。', '苹果脆脆的，很好吃。', 'Apples are crunchy and yummy.'], ['你仲鍾意食咩生果？', '你还喜欢吃什么水果？', 'What other fruit do you like?']] },
    { icon: '🏫', lines: [['今日學校畫咗畫。', '今天学校画了画。', 'We drew pictures at school today.'], ['你畫咗啲咩呀？', '你画了什么呀？', 'What did you draw?'], ['下次可唔可以一齊畫？', '下次可以一起画吗？', 'Can we draw together next time?']] },
    { icon: '☀️', lines: [['今日天氣好好！', '今天天气很好！', 'The weather is lovely today!'], ['係呀，太陽暖笠笠。', '是呀，太阳暖暖的。', 'Yes, the sun is warm.'], ['你想去邊度玩？', '你想去哪里玩？', 'Where do you want to play?']] },
    { icon: '🐶', lines: [['我見到一隻小狗。', '我看到一只小狗。', 'I saw a little dog.'], ['小狗係咪好得意？', '小狗是不是很可爱？', 'Was the puppy cute?'], ['你鍾意咩動物？', '你喜欢什么动物？', 'What animal do you like?']] }
  ];
  var WRONG = [['（望住地下）', '（看着地上）', '(look at the floor)'], ['我唔講嘢。', '我不说话。', 'I will not talk.'], ['（行開）', '（走开）', '(walk away)'], ['唔知呀。', '不知道呀。', 'I don’t know.']];
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  function mount(el, opts) {
    if (!el) return;
    opts = opts || {};
    var lang = L[opts.lang] ? opts.lang : 'yue';
    var t = L[lang], li = lang === 'yue' ? 0 : lang === 'zh' ? 1 : 2;
    var state = load(); state.done = state.done || 0; state.stars = state.stars || 0;
    var players = state.players === 3 ? 3 : 2, hard = !!state.hard;
    var topic, stage, turn;
    el.innerHTML = '<style>.cr-card{font-family:inherit}.cr-big{min-height:72px;font-size:1.25rem;font-weight:800;border:3px solid #263238;border-radius:18px;background:#fff;cursor:pointer;padding:12px;width:100%;margin:6px 0}.cr-row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}.cr-row button{min-height:52px;font-size:1.1rem;border-radius:14px;padding:8px 16px;cursor:pointer}.cr-on{background:#ffe082!important}.cr-msg{font-size:1.3rem;font-weight:800;min-height:2rem}</style>'
      + '<div class="cr-card"><h3 style="font-size:1.6rem;margin:4px 0">' + t.title + '</h3>'
      + '<div class="cr-row"><span>' + t.players + ':</span><button data-cr="p2">2</button><button data-cr="p3">3</button>'
      + '<button data-cr="easy">' + t.easy + '</button><button data-cr="hard">' + t.hard + '</button>'
      + '<button data-cr="speak">' + t.speak + '</button></div>'
      + '<p class="cr-msg" data-cr="msg"></p><div data-cr="opts"></div>'
      + '<p data-cr="score"></p><div class="cr-row"><button data-cr="again">🔁 ' + t.again + '</button><button data-cr="clear">🧹 ' + t.clear + '</button></div></div>';
    var msg = el.querySelector('[data-cr="msg"]'), optsEl = el.querySelector('[data-cr="opts"]'), score = el.querySelector('[data-cr="score"]');
    function speak(text) { try { var u = new SpeechSynthesisUtterance(text); u.lang = lang === 'yue' ? 'zh-HK' : lang === 'zh' ? 'zh-CN' : 'en-US'; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {} }
    function renderScore() { score.textContent = '⭐ ' + t.stars + ': ' + state.stars + '　' + t.rounds + ': ' + state.done; }
    function mark() { el.querySelector('[data-cr="p2"]').className = players === 2 ? 'cr-on' : ''; el.querySelector('[data-cr="p3"]').className = players === 3 ? 'cr-on' : ''; el.querySelector('[data-cr="easy"]').className = !hard ? 'cr-on' : ''; el.querySelector('[data-cr="hard"]').className = hard ? 'cr-on' : ''; }
    function start() {
      topic = TOPICS[Math.floor(Math.random() * TOPICS.length)]; stage = 0; turn = 0; mark(); renderScore(); render();
    }
    function render() {
      msg.textContent = topic.icon + ' ' + t.turn + ' ' + t.player + ' ' + (turn + 1) + ' · ' + t.stages[stage];
      var correct = topic.lines[stage][li];
      var wrongs = shuffle(WRONG).slice(0, hard ? 3 : 2).map(function (w) { return w[li]; });
      optsEl.innerHTML = '';
      shuffle([correct].concat(wrongs)).forEach(function (text) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'cr-big'; b.textContent = text;
        b.onclick = function () {
          if (text !== correct) { msg.textContent = '💛 ' + t.hint; return; }
          state.stars++; save(state); renderScore(); speak(correct);
          stage++; turn = (turn + 1) % players;
          if (stage >= 3) { state.done++; save(state); renderScore(); msg.textContent = '🎉 ' + t.done + ' ⭐⭐⭐'; optsEl.innerHTML = ''; return; }
          msg.textContent = '⭐ ' + t.good; setTimeout(render, 450);
        };
        optsEl.appendChild(b);
      });
    }
    el.addEventListener('click', function (ev) {
      var b = ev.target.closest ? ev.target.closest('[data-cr]') : null; if (!b) return;
      var a = b.getAttribute('data-cr');
      if (a === 'p2' || a === 'p3') { players = a === 'p3' ? 3 : 2; state.players = players; save(state); start(); }
      else if (a === 'easy' || a === 'hard') { hard = a === 'hard'; state.hard = hard; save(state); start(); }
      else if (a === 'again') start();
      else if (a === 'speak') speak(topic.lines[Math.min(stage, 2)][li]);
      else if (a === 'clear') { state = { done: 0, stars: 0, players: players, hard: hard }; try { localStorage.removeItem(KEY); } catch (e) {} save(state); start(); }
    });
    start();
  }
  window.ChatRelay = { mount: mount, KEY: KEY, TOPICS: TOPICS };
})();
