/* 《聽一句，做一步！》第一期獨立模組
   整合：<div id="listen-step"></div>
         <script src="listen-step.js"></script>
         ListenStep.mount(document.getElementById('listen-step'));
   無外部資源；進度只存本機 localStorage（versioned key，可清除）。
   朗讀用瀏覽器 speechSynthesis，視乎裝置；冇聲都保留文字同圖像可玩。 */
(function (global) {
  "use strict";
  var KEY = "listen-step-progress-v1";

  // 內置原創指示句：粵／普／英；圖示用 emoji 原創組合，唔用未授權圖。
  var ITEMS = {
    cup:   { icon: "🥤", yue: "紅色杯",   put: "紅色杯子", en: "the red cup" },
    spoon: { icon: "🥄", yue: "匙羹",     put: "勺子",     en: "the spoon" },
    bowl:  { icon: "🥣", yue: "碗",       put: "碗",       en: "the bowl" },
    book:  { icon: "📖", yue: "書",       put: "書",       en: "the book" },
    ball:  { icon: "⚽", yue: "波",       put: "球",       en: "the ball" },
    apple: { icon: "🍎", yue: "蘋果",     put: "蘋果",     en: "the apple" },
    shoes: { icon: "👟", yue: "鞋",       put: "鞋子",     en: "the shoes" },
    bag:   { icon: "🎒", yue: "書包",     put: "書包",     en: "the school bag" },
    clap:  { icon: "👏", yue: "拍手",     put: "拍手",     en: "clap your hands" },
    head:  { icon: "🙆", yue: "摸頭",     put: "摸頭",     en: "touch your head" },
    jump:  { icon: "🦘", yue: "跳一下",   put: "跳一下",   en: "jump once" },
    wave:  { icon: "👋", yue: "揮手",     put: "揮手",     en: "wave your hand" }
  };
  var KEYS = Object.keys(ITEMS);

  function sentence(lang, seq) {
    var names = seq.map(function (k) { return ITEMS[k][lang]; });
    if (lang === "en") {
      return seq.length === 1 ? "Please find " + names[0] + "."
                              : "First " + names[0] + ", then " + names[1] + ".";
    }
    if (seq.length === 1) {
      var verb = (seq[0] === "clap" || seq[0] === "head" || seq[0] === "jump" || seq[0] === "wave") ? "請" : "拎起";
      return verb + names[0] + "。";
    }
    var acts = ["clap", "head", "jump", "wave"];
    var p = seq.map(function (k, i) { return acts.indexOf(k) >= 0 ? names[i] : "拎" + names[i]; });
    return "先" + p[0] + "，再" + p[1] + "。";
  }

  function shuffle(a, rand) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor((rand || Math.random)() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  // 純邏輯（可獨立測試）：生成一題
  function makeQuestion(level, rand) {
    rand = rand || Math.random;
    var pool = shuffle(KEYS, rand);
    var seq = level >= 2 ? pool.slice(0, 2) : pool.slice(0, 1);
    var distractors = pool.slice(seq.length, seq.length + 2);
    var choices = shuffle(seq.concat(distractors), rand);
    return { level: level >= 2 ? 2 : 1, seq: seq, choices: choices };
  }

  // 純邏輯：檢查㩒卡，step 係已完成步數；回傳 {ok, done, nextStep}
  function checkPick(question, step, key) {
    if (key === question.seq[step]) {
      var next = step + 1;
      return { ok: true, done: next >= question.seq.length, nextStep: next };
    }
    return { ok: false, done: false, nextStep: step };
  }

  function loadProgress(storage) {
    try { return JSON.parse(storage.getItem(KEY)) || { done: 0, stars: 0 }; }
    catch (e) { return { done: 0, stars: 0 }; }
  }
  function saveProgress(storage, p) {
    try { storage.setItem(KEY, JSON.stringify(p)); } catch (e) {}
  }

  function speak(text, lang) {
    try {
      if (!global.speechSynthesis) return false;
      var u = new SpeechSynthesisUtterance(text);
      u.lang = lang === "en" ? "en-US" : (lang === "put" ? "zh-CN" : "zh-HK");
      u.rate = 0.85;
      global.speechSynthesis.cancel();
      global.speechSynthesis.speak(u);
      return true;
    } catch (e) { return false; }
  }

  function mount(el, opts) {
    opts = opts || {};
    var storage = opts.storage || global.localStorage;
    var lang = opts.lang || "yue";
    var level = 1, question = null, step = 0, progress = loadProgress(storage);

    el.innerHTML =
      '<div style="font-family:system-ui,sans-serif;max-width:560px;margin:auto">' +
      '<h2 style="font-size:26px">👂 聽一句，做一步！</h2>' +
      '<p id="ls-sentence" style="font-size:24px;min-height:36px"></p>' +
      '<div id="ls-cards" style="display:flex;gap:12px;flex-wrap:wrap"></div>' +
      '<p id="ls-msg" role="status" style="font-size:20px;min-height:30px"></p>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
      '<button id="ls-replay" style="min-height:52px;font-size:18px">🔊 再聽一次</button>' +
      '<button id="ls-next" style="min-height:52px;font-size:18px">➡️ 下一題</button>' +
      '<button id="ls-level" style="min-height:52px;font-size:18px"></button>' +
      '<button id="ls-lang" style="min-height:52px;font-size:18px"></button>' +
      '<button id="ls-clear" style="min-height:52px;font-size:18px">🗑️ 清除進度</button>' +
      '</div><p id="ls-progress"></p></div>';

    var $ = function (id) { return el.querySelector("#" + id); };

    function labels() {
      $("ls-level").textContent = level === 1 ? "難度：一步（家長㩒轉兩步）" : "難度：兩步（家長㩒轉一步）";
      $("ls-lang").textContent = "語言：" + (lang === "yue" ? "粵語" : lang === "put" ? "普通話" : "English");
      $("ls-progress").textContent = "⭐ " + progress.stars + "　完成 " + progress.done + " 題（只存本機）";
    }
    function newQuestion() {
      question = makeQuestion(level); step = 0;
      var text = sentence(lang, question.seq);
      $("ls-sentence").textContent = text;
      $("ls-msg").textContent = level === 2 ? "聽清楚，先後次序㩒兩張卡。" : "聽清楚，㩒啱嗰張卡。";
      var box = $("ls-cards"); box.innerHTML = "";
      question.choices.forEach(function (k) {
        var b = document.createElement("button");
        b.style.cssText = "min-width:104px;min-height:104px;font-size:52px;border-radius:16px";
        b.textContent = ITEMS[k].icon;
        b.setAttribute("aria-label", ITEMS[k][lang]);
        b.onclick = function () { pick(k, b); };
        box.appendChild(b);
      });
      labels(); speak(text, lang);
    }
    function pick(k, btn) {
      var r = checkPick(question, step, k);
      if (!r.ok) {
        // 溫和提示，唔扣分、唔限時
        $("ls-msg").textContent = "唔緊要，再聽一次啦 🙂";
        speak(sentence(lang, question.seq), lang);
        return;
      }
      step = r.nextStep; btn.disabled = true; btn.style.outline = "4px solid #2e8b57";
      if (r.done) {
        progress.done++; progress.stars++; saveProgress(storage, progress);
        $("ls-msg").textContent = "做得好！⭐";
        labels();
      } else {
        $("ls-msg").textContent = "啱咗第一步，仲有一步！";
      }
    }
    $("ls-replay").onclick = function () { speak(sentence(lang, question.seq), lang); };
    $("ls-next").onclick = newQuestion;
    $("ls-level").onclick = function () { level = level === 1 ? 2 : 1; newQuestion(); };
    $("ls-lang").onclick = function () {
      lang = lang === "yue" ? "put" : lang === "put" ? "en" : "yue"; newQuestion();
    };
    $("ls-clear").onclick = function () {
      progress = { done: 0, stars: 0 };
      try { storage.removeItem(KEY); } catch (e) {}
      labels(); $("ls-msg").textContent = "進度已清除。";
    };
    newQuestion();
    return { newQuestion: newQuestion };
  }

  var api = { mount: mount, makeQuestion: makeQuestion, checkPick: checkPick,
              sentence: sentence, loadProgress: loadProgress, saveProgress: saveProgress, KEY: KEY };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.ListenStep = api;
})(typeof window !== "undefined" ? window : globalThis);
