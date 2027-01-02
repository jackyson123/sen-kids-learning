/* 《今日有幾多電，一齊行幾遠》第一、二、三期接線 v2.9.0
   能量電池（工具）＋偏好小護照（學習護照加料，唔加活動數）＋聽一句做一步（工具區，唔加活動數，保持 28 活動一致）。
   只用各模組自己嘅新 localStorage key，現有 key 唔掂，唔上傳資料。 */
(function () {
  'use strict';
  if (window.__growthEnergyUI) return;
  window.__growthEnergyUI = true;
  var lang = 'yue';
  try { var s = localStorage.getItem('growthPhase1.lang'); if (['yue', 'zh', 'en'].indexOf(s) >= 0) lang = s; } catch (e) {}
  var L = {
    yue: { energy: '🔋 我嘅能量電池', pref: '💛 我鍾意／我唔鍾意', listen: '👂 聽一句，做一步！', chat: '💬 傾偈接龍小站', repair: '🛠️ 小失誤修復站', partner: '🤝 拍檔大冒險', sentence: '🧱 句子建築師' },
    zh: { energy: '🔋 我的能量电池', pref: '💛 我喜欢／我不喜欢', listen: '👂 听一句，做一步！', chat: '💬 聊天接龙小站', repair: '🛠️ 小失误修复站', partner: '🤝 拍档大冒险', sentence: '🧱 句子建筑师' },
    en: { energy: '🔋 My Energy Battery', pref: '💛 I like / I don’t like', listen: '👂 Listen, then do it!', chat: '💬 Chat Relay', repair: '🛠️ Mistake Repair', partner: '🤝 Partner Adventure', sentence: '🧱 Sentence Builder' }
  }[lang];

  var style = document.createElement('style');
  style.textContent = '#growthEnergy{max-width:1100px;margin:14px auto;padding:14px;box-sizing:border-box}'
    + '.ge-entries{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px}'
    + '.ge-big{min-height:96px;font-size:1.3rem;font-weight:800;border:3px solid #263238;border-radius:20px;background:#fff;cursor:pointer;padding:10px}'
    + '.ge-panel{margin-top:14px;background:#fff;border:3px solid #263238;border-radius:20px;padding:16px}'
    + '.ge-panel[hidden]{display:none}'
    + '#preference-passport button{font-size:1.15rem;min-height:52px;padding:10px 14px;margin:4px;border-radius:14px;cursor:pointer}'
    + '@media print{body>#growthEnergy{display:block!important}body>#growthEnergy>*{display:none!important}body>#growthEnergy>#ge-pref{display:block!important;border:none}}';
  document.head.appendChild(style);

  var root = document.createElement('section');
  root.id = 'growthEnergy';
  root.setAttribute('aria-label', '能量電池／偏好小護照／聽一句做一步／傾偈接龍／小失誤修復／拍檔大冒險／句子建築師');
  root.innerHTML = '<div class="ge-entries">'
    + '<button type="button" class="ge-big" data-ge="energy">' + L.energy + '</button>'
    + '<button type="button" class="ge-big" data-ge="pref">' + L.pref + '</button>'
    + '<button type="button" class="ge-big" data-ge="listen">' + L.listen + '</button>'
    + '<button type="button" class="ge-big" data-ge="chat">' + L.chat + '</button>'
    + '<button type="button" class="ge-big" data-ge="repair">' + L.repair + '</button>'
    + '<button type="button" class="ge-big" data-ge="partner">' + L.partner + '</button>'
    + '<button type="button" class="ge-big" data-ge="sentence">' + L.sentence + '</button></div>'
    + '<div class="ge-panel" id="ge-energy" hidden><div id="energy-battery-root"></div></div>'
    + '<div class="ge-panel" id="ge-pref" hidden></div>'
    + '<div class="ge-panel" id="ge-listen" hidden><div id="listen-step"></div></div>'
    + '<div class="ge-panel" id="ge-chat" hidden><div id="chat-relay"></div></div>'
    + '<div class="ge-panel" id="ge-repair" hidden><div id="mistake-repair"></div></div>'
    + '<div class="ge-panel" id="ge-partner" hidden><div id="partner-adventure"></div></div>'
    + '<div class="ge-panel" id="ge-sentence" hidden><div id="sentence-builder"></div></div>';

  var anchor = document.getElementById('growthPhase1');
  if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(root, anchor.nextSibling);
  else document.body.appendChild(root);

  var pref = document.getElementById('preference-passport');
  if (pref) document.getElementById('ge-pref').appendChild(pref);

  if (window.EnergyBattery) {
    window.EnergyBattery.init({ lang: lang === 'zh' ? 'cmn' : lang, scale: 3 });
  }
  if (window.ListenStep) {
    window.ListenStep.mount(document.getElementById('listen-step'), { lang: lang === 'zh' ? 'put' : lang });
  }

  if (window.ChatRelay) window.ChatRelay.mount(document.getElementById('chat-relay'), { lang: lang });
  if (window.MistakeRepair) window.MistakeRepair.mount(document.getElementById('mistake-repair'), { lang: lang });
  if (window.PartnerAdventure) window.PartnerAdventure.mount(document.getElementById('partner-adventure'), { lang: lang });
  if (window.SentenceBuilder) window.SentenceBuilder.mount(document.getElementById('sentence-builder'), { lang: lang });

  root.addEventListener('click', function (ev) {
    var b = ev.target.closest ? ev.target.closest('[data-ge]') : null;
    if (!b) return;
    var id = 'ge-' + b.getAttribute('data-ge');
    ['ge-energy', 'ge-pref', 'ge-listen', 'ge-chat', 'ge-repair', 'ge-partner', 'ge-sentence'].forEach(function (p) {
      document.getElementById(p).hidden = p !== id;
    });
    document.getElementById(id).scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
})();
