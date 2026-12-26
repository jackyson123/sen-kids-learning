/* 《唔舒服邊度痛》三步＋練習＋摘要卡
   私隱設計：摘要卡預設唔保存——全程只喺記憶體，
   呢個模組預設唔寫任何 localStorage。
   只有家長明確㩒「保存」兼確認，先至寫入 painSummary.v1。 */
(function (global) {
  'use strict';

  var SAVE_KEY = 'painSummary.v1';

  var BODY_PARTS = [
    { id: 'head',   icon: 'head', yue: '頭',   zh: '头',   en: 'Head' },
    { id: 'ear',    icon: 'ear', yue: '耳仔', zh: '耳朵', en: 'Ear' },
    { id: 'throat', icon: 'throat', yue: '喉嚨', zh: '喉咙', en: 'Throat' },
    { id: 'tummy',  icon: 'tummy', yue: '肚',   zh: '肚子', en: 'Tummy' },
    { id: 'tooth',  icon: 'tooth', yue: '牙',   zh: '牙',   en: 'Tooth' },
    { id: 'arm',    icon: 'arm', yue: '手臂', zh: '手臂', en: 'Arm' },
    { id: 'leg',    icon: 'leg', yue: '腳',   zh: '脚',   en: 'Leg' },
    { id: 'skin',   icon: 'hand', yue: '皮膚痕', zh: '皮肤痒', en: 'Itchy Skin' }
  ];

  var LEVELS = [
    { id: 1, icon: 'faceOk', yue: '少少唔舒服', zh: '有一点不舒服', en: 'A Little' },
    { id: 2, icon: 'faceMid', yue: '幾唔舒服',   zh: '比较不舒服',   en: 'Quite a Lot' },
    { id: 3, icon: 'faceBad', yue: '好唔舒服',   zh: '很不舒服',     en: 'Very Much' }
  ];

  var NEEDS = [
    { id: 'rest',   icon: 'rest', yue: '想休息',     zh: '想休息',     en: 'I Want to Rest' },
    { id: 'water',  icon: 'water', yue: '想飲水',     zh: '想喝水',     en: 'I Want Water' },
    { id: 'toilet', icon: 'toilet', yue: '想去廁所',   zh: '想去洗手间', en: 'I Need the Toilet' },
    { id: 'hug',    icon: 'hug', yue: '想攬一攬',   zh: '想抱一抱',   en: 'I Want a Hug' },
    { id: 'adult',  icon: 'adult', yue: '話畀大人知', zh: '告诉大人', en: 'Tell a Grown-up' }
  ];

  /* 練習情境：唔真係唔舒服嗰陣練，揀啱有星，唔罰 */
  var PRACTICE = [
    { id: 'p1', yue: '食完雪糕，隻牙好痛，你會㩒邊度？', zh: '吃完冰淇淋，牙齿很痛，你会按哪里？',
      en: 'After ice cream your tooth hurts. Where do you tap?', answerPart: 'tooth' },
    { id: 'p2', yue: '跑完步個肚唔舒服，想飲水。先㩒邊度？', zh: '跑完步肚子不舒服，想喝水。先按哪里？',
      en: 'After running your tummy feels bad and you want water. Tap where first?', answerPart: 'tummy' },
    { id: 'p3', yue: '游完水耳仔入咗水，幾唔舒服。你會㩒邊度？', zh: '游泳后耳朵进水了，比较不舒服。你会按哪里？',
      en: 'After swimming your ear feels uncomfortable. Where do you tap?', answerPart: 'ear' }
  ];

  var STRINGS = {
    yue: { title: '唔舒服邊度痛', step1: '邊度唔舒服？', step2: '有幾唔舒服？', step3: '你想點？',
           summary: '畀大人睇', practice: '練習一下', notSaved: '呢張卡冇保存，關咗就冇',
           save: '家長保存', saved: '已保存' },
    zh:  { title: '不舒服哪里痛', step1: '哪里不舒服？', step2: '有多不舒服？', step3: '你想怎样？',
           summary: '给大人看', practice: '练习一下', notSaved: '这张卡没有保存，关掉就没有了',
           save: '家长保存', saved: '已保存' },
    en:  { title: 'Where Does It Hurt?', step1: 'Where feels uncomfortable?', step2: 'How uncomfortable?',
           step3: 'What would you like?', summary: 'Show a Grown-up', practice: 'Practice',
           notSaved: 'This card is not saved. It disappears when you close it.',
           save: 'Parent: Save', saved: 'Saved' }
  };

  /* 三步狀態機：純記憶體，唔掂 storage */
  function createSession() {
    return { step: 1, part: null, level: null, need: null, done: false };
  }
  function choose(session, value) {
    if (session.step === 1) session.part = value;
    else if (session.step === 2) session.level = value;
    else if (session.step === 3) { session.need = value; session.done = true; }
    if (session.step < 3) session.step++;
    return session;
  }
  function back(session) {
    if (session.done) { session.done = false; session.step = 3; }
    else if (session.step > 1) session.step--;
    return session;
  }

  function find(list, id) {
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  /* 摘要卡：只回傳物件畀畫面顯示，唔保存 */
  function summaryCard(session, lang) {
    lang = STRINGS[lang] ? lang : 'yue';
    var part = find(BODY_PARTS, session.part);
    var level = find(LEVELS, session.level);
    var need = find(NEEDS, session.need);
    return {
      title: STRINGS[lang].summary,
      lines: [
        part ? part[lang] : '',
        level ? level[lang] : '',
        need ? need[lang] : ''
      ].filter(Boolean),
      icons: [part && part.icon, level && level.icon, need && need.icon].filter(Boolean),
      saved: false,
      note: STRINGS[lang].notSaved
    };
  }

  /* 唯一寫入點：家長明確確認先叫。confirmFn 回傳 false 就唔寫。 */
  function saveSummary(storage, session, confirmFn) {
    if (!confirmFn || confirmFn() !== true) return { saved: false };
    var record = { part: session.part, level: session.level, need: session.need,
                   at: new Date().toISOString() };
    storage.setItem(SAVE_KEY, JSON.stringify(record));
    return { saved: true, record: record };
  }

  function checkPractice(scenarioId, partId) {
    var s = find(PRACTICE, scenarioId);
    return !!s && s.answerPart === partId;
  }

  var api = { SAVE_KEY: SAVE_KEY, BODY_PARTS: BODY_PARTS, LEVELS: LEVELS, NEEDS: NEEDS,
              PRACTICE: PRACTICE, STRINGS: STRINGS, createSession: createSession,
              choose: choose, back: back, summaryCard: summaryCard,
              saveSummary: saveSummary, checkPractice: checkPractice };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.PainHelper = api;
})(typeof window !== 'undefined' ? window : globalThis);
