/* 《我嘅能量電池》獨立模組 — 《成長小夥伴》第一期
   整合：<div id="energy-battery-root"></div><script src="energy-battery.js"></script>
   選項：window.EnergyBattery.init({lang:'yue'|'cmn'|'en', scale:3|5, sound:false, motion:true, onSuggestion:fn})
   完成 check-in 會：呼叫 onSuggestion(suggestion)、派 CustomEvent 'energy-battery:checkin'（detail=suggestion）、
   喺 root 設 data-energy-level / data-suggestion 屬性。suggestion 只係建議，成長地圖接法由整合方決定。
   記錄只存本機 localStorage，唔上傳、唔診斷、唔作治療承諾。 */
(function (global) {
  'use strict';
  var KEY = 'growth-buddy-energy-battery-v1';
  var I18N = {
    yue: { title:'我嘅能量電池', when:'而家係幾時？', before:'返學前', after:'放學後', how:'我而家有幾多電？', full:'好有電', mid:'有啲電', low:'就快冇電', why:'點解呢？', sleep:'瞓唔夠', noise:'好嘈', hungry:'肚餓', happy:'好開心', dunno:'唔知', nosay:'唔想講', charge:'想點充電？', drink:'飲水食少少嘢', quiet:'靜靜坐一陣', move:'郁動吓', hug:'攬攬／同大人講', done:'好叻！你識講自己嘅感覺 🌟', lowTip:'今日慢慢嚟，揀短啲、靜啲嘅任務都得。', midTip:'跟住自己嘅步伐就得。', fullTip:'有電就去探索啦！', trend:'一星期走勢（家長睇）', clear:'清除記錄', confirmClear:'真係清除全部記錄？', empty:'未有記錄', back:'返轉頭', lang:'語言', sound:'聲', motion:'動畫', on:'開', off:'關', note:'只係幫小朋友講自己嘅感覺，唔係診斷。記錄只存呢部機。' },
    cmn: { title:'我的能量电池', when:'现在是什么时候？', before:'上学前', after:'放学后', how:'我现在有多少电？', full:'很有电', mid:'有一点电', low:'快没电了', why:'为什么呢？', sleep:'没睡够', noise:'很吵', hungry:'肚子饿', happy:'很开心', dunno:'不知道', nosay:'不想说', charge:'想怎样充电？', drink:'喝水吃点东西', quiet:'静静坐一会儿', move:'活动一下', hug:'抱抱／跟大人说', done:'真棒！你会说自己的感觉 🌟', lowTip:'今天慢慢来，选短一点、安静一点的任务也可以。', midTip:'按自己的步伐就可以。', fullTip:'有电就去探索吧！', trend:'一周走势（家长看）', clear:'清除记录', confirmClear:'真的清除全部记录？', empty:'还没有记录', back:'返回', lang:'语言', sound:'声音', motion:'动画', on:'开', off:'关', note:'只是帮小朋友表达感觉，不是诊断。记录只存在这部机器。' },
    en: { title:'My Energy Battery', when:'When is it now?', before:'Before school', after:'After school', how:'How much energy do I have?', full:'Lots of energy', mid:'Some energy', low:'Almost empty', why:'Why?', sleep:'Not enough sleep', noise:'Too noisy', hungry:'Hungry', happy:'Happy', dunno:"Don't know", nosay:"Don't want to say", charge:'How to recharge?', drink:'Drink / small snack', quiet:'Sit quietly', move:'Move around', hug:'Hug / tell a grown-up', done:'Great! You shared how you feel 🌟', lowTip:'Take it slow today. Short, calm tasks are fine.', midTip:'Go at your own pace.', fullTip:'Full of energy — go explore!', trend:'One-week view (for grown-ups)', clear:'Clear records', confirmClear:'Clear all records?', empty:'No records yet', back:'Back', lang:'Language', sound:'Sound', motion:'Motion', on:'On', off:'Off', note:'This only helps children share feelings. It is not a diagnosis. Records stay on this device.' }
  };
  var REASONS = [['sleep','😴'],['noise','🔊'],['hungry','🍎'],['happy','😊'],['dunno','🤔'],['nosay','🤫']];
  var CHARGES = [['drink','🥤'],['quiet','🧘'],['move','🏃'],['hug','🤗']];
  function escapeHtml(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function levelOf(level,scale){ var r=level/scale; return r<=0.34?'low':(r<=0.67?'mid':'full'); }
  function suggestionFor(level,scale){ var band=levelOf(level,scale);
    return { band:band, lowStimulation:band==='low', shortTasks:band==='low', taskLength:band==='low'?'short':'normal' }; }
  function normalize(raw){ var out={version:1,records:[]}; if(!raw||typeof raw!=='object')return out;
    if(Array.isArray(raw.records)) out.records=raw.records.filter(function(r){return r&&typeof r==='object'&&isFinite(r.level)&&isFinite(r.scale)&&typeof r.at==='string';})
      .map(function(r){return {at:r.at,when:r.when==='after'?'after':'before',level:r.level,scale:r.scale,reason:typeof r.reason==='string'?r.reason:'',charge:typeof r.charge==='string'?r.charge:''};});
    return out; }
  function load(store){ try{return normalize(JSON.parse((store||global.localStorage).getItem(KEY)||'null'));}catch(e){return normalize(null);} }
  function save(data,store){ try{(store||global.localStorage).setItem(KEY,JSON.stringify(normalize(data)));}catch(e){} }
  function weekTrend(records,now){ var end=now||Date.now(), start=end-7*864e5;
    return (records||[]).filter(function(r){var t=Date.parse(r.at);return isFinite(t)&&t>=start&&t<=end;})
      .sort(function(a,b){return Date.parse(a.at)-Date.parse(b.at);}); }

  function init(opts){
    opts=opts||{}; var root=document.getElementById(opts.rootId||'energy-battery-root'); if(!root)return null;
    var lang=I18N[opts.lang]?opts.lang:'yue', scale=opts.scale===5?5:3, sound=!!opts.sound, motion=opts.motion!==false;
    var state={step:0,when:'before',level:null,reason:'',charge:''};
    root.innerHTML='<style>#energy-battery-root{font-family:system-ui,sans-serif;max-width:640px;margin:auto;padding:12px}'
      +'#energy-battery-root button{font-size:22px;min-height:64px;min-width:64px;margin:6px;padding:12px 18px;border-radius:18px;border:3px solid #7ac74f;background:#fff;cursor:pointer}'
      +'#energy-battery-root button:focus-visible{outline:4px solid #ffb703}'
      +'#energy-battery-root .eb-big{font-size:34px}#energy-battery-root .eb-bar{display:flex;gap:6px;justify-content:center;margin:10px}'
      +'#energy-battery-root .eb-cell{width:52px;height:80px;border:4px solid #555;border-radius:10px}'
      +'#energy-battery-root .eb-on{background:#8ee06a}#energy-battery-root .eb-note{font-size:14px;color:#555}'
      +(motion?'#energy-battery-root .eb-pop{animation:ebpop .35s ease}@keyframes ebpop{0%{transform:scale(.92)}100%{transform:scale(1)}}':'')
      +'</style><div class="eb-body"></div>';
    var body=root.querySelector('.eb-body');
    function t(k){return I18N[lang][k]||k;}
    function speak(text){ if(!sound||!global.speechSynthesis)return; try{var u=new SpeechSynthesisUtterance(text);
      u.lang=lang==='en'?'en-US':(lang==='cmn'?'zh-CN':'zh-HK'); global.speechSynthesis.speak(u);}catch(e){} }
    function btn(label,icon,fn){ var b=document.createElement('button'); b.type='button';
      b.textContent=(icon?icon+' ':'')+label; b.setAttribute('aria-label',label); b.onclick=fn; return b; }
    function head(text){ body.innerHTML=''; var h=document.createElement('h2'); h.className='eb-big'; h.textContent=text; body.appendChild(h); speak(text); }
    function footer(){ var p=document.createElement('p'); p.className='eb-note'; p.textContent=t('note'); body.appendChild(p);
      var row=document.createElement('div');
      [['yue','粵語'],['cmn','普通話'],['en','English']].forEach(function(l){ row.appendChild(btn(l[1],'',function(){lang=l[0];render();})); });
      row.appendChild(btn(t('sound')+':'+(sound?t('on'):t('off')),'🔈',function(){sound=!sound;render();}));
      row.appendChild(btn(t('motion')+':'+(motion?t('on'):t('off')),'✨',function(){motion=!motion;init(Object.assign({},opts,{lang:lang,scale:scale,sound:sound,motion:motion}));}));
      body.appendChild(row); }
    function render(){
      if(state.step===0){ head('🔋 '+t('title')+' — '+t('when'));
        body.appendChild(btn(t('before'),'🎒',function(){state.when='before';state.step=1;render();}));
        body.appendChild(btn(t('after'),'🏠',function(){state.when='after';state.step=1;render();})); }
      else if(state.step===1){ head(t('how'));
        for(var i=1;i<=scale;i++)(function(n){ var cells=''; for(var j=0;j<scale;j++)cells+=(j<n?'🟩':'⬜');
          var label=n===1?t('low'):(n===scale?t('full'):t('mid'));
          body.appendChild(btn(label,cells,function(){state.level=n;state.step=2;render();})); })(i); }
      else if(state.step===2){ head(t('why'));
        REASONS.forEach(function(r){ body.appendChild(btn(t(r[0]),r[1],function(){state.reason=r[0];state.step=3;render();})); }); }
      else if(state.step===3){ head(t('charge'));
        CHARGES.forEach(function(c){ body.appendChild(btn(t(c[0]),c[1],function(){state.charge=c[0];finish();})); }); }
      else { var band=levelOf(state.level,state.scale||scale);
        head(t('done')); var p=document.createElement('p'); p.className='eb-big'+(motion?' eb-pop':'');
        p.textContent=band==='low'?t('lowTip'):(band==='mid'?t('midTip'):t('fullTip')); body.appendChild(p);
        var data=load(), trend=weekTrend(data.records);
        var h=document.createElement('h3'); h.textContent=t('trend'); body.appendChild(h);
        var list=document.createElement('div');
        list.textContent=trend.length?trend.map(function(r){return r.at.slice(0,10)+' '+(r.when==='after'?'🌇':'🌅')+' '+'🟩'.repeat(r.level)+'⬜'.repeat(Math.max(0,r.scale-r.level));}).join('\n'):t('empty');
        list.style.whiteSpace='pre-line'; list.style.fontSize='20px'; body.appendChild(list);
        body.appendChild(btn(t('clear'),'🗑️',function(){ if(global.confirm(t('confirmClear'))){save({version:1,records:[]});render();} }));
        body.appendChild(btn(t('back'),'↩️',function(){state={step:0,when:'before',level:null,reason:'',charge:''};render();})); }
      footer();
    }
    function finish(){ var record={at:new Date().toISOString(),when:state.when,level:state.level,scale:scale,reason:state.reason,charge:state.charge};
      var data=load(); data.records.push(record); save(data);
      var suggestion=Object.assign({record:record},suggestionFor(state.level,scale));
      root.setAttribute('data-energy-level',suggestion.band);
      root.setAttribute('data-suggestion',JSON.stringify({lowStimulation:suggestion.lowStimulation,shortTasks:suggestion.shortTasks,taskLength:suggestion.taskLength}));
      if(typeof opts.onSuggestion==='function')opts.onSuggestion(suggestion);
      try{root.dispatchEvent(new CustomEvent('energy-battery:checkin',{bubbles:true,detail:suggestion}));}catch(e){}
      state.step=4; render(); }
    render();
    return { getRecords:function(){return load().records;}, clear:function(){save({version:1,records:[]});render();} };
  }
  var api={init:init,I18N:I18N,KEY:KEY,escapeHtml:escapeHtml,levelOf:levelOf,suggestionFor:suggestionFor,normalize:normalize,load:load,save:save,weekTrend:weekTrend};
  global.EnergyBattery=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  if(typeof document!=='undefined'&&document.getElementById('energy-battery-root')&&!global.__energyBatteryManualInit){
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){init(global.EnergyBatteryOptions||{});});
    else init(global.EnergyBatteryOptions||{}); }
})(typeof window!=='undefined'?window:globalThis);
