// 《我鍾意／我唔鍾意》偏好小護照 — 學習護照加料模組，唔係新活動
(function(){
const KEY='sen-preference-passport-v1';
const CATS=[
{id:'food',icon:'🍚',zh:'食物質感',cn:'食物质感',en:'Food textures',items:[['脆脆地','脆脆的','Crunchy'],['軟軟地','软软的','Soft'],['熱辣辣','热热的','Hot'],['凍冰冰','冰冰的','Cold']]},
{id:'sound',icon:'🔊',zh:'聲音',cn:'声音',en:'Sounds',items:[['大聲','大声','Loud'],['細聲','小声','Quiet'],['音樂','音乐','Music'],['拍手聲','拍手声','Clapping']]},
{id:'light',icon:'💡',zh:'光線',cn:'光线',en:'Light',items:[['光猛','明亮','Bright'],['暗暗地','暗暗的','Dim'],['閃閃下','闪烁','Flashing'],['自然光','自然光','Daylight']]},
{id:'activity',icon:'🎨',zh:'活動',cn:'活动',en:'Activities',items:[['畫畫','画画','Drawing'],['跑跑跳跳','跑跑跳跳','Running'],['睇書','看书','Reading'],['同人玩','和别人玩','Playing together']]},
{id:'calm',icon:'🌿',zh:'冷靜方法',cn:'冷静方法',en:'Calming ways',items:[['深呼吸','深呼吸','Deep breathing'],['攬住公仔','抱着玩偶','Hug a toy'],['靜靜坐','静静坐','Sit quietly'],['飲啖水','喝口水','Drink water']]}];
const CHOICES=[{id:'like',icon:'●',zh:'鍾意',cn:'喜欢',en:'Like'},{id:'dislike',icon:'■',zh:'唔鍾意',cn:'不喜欢',en:'Dislike'},{id:'untried',icon:'▲',zh:'未試過',cn:'没试过',en:'Not tried'}];
let state={lang:'zh',who:'child',picks:{}};
function setPick(cat,item,choice,who){const k=cat+':'+item;if(state.picks[k]&&state.picks[k].choice===choice)delete state.picks[k];else state.picks[k]={choice,who:who||state.who};save();return state.picks[k]}
function cardText(date){const d=date||new Date().toISOString().slice(0,10);let lines=['我鍾意／我唔鍾意 — 偏好小護照','唔鍾意唔使迫、可以再試','更新日期：'+d];for(const c of CATS){const rows=c.items.map((it,i)=>{const p=state.picks[c.id+':'+i];return p?it[0]+'：'+CHOICES.find(x=>x.id===p.choice).zh+'（'+(p.who==='child'?'小朋友揀':'家長補充')+'）':null}).filter(Boolean);if(rows.length)lines.push(c.zh+'：'+rows.join('、'))}return lines.join('\n')}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){}}
function load(){try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s)state=s}catch(e){}return state}
function clearAll(){state.picks={};try{localStorage.removeItem(KEY)}catch(e){}}
if(typeof module!=='undefined')module.exports={CATS,CHOICES,setPick,cardText,clearAll,getState:()=>state};
if(typeof document==='undefined')return;
load();
const sec=document.createElement('section');sec.id='preference-passport';
function render(){
 const li=state.lang==='zh'?0:state.lang==='cn'?1:2;
 sec.innerHTML='<h2>💛 我鍾意／我唔鍾意</h2><p>唔鍾意唔使迫、可以再試。</p>'+
 '<div><button data-lang="zh">粵語</button><button data-lang="cn">普通話</button><button data-lang="en">English</button>'+
 '<button data-who="child">🧒 小朋友揀</button><button data-who="parent">👨‍👩‍👧 家長補充</button></div>'+
 CATS.map(c=>'<h3>'+c.icon+' '+(li===0?c.zh:li===1?c.cn:c.en)+'</h3>'+c.items.map((it,i)=>'<div><b style="font-size:1.3rem">'+it[li]+'</b> '+CHOICES.map(ch=>{const p=state.picks[c.id+':'+i];const on=p&&p.choice===ch.id;return '<button data-cat="'+c.id+'" data-item="'+i+'" data-choice="'+ch.id+'" style="font-size:1.2rem;padding:12px;margin:4px;'+(on?'outline:4px solid #333':'')+'">'+ch.icon+' '+(li===0?ch.zh:li===1?ch.cn:ch.en)+(on?' ✓':'')+'</button>'}).join('')+'</div>').join('')).join('')+
 '<div><button id="pp-card">🖨️ 生成一頁卡／列印</button><button id="pp-speak">🔊 粵語朗讀</button><button id="pp-clear">🗑️ 清除全部</button></div><pre id="pp-out" style="font-size:1.4rem;white-space:pre-wrap"></pre>';
 sec.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{state.lang=b.dataset.lang;save();render()});
 sec.querySelectorAll('[data-who]').forEach(b=>b.onclick=()=>{state.who=b.dataset.who;save();render()});
 sec.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{setPick(b.dataset.cat,+b.dataset.item,b.dataset.choice);render()});
 sec.querySelector('#pp-card').onclick=()=>{sec.querySelector('#pp-out').textContent=cardText();window.print()};
 sec.querySelector('#pp-speak').onclick=()=>{const u=new SpeechSynthesisUtterance(cardText());u.lang='yue-Hant-HK';speechSynthesis.speak(u)};
 sec.querySelector('#pp-clear').onclick=()=>{clearAll();render()};
}
document.body.appendChild(sec);render();
})();
