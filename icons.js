/* 卡通圖示庫（Lee 要求：「圖跟返卡通」）
   規格：簡單卡通風、純白底、單一物件、粗線條、唔用真相。
   全部 inline SVG，冇外部圖片／CDN；每個圖示一個物件，白底圓角框。
   用法：GrowthIcons.svg('heart') 回傳 SVG 字串；
         GrowthIcons.names() 列出全部圖示名。 */
(function (global) {
  'use strict';

  /* 每個圖示：單一物件路徑，viewBox 0 0 100 100，粗線 6，圓角端點 */
  var PATHS = {
    heart:   '<path d="M50 84 C20 62 14 44 14 32 C14 20 23 13 33 13 C41 13 47 18 50 25 C53 18 59 13 67 13 C77 13 86 20 86 32 C86 44 80 62 50 84 Z" fill="#ff8a80"/>',
    star:    '<path d="M50 12 L61 38 L89 40 L67 58 L74 86 L50 70 L26 86 L33 58 L11 40 L39 38 Z" fill="#ffd54f"/>',
    speech:  '<path d="M16 18 H84 V62 H44 L26 82 V62 H16 Z" fill="#90caf9"/><circle cx="34" cy="40" r="4" fill="#263238" stroke="none"/><circle cx="50" cy="40" r="4" fill="#263238" stroke="none"/><circle cx="66" cy="40" r="4" fill="#263238" stroke="none"/>',
    rain:    '<path d="M28 58 a16 16 0 1 1 6-31 a20 20 0 0 1 36 6 a14 14 0 1 1 2 25 Z" fill="#b0bec5"/><path d="M34 70 l-4 10 M52 70 l-4 10 M70 70 l-4 10" fill="none"/>',
    help:    '<path d="M50 86 C30 70 22 58 22 46 a14 14 0 0 1 28-4 a14 14 0 0 1 28 4 c0 12-8 24-28 40 Z" fill="#a5d6a7"/><path d="M50 34 v18 M41 43 h18" fill="none"/>',
    target:  '<circle cx="50" cy="50" r="36" fill="#ffffff"/><circle cx="50" cy="50" r="24" fill="#ff8a80"/><circle cx="50" cy="50" r="11" fill="#ffd54f"/>',
    head:    '<circle cx="50" cy="46" r="32" fill="#ffe0b2"/><circle cx="39" cy="42" r="3.5" fill="#263238" stroke="none"/><circle cx="61" cy="42" r="3.5" fill="#263238" stroke="none"/><path d="M38 62 q12 8 24 0" fill="none"/>',
    ear:     '<path d="M62 16 a26 34 0 1 0 0 68 a16 20 0 1 0 0-40 a10 12 0 1 1 8 10" fill="#ffe0b2"/>',
    throat:  '<path d="M36 14 v34 a14 14 0 0 0 28 0 V14" fill="#ffe0b2"/><path d="M50 58 v26 M38 84 h24" fill="none"/>',
    tummy:   '<ellipse cx="50" cy="54" rx="32" ry="36" fill="#ffe0b2"/><circle cx="50" cy="58" r="5" fill="#ffab91"/>',
    tooth:   '<path d="M28 22 h44 v22 c0 14-6 16-8 30 c-1 9-11 9-13-1 l-1-8 h0 l-1 8 c-2 10-12 10-13 1 c-2-14-8-16-8-30 Z" fill="#ffffff"/>',
    arm:     '<path d="M30 14 q26 6 30 30 l4 24 a12 12 0 1 1-24 4 l-4-24 q-3-20-16-26 Z" fill="#ffe0b2"/>',
    leg:     '<path d="M38 12 h26 v44 l20 14 a10 10 0 0 1-6 18 H38 Z" fill="#90caf9"/>',
    hand:    '<path d="M34 88 V44 a7 7 0 0 1 14 0 V30 a7 7 0 0 1 14 0 v12 a7 7 0 0 1 14 2 v22 a24 24 0 0 1-24 24 Z" fill="#ffe0b2"/>',
    faceOk:  '<circle cx="50" cy="50" r="36" fill="#fff59d"/><circle cx="38" cy="44" r="3.5" fill="#263238" stroke="none"/><circle cx="62" cy="44" r="3.5" fill="#263238" stroke="none"/><path d="M36 62 q14 10 28 0" fill="none"/>',
    faceMid: '<circle cx="50" cy="50" r="36" fill="#ffe082"/><circle cx="38" cy="44" r="3.5" fill="#263238" stroke="none"/><circle cx="62" cy="44" r="3.5" fill="#263238" stroke="none"/><path d="M38 66 h24" fill="none"/>',
    faceBad: '<circle cx="50" cy="50" r="36" fill="#ffab91"/><path d="M32 40 l10 6 M68 40 l-10 6" fill="none"/><path d="M36 70 q14-10 28 0" fill="none"/>',
    rest:    '<path d="M14 62 v-16 a10 10 0 0 1 20 0 v6 h32 v-6 a10 10 0 0 1 20 0 v16 a10 10 0 0 1-10 10 H24 a10 10 0 0 1-10-10 Z" fill="#a5d6a7"/>',
    water:   '<path d="M50 12 C50 12 24 44 24 62 a26 26 0 0 0 52 0 C76 44 50 12 50 12 Z" fill="#81d4fa"/>',
    toilet:  '<path d="M28 14 h34 v26 H40 l4 22 h34 a8 8 0 0 1-8 12 H44 l-6 14 H24 l8-26 V40 H28 Z" fill="#b3e5fc"/>',
    hug:     '<circle cx="50" cy="34" r="18" fill="#ffe0b2"/><path d="M18 84 q6-26 32-26 q26 0 32 26" fill="#f48fb1"/>',
    adult:   '<circle cx="50" cy="30" r="17" fill="#ffe0b2"/><path d="M22 88 q4-30 28-30 q24 0 28 30 Z" fill="#90caf9"/>',
    map:     '<path d="M14 26 l24-10 24 10 24-10 v58 l-24 10-24-10-24 10 Z" fill="#c8e6c9"/><path d="M38 16 v58 M62 26 v58" fill="none"/><circle cx="50" cy="46" r="7" fill="#ff8a80"/>',
    flag:    '<path d="M30 90 V14" fill="none"/><path d="M30 16 h44 l-12 14 12 14 H30 Z" fill="#ff8a80"/>',
    moon:    '<path d="M68 14 a38 38 0 1 0 18 54 a30 30 0 0 1-18-54 Z" fill="#fff59d"/>',
    book:    '<path d="M50 26 C40 16 24 14 14 18 v60 c10-4 26-2 36 8 c10-10 26-12 36-8 V18 c-10-4-26-2-36 8 Z" fill="#90caf9"/><path d="M50 26 v60" fill="none"/>',
    car:     '<path d="M16 64 l8-26 a10 10 0 0 1 10-8 h32 a10 10 0 0 1 10 8 l8 26 v14 H72 a10 10 0 0 1-20 0 H48 a10 10 0 0 1-20 0 H16 Z" fill="#ffab91"/><circle cx="38" cy="70" r="6" fill="#263238" stroke="none"/><circle cx="62" cy="70" r="6" fill="#263238" stroke="none"/>'
  };

  function svg(name, size) {
    var body = PATHS[name] || PATHS.star;
    var px = size || 72;
    return '<svg class="gm-cartoon-icon" width="' + px + '" height="' + px + '" ' +
      'viewBox="0 0 100 100" role="img" aria-hidden="true" ' +
      'xmlns="http://www.w3.org/2000/svg">' +
      '<rect x="2" y="2" width="96" height="96" rx="18" fill="#ffffff"/>' +
      '<g stroke="#263238" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">' +
      body + '</g></svg>';
  }

  function names() { return Object.keys(PATHS); }
  function has(name) { return Object.prototype.hasOwnProperty.call(PATHS, name); }

  var api = { svg: svg, names: names, has: has, PATHS: PATHS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.GrowthIcons = api;
})(typeof window !== 'undefined' ? window : globalThis);
