"use strict";
/* ============================================================
   ui.js: views, events, timer, offline/update handling.
   Logic lives in core.js, sessions.js and engine.js; plan data lives in plan.js.
   ============================================================ */
const ui={view:'day',progTab:'goals',setTab:null,date:null,chartLift:null,chartMode:'top',runMode:'z2pace',msWeek:null,focus:null,verPrompt:false,
  plateShow:{},modal:null,open:{},wiz:null,draft:null};
/* Color themes (colors live in the CSS; this list feeds the Settings picker) */
const THEMES=[
  {k:'miami',name:'Miami Vice',bg:'#000000',a:'#ff2e97',b:'#00e5ff'},
  {k:'ocean',name:'Deep Ocean',bg:'#020a17',a:'#3d8bff',b:'#22e0c2'},
  {k:'ember',name:'Ember',bg:'#0d0604',a:'#ff5a1f',b:'#ffc23d'},
  {k:'forest',name:'Forest',bg:'#040b07',a:'#2fd47a',b:'#e9c46a'},
  {k:'aurora',name:'Aurora',bg:'#07041a',a:'#8b5cf6',b:'#4ade80'},
  {k:'volt',name:'Volt',bg:'#0b0b0b',a:'#ffe100',b:'#ff9f1a'},
  {k:'graphite',name:'Graphite',bg:'#0a0a0a',a:'#f5f5f5',b:'#8f8f8f'},
  {k:'daylight',name:'Daylight',bg:'#f4f5f9',a:'#2563eb',b:'#0f766e',light:true},
  {k:'stone',name:'Summit Stone',bg:'#efece6',a:'#2b2a28',b:'#b4532a',light:true},
  {k:'glacier',name:'Glacier',bg:'#eef5f8',a:'#0e7490',b:'#4f46e5',light:true},
  {k:'sandstone',name:'Sandstone',bg:'#f6efe6',a:'#c2410c',b:'#1d6fa5',light:true},
  {k:'sage',name:'Sage',bg:'#eff3ee',a:'#2f6b45',b:'#a1612b',light:true},
  {k:'blossom',name:'Blossom',bg:'#fbf1f4',a:'#be185d',b:'#6d28d9',light:true}
];
function curTheme(){return THEMES.find(x=>x.k===state.settings.theme)||THEMES[0]}
function applyTheme(){
  const t=curTheme();document.documentElement.dataset.theme=t.k;
  document.documentElement.style.setProperty('--fs',String(state.settings.textSize||1));
  const m=document.querySelector('meta[name="theme-color"]');if(m)m.content=t.bg;
}
applyTheme();
function todayKey(){return fmtKey(new Date())}
function firstDayKey(){for(let di=0;di<7;di++){const e=entry(keyAt(0,di));if(e&&e.type!=='SKIP')return e.key}return keyAt(0,0)}
function initDate(){
  const t=todayKey(),first=firstDayKey(),last=fmtKey(END);
  ui.date=t<first?first:(t>last?last:t);
}
initDate();
/* New-version prompt: compares APP_VERSION with the last version this device ran */
(function(){const lv=LS.get(KEYS.ver);if(lv!==APP_VERSION){if(lv&&hasData())ui.verPrompt=true;else LS.set(KEYS.ver,APP_VERSION)}})();

const typeStyle=t=>`style="--c:var(--ty-${t},var(--accent))"`;
const RPE_OPTS=[1,2,3,4,5,6,6.5,7,7.5,8,8.5,9,9.5,10];
const daysSince=k=>Math.round((pk(todayKey())-pk(k))/DAY_MS);
function curCi(){const l=locate(todayKey());if(l)return l.wi;return todayKey()<keyAt(0,0)?0:WEEKS-1}
function countable(e,today){return !e.week.pause&&!['OFF','SKIP','RACE'].includes(e.type)&&!(e.day.opt&&!e.log.type)&&(e.key<today||status(e)==='done')}
function adherence(){
  const today=todayKey();let p=0,d=0;
  for(let wi=0;wi<WEEKS;wi++)for(let di=0;di<7;di++){
    const e=entry(keyAt(wi,di));if(countable(e,today)){p++;if(status(e)==='done')d++}
  }
  return {p,d,pct:p?Math.round(d/p*100):0};
}
function weekStrip(wi,selKey){
  const today=todayKey();
  let h='<div class="strip">';
  for(let di=0;di<7;di++){
    const k=keyAt(wi,di),e=entry(k),s=status(e),d=dateAt(wi,di);
    h+=`<button class="dcell ${k===selKey?'sel':''} ${k===today?'today':''} ${s}" ${typeStyle(e.type)} data-act="goto" data-d="${k}">
      <b>${dayName(di)}</b><span class="n">${d.getDate()}</span><span class="ab">${TYPES[e.type].abbr}</span>
      ${s==='done'?`<span class="st">${isReplaced(e.log)?'⇄':'✓'}</span>`:(s==='skipped'?'<span class="st">✕</span>':'')}${(e.log.other||[]).some(o=>o.kind==='extra')?'<span class="xt">+</span>':''}</button>`;
  }
  return h+'</div>';
}

/* ---------- warm-up sets ---------- */
function warmHtml(it,e,W){
  if(!RAMPS[it.warm])return '';
  const rows=warmRows(it,e,W);
  if(rows==null)return `<div class="wuhint">Warm-up sets appear once a working weight is entered.</div>`;
  if(!rows.length)return '';
  const lg=e.log.wu||{};
  return `<div class="wulab">Warm-Up Sets</div>`+rows.map((t,i)=>`<button class="wu ${lg[it.id+'_'+i]?'on':''}" data-act="wu" data-k="${it.id}_${i}"><span class="wb">✓</span><span>${esc(t)}</span></button>`).join('')+`<div class="wulab" style="margin-top:12px">Working Sets</div>`;
}
function doneHint(saved){
  const typed=saved.some(s=>s&&((s.w!=null&&s.w!=='')||(s.r!=null&&s.r!=='')));
  const anyDone=saved.some(s=>s&&s.d);
  return typed&&!anyDone?'<div class="small mute" style="margin-top:8px">Tap the set number to mark it done. Only done sets count toward progression.</div>':'';
}
function refreshHint(id){
  const box=document.getElementById('hint_'+id);if(!box)return;
  const l=state.logs[ui.date],x=l&&l.ex&&l.ex[id];
  box.innerHTML=doneHint((x&&x.sets)||[]);
}
const overCap=(v,cap)=>cap!=null&&num(v)!=null&&num(v)>cap+1e-9;
function plateLine(it,id,i,tw){
  const typed=ui.plateShow[id+'_'+i],bar=barOf(it);
  const inp=document.getElementById(`w_${id}_${i}`);
  if(typed){
    const v=num(inp?inp.value:((((state.logs[ui.date]||{}).ex||{})[id]||{}).sets||[])[i]?.w);
    if(v==null)return `Type a weight to see its plates (${trim(bar)} lb bar).`;
    const t=plateText(v,bar);
    if(t)return `Typed ${trim(v)}: ${t}${eqOf(it)==='smith'?` (${trim(bar)} lb Smith bar)`:''}`;
    const dn=floorLoadable(v,bar);
    return `Typed ${trim(v)}: not loadable with your plates. Nearest below: ${trim(dn)} = ${plateText(dn,bar)||'bar only'}`;
  }
  if(tw==null)return 'Plate Breakdown (Tap After Typing a Weight)';
  const t=plateText(tw,bar);
  return t?`Load: ${t}${eqOf(it)==='smith'?` (${trim(bar)} lb Smith bar)`:''}`:'';
}
function goalLine(id){
  if(!GOALS().lifts[id]||!LIFTS.some(l=>l.id===id))return '';
  const G=goalLift(id);if(!G)return '';
  const steer=G.status==='behind'||G.status==='flat';
  return `<div class="goal-ln">Goal <b>${trim(G.target)} lb ${esc(GOAL_KINDS[G.kind])}</b> · now ${G.current!=null?trim(G.current):'–'} · ${ST_LABEL[G.status]}${steer?'. Log set RPE: sets that feel easy earn a bigger step next week.':''}</div>`;
}
function goalFocusHtml(e){
  const f=runGoalFocus(e.type);if(!f)return '';
  const n=esc(f.names.join(' and ')),pl=f.names.length>1;
  const msg={
    push:`Your ${n} goal${pl?'s are':' is'} behind. Today's hard running moves ${pl?'them':'it'} most: hold the planned effort on the hard parts all the way through${/TEST/.test(e.type)?', run it as a time trial if you feel good,':''} and log time and distance.`,
    long:`Your ${n} goal${pl?'s are':' is'} behind. Keep the long run easy. If you feel good and nothing hurts, you can add up to 10 minutes at the same easy effort.`,
    easy:`Your Zone 2 pace goal is behind. Keep this truly conversational and log distance and heart rate. Easy pace improves through consistent easy running, so don't push today.`,
    done:`Goal reached: ${n}. Run this session as planned.`,
    ok:`On track for your ${n} goal${pl?'s':''}. Run this session as planned.`
  }[f.tone];
  return `<div class="note ${f.tone==='push'||f.tone==='long'||f.tone==='easy'?'':'cy'} small"><b>Goal Focus.</b> ${msg}</div>`;
}
/* o.only = one set index (focus mode, one circuit round); o.no = station number in a circuit */
function exerciseCard(it,e,prs,o){
  o=o||{};
  const log=e.log,st=(log.ex&&log.ex[it.id])||{},saved=st.sets||[];
  const sug=it.alt?altSuggest(it,e):suggest(it,e);
  const unit=it.wl,baseId=it.alt?it.base.id:it.id,opts=altsFor(baseId),both=it.noW&&it.noR;
  let h=it.head&&o.only==null?`<div class="blkh">${esc(it.head.split('. ')[0])}<span>${esc(it.head.split('. ').slice(1).join('. '))}</span></div>`:'';
  h+=`<div class="ex"><div class="ex-h"><span class="ex-n">${o.no?`<span class="stno">${o.no}</span>`:''}${esc(it.name)}</span><span class="ex-s">${o.only!=null?esc(it.reps):`${it.sets} × ${esc(it.reps)}`}</span></div>`;
  if(opts.length&&o.only==null){
    const base=it.alt?it.base:it,cur=it.alt?it.alt.k:'',pref=prefAlt(baseId);
    const which=cur===pref?'Prescribed':(cur?'Alternate':'Plan Original');
    h+=`<div class="altsel"><span class="alab">Exercise · ${which}</span><select data-ch="alt" data-id="${baseId}" aria-label="Exercise option (${which})">
      <option value="" ${cur===''?'selected':''}>${esc(base.name.replace(/ \(.*\)$/,''))}</option>
      ${opts.map(a=>`<option value="${a.k}" ${cur===a.k?'selected':''}>${esc(a.name.replace(/ \(.*\)$/,''))}</option>`).join('')}</select>
      ${cur!==pref?`<button class="mini" style="margin-top:6px" data-act="setPref" data-id="${baseId}" data-k="${cur}">Make This My Prescribed Exercise</button>`:''}</div>`;
  }
  const meta=[];
  if(it.restLabel&&it.group!=='C')meta.push('Rest '+it.restLabel);
  if(it.note)meta.push(esc(it.note));
  if(meta.length)h+=`<div class="ex-m">${meta.join(' · ')}</div>`;
  h+=goalLine(baseId);
  if(it.gen){
    h+=`<div class="genbox"><input type="text" placeholder="What are you using? (e.g. goblet squat, KB front squat)" value="${esc((log.vars||{})[it.id]||'')}" data-in="var" data-id="${it.id}">
      <label class="small"><input type="checkbox" data-ch="skip" data-id="${it.id}" ${(log.skip||{})[it.id]?'checked':''}> Different Implement Today: Don't Use This for Future Auto-Fill</label></div>`;
  }
  if(sug)h+=`<div class="auto-note ${sug.none?'first':''}">${sug.alt?'⇄ Alternate':'⚡ Recommendation'}${sug.personal?'<span class="tag">Personalized</span>':''} · ${esc(sug.why)}</div>`;
  else if(!both&&!it.noProg)h+=`<div class="auto-note first">${e.week.n===1&&e.week.kind==='plan'?'Week 1: enter your own':'First time for this exercise: enter your own'} ${it.noW?'reps':(it.noR?'weight':'weight and reps')}. This becomes your starting point for future weeks.</div>`;
  const rpt=it.group==='C'?rpTarget(it):null;
  if(rpt!=null)h+=`<div class="tgt rp" style="margin-left:0">Goal race pace ≈ <b>${fmtMs(rpt*60000)}</b>${o.only==null?' per round':''}</div>`;
  if(it.warm&&o.only==null){
    const s0=saved[0]||{};
    const W=num(s0.w)!=null?num(s0.w):(sug&&sug.sets[0]?sug.sets[0].w:null);
    h+=`<div id="wu_${it.id}">${warmHtml(it,e,W)}</div>`;
  }
  h+='<div class="sets">';
  const idx=o.only!=null?[o.only]:Array.from({length:it.sets},(_,i)=>i);
  for(const i of idx){
    const sv=saved[i]||{},sg=(sug&&sug.sets[i])||{};
    const wv=sv.w!=null?sv.w:'',rv=sv.r!=null?sv.r:'';
    const da=`data-tw="${sg.w!=null?sg.w:''}" data-tr="${sg.r!=null?sg.r:''}"`+(it.alt?` data-eqw="${sg.eqW!=null?sg.eqW:''}" data-eqr="${sg.eqR!=null?sg.eqR:''}"`:'');
    const pr=prs&&prs[it.id+'#'+i];
    h+=`<div class="srow"><button class="chip ${sv.d?'on':''}" data-act="set" data-id="${it.id}" data-i="${i}" data-rest="${it.rest||0}" ${da} aria-label="${it.group==='C'?'Round':'Set'} ${i+1} Done">${i+1}${pr?'<span class="prb">PR</span>':''}</button>`;
    if(!it.noW)h+=`<div class="inp"><input type="number" inputmode="decimal" step="any" id="w_${it.id}_${i}" value="${esc(wv)}" placeholder="${it.wl==='in'?'in':'wt'}" data-in="sw" data-id="${it.id}" data-i="${i}" data-cap="${sg.cap!=null?sg.cap:''}"><small>${esc(unit)}</small></div>`;
    if(!it.noR)h+=`<div class="inp"><input type="number" inputmode="numeric" step="1" id="r_${it.id}_${i}" value="${esc(rv)}" placeholder="reps" data-in="sr" data-id="${it.id}" data-i="${i}"><small>reps</small></div>`;
    if(!both&&!it.station&&!it.noProg&&it.group!=='C')h+=`<div class="inp rp"><select data-ch="srpe" data-id="${it.id}" data-i="${i}" aria-label="Set ${i+1} RPE"><option value="">–</option>${RPE_OPTS.map(v=>`<option ${num(sv.rpe)===v?'selected':''}>${v}</option>`).join('')}</select><small>RPE</small></div>`;
    if(both)h+=`<span class="setlab">${esc(it.reps)}${it.restLabel&&it.group!=='C'?' · rest '+esc(it.restLabel):''}</span>`;
    const tt=sug?tgtText(it,sg,e):'';
    if(tt)h+=`<div class="tgt ${overCap(wv,sg.cap)?'over':''}" id="t_${it.id}_${i}">${esc(tt)}<span class="ov"> Above the ceiling.</span></div>`;
    if(isPlateLoaded(it)&&!it.noW){const pl=plateLine(it,it.id,i,sg.w!=null?sg.w:null);if(pl)h+=`<button class="plates" data-act="plates" data-id="${it.id}" data-i="${i}" data-tw="${sg.w!=null?sg.w:''}" id="p_${it.id}_${i}">${esc(pl)}</button>`}
    h+='</div>';
  }
  h+='</div>';
  if(!both)h+=`<div id="hint_${it.id}">${doneHint(saved)}</div>`;
  if(o.only==null&&it.sets>1&&!both&&it.group!=='C')h+=`<div style="margin-top:10px"><button class="mini" data-act="copy" data-id="${it.id}">Copy Set 1 to Unfinished Sets</button></div>`;
  return h+'</div>';
}
function checkRow(it,e){
  const on=e.log.chk&&e.log.chk[it.id];
  return `<button class="chk ${on?'on':''}" data-act="chk" data-id="${it.id}"><span class="box">✓</span><span><span class="t">${esc(it.name)}</span>${it.note?`<br><span class="d">${esc(it.note)}</span>`:''}</span></button>`;
}
function circuitHead(grp){
  const rd=grp[0].sets,last=grp[grp.length-1],runs=grp.filter(g=>g.run);
  return `<div class="circh"><span class="cond">Circuit · ${rd} Round${rd>1?'s':''}</span><span>rest ${esc(last.restLabel||'')} between rounds</span></div>
    <div class="sub">Stations in order, race style.${runs.length?` Running: ${runs.map(r=>esc(r.reps)).join(' + ')} per round.`:''} Tap a round number when that station is done.</div>`;
}
function itemsHtml(items,e,prs){
  let h='',i=0;
  while(i<items.length){
    const it=items[i];
    if(it.check){h+=checkRow(it,e);i++;continue}
    if(it.group){
      const grp=[];while(i<items.length&&items[i].group===it.group){grp.push(items[i]);i++}
      if(it.group==='C'){let no=0;h+=`<div class="circ">${circuitHead(grp)}${grp.map(g=>exerciseCard(g,e,prs,{no:g.run?null:++no})).join('')}</div>`}
      else if(grp.length>1)h+=`<div class="ss"><div class="sslab">Superset · Alternate, Rest ${esc(grp[grp.length-1].restLabel||'')}</div>${grp.map(g=>exerciseCard(g,e,prs)).join('')}</div>`;
      else h+=exerciseCard(grp[0],e,prs);
      continue;
    }
    h+=exerciseCard(it,e,prs);i++;
  }
  return h;
}

/* ---------- session clock ---------- */
function sessPlanned(e){return sessMins(e)||TYPES[e.type].mins||15}
function fmtClock(ms){const s=Math.max(0,Math.floor(ms/1000)),h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h?`${h}:${pad(m)}:${pad(s%60)}`:`${m}:${pad(s%60)}`}
const fmtMs=fmtClock;
const timedKind=e=>e&&['lift','run','mob'].includes(TYPES[e.type].kind);
function sessState(e){const l=e&&e.log;if(!l||!l.t0)return 'none';if(l.t1)return 'done';return l.tp?'paused':'running'}
function sessElapsed(e){const l=e.log;return Math.max(0,(l.t1||l.tp||Date.now())-l.t0-(l.pz||0))}
function sessLimit(e){return num(e.log.lim)||(sessPlanned(e)+10)*60000}
function autoPause(e){
  if(sessState(e)!=='running')return false;
  const lim=sessLimit(e);if(sessElapsed(e)<lim)return false;
  const l=L(e.key);l.tp=l.t0+(l.pz||0)+lim;l.auto=true;save();return true;
}
function sessText(e){
  const st=sessState(e);if(st==='none')return '';
  return `${fmtClock(sessElapsed(e))} / ${sessPlanned(e)} min${st==='done'?' · Finished':(st==='paused'?' · Paused':'')}`;
}
function sessClockHtml(e){
  const t=sessText(e);if(!t)return '';
  return `<div class="sclock ${sessElapsed(e)/60000>sessPlanned(e)?'over':''}" id="sessClock">${esc(t)}</div>`;
}
const pausedNote=e=>`<div class="note small" style="margin-top:10px"><b>Clock paused</b> at ${fmtClock(sessElapsed(e))}${e.log.auto?', 10 minutes past the planned time':''}. Still training? Resume. Done? Finish.</div>`;
function sessCard(e){
  const st=sessState(e);
  if(st==='none')return `<div class="card sess"><button class="btn primary big" data-act="startAsk">▶ Start Workout</button>
    <div class="mute small" style="margin-top:8px;text-align:center">Starts the session clock and opens focus mode.</div></div>`;
  if(st==='done')return `<div class="card sess"><div class="row between"><span class="small mute">Session Clock</span>${sessClockHtml(e)}</div><button class="btn ghost" style="width:100%;margin-top:10px" data-act="summaryOpen">View Workout Summary</button></div>`;
  return `<div class="card sess"><div class="row between"><span class="small mute">Session Clock</span>${sessClockHtml(e)}</div>
    ${st==='paused'?pausedNote(e):''}
    <div class="grid2" style="margin-top:10px">${st==='paused'?'<button class="btn" data-act="resumeClock">Resume Clock</button>':'<button class="btn good" data-act="focus">Focus Mode</button>'}<button class="btn primary" data-act="finishAsk">Finish Workout</button></div></div>`;
}
const WATCH_SVG='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="3"/><path d="M9 6l1-4h4l1 4M9 18l1 4h4l1-4M12 9.5V12l1.5 1.5"/></svg>';
function watchType(e){
  const k=TYPES[e.type].kind;
  if(e.type==='HYROX')return 'High Intensity Interval Training';
  if(k==='lift')return 'Traditional Strength Training';
  if(k==='mob')return 'Flexibility';
  const c=cardioOf(e);
  if(c)return c.k==='bike'?'Indoor Cycle':(c.k==='row'?'Rower':'Indoor Walk');
  if(e.type==='Z2C')return 'Outdoor Run, Indoor Cycle or Rower (whichever you do)';
  return 'Outdoor Run (or Indoor Run on a treadmill)';
}
/* ---------- other workouts (quick log) ---------- */
function otherLine(o){
  const t=otherType(o.type),u=state.settings.units,bits=[];
  if(o.mins)bits.push(`${trim(o.mins)} min`);if(o.rpe)bits.push(`effort ${trim(o.rpe)}`);
  if(o.dist)bits.push(`${trim(o.dist)} ${u}`);if(o.hr)bits.push(`${o.hr} bpm`);
  const tg=(o.tags||[]).map(k=>(OTHER_TAGS.find(x=>x[0]===k)||[])[1]).filter(Boolean);
  return `<b>${esc(t.name)}</b><span class="small mute">${bits.join(' · ')}${tg.length?' · '+esc(tg.join(', ')):''}${o.race?' · all-out':''}</span>${o.note?`<div class="small" style="margin-top:3px">${esc(o.note)}</div>`:''}`;
}
function otherList(e){
  const list=e.log.other||[];if(!list.length)return '';
  let h=`<div class="card"><h3>Other Workouts</h3>`+list.map((o,i)=>`<div class="owk"><div>${otherLine(o)}<div style="margin-top:4px"><span class="pill ${o.kind==='replace'?'warn':''}">${o.kind==='replace'?`Replaced the plan · covered ${esc(COVERS[o.covers]||'').toLowerCase()}`:'Extra workout'}</span></div></div><button class="mini" data-act="otherEdit" data-i="${i}">Edit</button></div>`).join('');
  if(isReplaced(e.log))h+=`<div class="mute small" style="margin-top:8px">Today's planned session was replaced, so it's shown below for reference only. Next week's targets for any lifts you didn't log will hold steady.</div>`;
  return h+'</div>';
}
function otherForm(m){
  const e=entry(ui.date),l=e.log,o=m.i!=null?(l.other||[])[m.i]:null,rep=o?o.kind==='replace':m.mode==='replace';
  const v=o||{type:'strength',tags:[],covers:'none'},u=state.settings.units,showDist=otherType(v.type).dist;
  return `<div class="ov"><div class="dlg form" role="dialog" aria-modal="true" aria-labelledby="dlgT">
    <h2 id="dlgT">${o?'Edit Workout':(rep?'Did Something Different':'Add a Workout')}</h2>
    <div class="mute small" style="margin-top:4px">${rep?`Replaces today's planned ${esc(TYPES[e.type].label)} and counts as done.`:`An extra workout on ${esc(fmtShort(e.date))}. Your plan stays as it is.`}</div>
    <div class="grid2" style="margin-top:12px">
      <div><label class="f" for="oType">Type</label><select id="oType">${OTHER_TYPES.map(t=>`<option value="${t.k}" ${v.type===t.k?'selected':''}>${esc(t.name)}</option>`).join('')}</select></div>
      <div><label class="f" for="oMins">Minutes</label><input id="oMins" type="number" inputmode="numeric" min="1" value="${v.mins!=null?v.mins:''}" placeholder="45"></div>
      <div><label class="f" for="oRpe">Effort (1–10)</label><select id="oRpe"><option value="">–</option>${[1,2,3,4,5,6,7,8,9,10].map(n=>`<option ${v.rpe===n?'selected':''}>${n}</option>`).join('')}</select></div>
      <div><label class="f" for="oHr">Avg HR (Optional)</label><input id="oHr" type="number" inputmode="numeric" value="${v.hr!=null?v.hr:''}"></div>
    </div>
    <div id="oDistBox" style="margin-top:10px;${showDist?'':'display:none'}">
      <label class="f" for="oDist">Distance (${u}, Optional)</label><input id="oDist" type="number" inputmode="decimal" step="any" value="${v.dist!=null?v.dist:''}">
      <label class="radio small" id="oRaceBox" style="${v.type==='run'?'':'display:none'}"><input type="checkbox" id="oRace" ${v.race?'checked':''}> All-out effort (counts toward race-time goals)</label>
    </div>
    <label class="f" style="margin-top:10px">Focus (Tap All That Apply)</label>
    <div class="tags">${OTHER_TAGS.map(([k,n])=>`<button type="button" class="tagchip ${(v.tags||[]).includes(k)?'on':''}" data-act="otag" data-k="${k}" aria-pressed="${(v.tags||[]).includes(k)}">${esc(n)}</button>`).join('')}</div>
    ${rep?`<label class="f" style="margin-top:12px">How much of today's planned session did it cover?</label>
      ${Object.entries(COVERS).map(([k,n])=>`<label class="radio"><input type="radio" name="oCov" value="${k}" ${(v.covers||'none')===k?'checked':''}> ${esc(n)}</label>`).join('')}`:''}
    <label class="f" for="oNote" style="margin-top:10px">Note (Optional)</label><textarea id="oNote" placeholder="e.g. Spin class with Sam, lifted with a friend">${esc(v.note||'')}</textarea>
    <div class="acts" style="margin-top:14px"><button class="btn" data-act="modalClose">Cancel</button><button class="btn primary" data-act="otherSave">Save</button></div>
    ${o?`<button class="btn danger" style="width:100%;margin-top:10px" data-act="otherDel">Delete This Workout</button>`:''}
  </div></div>`;
}
/* ---------- finish summary ---------- */
function summaryData(e){
  const k=TYPES[e.type].kind,l=e.log,d={kind:k,elapsed:sessState(e)!=='none'?sessElapsed(e):null,planned:sessPlanned(e)};
  const items=focusItems(e),exs=items.filter(x=>!x.check&&!x.virt);
  d.setsDone=0;d.setsTotal=0;d.vol=0;d.exDone=0;
  exs.forEach(it=>{
    const n=Math.min(doneOf(it),it.sets);d.setsDone+=n;d.setsTotal+=it.sets;if(n>=it.sets)d.exDone++;
    const x=(l.ex||{})[it.id];if(!x||it.noR||it.noW)return;
    (x.sets||[]).forEach(st=>{if(!st||!st.d)return;const w=num(st.w),r=num(st.r);if(w!=null&&r!=null)d.vol+=w*r*(it.wl==='lb each'?2:1)});
  });
  d.exTotal=exs.length;
  d.checks=items.filter(x=>x.check).map(x=>({name:x.name,on:!!(l.chk||{})[x.id]}));
  d.prs=computePRs().list.filter(p=>p.key===e.key);
  const ids=new Set(Object.keys(l.ex||{}).filter(id=>((l.ex[id].sets)||[]).some(s=>s&&s.d)).map(id=>id.split('__')[0]));
  d.goals=allGoals().filter(G=>(G.type==='lift'&&ids.has(G.id))||(k==='run'&&(G.type==='run'||G.type==='z2'))||(G.type==='vj'&&ids.has('vj_test')));
  if(k==='run'){const r=l.run||{},du=parseDur(r.dur),x=distIn(r);d.run={dur:du,dist:x,pace:du&&x?du/x:null,hr:num(r.hr)}}
  return d;
}
function summaryHtml(){
  const e=entry(ui.date),d=summaryData(e),u=state.settings.units;
  const diff=d.elapsed!=null?Math.round(d.elapsed/60000-d.planned):null;
  let h=`<div class="ov"><div class="dlg form" role="dialog" aria-modal="true" aria-labelledby="dlgT">
    <h2 id="dlgT">Workout Complete ✓</h2><div class="mute" style="margin-top:4px">${esc(TYPES[e.type].label)} · ${esc(fmtLong(e.date))}</div><div class="sumgrid">`;
  h+=`<div class="stat"><b>${d.elapsed!=null?fmtClock(d.elapsed):'–'}</b><span>${diff==null?'Not timed':(diff===0?'Right on plan':`${Math.abs(diff)} min ${diff>0?'over':'under'} plan`)}</span></div>`;
  if(d.kind==='lift')h+=`<div class="stat"><b>${d.setsDone}/${d.setsTotal}</b><span>${e.type==='HYROX'?'Stations Done':'Sets Done'}</span></div><div class="stat"><b>${d.vol?Math.round(d.vol).toLocaleString('en-US'):'–'}</b><span>lb Volume</span></div>`;
  else if(d.kind==='run')h+=`<div class="stat"><b>${d.run.dist!=null?trim(d.run.dist):'–'}</b><span>${u}</span></div><div class="stat"><b>${d.run.pace!=null?fmtPace(d.run.pace):'–'}</b><span>Pace /${u}</span></div>`;
  else h+=`<div class="stat"><b>${d.checks.filter(c=>c.on).length}/${d.checks.length}</b><span>Moves Done</span></div><div class="stat"><b>${d.planned}</b><span>Planned min</span></div>`;
  h+=`</div>`;
  if(d.kind==='lift'&&e.type!=='HYROX')h+=`<div class="small mute" style="margin-top:8px">${d.exDone} of ${d.exTotal} exercises finished. Volume = weight × reps for done sets (dumbbells counted for both hands; pull-ups count added weight only).</div>`;
  if(d.prs.length)h+=`<div class="wulab" style="margin-top:12px">New PRs</div><ul class="sumlist">${d.prs.map(p=>`<li><b>${esc(exName(p.id))}</b>: ${trim(p.w)}${p.r!=null?' × '+p.r:''} (${p.kind==='Top Weight'?'heaviest yet':'best estimated max'})</li>`).join('')}</ul>`;
  const rp=d.kind==='run'&&RUN_PROG()?runPRsOn(e.key):[];
  if(rp.length)h+=`<div class="wulab" style="margin-top:12px">New Running Records</div><ul class="sumlist">${rp.map(p=>`<li><b>${esc(p.name)}</b>: ${esc(p.txt)} (was ${esc(p.prev)})</li>`).join('')}</ul>`;
  if(d.goals.length)h+=`<div class="wulab" style="margin-top:12px">Goals</div><ul class="sumlist">${d.goals.map(G=>{const f=goalFmt(G);return `<li><b>${esc(G.name)}</b>: ${G.current!=null?f(G.current):'–'} → ${f(G.target)} · ${G.pct!=null?G.pct+'% · ':''}${ST_LABEL[G.status]}</li>`}).join('')}</ul>`;
  const missed=d.checks.filter(c=>!c.on);
  if(d.kind!=='mob'&&missed.length)h+=`<div class="small mute" style="margin-top:10px">Not ticked: ${esc(missed.map(c=>c.name).join(', '))}.</div>`;
  if(d.kind==='run')h+=`<label class="f" style="margin-top:12px" for="sumRpe">How did the run feel? (Run Feel, also your session RPE)</label><select id="sumRpe" data-ch="runrpe"><option value="">–</option>${[1,2,3,4,5,6,7,8,9,10].map(n=>`<option ${String((e.log.run||{}).rpe||e.log.rpe)===String(n)?'selected':''}>${n}</option>`).join('')}</select>`;
  else if(d.kind!=='mob')h+=`<label class="f" style="margin-top:12px" for="sumRpe">How hard was it overall? (Session RPE)</label><select id="sumRpe" data-ch="rpe"><option value="">–</option>${[1,2,3,4,5,6,7,8,9,10].map(n=>`<option ${String(e.log.rpe)===String(n)?'selected':''}>${n}</option>`).join('')}</select>`;
  h+=`<div class="mute small" style="margin-top:10px">Remember to end the workout on your watch.</div>
    <button class="btn primary big" style="margin-top:14px" data-act="modalClose">Done</button></div></div>`;
  return h;
}
function modalHtml(){
  if(!ui.modal)return '';
  if(ui.modal==='summary')return entry(ui.date)?summaryHtml():'';
  if(typeof ui.modal==='object'&&ui.modal.kind==='other')return otherForm(ui.modal);
  const e=entry(ui.date);if(!e){ui.modal=null;return ''}
  if(ui.modal==='start')return `<div class="ov"><div class="dlg" role="dialog" aria-modal="true" aria-labelledby="dlgT">
    <h2 id="dlgT">Start ${esc(TYPES[e.type].label)}?</h2>
    <div class="mute" style="margin-top:6px">The session clock starts when you tap Start, and focus mode opens. Planned length about ${sessPlanned(e)} min.</div>
    <div class="watch">${WATCH_SVG}<div><b>Start your watch too.</b><div class="small" style="margin-top:3px">Start a <b>${esc(watchType(e))}</b> workout on your Apple Watch (Workout app) or other wearable now, so heart rate and calories are recorded.</div></div></div>
    <div class="acts"><button class="btn" data-act="modalClose">Cancel</button><button class="btn primary" data-act="startConfirm">Start</button></div></div></div>`;
  if(ui.modal==='finish')return `<div class="ov"><div class="dlg" role="dialog" aria-modal="true" aria-labelledby="dlgT">
    <h2 id="dlgT">Finish Workout?</h2>
    <div class="mute" style="margin-top:6px">The session clock stops at <b>${fmtClock(sessElapsed(e))}</b> and today is marked complete. A summary of the workout follows.</div>
    <div class="mute small" style="margin-top:8px">Remember to end the workout on your watch as well.</div>
    <div class="acts" style="margin-top:14px"><button class="btn" data-act="modalClose">Keep Going</button><button class="btn primary" data-act="finishConfirm">Finish</button></div></div></div>`;
  return '';
}

/* ---------- run form ---------- */
function runCalcText(r){
  const d=parseDur(r.dur),x=distIn(r);
  if(d!=null&&x)return `Pace: <b>${fmtPace(d/x)}</b> /${state.settings.units}`;
  return 'Pace is calculated from time and distance.';
}
function prevTest(e,type,label){
  const ks=sortedKeys().filter(k=>k<e.key&&!state.logs[k].cardio&&entry(k).type===type&&parseDur((state.logs[k].run||{}).dur));
  if(!ks.length)return '';
  const k=ks[ks.length-1],d=parseDur(state.logs[k].run.dur);
  return `<div class="small" style="margin-top:6px">Previous ${label} (${fmtShort(pk(k))}): <b>${fmtDur(d)}</b></div>`;
}
function predHtml(){
  const p=predict10k();
  if(!p)return `<div class="small mute" style="margin-top:6px">Predicted 10K appears after a logged 10K, or once the Recent 5K / 10K baseline (Progress) has a distance and time, e.g. "5K 25:10".</div>`;
  let tr='';
  if(p.prev!=null){const d=p.pred-p.prev;tr=` · ${d<0?'−':'+'}${fmtDur(Math.abs(d))} vs ${p.prevSrc==='baseline'?'your baseline':'previous test'} (${fmtDur(p.prev)})`}
  const src=p.src==='test'?`from your ${fmtShort(pk(p.key))} run${Math.abs(p.km-10)>.05?` (${trim(p.km)} km)`:''}`:'from your baseline race';
  return `<div class="small" style="margin-top:6px">Predicted 10K: <b>${fmtDur(p.pred)}</b> <span class="mute">${src} (Riegel formula)${tr}</span></div>`;
}
function hrHtml(e,alt){
  const h=hrInfo();
  if(!h)return `<div class="mute small" style="margin-top:8px">Add Max HR, or your Age for an estimate, in Settings → Heart Rate to see bpm ranges.</div>`;
  const t=e.type,Z=(n,z)=>`<span class="pill good">${n} ≈ ${z[0]}–${z[1]} bpm</span>`;
  let z=[];
  if(['Z2','Z2C','EASY','LONG'].includes(t))z=[Z('Zone 2',h.z2)];
  else if(t==='QA')z=[Z('Intervals',h.int),Z('Easy (Zone 2)',h.z2)];
  else if(t==='QB')z=[Z('Tempo',h.tempo),Z('Easy (Zone 2)',h.z2)];
  else z=[Z('Zone 2',h.z2),Z('Tempo',h.tempo),Z('Intervals',h.int)];
  return `<div class="zones">${z.join('')}</div><div class="mute small" style="margin-top:6px">From max HR ${h.max}${h.est?' (estimated from age with the Tanaka formula, 208 − 0.7 × age)':''}${h.rest!=null?`, resting HR ${h.rest} (heart-rate-reserve method)`:''}. The talk test and RPE win over the numbers.${alt?' Bike and rower HR usually runs lower than running at the same effort.':''}</div>`;
}
function runForm(e){
  const r=e.log.run||{},u=state.settings.units,alt=!!cardioOf(e);
  const dist=r.u&&r.u!==u&&distIn(r)!=null?Math.round(distIn(r)*100)/100:(r.dist||'');
  return `<div class="card"><h3>${alt?'Cardio Log':'Run Log'}</h3>
   <div class="grid2" style="margin-top:10px">
    <div><label class="f">Time (mm:ss or Minutes)</label><input type="text" placeholder="${alt?'45':(()=>{try{return buildRun(e).mins+':00'}catch(x){return '45:00'}})()}" value="${esc(r.dur||'')}" data-in="run" data-f="dur"></div>
    <div><label class="f">${alt?'Distance (Optional, Machine Units)':`Distance (${u})`}</label><input type="number" inputmode="decimal" step="any" placeholder="${!alt&&e.type==='TEST10K'?(u==='mi'?'6.2':'10'):(!alt&&e.type==='TEST5K'?(u==='mi'?'3.1':'5'):'')}" value="${esc(dist)}" data-in="run" data-f="dist"></div>
    <div><label class="f">Avg HR (bpm)</label><input type="number" inputmode="numeric" value="${esc(r.hr||'')}" data-in="run" data-f="hr"></div>
    <div><label class="f">${alt?'Feel':'Run Feel'} (RPE 1–10)</label><input type="number" inputmode="numeric" min="1" max="10" value="${esc(r.rpe||'')}" data-in="run" data-f="rpe"></div>
   </div>
   ${!alt&&RUN_PROG()&&(e.type==='QA'||e.type==='QB')?`<div style="margin-top:10px"><label class="f">Avg Pace of Hard Reps (mm:ss /${u}, Optional)</label><input type="text" placeholder="${u==='mi'?'7:45':'4:50'}" value="${esc(r.rep||'')}" data-in="run" data-f="rep"><div class="mute small" style="margin-top:4px">Only the hard parts, from your watch's lap splits. Used to check your pace targets.</div></div>`:''}
   ${alt?'':`<label class="tmrow"><input type="checkbox" data-ch="runTm" ${r.tm===true?'checked':''}><span>Ran on a treadmill<br><span class="mute small">Treadmill pace isn't compared with outdoor pace.</span></span></label>`}
   <div class="mute small" style="margin-top:8px" id="runCalc">${alt?'Alternate sessions count toward weekly cardio minutes, not run pace or race charts.':runCalcText(r)}</div>
   ${e.type==='TEST10K'&&!alt?prevTest(e,'TEST10K','10K')+predHtml():''}${e.type==='TEST5K'&&!alt?prevTest(e,'TEST5K','5K'):''}
  </div>`;
}

/* ---------- HYROX race clock + circuit results ---------- */
function circuitLogs(){
  const out=[];
  for(const k of sortedKeys()){
    const e=entry(k);if(e.type!=='HYROX'||!e.day.timed||e.day.t!=='HYROX')continue;
    const d=parseDur((e.log.run||{}).dur);if(d!=null)out.push({key:k,e,dur:d});
  }
  return out;
}
const clockEl=c=>(!c||c.t0==null)?0:(c.end!=null?c.end:Date.now()-c.t0);
function raceBar(e){
  const c=e.log.clock||{},segs=hxSegments(e),running=c.t0!=null&&c.end==null,sp=c.sp||[];
  const next=segs[sp.length];
  let st,btns;
  if(c.t0==null){st='Race clock · start at your first step';btns=`<button class="btn primary" data-act="rcStart">Start</button>`}
  else if(running){st=`Now: <b>${next?`R${next.r+1} · ${esc(next.name)}`:'Finish'}</b>`;
    btns=`<button class="btn primary" data-act="rcSplit">${next&&sp.length<segs.length-1?'Split':'Finish'}</button><button class="btn" data-act="rcStop">Stop</button>`}
  else{st=`Stopped · ${sp.length} split${sp.length===1?'':'s'}, see below`;btns=''}
  return `<div class="rcbar"><div class="grow"><div class="rct" id="rcTime">${fmtMs(clockEl(c))}</div><div class="rcs">${st}</div></div><div class="row" style="flex-wrap:nowrap;gap:6px">${btns}</div></div>`;
}
function raceResults(e){
  const c=e.log.clock||{},segs=hxSegments(e),sp=c.sp||[];
  if(c.t0==null)return '<div class="mute small">Tap Start in the race clock above the circuit, then Split as you finish each run, station and rest. Your split times show here, and Stop fills in the total time.</div>';
  let h=`<div class="row between"><span class="mute small">${c.end==null?'Clock running…':'Clock stopped'}</span><button class="mini" data-act="rcReset">Reset Clock</button></div>`;
  if(sp.length){
    let prev=0,rows='';const tot={run:0,st:0,rest:0},G=racePace()!=null;
    sp.forEach((t,i)=>{const s=segs[i]||{r:0,name:'Extra',k:'st'},d=t-prev;prev=t;tot[s.k]+=d;
      let gc='';if(G){if(s.tgt!=null){const df=d-s.tgt*60000,ok=df<=0;gc=`<td style="color:${ok?'var(--accent2)':'var(--bad)'}">${ok?'−':'+'}${fmtMs(Math.abs(df))}</td>`}else gc='<td class="mute">–</td>'}
      rows+=`<tr><td>R${s.r+1} · ${esc(s.name)}</td><td>${fmtMs(d)}</td>${gc}<td class="mute">${fmtMs(t)}</td></tr>`});
    h+=`<div class="sumrow"><div><b>${fmtMs(tot.st)}</b><span>Stations</span></div><div><b>${fmtMs(tot.run)}</b><span>Running</span></div><div><b>${fmtMs(tot.rest)}</b><span>Rest</span></div></div>
      <table class="splits" style="margin-top:8px"><tr><th>Split</th><th>Time</th>${G?'<th>vs Goal</th>':''}<th>Total</th></tr>${rows}</table>${G?'<div class="mute small" style="margin-top:6px">vs Goal: compared with your goal race pace for that piece. − is faster.</div>':''}`;
  }
  return h;
}
function circuitForm(e){
  const r=e.log.run||{},timed=e.day.timed&&e.day.t==='HYROX';
  const prev=circuitLogs().filter(c=>c.key<e.key).pop();
  return `<div class="card"><h3>Circuit Results</h3><div style="margin-top:8px">${raceResults(e)}</div>
   <div class="mute small" style="margin-top:14px">${timed?'Test: run the clock from the first step to the last wall ball, round rests included.':'Circuit time is optional on normal weeks.'}</div>
   <div class="grid2" style="margin-top:8px">
    <div><label class="f">Total Time (mm:ss)</label><input type="text" placeholder="40:00" value="${esc(r.dur||'')}" data-in="run" data-f="dur"></div>
    <div><label class="f">Avg HR (bpm)</label><input type="number" inputmode="numeric" value="${esc(r.hr||'')}" data-in="run" data-f="hr"></div></div>
   ${timed&&prev?`<div class="small" style="margin-top:8px">Previous timed circuit (${fmtShort(prev.e.date)}): <b>${fmtDur(prev.dur)}</b>. Running volume changes between tests, so compare the Stations time too.</div>`:''}
  </div>`;
}
function raceDayHtml(e){
  const r=e.log.run||{},P=racePace(),d=parseDur(r.dur);
  const items=[chk('r_fuel','Breakfast 2–3 h Before','A meal you have eaten before a hard session. Nothing new on race day.'),
    chk('r_kit','Kit and Check-In','Shoes, ID, timing chip, water, a snack for after.'),
    chk('r_wu','Warm-Up 15–20 min','Easy jog or row, mobility, 2–3 short pickups, a few wall balls and lunges.'),
    chk('r_plan','Pace Plan',P?`First run at goal pace (≈ ${fmtPace(P.run1k)}/km). Don't race the first kilometer.`:'Start controlled. The first kilometer always feels too easy.')];
  let h=`<div class="card"><h3>Race Day</h3><div class="mute small" style="margin-top:6px">8 × 1 km run, each followed by a station: SkiErg, sled push, sled pull, burpee broad jumps, row, farmer's carry, sandbag lunges, wall balls.</div>
    ${P?`<div class="note small">Goal ${esc(fmtDur(P.goal))}: runs ≈ ${fmtPace(P.run1k)}/km, stations ≈ ${fmtDur(P.stations)} in total, Roxzone ≈ ${fmtDur(P.rox)}. Station splits: ${STATIONS.map(s=>`${esc(s.name)} ${fmtDur(P.st[s.id])}`).join(' · ')}. These come from typical shares of race time, a rough guide only.</div>`:''}</div>`;
  h+=itemsHtml(items,e);
  h+=`<div class="card"><h3>Result</h3><div class="grid2" style="margin-top:10px">
    <div><label class="f">Finish Time (h:mm:ss)</label><input type="text" placeholder="1:25:00" value="${esc(r.dur||'')}" data-in="run" data-f="dur"></div>
    <div><label class="f">Avg HR (bpm)</label><input type="number" inputmode="numeric" value="${esc(r.hr||'')}" data-in="run" data-f="hr"></div></div>
    ${P&&d!=null?`<div class="small" style="margin-top:8px">vs goal: <b>${d<=P.goal?'−':'+'}${fmtDur(Math.abs(d-P.goal))}</b></div>`:''}</div>`;
  return h;
}

/* ---------- banners (Today screen) ---------- */
function needBackup(){
  if(!hasData()||LS.get(KEYS.bk)===todayKey())return false;
  return !state.lastBackup||!isKey(state.lastBackup)||daysSince(state.lastBackup)>7;
}
function whatsNewHtml(all){
  const list=all?WHATS_NEW:WHATS_NEW.slice(0,1);
  return list.map(w=>`<div style="margin-top:6px"><b>Version ${esc(w.v)}</b> <span class="mute small">· ${esc(w.date)}</span><ul class="small" style="margin:4px 0;padding-left:18px">${w.items.map(i=>`<li>${esc(i)}</li>`).join('')}</ul></div>`).join('');
}
function bannersHtml(){
  let h='';
  if(ui.verPrompt){
    h+=`<details class="note banner" ${ui.open.ver?'open':''} data-k="ver"><summary style="font-size:14px"><b>Updated to v${esc(APP_VERSION)}.</b> Tap to see what's new.</summary>${whatsNewHtml(false)}Your data was kept. Exporting a backup now is recommended.</details>
      <div class="row" style="margin:-4px 0 10px"><button class="btn primary" data-act="export">Export Backup</button><button class="btn ghost" data-act="verOk">Dismiss</button></div>`;
  }else if(needBackup()){
    const d=state.lastBackup&&isKey(state.lastBackup)?daysSince(state.lastBackup):null;
    h+=`<div class="note banner"><b>Back Up Your Data.</b> ${d==null?"You haven't exported a backup on this device yet.":`Your last backup was ${d} days ago (${fmtShort(pk(state.lastBackup))}).`} Workout data lives only in this browser.
      <div class="row" style="margin-top:8px"><button class="btn primary" data-act="export">Export Backup</button><button class="btn ghost" data-act="bkDismiss">Not Today</button></div></div>`;
  }
  const f=fatigueCheck(todayKey());
  if(f&&state.fatigueDismissed!==f.key){
    const nw=nextLiftWeek(curCi());
    if(nw&&!nw.deload&&nw.kind!=='pause'&&!(isHX()&&nw.test))h+=`<div class="card tint" style="--c:var(--bad)"><h3>Signs of Fatigue</h3>
      <div style="margin-top:6px">Consider making next week a deload.</div>
      <ul class="small mute" style="margin:6px 0;padding-left:18px">${f.reasons.map(r=>`<li>${esc(r)}</li>`).join('')}</ul>
      <div class="mute small">A deload week here means 90% loads, sets cut by a third, no finishers and easy runs. Details: Settings → About → User Manual.</div>
      <div class="row" style="margin-top:10px"><button class="btn primary" data-act="earlyDeload" data-w="${nw.wid}">Make ${esc(weekLabel(nw))} a Deload</button><button class="btn ghost" data-act="fatigueDismiss" data-k="${f.key}">Dismiss</button></div></div>`;
  }
  return h;
}
function holiNote(e){
  if(e.day.hol&&legacyTrainer())return '';
  const hol=holidayOf(e.key);if(!hol)return '';
  const k=TYPES[e.type].kind;let t;
  if(k==='off')t=`${hol}. Enjoy the day off.`;
  else if(k==='run')t=`${hol}. Run early if the day is busy, or use Modify Session → Move to Another Day.`;
  else if(k==='lift')t=`${hol}: check gym hours. If it's closed, use Modify Session → Move to Another Day.`;
  else t=`${hol}.`;
  return `<div class="note small" style="margin-bottom:0">★ ${esc(t)}</div>`;
}
function moveNote(e){
  const m=e.log.move;if(!m)return '';
  if(m.to)return `<div class="note cy small" style="margin-bottom:0">This day's ${esc(TYPES[m.type]?TYPES[m.type].label:'session')} was moved to ${esc(fmtLong(pk(m.to)))}. <button class="mini" data-act="unmove">Undo Move</button></div>`;
  return `<div class="note cy small" style="margin-bottom:0">Moved here from ${esc(fmtLong(pk(m.from)))}. <button class="mini" data-act="unmove">Undo Move</button></div>`;
}
function moveHtml(e){
  if(e.log.move)return `<div class="mute small">This session was moved. Undo the move first to move it again.</div>`;
  if(status(e)==='done'||['off','race','skip'].includes(TYPES[e.type].kind))return '<div class="mute small">Nothing to move today.</div>';
  const opts=moveOptions(e);
  if(!opts.length)return '<div class="mute small">No open days left this week. Skip it rather than stacking two sessions on one day.</div>';
  return `<div class="mute small" style="margin-bottom:2px">${e.key<todayKey()?'Missed it? Pick a day. This day becomes rest, and anything already planned on the new day is replaced.':'The two days swap sessions.'} Best options first.</div>`+
    opts.map(o=>`<button class="mv" data-act="move" data-to="${o.key}"><span class="grow"><b>${esc(fmtLong(o.date))}</b><br><span class="small mute">${o.swap?'Swaps with':'Replaces'}: ${esc(TYPES[o.from].label)}</span></span>
     <span class="small mvw ${o.issues.length?'warn':'ok'}">${o.issues.length?'⚠ '+esc(o.issues.join('; ')):'✓ Good fit'}</span></button>`).join('');
}

/* ============================================================
   VIEW: DAY
   ============================================================ */
/* Modify Session: session length, swap, injury alternate, move, other workouts and week changes in one place */
function modifyCard(e){
  const s=status(e),kind=TYPES[e.type].kind,l=e.log,running=['running','paused'].includes(sessState(e));
  const opts=durOptions(e),T=targetOf(e),P=planMins(e),swapped=l.type&&l.type!==e.day.t;
  const co=kind==='run'?cardioFor(e.type):[],cur=l.cardio||'';
  const canReplace=kind!=='off'&&!running&&!isReplaced(l)&&l.status!=='done';
  const sum=[];
  if(T&&T<P)sum.push(`${T} min`);if(swapped)sum.push('Swapped');if(cur&&cardioOf(e))sum.push(cardioOf(e).name);if(l.move)sum.push('Moved');
  if((l.other||[]).length)sum.push(`${l.other.length} other workout${l.other.length>1?'s':''}`);
  const w=e.week;
  let h=`<details class="card mods" data-k="mod" ${ui.open.mod?'open':''}><summary><h3 style="font-size:17px">Modify Session</h3>${sum.length?`<span class="msum">${esc(sum.join(' · '))}</span>`:''}</summary><div class="mbody">`;
  h+=`<div class="stack" style="margin-top:12px">`;
  if(opts.length>1)h+=`<div><label class="f">Session Length</label><select data-ch="dur">${opts.map(o=>`<option value="${o.v}" ${(o.v==='full'?!T||T>=P:String(T)===o.v)?'selected':''}>${esc(o.label)}</option>`).join('')}</select></div>`;
  h+=`<div><label class="f">Swap Today's Session To…</label><select data-ch="swap">
     ${SWAP_TYPES[PROG].concat(SWAP_TYPES[PROG].includes(e.day.t)?[]:[e.day.t]).filter(t=>TYPES[t]&&t!=='SKIP').map(t=>`<option value="${t}" ${t===e.type?'selected':''}>${esc(TYPES[t].label)}</option>`).join('')}</select>${swapped?`<div class="mute small" style="margin-top:4px">Planned: ${esc(TYPES[e.day.t].label)}</div>`:''}</div></div>`;
  const cn=cutNote(e);if(cn)h+=`<div class="mute small" style="margin-top:8px">${esc(cn)}</div>`;
  if(co.length)h+=`<div class="msec"><label class="f">Injured (e.g. Rolled Ankle) or Can't Run Today? Do This Session As…</label>
      <select data-ch="cardio"><option value="" ${cur?'':'selected'}>Run (Planned)</option>${co.map(c=>`<option value="${c.k}" ${cur===c.k?'selected':''}>${esc(c.name)}</option>`).join('')}</select>
      ${cur?'<div class="mute small" style="margin-top:6px">Sharp pain, swelling, or trouble bearing weight: stop and get it checked before training through it.</div>':''}</div>`;
  h+=`<details class="msec" style="padding:0;border:0;background:none;box-shadow:none;margin:14px 0 0" data-k="mv" ${ui.open.mv?'open':''}><summary style="font-size:13.5px">Move to Another Day This Week</summary>${moveHtml(e)}</details>`;
  h+=`<div class="msec"><label class="f">Trained Differently or Did More?</label><div class="row">
      ${canReplace?`<button class="btn grow" data-act="otherNew" data-k="replace">Did Something Different</button>`:''}
      <button class="btn ${canReplace?'':'grow'}" data-act="otherNew" data-k="extra">+ Add Workout</button></div>
      <div class="mute small" style="margin-top:6px">${canReplace?'A class, lifting with a friend, a hike: log it so it counts.':'Did a class, a hike or a second session? Log it so it counts.'}</div></div>`;
  h+=`<div class="msec"><label class="f">Ill or Travelling? (Changes the Whole Plan)</label><div class="calrow" style="margin-top:2px"><button class="mini" data-act="ins" data-k="pause" data-ci="${e.loc.wi}">Shift Plan Forward 1 Week</button>${w.pause||w.taper?'':`<button class="mini" data-act="ins" data-k="repeat" data-ci="${e.loc.wi}">Repeat This Week</button>`}</div></div>`;
  return h+`</div></details>`;
}
function viewDay(){
  const e=entry(ui.date);
  if(!e)return '<div class="card">Date outside the plan.</div>';
  const meta=TYPES[e.type],today=todayKey(),s=status(e),w=e.week,kind=meta.kind;
  const mins=kind==='off'||kind==='race'||kind==='skip'?0:sessPlanned(e);
  const a=adherence();
  let h=bannersHtml();
  if(ui.date===today)h+=bwPromptHtml();
  if(today<keyAt(0,0)){const dd=Math.round((START-pk(today))/DAY_MS);
    h+=`<div class="card tint" style="--c:var(--accent2)"><h3>Your Plan Starts ${esc(fmtLong(START))}</h3><div class="mute small" style="margin-top:6px">${dd} day${dd>1?'s':''} to go. Until then: easy cardio, mobility, and Settings → Equipment and Goals${isHX()?', plus your 5K time and race weights':''}. Week 1 is below.</div></div>`}
  h+=`<div class="row between" style="margin-bottom:8px">
    <button class="btn ghost" data-act="weekNav" data-d="-1">‹ Week</button>
    <div class="small mute" style="text-align:center">${esc(weekLabel(w))} · ${e.loc.wi+1} of ${WEEKS}</div>
    <button class="btn ghost" data-act="weekNav" data-d="1">Week ›</button></div>`;
  h+=weekStrip(e.loc.wi,e.key);
  const lifts=w.lifts&&kind==='lift'&&!['LIFT2','LEGS_LIGHT','HYROX','STR_B'].includes(e.type)?`<span class="pill">Main Lifts ${w.deload?'3'+w.lifts.slice(1).replace('x','×'):w.lifts.replace('x','×')}</span>`:'';
  const raceDays=isHX()&&isKey(state.settings.raceDate)?Math.round((pk(state.settings.raceDate)-pk(today))/DAY_MS):null;
  h+=`<div class="row" style="margin:12px 0 2px">
     <span class="pill on">${esc(blockName(w.block))}</span>
     <span class="pill">RPE ${esc(w.rpe)}</span>${lifts}
     ${w.taper?`<span class="pill warn">${w.raceWeek?'Race Week':'Taper'}</span>`:(w.deload?`<span class="pill warn">${w.early?'Early Deload':'Deload'}</span>`:'')}${w.test?'<span class="pill warn">Test Week</span>':''}
     ${w.repeat?'<span class="pill warn">Repeat Week</span>':''}${w.pause?'<span class="pill warn">Pause Week</span>':''}
     ${raceDays!=null&&raceDays>=0?`<span class="pill warn">${raceDays?raceDays+' Days to Race':'Race Day'}</span>`:''}
     <span class="pill ${a.pct>=80&&a.p?'good':''}">${a.p?a.pct+'% on Plan':'Day 1'}</span>
     ${ui.date!==today?'<button class="mini" data-act="today">Jump to Today</button>':''}
   </div>`;
  h+=`<div class="mute small" style="margin:4px 2px">${esc(fillDays(w.focus))}</div>`;
  h+=`<div class="card tint" ${typeStyle(e.type)}>
    <div class="row between"><div><h1>${esc(meta.label)}</h1><div class="mute" style="margin-top:3px">${fmtLong(e.date)}${mins?` · ≈${mins} min`:''}</div></div>
    ${s==='done'?'<span class="pill good">Done ✓</span>':(s==='skipped'?'<span class="pill">Skipped</span>':'')}</div>
    ${e.day.note&&!e.log.move&&!(e.log.type&&e.log.type!==e.day.t)?`<div class="note" style="margin-top:10px">${esc(fillDays(state.carry?e.day.note.replace(/Enter your own weights and reps\./,'Targets start from your previous plan; adjust them if they feel off.'):e.day.note))}</div>`:''}
    ${holiNote(e)}${moveNote(e)}
    ${e.type==='SKIP'?`<div style="margin-top:10px"><button class="btn primary" data-act="goto" data-d="${firstDayKey()}">Go to the First Session (${esc(fmtShort(pk(firstDayKey())))})</button></div>`:''}
  </div>`;
  if(e.type!=='SKIP'){
    h+=`<div class="card"><div class="row">
      <button class="btn ${s==='done'?'good':'primary'} grow" data-act="status" data-s="done">${s==='done'?'Completed ✓ (Tap to Undo)':'Mark Complete'}</button>
      <button class="btn ${s==='skipped'?'on':''}" data-act="status" data-s="skipped">${s==='skipped'?'Skipped':'Skip'}</button></div></div>`;
    if(kind!=='race')h+=modifyCard(e);
  }
  h+=otherList(e);
  if(timedKind(e)&&!isReplaced(e.log)){autoPause(e);h+=sessCard(e)}
  if(kind==='lift'){
    const prs=(computePRs().bySet[e.key])||{};
    if(w.n===1&&w.kind==='plan')h+=state.carry?`<div class="note cy">Week 1: targets come from what you lifted in your previous plan (converted where the exercise changed). Exercises you haven't done before: enter your own. From Week 2 on, targets follow what you log here.</div>`
      :`<div class="note cy">Week 1: enter your own weight and reps for every set. They become your starting point. From Week 2 on, a Target and a Do Not Exceed ceiling appear under each set, based on what you log.</div>`;
    const cn=cutNote(e);if(cn)h+=`<div class="note cy small">${esc(cn)}</div>`;
    if(e.type==='HYROX'){const rn=hxRunNote(e);if(rn)h+=`<div class="note small">${esc(rn)}</div>`;h+=`<div class="rcsticky">${raceBar(e)}</div>`}
    h+=itemsHtml(buildLift(e),e,prs);
    if(e.type==='HYROX'){h+=circuitForm(e);h+=`<details><summary>Gym Closed or Travelling?</summary>3 rounds: 1 km run + 20 burpee broad jumps + 20 bodyweight walking lunges + 20 air squats, 2–3 min rest. Log the time in the notes, not the circuit time, so test comparisons stay fair.</details>`}
    if(e.type==='LIFT2'||e.type==='STR_B')h+=`<details><summary>Travelling?</summary>20 min bodyweight circuit: split squats, push-ups, inverted rows or pull-ups, side planks. Or an easy jog.</details>`;
  }else if(kind==='run'){
    const rb=buildRun(e);
    const cn=cutNote(e);if(cn)h+=`<div class="note cy small">${esc(cn)}</div>`;
    h+=goalFocusHtml(e);
    h+=`<div class="card"><h3>${esc(rb.title)}</h3>${rb.lines.map(l=>`<div class="mute" style="margin-top:6px">${esc(l)}</div>`).join('')}${hrHtml(e,!!rb.alt)}</div>`;
    h+=runStepHtml(e);
    h+=itemsHtml(rb.items,e);
    h+=runForm(e);
  }else if(kind==='mob'){
    h+=`<div class="mute small" style="margin:6px 2px">Do this even on a travel weekend. No equipment needed.</div>`;
    h+=itemsHtml(buildMob(),e);
  }else if(kind==='race'){
    h+=raceDayHtml(e);
  }else if(kind==='off'){
    h+=`<div class="card mute">Rest day. An easy walk is fine. Missed a session earlier this week? Open it and use Modify Session → Move to Another Day.</div>`;
  }
  if(kind==='lift'||kind==='run'||kind==='mob'){
    const sl=state.settings.trackSleep,runOnly=kind==='run';
    const rpeBox=kind==='mob'?'':(runOnly?`<div><label class="f">Session RPE</label><div class="mute small" style="padding:6px 0">${(e.log.run||{}).rpe?`<b style="color:var(--text)">${esc(e.log.run.rpe)}</b> · `:''}Filled in from your Run Feel above.</div></div>`
      :`<div><label class="f">Session RPE (1–10)</label><select data-ch="rpe"><option value="">–</option>${[1,2,3,4,5,6,7,8,9,10].map(n=>`<option ${String(e.log.rpe)===String(n)?'selected':''}>${n}</option>`).join('')}</select></div>`);
    const sleepBox=sl?`<div><label class="f">Sleep Last Night (h)</label><input type="number" inputmode="decimal" step="0.5" value="${esc(e.log.sleep||'')}" data-in="field" data-f="sleep"></div>`:'';
    h+=`<div class="card"><h3>Session Notes</h3>${rpeBox||sleepBox?`<div class="grid2" style="margin-top:10px">${rpeBox}${sleepBox}</div>`:''}
      <label class="f" style="margin-top:10px">Notes</label><textarea data-in="field" data-f="notes" placeholder="How it felt, pain vs soreness, what to change…">${esc(e.log.notes||'')}</textarea>
      <div class="mute small" style="margin-top:6px">${sl?'Short sleep? Lower intensity before skipping. ':''}Sharp or joint pain: stop that movement and swap it.</div></div>`;
  }
  if(e.loc.wi===WEEKS-1&&kind!=='race'){
    h+=`<div class="card tint" style="--c:var(--accent2)"><h3>Last Week of the Plan</h3><div class="mute" style="margin:6px 0 10px">Want to keep going? Add another 4-week cycle (3 build weeks + a deload) that picks up from your latest loads.</div>
      <button class="btn good" data-act="addWeeks" data-n="4">Add 4 More Weeks</button></div>`;
  }
  return h;
}

/* ============================================================
   FOCUS MODE (same cards and handlers as the normal view)
   ============================================================ */
function focusItems(e){
  const k=TYPES[e.type].kind;
  if(k==='lift')return buildLift(e);
  if(k==='run')return [{virt:'runinfo',id:'_runinfo'}].concat(buildRun(e).items,[{virt:'runlog',id:'_runlog'}]);
  if(k==='mob')return buildMob();
  return [];
}
/* Steps: one item, one superset pair, or one circuit round */
function focusSteps(items){
  const st=[];let i=0;
  while(i<items.length){
    const it=items[i];
    if(it.check||it.virt){st.push([it]);i++;continue}
    if(it.group){const g=[];while(i<items.length&&items[i].group===it.group){g.push(items[i]);i++}
      if(it.group==='C'){for(let r=0;r<g[0].sets;r++){const step=g.slice();step.round=r;st.push(step)}}else st.push(g);continue}
    st.push([it]);i++;
  }
  return st;
}
function unitsOf(it){return it.virt==='runinfo'?0:((it.check||it.virt)?1:it.sets)}
function stepUnits(g){return g.round!=null?g.length:g.reduce((a,b)=>a+unitsOf(b),0)}
function stepDone(g){
  if(g.round!=null){const ex=(state.logs[ui.date]||{}).ex||{};return g.filter(it=>(((ex[it.id]||{}).sets||[])[g.round]||{}).d).length}
  return g.reduce((a,b)=>a+Math.min(doneOf(b),unitsOf(b)),0);
}
function stepLabel(it){
  if(it.virt==='runinfo')return 'Session';if(it.virt==='runlog')return 'Log Your Run';
  if(it.check){
    if(it.id==='wu'||/_wu$/.test(it.id))return 'Warm-Up';
    if(/_cd$/.test(it.id))return 'Cooldown';
    if(it.id==='strides')return 'Strides';
    if(it.id==='qb_t')return 'Main Set';
    if(it.id==='weak')return 'Weak Station';
    return 'Mobility';
  }
  return '';
}
function doneOf(it){
  if(it.virt==='runinfo')return 0;
  if(it.virt==='runlog')return parseDur(((state.logs[ui.date]||{}).run||{}).dur)?1:0;
  if(it.check)return (((state.logs[ui.date]||{}).chk)||{})[it.id]?1:0;
  const x=((state.logs[ui.date]||{}).ex||{})[it.id];const s=(x&&x.sets)||[];let n=0;for(let i=0;i<it.sets;i++)if(s[i]&&s[i].d)n++;return n}
function viewFocus(){
  const e=entry(ui.date);autoPause(e);
  const steps=focusSteps(focusItems(e));
  if(!steps.length){ui.focus=null;return viewDay()}
  const f=ui.focus;f.step=clamp(f.step,0,steps.length-1);
  const g=steps[f.step];f.sub=clamp(f.sub||0,0,g.length-1);
  const it=g[f.sub],prs=(computePRs().bySet[e.key])||{};
  const tot=steps.reduce((s,x)=>s+stepUnits(x),0),dn=steps.reduce((s,x)=>s+stepDone(x),0);
  const st=sessState(e);
  let h=`<div class="fhead"><button class="btn ghost" data-act="focusExit">‹ Full View</button><div class="fprog">Step ${f.step+1} of ${steps.length}</div></div>
    <div class="row between"><div class="bar grow"><i style="width:${tot?Math.round(dn/tot*100):0}%"></i></div><span class="small mute">${dn}/${tot} Done</span></div>
    <div class="row between" style="margin-top:6px">${sessClockHtml(e)||'<span class="small mute">Clock not started.</span>'}${st==='paused'?'<button class="mini" data-act="resumeClock">Resume Clock</button>':''}</div>
    ${st==='paused'?pausedNote(e):''}
    <div id="ftimer" class="ftimer" role="timer" aria-live="off"><div class="ftl" id="ftLab">Rest</div><div class="fttime" id="ftTime">0:00</div><div class="small mute" id="ftUntil"></div>
      <div class="row"><button class="btn" data-act="timerAdd">+30 s</button><button class="btn" data-act="timerStop">Skip Rest</button></div></div>`;
  if(g.round!=null){
    const rd=g[0].sets,last=g[g.length-1];let no=0;
    h+=raceBar(e)+`<div class="circ"><div class="circh"><span class="cond">Round ${g.round+1} of ${rd}</span>${g.round<rd-1&&last.restLabel?`<span>then rest ${esc(last.restLabel)}</span>`:'<span>last round</span>'}</div>`;
    h+=`<div class="focus">${g.map(x=>exerciseCard(x,e,prs,{only:g.round,no:x.run?null:++no})).join('')}</div></div>`;
    return h+focusNav(steps,f,g);
  }
  if(it.check||it.virt){
    h+=`<div class="fstep">${esc(stepLabel(it))}</div><div class="focus">`;
    if(it.check)h+=checkRow(it,e);
    else if(it.virt==='runinfo'){const rb=buildRun(e);h+=goalFocusHtml(e)+`<div class="card"><h3>${esc(rb.title)}</h3>${rb.lines.map(l=>`<div class="mute" style="margin-top:6px">${esc(l)}</div>`).join('')}${hrHtml(e,!!rb.alt)}</div>`+runStepHtml(e)}
    else h+=runForm(e);
    h+=`</div>`;
    return h+focusNav(steps,f,g);
  }
  if(g.length>1){
    h+=`<div class="sslab" style="margin-top:10px;font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--accent2)">Superset · Alternate, Rest ${esc(g[g.length-1].restLabel||'')}</div>
      <div class="ftabs">${g.map((x,j)=>`<button class="${j===f.sub?'on':''}" data-act="fsub" data-k="${j}">${esc(x.name)}<small>${doneOf(x)}/${x.sets} Sets Done</small></button>`).join('')}</div>`;
  }
  h+=`<div class="focus">${exerciseCard(it,e,prs)}</div>`;
  if(it.rest>0)h+=`<button class="btn ghost" style="width:100%;margin-top:4px" data-act="timer" data-s="${it.rest}">Start Rest Timer · ${esc(it.restLabel||fmtClock(it.rest*1000))}</button>`;
  if(g.length>1){const o=g[1-f.sub];if(o&&doneOf(o)<o.sets)h+=`<div class="small mute">Next set: ${esc(o.name)} (switches automatically when you tap a set done).</div>`}
  return h+focusNav(steps,f,g);
}
function focusNav(steps,f,g){
  const e=entry(ui.date),last=f.step>=steps.length-1,st=sessState(e);
  const full=stepDone(g)>=stepUnits(g)||g[0].virt==='runinfo';
  let h=`<div class="fnav"><button class="btn" data-act="fprev" ${f.step===0?'disabled':''}>‹ Previous</button><button class="btn ${full?'primary':''}" data-act="fnext" ${last?'disabled':''}>Next ›</button></div>`;
  if(last||st==='paused')h+=`<div style="margin-top:10px">${st==='done'?'<button class="btn good" style="width:100%" data-act="focusExit">Done: Back to Full View</button>':(st==='none'?'<button class="btn primary big" data-act="startAsk">▶ Start Workout</button>':'<button class="btn primary big" data-act="finishAsk">Finish Workout</button>')}</div>`;
  return h;
}

/* ============================================================
   VIEW: PLAN
   ============================================================ */
function weekPattern(){
  if(!isHX())return PROGRAMS[PROG].week;
  const w=planWeek(Math.max(PLAN_FIRST,2));
  return w.days.map((d,i)=>`${dayName(i)} ${HX_TYPES[d.t].label.replace(/ ·.*$/,'').replace('-Body Strength','').replace(' Conditioning',' Circuit')}`).join(' · ');
}
function calendarCard(){
  const ci=curCi(),w=CAL[ci],u=undoInsertInfo();
  return `<div class="card tint" style="--c:var(--accent2)"><h3>Calendar Changes</h3>
    <div class="mute small" style="margin:6px 0 10px">Ill or travelling? Insert a week after <b>${esc(weekLabel(w))}</b> (the current week). Logged days stay on their dates; only later weeks move.</div>
    <div class="row"><button class="btn" data-act="ins" data-k="pause" data-ci="${ci}">Shift Plan Forward 1 Week</button>${w.pause||w.taper?'':`<button class="btn" data-act="ins" data-k="repeat" data-ci="${ci}">Repeat This Week</button>`}</div>
    ${(state.inserts||[]).length?`<div class="small" style="margin-top:10px">Inserted: ${CAL.filter(x=>x.kind!=='plan').map(x=>`${esc(weekLabel(x))} (${fmtShort(dateAt(x.ci,0))})`).join(', ')}</div>`:''}
    ${u?`<div style="margin-top:10px"><button class="btn danger" data-act="undoIns">Undo Last Change (${esc(u.label)})</button></div>`:''}
    ${(state.hiddenLogs||[]).length?`<div class="mute small" style="margin-top:8px">${state.hiddenLogs.length} logged day${state.hiddenLogs.length>1?'s are':' is'} hidden by an undone change. They stay in your data and backups.</div>`:''}</div>`;
}
function viewPlan(){
  const today=todayKey();
  let h=`<div class="page-title">${esc(progName())}</div>
   <div class="mute small" style="margin:0 2px 8px">${WEEKS} weeks · ${fmtShort(START)}, ${START.getFullYear()} → ${fmtShort(END)}, ${END.getFullYear()}${isHX()&&PLAN_FIRST>1?` (starting at Week ${PLAN_FIRST})`:''}<br>${esc(weekPattern())}</div>`;
  if(state.jump)h+=`<div class="note cy small"><b>Jump High is on${jumpSince()?` (since ${esc(fmtShort(pk(jumpSince())))})`:''}.</b> Jump blocks on ${esc(JUMP_DAYS[PROG].J1==='LEGS'?'Legs and Lift 2':(PROG==='lift'?'Lower A and Lower B':'Strength A and B'))} days, a tendon block once a week, and a vertical jump test in test weeks.</div>`;
  h+=calendarCard();
  let lastBlock=0;
  CAL.forEach((w,wi)=>{
    if(w.block!==lastBlock){h+=`<div class="blockh">${esc(blockName(w.block))}</div>`;lastBlock=w.block}
    let p=0,d=0;for(let di=0;di<7;di++){const e=entry(keyAt(wi,di));if(countable(e,today)){p++;if(status(e)==='done')d++}}
    const cur=today>=keyAt(wi,0)&&today<=keyAt(wi,6);
    h+=`<div class="card wk ${cur?'cur':''}">
      <div class="row between"><div><b style="font-size:17px">${esc(weekLabel(w))}</b> <span class="mute small">${fmtShort(dateAt(wi,0))} – ${fmtShort(dateAt(wi,6))}</span></div>
      <div class="row">${w.taper?`<span class="pill warn">${w.raceWeek?'Race Week':'Taper'}</span>`:(w.deload?`<span class="pill warn">${w.early?'Early Deload':'Deload'}</span>`:'')}${w.test?'<span class="pill warn">Test</span>':''}${w.repeat?'<span class="pill warn">Repeat</span>':''}${w.pause?'<span class="pill warn">Pause</span>':`<span class="pill">RPE ${esc(w.rpe)}</span><span class="pill">${esc(String(w.lifts).replace('x','×'))}</span>`}</div></div>
      <div class="mute small" style="margin-top:4px">${esc(fillDays(w.focus))}</div>
      ${w.early&&!w.taper?`<div style="margin-top:6px"><button class="mini" data-act="cancelDeload" data-w="${w.wid}">Cancel Early Deload</button></div>`:''}
      ${weekStrip(wi,ui.date)}
      ${p?`<div class="row" style="margin-top:10px"><div class="bar grow"><i style="width:${Math.round(d/p*100)}%"></i></div><span class="small mute">${d}/${p}</span></div>`:''}
    </div>`;
  });
  h+=`<div class="card tint" style="--c:var(--accent2);margin-top:20px"><h3>Keep Going</h3>
    <div class="mute" style="margin:6px 0 12px">Add weeks after Week ${PLAN_WEEKS}. Extra weeks run in 4-week cycles (3 build weeks + 1 deload) and start from your latest loads.${isHX()&&state.settings.fitRace?' Your plan is fitted to your race date, so added weeks come after it.':''}</div>
    <div class="row"><button class="btn good" data-act="addWeeks" data-n="4">Add 4 Weeks</button>
    <button class="btn" data-act="addWeeks" data-n="1">Add 1 Week</button>
    ${state.extra>0?`<button class="btn danger" data-act="removeWeek">Remove Last Week</button>`:''}</div>
    ${state.extra>0?`<div class="mute small" style="margin-top:8px">${state.extra} extra week${state.extra>1?'s':''} added so far.</div>`:''}</div>`;
  return h;
}

/* ============================================================
   VIEW: PROGRESS
   ============================================================ */
function lineChart(pts,o){
  o=o||{};const fmt=o.fmt||(v=>trim(v)),H=o.h||170,tg=o.target!=null&&isFinite(o.target)?o.target:null;
  pts=pts.filter(p=>p.v!=null&&isFinite(p.v));
  if(!pts.length)return `<div class="empty">${o.empty||'Nothing logged yet.'}</div>`;
  const W=340,Lm=42,Rm=12,T=12,B=24;
  const vs=pts.map(p=>p.v).concat(tg!=null?[tg]:[]);
  let lo=Math.min(...vs),hi=Math.max(...vs);
  if(lo===hi){lo-=1;hi+=1}
  const pd=(hi-lo)*.12;lo-=pd;hi+=pd;
  const X=i=>pts.length===1?(Lm+(W-Lm-Rm)/2):Lm+(W-Lm-Rm)*i/(pts.length-1);
  const Y=v=>T+(H-T-B)*(1-(v-lo)/(hi-lo));
  let g='';
  for(let k=0;k<3;k++){const v=lo+(hi-lo)*k/2;g+=`<line x1="${Lm}" x2="${W-Rm}" y1="${Y(v)}" y2="${Y(v)}" class="grid"/><text x="${Lm-6}" y="${Y(v)+4}" text-anchor="end" class="ax">${fmt(v)}</text>`}
  const path=pts.map((p,i)=>`${i?'L':'M'}${X(i).toFixed(1)} ${Y(p.v).toFixed(1)}`).join(' ');
  const dots=pts.map((p,i)=>`<circle cx="${X(i).toFixed(1)}" cy="${Y(p.v).toFixed(1)}" r="3.8" class="dot${p.hollow?' hollow':''}"><title>${esc(p.label)}: ${fmt(p.v)}${p.hollow?` (${o.hollowNote||'alternate, converted'})`:''}</title></circle>`).join('');
  let lab=`<text x="${X(0)}" y="${H-6}" class="ax" text-anchor="${pts.length>1?'start':'middle'}">${esc(pts[0].label)}</text>`;
  if(pts.length>1)lab+=`<text x="${X(pts.length-1)}" y="${H-6}" class="ax" text-anchor="end">${esc(pts[pts.length-1].label)}</text>`;
  const tl=tg!=null?`<line x1="${Lm}" x2="${W-Rm}" y1="${Y(tg).toFixed(1)}" y2="${Y(tg).toFixed(1)}" class="tline"/><text x="${W-Rm}" y="${(Y(tg)-4).toFixed(1)}" text-anchor="end" class="tlab">Target ${fmt(tg)}</text>`:'';
  return `<svg viewBox="0 0 ${W} ${H}" class="chart">${g}${tl}<path d="${path}" class="ln"/>${dots}${lab}</svg>`;
}
function barChart(vals,labels,tip,o){
  o=o||{};
  const W=340,H=o.h||130,Lm=8,Rm=8,T=o.vals?16:10,B=o.stagger?32:22,max=Math.max(1,...vals),bw=(W-Lm-Rm)/vals.length;
  let s='';
  vals.forEach((v,i)=>{const hh=(H-T-B)*v/max,x=Lm+i*bw+bw*.15;
    s+=`<rect x="${x.toFixed(1)}" y="${(H-B-hh).toFixed(1)}" width="${(bw*.7).toFixed(1)}" height="${hh.toFixed(1)}" rx="3" class="cbar"><title>${esc(tip(i,v))}</title></rect><text x="${(x+bw*.35).toFixed(1)}" y="${o.stagger&&i%2?H-4:(o.stagger?H-17:H-7)}" text-anchor="middle" class="ax${o.small?' s':''}">${esc(labels[i])}</text>`;
    if(o.vals)s+=`<text x="${(x+bw*.35).toFixed(1)}" y="${(H-B-hh-4).toFixed(1)}" text-anchor="middle" class="val">${Math.round(v)}</text>`});
  return `<svg viewBox="0 0 ${W} ${H}" class="chart">${s}</svg>`;
}
function firstLast(id){
  let first=null,last=null,lastAny=null;
  for(const k of sortedKeys()){
    const w=topW(state.logs[k],id);if(w==null)continue;
    if(first==null)first=w;
    lastAny=w;
    if(!CAL[locate(k).wi].deload)last=w;
  }
  return {first,last:last!=null?last:lastAny};
}
function z2base(){const r=z2PaceRuns().runs;return r.length?r[0]:null}
function z2baseText(){const b=z2base();if(!b)return 'Log your first Zone 2 run.';return `${fmtPace(b.pace)}/${state.settings.units}${b.hr?` · ${b.hr} bpm`:''}${b.tm?' · treadmill':''}`}
function runChart(runs){
  const m=ui.runMode,u=state.settings.units;
  if(m==='z2pace')return lineChart(z2PaceRuns().runs.map(r=>({label:fmtShort(r.e.date),v:r.pace})),{fmt:fmtPace})+`<div class="mute small">Min per ${u}. Lower is faster.${z2SurfaceNote()}</div>`;
  if(m==='z2hr')return lineChart(runs.filter(r=>!r.alt&&r.e.type==='Z2'&&r.hr!=null).map(r=>({label:fmtShort(r.e.date),v:r.hr})),{fmt:v=>Math.round(v)})+`<div class="mute small">Same pace at lower HR means aerobic fitness is improving.</div>`;
  const tmNote=t=>runs.some(r=>r.tm&&r.e.type===t&&r.dur!=null)?'<div class="mute small">Hollow dots are treadmill runs, usually a little faster than outdoors.</div>':'';
  if(m==='tenk')return lineChart(runs.filter(r=>!r.alt&&r.e.type==='TEST10K'&&r.dur!=null).map(r=>({label:fmtShort(r.e.date),v:r.dur,hollow:r.tm})),{fmt:fmtDur,hollowNote:'treadmill'})+tmNote('TEST10K');
  if(m==='fivek')return lineChart(runs.filter(r=>!r.alt&&r.e.type==='TEST5K'&&r.dur!=null).map(r=>({label:fmtShort(r.e.date),v:r.dur,hollow:r.tm})),{fmt:fmtDur,hollowNote:'treadmill'})+tmNote('TEST5K');
  if(m==='runmin')return weeklyRunChart();
  if(m==='circuit')return lineChart(circuitLogs().map(c=>({label:fmtShort(c.e.date),v:c.dur})),{fmt:fmtDur,empty:'Log the total time on a timed circuit (test weeks) to see it here.'});
  const w=new Array(WEEKS).fill(0);runs.forEach(r=>{w[r.e.loc.wi]+=r.dur||0});otherLogs().filter(otherCardio).forEach(o=>{if(o.ci<WEEKS)w[o.ci]+=o.mins||0});
  return barChart(w,CAL.map(x=>shortLabel(x).replace('W','')),(i,v)=>`${weekLabel(CAL[i])}: ${Math.round(v)} min`,{small:WEEKS>16})+'<div class="mute small">Cardio minutes per week: runs, cardio alternates and cardio-type other workouts (week number on the axis; P = pause week, R = repeat).</div>';
}
function stationCard(){
  const S=stationStats(),have=S.list.filter(x=>x.avg!=null),f=state.settings.focusStation;
  let h=`<div class="card"><h3>Stations</h3><div class="mute small" style="margin:4px 0 8px">Average split per round over your last 3 timed circuits (race clock), compared with ${S.mode==='goal'?'your goal race pace':'the typical share of race time each station takes'}. Burpee broad jumps are per 10 reps.</div>`;
  if(!have.length)return h+'<div class="empty">Use the race clock on circuit days (Start, then Split after each station). Station splits show up here.</div></div>';
  h+=`<table><tr><th>Station</th><th>Avg</th><th>Best</th><th>${S.mode==='goal'?'vs Goal':'Relative'}</th></tr>`;
  S.list.forEach(x=>{
    if(x.avg==null){h+=`<tr><td>${esc(x.name)}</td><td colspan="3" class="mute">–</td></tr>`;return}
    const pct=Math.round((x.ratio-1)*100),weak=S.weakest&&S.weakest.id===x.id;
    h+=`<tr${weak?' class="weakrow"':''}><td>${weak?'<b>':''}${esc(x.name)}${weak?'</b> ⚠':''}</td><td>${fmtMs(x.avg*60000)}</td><td>${fmtMs(x.best*60000)}</td>
      <td style="color:${pct>5?'var(--bad)':(pct<-5?'var(--accent2)':'inherit')}">${pct>0?'+':''}${pct}%</td></tr>`});
  h+='</table>';
  h+=S.weakest?`<div class="note small">Weakest right now: <b>${esc(S.weakest.name)}</b>. ${f==='auto'||!f?'Circuit days add a short block for it after the circuit.':'Settings has a fixed focus station, so the auto pick is not used.'}</div>`
    :'<div class="mute small" style="margin-top:8px">Log splits for at least 4 stations to get a weakest-station pick.</div>';
  return h+'</div>';
}
const ST_LABEL={done:'Achieved ✓',ready:'Predicted ✓',on:'On Track',behind:'Behind',missed:'Date Passed',progress:'Improving',flat:'Not Improving Yet',nodata:'Need More Data'};
function goalFmt(G){
  if(G.type==='lift')return v=>trim(v);
  if(G.type==='vj')return v=>trim(v);
  if(G.type==='z2')return v=>fmtPace(paceUnit(v));
  return v=>fmtDur(v);
}
function goalCard(G){
  const f=goalFmt(G),u=state.settings.units,g=GOALS();
  const unit=G.type==='lift'?G.unit:(G.type==='z2'?`/${u}`:(G.type==='vj'?'in':''));
  const title=G.type==='lift'?`${G.name} · ${GOAL_KINDS[G.kind]}`:G.name;
  let h=`<div class="card gcard"><div class="row between" style="flex-wrap:nowrap;align-items:flex-start"><h3>${esc(title)}</h3><span class="pill st-${G.status}">${ST_LABEL[G.status]}</span></div>`;
  h+=`<div class="gnum"><b>${G.current!=null?f(G.current):'–'}</b><span>${esc(unit)} now</span><span>→</span><b style="color:var(--text)">${f(G.target)}</b><span>${esc(unit)} target</span></div>`;
  /* Progress bar, start line and chart only once there is a trend to plot and project (3+ results over 2+ weeks) */
  const plot=G.slope!=null&&G.pts&&G.pts.length>=3;
  if(G.current!=null&&(plot||G.status==='done'))h+=`<div class="bar"><i style="width:${G.pct||0}%"></i></div>`;
  const m=[];
  if(plot&&G.start!=null&&G.current!=null)m.push(`Started at ${f(G.start)}${unit?' '+esc(unit):''} · ${G.pct}% of the way`);
  if(G.slope!=null){
    const per=G.type==='lift'||G.type==='vj'?`${G.slope>=0?'+':'−'}${trim(Math.abs(G.slope))} ${G.type==='vj'?'in':'lb'}`:(G.type==='z2'?`${G.slope<=0?'−':'+'}${fmtPace(Math.abs(paceUnit(G.slope)))}/${u}`:`${G.slope<=0?'−':'+'}${fmtDur(Math.abs(G.slope))}`);
    m.push(`Trend: ${per} per week`);
  }
  if(G.status==='ready')m.push('Your predicted time already beats the target. Run the distance to make it official.');
  const etaD=G.eta!=null?fmtShort(addDays(new Date(),Math.round(G.eta*7))):null,wk=G.eta!=null?Math.max(1,Math.round(G.eta)):0;
  if(G.status==='on')m.push(`At this rate you reach it around ${etaD} (about ${wk} week${wk===1?'':'s'}), ahead of your ${fmtShort(pk(g.date))} target date.`);
  if(G.status==='behind')m.push(`At this rate: about ${G.type==='lift'?Math.round(G.projected):f(G.projected)} by ${fmtShort(pk(g.date))}${etaD?`; the target would come around ${etaD}`:''}.`);
  if(G.status==='progress')m.push(`About ${wk} week${wk===1?'':'s'} to go at this rate (around ${etaD}).`);
  if(G.type==='lift'&&(G.status==='on'||G.status==='progress'))m.push('Early gains come fastest, so expect the rate to slow as you get closer.');
  if(G.status==='missed')m.push(`Your target date (${fmtShort(pk(g.date))}) has passed. Set a new one in Settings → Goals.`);
  if(G.status==='nodata'&&G.current==null)m.push(G.type==='lift'?'Log this lift to start tracking.':(G.type==='z2'?'Log a Zone 2 run with time and distance to start tracking.':(G.type==='vj'?'Log a Vertical Jump Test (test weeks) to start tracking.':'Record a race or time trial below, log a 5K or 10K, or add a baseline race (Stats) to start tracking.')));
  else if(G.why==='trend'||(!plot&&G.current!=null&&G.status!=='done'&&G.status!=='ready'))m.push('The chart and projection appear after 3+ results over at least 2 weeks.');
  if(G.type==='run'&&G.from)m.push(`Estimated from your ${G.from.src==='baseline'?'baseline race':kmName(G.from.km)+(G.from.tm?' treadmill':'')+(G.from.src==='test'?' run':' result')} (${esc(G.from.label)})${G.from.tm?', likely a little faster than you would run outdoors':''}${Math.abs(G.from.km-G.km)>0.05?' with the Riegel formula, an estimate that is less reliable far from the source distance':''}.`);
  if(G.type==='lift'&&G.kind==='e1')m.push(`Estimated max uses the Epley formula from your best set each week${G.id==='pullups'?', including your latest logged bodyweight':''}.`);
  if(G.type==='z2')m.push('Current = average of your last 3 Zone 2 runs. Faster at the same easy effort means your aerobic base is improving.'+z2SurfaceNote());
  if(G.type==='run'&&plot&&G.pts.some(p=>p.hollow))m.push('Hollow dots are treadmill runs.');
  if(G.type==='vj')m.push('Current = best jump in your latest Vertical Jump Test. Use the same method every test.');
  h+=`<div class="gmeta">${m.join('<br>')}</div>`;
  if(plot)h+=`<div style="margin-top:8px">${lineChart(G.pts.map(p=>({label:p.label,v:G.type==='z2'?paceUnit(p.v):p.v,hollow:p.hollow})),{hollowNote:G.type==='run'?'treadmill':null,fmt:G.type==='z2'?fmtPace:f,target:G.type==='z2'?paceUnit(G.target):G.target,h:150})}</div>`;
  return h+'</div>';
}
function raceCard(){
  const rs=(state.races||[]).slice().sort((a,b)=>a.date<b.date?-1:1).reverse();
  return `<div class="card"><h3>Record a Race or Time Trial</h3>
    <div class="mute small" style="margin:4px 0 8px">Any all-out effort at 5K or longer updates your run-time goals.</div>
    <div class="grid3" style="align-items:end">
      <div><label class="f">Date</label><input type="date" id="rDate" value="${todayKey()}"></div>
      <div><label class="f">Distance</label><select id="rKm"><option value="5">5K</option><option value="10">10K</option><option value="15">15K</option><option value="16.0934">10 mi</option><option value="21.0975">Half</option><option value="42.195">Marathon</option></select></div>
      <div><label class="f">Time</label><input type="text" id="rTime" placeholder="24:30"></div></div>
    <div style="margin-top:10px"><button class="btn primary" data-act="addRace">Add Result</button></div>
    ${rs.length?`<table style="margin-top:10px"><tr><th>Date</th><th>Distance</th><th>Time</th><th></th></tr>${rs.map(r=>`<tr><td>${fmtShort(pk(r.date))}</td><td>${esc(kmName(r.km))}</td><td>${fmtDur(r.mins)}</td><td><button class="mini" data-act="delRace" data-d="${r.date}" data-km="${r.km}" aria-label="Delete result">✕</button></td></tr>`).join('')}</table>`:''}
  </div>`;
}
function viewGoals(){
  if(!hasGoals())return `<div class="card"><h3>No Goals Yet</h3><div class="mute" style="margin:6px 0 12px">Set target weights for your main lifts, target times for races${state.jump?', a vertical jump target':''} in Settings → Goals. Progress on each one shows up here.</div><button class="btn primary" data-act="toGoals">Set Goals</button></div>`;
  const G=allGoals().filter(Boolean),g=GOALS();
  const n=s=>G.filter(x=>x.status===s).length;
  let h=`<div class="grid3" style="margin-top:10px">
    <div class="stat"><b>${n('done')}</b><span>Achieved of ${G.length}</span></div>
    <div class="stat"><b>${n('on')+n('progress')+n('ready')}</b><span>${g.date?'On Track':'Improving'}</span></div>
    <div class="stat"><b>${g.date?Math.max(0,Math.ceil((pk(g.date)-pk(todayKey()))/DAY_MS/7)):'–'}</b><span>${g.date?`Weeks to ${fmtShort(pk(g.date))}`:'No Target Date'}</span></div></div>`;
  h+=G.map(goalCard).join('');
  if(Object.keys(g.runs).length)h+=raceCard();
  h+=`<div style="margin-top:6px"><button class="btn ghost" data-act="toGoals">Edit Goals</button></div>`;
  return h;
}
function viewProgress(){
  if(ui.progTab==='scores'&&!SCORE_SET().length)ui.progTab='goals';
  const tabs=`<div class="page-title">Progress</div><div class="seg" style="margin:2px 0 4px"><button class="${ui.progTab==='goals'?'on':''}" data-act="progTab" data-k="goals">Goals</button><button class="${ui.progTab==='stats'?'on':''}" data-act="progTab" data-k="stats">Stats</button>${SCORE_SET().length?`<button class="${ui.progTab==='scores'?'on':''}" data-act="progTab" data-k="scores">${scoreTabLabel()}</button>`:''}</div>`;
  if(ui.progTab==='goals')return tabs+viewGoals();
  if(ui.progTab==='scores')return tabs+viewScores();
  return tabs+viewStats();
}
function viewStats(){
  const a=adherence(),runs=runLogs(),u=state.settings.units;
  const totalRun=runs.reduce((s,r)=>s+(r.dur||0),0),totalDist=runs.reduce((s,r)=>s+(r.dist||0),0);
  const liftDone=sortedKeys().filter(k=>{const e=entry(k);return TYPES[e.type].kind==='lift'&&status(e)==='done'}).length;
  const p10=predict10k();
  if(!LIFTS.some(l=>l.id===ui.chartLift))ui.chartLift=LIFTS[0].id;
  let h=`<div class="grid3" style="margin-top:10px">
    <div class="stat"><b>${a.pct}%</b><span>On Plan (${a.d}/${a.p})</span></div>
    <div class="stat"><b>${liftDone}</b><span>${isHX()?'Lift + Circuit':'Lift Sessions'}</span></div>
    <div class="stat"><b>${trim(totalDist)}</b><span>${u} Run · ${Math.round(totalRun)} min</span></div>
  </div>`;
  const ser=liftSeries(ui.chartLift,ui.chartMode);
  h+=`<div class="card"><div class="row between"><h3>Lift Progression</h3>
    <select data-ch="chartLift" style="width:auto;max-width:100%">${LIFTS.map(l=>`<option value="${l.id}" ${ui.chartLift===l.id?'selected':''}>${esc(l.name)}</option>`).join('')}</select></div>
    <div class="row" style="margin:8px 0 6px"><div class="seg"><button class="${ui.chartMode==='top'?'on':''}" data-act="chartMode" data-k="top">Top Weight</button><button class="${ui.chartMode==='e1'?'on':''}" data-act="chartMode" data-k="e1">Estimated Max</button></div></div>
    <div class="mute small" style="margin:0 0 6px">${ui.chartMode==='top'?'Top logged weight per week.':`Best estimated max per week (Epley; a logged set RPE adds reps in reserve = 10 − RPE).${ui.chartLift==='pullups'?' Pull-ups include your latest bodyweight.':''}`}${ser.some(p=>p.hollow)?' Hollow dots: alternate weeks, converted to the main lift.':''}</div>
    ${lineChart(ser)}</div>`;
  const js=jumpSeries();
  if(state.jump||js.length)h+=`<div class="card"><h3>Vertical Jump</h3><div class="mute small" style="margin:4px 0 6px">Best jump in each Vertical Jump Test (inches). Tests come in test weeks.</div>${lineChart(js,{empty:'Log a Vertical Jump Test in a test week to start the chart.'})}</div>`;
  const prl=computePRs().list.slice(-8).reverse();
  h+=`<div class="card"><h3>Recent PRs</h3>${prl.length?`<table class="prs" style="margin-top:8px">${prl.map(p=>`<tr><td>${fmtShort(pk(p.key))}</td><td>${esc(exName(p.id))}</td><td>${trim(p.w)}${p.r!=null?' × '+p.r:''}</td><td><span class="pill warn">${p.kind==='Top Weight'?'Weight PR':'Max PR'}</span></td></tr>`).join('')}</table>`:'<div class="empty">PRs appear when a done set beats your previous best for that exercise.</div>'}</div>`;
  const ms=ui.msWeek!=null&&ui.msWeek<WEEKS?ui.msWeek:curCi(),mv=muscleSets(ms);
  h+=`<div class="card"><div class="row between"><h3>Weekly Sets per Muscle Group</h3>
    <select data-ch="msWeek" style="width:auto">${CAL.map((w,i)=>`<option value="${i}" ${i===ms?'selected':''}>${esc(weekLabel(w))}</option>`).join('')}</select></div>
    <div style="margin-top:8px">${barChart(MUSCLES.map(([g])=>mv[g]),MUSCLES.map(([,l])=>l),(i,v)=>`${MUSCLES[i][1]}: ${v} sets`,{small:true,vals:true,h:150,stagger:true})}</div>
    <div class="mute small">Done working sets in ${esc(weekLabel(CAL[ms]))}. A set counts once for each primary muscle group of the exercise (e.g. squats count for quads and hams/glutes).</div></div>`;
  h+=`<div class="card"><h3>Baselines vs Latest</h3><div class="mute small" style="margin:4px 0 8px">Baseline defaults to your first logged weight (Week 1). Type a number to override.</div>
   <div class="tscroll"><table><tr><th>Lift</th><th>Start</th><th>Now</th><th>Δ</th></tr>`;
  LIFTS.forEach(l=>{
    const fl=firstLast(l.id),bo=num(state.baselines[l.id]),base=bo!=null?bo:fl.first;
    const d=(base!=null&&fl.last!=null)?fl.last-base:null;
    h+=`<tr><td>${esc(l.name.replace(/ \(.*\)$/,''))}</td>
      <td><input type="number" inputmode="decimal" step="any" placeholder="${base!=null?trim(base):'–'}" value="${bo!=null?bo:''}" data-in="base" data-id="${l.id}"></td>
      <td>${fl.last!=null?trim(fl.last):'–'}</td><td style="color:${d>0?'var(--accent2)':(d<0?'var(--bad)':'inherit')}">${d==null?'–':(d>0?'+':'')+trim(d)}</td></tr>`;
  });
  h+=`</table></div>
   <div class="stack" style="margin-top:12px">
     <div><label class="f">Recent 5K / 10K (Before the Plan)</label><input type="text" placeholder="10K 54:30" value="${esc(state.baselines.race||'')}" data-in="base" data-id="race"></div>
     <div><label class="f">Zone 2 Baseline (Auto, First Z2 Run)</label><div class="mute" style="padding:9px 0">${z2baseText()}</div></div>
     ${state.jump?`<div><label class="f">Vertical Jump Before the Plan (in)</label><input type="number" inputmode="decimal" step="any" placeholder="e.g. 22" value="${esc(state.baselines.vj!=null?state.baselines.vj:'')}" data-in="base" data-id="vj"></div>`:''}
   </div></div>`;
  const modes=[['z2pace',isHX()?'Aerobic Run Pace':'Zone 2 Pace'],['z2hr',isHX()?'Aerobic Run Avg HR':'Zone 2 Avg HR']];
  if(PROG==='run'||isHX())modes.push(['fivek','5K Times']);
  if(!isHX())modes.push(['tenk','10K Times']);
  if(isHX())modes.push(['circuit','HYROX Circuit Times']);
  if(RUN_PROG())modes.push(['runmin','Weekly Running Minutes']);
  if(PROG==='hybrid'&&runs.some(r=>!r.alt&&r.e.type==='TEST5K'&&r.dur!=null))modes.push(['fivek','5K Times']);
  modes.push(['weekly','Weekly Cardio Minutes']);
  if(!modes.some(m=>m[0]===ui.runMode))ui.runMode='z2pace';
  h+=`<div class="card"><div class="row between"><h3>Running</h3>
    <select data-ch="runMode" style="width:auto">${modes.map(([k,n])=>`<option value="${k}" ${ui.runMode===k?'selected':''}>${n}</option>`).join('')}</select></div>
    ${p10&&!isHX()?predHtml():''}
    <div style="margin-top:8px">${runChart(runs)}</div></div>`;
  if(isHX())h+=stationCard();
  if(RUN_PROG())h+=recordsHtml();
  const ol=otherLogs(),since=fmtKey(addDays(new Date(),-27)),recent=ol.filter(o=>o.key>=since);
  if(ol.length){
    const by={};recent.forEach(o=>{const b=by[o.type]=by[o.type]||{n:0,m:0};b.n++;b.m+=o.mins||0});
    h+=`<div class="card"><h3>Other Workouts</h3><div class="grid3" style="margin-top:10px">
      <div class="stat"><b>${recent.length}</b><span>Last 4 Weeks</span></div><div class="stat"><b>${Math.round(recent.reduce((a,o)=>a+(o.mins||0),0))}</b><span>Minutes</span></div><div class="stat"><b>${recent.filter(o=>o.kind==='replace').length}</b><span>Replaced Plan</span></div></div>
      ${Object.keys(by).length?`<table style="margin-top:10px"><tr><th>Type</th><th>Sessions</th><th>Minutes</th></tr>${Object.entries(by).map(([k,b])=>`<tr><td>${esc(otherType(k).name)}</td><td>${b.n}</td><td>${Math.round(b.m)}</td></tr>`).join('')}</table>`:''}
      <div class="mute small" style="margin-top:8px">Most recent: ${ol.slice(-3).reverse().map(o=>`${fmtShort(pk(o.key))} ${esc(otherType(o.type).name)} (${trim(o.mins||0)} min)`).join(' · ')}</div></div>`;
  }
  const body=state.body.slice().sort((a,b)=>a.date<b.date?-1:1);
  h+=`<div class="card"><h3>Body</h3>
    <div class="grid3" style="margin-top:10px;align-items:end">
     <div><label class="f">Date</label><input type="date" id="bDate" value="${todayKey()}"></div>
     <div><label class="f">Bodyweight</label><input type="number" inputmode="decimal" step="any" id="bBw" placeholder="lb"></div>
     <div><label class="f">Waist</label><input type="number" inputmode="decimal" step="any" id="bWaist" placeholder="in"></div></div>
    <div style="margin-top:10px"><button class="btn primary" data-act="addBody">Add Entry</button></div>
    <div style="margin-top:10px">${lineChart(body.filter(b=>b.bw!=null).map(b=>({label:fmtShort(pk(b.date)),v:b.bw})))}</div>
    ${body.length?`<table style="margin-top:8px"><tr><th>Date</th><th>Weight</th><th>Waist</th><th></th></tr>${body.slice().reverse().map(b=>`<tr><td>${fmtShort(pk(b.date))}</td><td>${b.bw!=null?b.bw:'–'}</td><td>${b.waist!=null?b.waist:'–'}</td><td><button class="mini" data-act="delBody" data-d="${b.date}">✕</button></td></tr>`).join('')}</table>`:''}
  </div>`;
  return h;
}

/* ============================================================
   START-UP: welcome, plan picker, import
   ============================================================ */
function wizInit(o){
  const st=state.settings,cur=state.program;
  const nm=fmtKey(nextMonday(pk(todayKey())));
  return Object.assign({program:cur||'hybrid',jump:cur?state.jump:false,startDate:todayKey(),weekStart:'1',startWeek:1,fitRace:false,raceDate:cur==='hyrox'?st.raceDate:'',raceName:cur==='hyrox'?st.raceName:'',
    goalTime:st.goalTime||'',best5k:st.best5k||'',units:st.units||'mi',runLevel:st.runLevel||'reg',nm},o||{});
}
function wizSummary(w){
  if(!isKey(w.startDate))return 'Pick a start date.';
  if(w.program!=='hyrox'){
    const S=trStart(w);
    return `${PROGRAMS[w.program].name}${w.jump?' + Jump High':''}${w.program==='run'?` (${RUN_LEVELS[w.runLevel].name})`:''}: 15 weeks, Week 1 starts Monday, ${fmtShortY(S)} and ends ${fmtShortY(addDays(S,15*7-1))}. Weeks run Monday to Sunday.`;
  }
  const st=Object.assign({},state.settings,w),S=hxStartFrom(st),len=hxPlanLen(st,0),E=addDays(S,len*7-1);
  let t=`HYROX: Week ${st.startWeek} → Week ${Number(st.startWeek)+len-1} (${len} weeks), ${fmtShortY(S)} → ${fmtShortY(E)}. First session (Lower) on ${DOWL[S.getDay()]}.`;
  if(isKey(st.raceDate)){
    const rw=hxRaceWeeksFrom(st);
    if(rw==null)t+=' The race date is before the start.';
    else if(st.fitRace){const avail=HX_BASE_LEN-st.startWeek+1;t+=rw<avail?` Race in your week ${rw}: the plan ends there with a taper.`:(rw>avail?` Race in your week ${rw}: ${rw-avail} extra week${rw-avail>1?'s':''} of 4-week cycles are added before it.`:' Race falls in the final week, which becomes a taper.')}
    else if(rw>len)t+=' The race is after the plan ends. Turn on "Fit the plan to my race date" to stretch it.';
    else t+=` Race in week ${rw}; that week becomes a taper.`;
  }
  return t;
}
function hxFields(w,pre){
  const wdOpt=['1','2','3','4','5','6','0'].map(v=>`<option value="${v}" ${String(w.weekStart)===v?'selected':''}>Next ${DOWL[Number(v)]}</option>`).join('');
  const sd=isKey(w.startDate)?pk(w.startDate):null;
  return `<div class="stack">
    <div><label class="f">Start Date</label><input type="date" value="${esc(w.startDate)}" data-in="${pre}" data-f="startDate"></div>
    <div><label class="f">First Session (Lower) Falls On</label><select data-in="${pre}" data-f="weekStart">
      <option value="date" ${w.weekStart==='date'?'selected':''}>Start date${sd?` (${DOWL[sd.getDay()]})`:''}</option>${wdOpt}</select></div>
    <div><label class="f">Start At</label><select data-in="${pre}" data-f="startWeek">
      ${Array.from({length:HX_BASE_LEN},(_,i)=>i+1).map(n=>`<option value="${n}" ${Number(w.startWeek)===n?'selected':''}>Week ${n}${n===1?' (Beginning)':(n===7?' (Block 2)':(n===13?' (Block 3)':''))}</option>`).join('')}</select></div>
    <div><label class="f">Race Date (Optional)</label><input type="date" value="${esc(w.raceDate||'')}" data-in="${pre}" data-f="raceDate"></div>
    <div><label class="f">Race Name (Optional)</label><input type="text" value="${esc(w.raceName||'')}" placeholder="e.g. HYROX Dallas" data-in="${pre}" data-f="raceName"></div></div>
    <div class="sw"><span>Fit the Plan to My Race Date<br><span class="mute small">Ends the plan with a taper on race week.</span></span><input type="checkbox" ${w.fitRace?'checked':''} data-in="${pre}" data-f="fitRace"></div>`;
}
function viewWelcome(){
  const olds=['trainer','hyrox2','hyrox1'].map(k=>({k,s:oldAppData(k)})).filter(x=>x.s);
  let h=`<div class="hero"><img src="apple-touch-icon.png" alt=""><div class="big">SUMMIT</div><div class="sub">Strength · Speed · Endurance · Power</div></div>
  <div class="card"><div class="mute" style="text-align:center">Training plans for lifting, running, hybrid and HYROX, with targets for every set and run.</div>
    <button class="btn primary big" style="margin-top:14px" data-act="wizStart">Start</button>
    <button class="btn big" style="margin-top:10px;width:100%" data-act="importPick">Import Backup</button>
    <div class="mute small" style="margin-top:10px;text-align:center">Have a backup file? Import it and SUMMIT picks up exactly where you left off.</div></div>`;
  if(olds.length)h+=`<div class="card tint" style="--c:var(--accent2)"><h3>Found Data on This Device</h3><div class="mute small" style="margin:6px 0 10px">These apps saved workouts on this phone. Copying leaves the original app unchanged.</div>
    ${olds.map(o=>{const v=validateBackup(o.s);return `<button class="btn" style="width:100%;margin-top:6px" data-act="copyOld" data-k="${o.k}">Continue From ${esc(KIND_NAME[o.k])} (${v.ok?v.n:0} days)</button>`}).join('')}</div>`;
  return h;
}
function viewWizard(){
  const w=ui.wiz,P=PROGRAMS[w.program],switching=!!state.program;
  let h=`<button class="btn ghost back" data-act="wizBack">‹ ${switching?'Settings':'Back'}</button><div class="page-title">${switching?'Change Plan':'Choose Your Plan'}</div>`;
  if(switching)h+=`<div class="note small">Your current plan (${esc(progName())}) and every workout in it are kept. Your latest lifts and race results set your starting weights and paces in the new plan, and you can switch back from Settings → Plan → Previous Plans.</div>`;
  h+=`<div class="pcards">${PROGRAM_ORDER.map(k=>{const p=PROGRAMS[k];return `<button class="pcard ${w.program===k?'on':''}" data-act="wizProg" data-k="${k}"><b>${esc(p.name)}</b><span class="t">${esc(p.tag)}</span><span class="d">${esc(p.desc)}</span><span class="d" style="color:var(--text)">${esc(p.week)}</span></button>`}).join('')}</div>`;
  if(P.jump)h+=`<label class="jumpbox"><input type="checkbox" data-in="wiz" data-f="jump" ${w.jump?'checked':''}><span><b>Jump High</b><br><span class="small mute">Add vertical-jump training: two short jump blocks a week (plyometrics, approach jumps), tendon work for knees and Achilles, and a jump test every 6 weeks. The jump work replaces some accessory exercises, so sessions stay at about 60 minutes.</span></span></label>`;
  if(w.program==='run')h+=`<div class="card"><h3>Your Running Right Now</h3><div class="mute small" style="margin-top:4px">Sets how much you run each week. You can change it later in Settings → Plan.</div><div class="pcards">${Object.entries(RUN_LEVELS).map(([k,L])=>`<button class="pcard ${w.runLevel===k?'on':''}" data-act="wizLevel" data-k="${k}"><b style="font-size:15.5px">${esc(L.name)}</b><span class="d">${esc(L.desc)}</span><span class="d" style="color:var(--text)">Long run builds to ${L.longCap} min${L.sun?'':'; Sunday is a rest day'}.</span></button>`).join('')}</div></div>`;
  if(profileMissing().length)h+=`<div class="card"><h3>About You</h3><div class="mute small" style="margin-top:4px">For your Score${['hybrid'].includes(w.program)?'s':''}: compared with people of your age and sex. You can change these later in Settings → Profile.</div>${profileFieldsHtml('wiz')}</div>`;
  h+=`<div class="card"><h3>When Do You Start?</h3><div style="margin-top:10px">`;
  if(w.program==='hyrox')h+=hxFields(w,'wiz')+`<div class="stack" style="margin-top:10px">
    <div><label class="f">Goal Finish Time (Optional)</label><input type="text" placeholder="1:25:00" value="${esc(w.goalTime)}" data-in="wiz" data-f="goalTime"></div>
    <div><label class="f">Best Recent 5K (Optional)</label><input type="text" placeholder="24:30" value="${esc(w.best5k)}" data-in="wiz" data-f="best5k"></div></div>`;
  else h+=`<div class="grid2"><div><label class="f">Start Date</label><input type="date" value="${esc(w.startDate)}" data-in="wiz" data-f="startDate"></div>
    <div><label class="f">Distance Units</label><select data-in="wiz" data-f="units"><option value="mi" ${w.units==='mi'?'selected':''}>Miles</option><option value="km" ${w.units==='km'?'selected':''}>Kilometers</option></select></div></div>`;
  h+=`<div class="note small" id="wizSum">${esc(wizSummary(w))}</div></div>
    <button class="btn primary big" style="margin-top:12px" data-act="wizGo">${switching?'Switch to This Plan':'Start My Plan'}</button></div>`;
  return h;
}

/* ============================================================
   VIEW: SETTINGS (menu + sections)
   ============================================================ */
const SET_ICONS={
  plan:'<path d="M4 6h16M4 12h16M4 18h10"/>',goals:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1"/>',
  prefs:'<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
  equip:'<path d="M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12"/>',hr:'<path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z"/>',
  look:'<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 000 16z"/>',data:'<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',about:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>'
};
function settingsMenu(){
  const s=state.settings,g=GOALS();
  const nGoals=LIFTS.filter(l=>g.lifts[l.id]).length+Object.keys(g.runs).length+(g.z2?1:0)+(g.vj?1:0);
  const items=[
    ['profile','Profile',(()=>{const a=ageYears(),bw=latestBW(),m=profileMissing();return m.length?`Add your ${m.join(', ')}`:`Age ${a} · ${s.sex==='F'?'Female':'Male'} · ${trim(bw)} lbs`})()],
    ['plan','Plan',`${progName()} · Week ${(CAL[curCi()]||{}).n||1} of ${PLAN_WEEKS}`],
    ['goals','Goals',nGoals?`${nGoals} goal${nGoals>1?'s':''} set`:'Target weights, race times'+(state.jump?', jump height':'')],
    ['prefs','Workout Preferences','Rest timer, screen, units, sleep tracking'],
    ['equip','Equipment & Alternates',isHX()?'Plates, dumbbells, race weights, alternates':'Plates, dumbbells, cable stack, alternates'],
    ['hr','Heart Rate',hrInfo()?`Max HR ${hrInfo().max}`:'Max and resting HR for zone ranges'],
    ['look','Appearance',`${curTheme().name} · ${(TEXT_SIZES.find(t=>t[0]===s.textSize)||[0,'Standard'])[1]} text`],
    ['data','Backup & Data',state.lastBackup?`Last export ${fmtShort(pk(state.lastBackup))}`:'No backup exported yet'],
    ['about','About & User Manual',`Version ${APP_VERSION}`]];
  return `<div class="page-title">Settings</div><div class="smenu">${items.map(([k,t,d])=>`<button class="sitem" data-act="setTab" data-k="${k}"><svg viewBox="0 0 24 24">${SET_ICONS[k]}</svg><span><b>${esc(t)}</b><span class="d">${esc(d)}</span></span></button>`).join('')}</div>
  <div class="mute small" style="text-align:center;margin-top:16px">SUMMIT v${esc(APP_VERSION)}</div>`;
}
function goalsSettings(){
  const g=GOALS(),u=state.settings.units;
  return `<div class="card" id="goals"><h3>Goals</h3>
    <div class="mute small" style="margin:6px 0 4px">All optional. Progress on each goal shows on the Progress screen. Leave a box blank for no goal.</div>
    <div class="sw"><span>Target Date<br><span class="mute small">Used to tell you if you're on track.</span></span><input type="date" value="${esc(g.date)}" data-ch="goal" data-f="date" style="width:150px;flex:0 0 150px"></div>
    <div class="wulab" style="margin-top:12px">Lift Targets (lb)</div>
    ${LIFTS.map(l=>{const x=g.lifts[l.id]||{};return `<div class="grow3"><span class="small">${esc(l.name.replace(/ \(.*\)$/,''))}${l.id==='pullups'||l.id==='hx_push'?'<br><span class="mute small">Top Set = added lb</span>':''}</span>
      <input type="number" inputmode="decimal" step="any" placeholder="–" value="${x.w!=null?x.w:''}" data-ch="goalLift" data-id="${l.id}" data-f="w" aria-label="${esc(l.name)} target">
      <select data-ch="goalLift" data-id="${l.id}" data-f="kind" aria-label="${esc(l.name)} target type"><option value="top" ${x.kind!=='e1'?'selected':''}>Top Set</option><option value="e1" ${x.kind==='e1'?'selected':''}>Est. 1RM</option></select></div>`}).join('')}
    <div class="mute small" style="margin-top:6px">Top Set = heaviest working weight logged in a week. Est. 1RM = estimated 1-rep max from your best set (Epley).</div>
    <div class="wulab" style="margin-top:12px">Run Targets</div>
    ${RUN_GOALS.map(r=>`<div class="sw"><span>${esc(r.name)}</span><input type="text" placeholder="${r.k==='5k'?'24:00':(r.k==='10k'?'50:00':(r.k==='half'?'1:55:00':'4:00:00'))}" value="${g.runs[r.k]?fmtDur(g.runs[r.k]):''}" data-ch="goalRun" data-k="${r.k}" aria-label="${esc(r.name)} target time"></div>`).join('')}
    <div class="sw"><span>Zone 2 Pace (min/${u})<br><span class="mute small">Average pace on easy Zone 2 runs.</span></span><input type="text" placeholder="${u==='mi'?'10:30':'6:30'}" value="${g.z2?fmtPace(paceUnit(g.z2)):''}" data-ch="goalZ2" aria-label="Zone 2 pace target"></div>
    ${state.jump||g.vj?`<div class="wulab" style="margin-top:12px">Jump Target</div><div class="sw"><span>Vertical Jump (in)<br><span class="mute small">Best of 3 in a Vertical Jump Test.</span></span><input type="number" inputmode="decimal" step="any" placeholder="e.g. 26" value="${g.vj||''}" data-ch="goalVJ" aria-label="Vertical jump target"></div>`:''}
  </div>`;
}

/* Date of birth, sex and bodyweight: used by Scores (and age by heart-rate zones) */
function profileFieldsHtml(src){
  const s=src==='wiz'?ui.wiz:state.settings,bw=latestBW(),ch=src==='wiz'?'data-in="wiz"':'',sexOpt=v=>`<option value="${v}" ${s.sex===v?'selected':''}>${v==='M'?'Male':'Female'}</option>`;
  return `<div class="stack" style="margin-top:10px">
    <div><label class="f">Date of Birth</label><input type="date" max="${todayKey()}" value="${esc(s.dob||'')}" ${src==='wiz'?'data-in="wiz" data-f="dob"':'data-ch="dob"'}></div>
    <div><label class="f">Sex</label><select ${src==='wiz'?'data-in="wiz" data-f="sex"':'data-ch="sex"'}><option value="" ${s.sex?'':'selected'}>Choose…</option>${sexOpt('M')}${sexOpt('F')}</select><div class="mute small" style="margin-top:4px">Scores compare you with men's or women's results, as race and meet data are recorded that way.</div></div>
    <div><label class="f">Bodyweight (lbs)</label>${src==='wiz'?`<input type="number" inputmode="decimal" step="any" placeholder="${bw!=null?trim(bw):'180'}" value="${esc(s.bw||'')}" data-in="wiz" data-f="bw">`:`<div class="row" style="gap:8px"><input type="number" inputmode="decimal" step="any" id="profBw" placeholder="${bw!=null?trim(bw):'180'}" style="max-width:130px"><button class="btn" data-act="bwSaveProf">Save</button></div><div class="mute small" style="margin-top:4px">${bw!=null?`Latest: ${trim(bw)} lbs on ${esc(fmtShort(pk(bwAt(todayKey()).date)))}. Saving adds today's entry to Progress → Stats → Body.`:'Saved to Progress → Stats → Body.'} You'll be reminded monthly.</div>`}</div></div>`;
}
function addBW(v){const d=todayKey(),old=state.body.find(b=>b.date===d);state.body=state.body.filter(b=>b.date!==d);state.body.push({date:d,bw:v,waist:old?old.waist:null})}
function profileSettings(){
  const s=state.settings,a=ageYears();
  let h=`<div class="card"><h3>About You</h3><div class="mute small" style="margin-top:4px">Used for your Score${SCORE_SET().length>1?'s':''} (compared with people of your age and sex) and for heart-rate zones.${a!=null?` Age: ${a}.`:''}</div>${profileFieldsHtml('set')}</div>`;
  if(PROG==='hybrid')h+=`<div class="card"><h3>Known Deadlift Max (Optional)</h3><div class="mute small" style="margin-top:4px">Hybrid uses the Romanian deadlift. Your Strength Score converts it to a deadlift equivalent (RDL ≈ 74% of deadlift). If you know your conventional deadlift max, enter it and SUMMIT uses your own ratio.</div>
    <div class="row" style="margin-top:10px;gap:8px;align-items:center"><input type="number" inputmode="decimal" step="any" placeholder="lbs" value="${s.dlKnown!=null?s.dlKnown:''}" data-ch="dlKnown" style="max-width:130px"><span class="mute">lbs</span></div></div>`;
  return h;
}
function planSettings(){
  const s=state.settings,p=PROGRAMS[PROG],cw=CAL[curCi()];
  ui.draft=ui.draft||{startDate:s.startDate||fmtKey(START),weekStart:s.weekStart,startWeek:s.startWeek,fitRace:s.fitRace,raceDate:s.raceDate,raceName:s.raceName};
  const d=ui.draft,dirty=PLAN_FIELDS.some(f=>String(d[f]==null?'':d[f])!==String(s[f]==null?'':s[f]));
  let h=`<div class="card"><div class="row between"><h3>${esc(progName())}</h3><span class="pill on">${esc(headWords().join(' · '))}</span></div>
    <div class="mute small" style="margin-top:6px">${esc(p.desc)}</div>
    <div class="small" style="margin-top:8px">${WEEKS} weeks · ${fmtShortY(START)} → ${fmtShortY(END)} · now in ${esc(weekLabel(cw))}</div>
    ${state.legacy==='trainer'?'<div class="mute small" style="margin-top:6px">Continued from your Trainer backup.</div>':(state.legacy?`<div class="mute small" style="margin-top:6px">Continued from your ${esc(KIND_NAME[state.legacy]||'')} backup.</div>`:'')}
    <button class="btn" style="width:100%;margin-top:12px" data-act="wizSwitch">Change Plan…</button></div>`;
  if(PROG==='run')h+=`<div class="card"><div class="sw wrap"><span><b>Running Level</b><br><span class="mute small">${esc(RUN_LEVELS[s.runLevel].desc)} Changes upcoming weeks only.</span></span><select data-ch="runLevel">${Object.entries(RUN_LEVELS).map(([k,L])=>`<option value="${k}" ${s.runLevel===k?'selected':''}>${esc(L.name)}</option>`).join('')}</select></div></div>`;
  if(RUN_PROG())h+=`<div class="card"><h3>Running Starting Points</h3><div class="mute small" style="margin-top:4px">Used until your own logs take over: pace targets until you log a 5K or 10K, and run-length limits for your first 30 days.</div><div class="stack" style="margin-top:10px">
    <div><label class="f">Best Recent 5K (mm:ss)</label><input type="text" placeholder="25:00" value="${esc(s.best5k||'')}" data-in="setting" data-f="best5k"></div>
    <div><label class="f">Longest Run in the Last Month (min)</label><input type="number" inputmode="numeric" min="10" max="300" placeholder="${PROG==='run'?(PRIOR_LONG[s.runLevel]||50):45}" value="${s.longRun!=null?s.longRun:''}" data-ch="longRun"><div class="mute small" style="margin-top:4px">No single run is planned more than 10% longer than your longest run in the last 30 days. Counts for 30 days from when you enter it.</div></div></div></div>`;
  if(p.jump)h+=`<div class="card"><div class="sw"><span><b>Jump High</b><br><span class="mute small">Jump blocks twice a week, tendon work and a vertical jump test every 6 weeks. Turning it on or off changes today's and upcoming sessions only (tomorrow on, if today is already logged); days you already logged keep what you did.${jumpSince()?` On since ${esc(fmtShortY(pk(jumpSince())))}.`:''}</span></span><input type="checkbox" data-ch="jump" ${state.jump?'checked':''}></div></div>`;
  h+=`<div class="card"><h3>Start Date${isHX()?' and Race':''}</h3><div style="margin-top:10px">`;
  if(isHX())h+=hxFields(d,'draft');
  else h+=`<div><label class="f">Start Date (Week 1 begins the Monday on or after it)</label><input type="date" value="${esc(d.startDate)}" data-in="draft" data-f="startDate"></div>`;
  h+=`<div class="row" style="margin-top:10px"><button class="btn primary" data-act="applyPlan" ${dirty?'':'disabled'}>Apply Changes</button>${dirty?'<button class="btn ghost" data-act="draftReset">Cancel</button>':''}</div>
    <div class="mute small" style="margin-top:8px">Changing the start moves your logged workouts with the plan, so each stays in the same week and day. You'll confirm first, and Backup & Data → Undo can reverse it.</div></div></div>`;
  if(isHX()){const R=racePace(),P=paces();h+=`<div class="card"><h3>Race Targets</h3><div class="stack" style="margin-top:10px">
    <div><label class="f">Goal Finish Time (h:mm:ss)</label><input type="text" placeholder="1:25:00" value="${esc(s.goalTime||'')}" data-in="setting" data-f="goalTime"></div>
    <div><label class="f">Best Recent 5K (mm:ss)</label><input type="text" placeholder="24:30" value="${esc(s.best5k||'')}" data-in="setting" data-f="best5k"></div></div>
    <div class="mute small" style="margin-top:8px">The goal time sets race-pace targets for circuit stations and runs${R?`: now ≈ ${fmtPace(R.run1k)}/km runs, ${fmtDur(R.stations)} of station work`:''}. The 5K time sets run pace targets until you log a 5K test.${P?` Now using ${esc(P.src)} (${fmtDur(P.five)}).`:''}</div>
    <div style="margin-top:10px"><label class="f">Weak-Station Focus on Circuit Days</label><select data-ch="focusStation">
      <option value="auto" ${!s.focusStation||s.focusStation==='auto'?'selected':''}>Automatic (Race Splits)</option>
      ${STATIONS.map(x=>`<option value="${x.id}" ${s.focusStation===x.id?'selected':''}>${esc(x.name)}</option>`).join('')}
      <option value="off" ${s.focusStation==='off'?'selected':''}>Off</option></select></div></div>`}
  h+=calendarCard();
  h+=`<div class="card"><h3>Plan Length</h3><div class="mute small" style="margin:6px 0 10px">Extra weeks run in 4-week cycles (3 build weeks + 1 deload).</div>
    <div class="row"><button class="btn" data-act="addWeeks" data-n="4">Add 4 Weeks</button><button class="btn" data-act="addWeeks" data-n="1">Add 1 Week</button>${state.extra>0?`<button class="btn danger" data-act="removeWeek">Remove Last Week</button>`:''}</div></div>`;
  if(state.history.length)h+=`<div class="card"><h3>Previous Plans</h3>${state.history.map((x,i)=>`<div class="owk"><div><b>${esc(PROGRAMS[x.program]?PROGRAMS[x.program].name:x.program)}${x.jump?' + Jump High':''}</b><span class="small mute">${x.start?fmtShortY(pk(x.start)):''} → ${x.end?fmtShortY(pk(x.end)):''}</span></div><button class="mini" data-act="restoreProg" data-i="${i}">Switch Back</button></div>`).join('')}
    <div class="mute small" style="margin-top:8px">Workouts from previous plans stay in your data and backups.${state.carry?` Starting points carried into this plan: ${Object.keys(state.carry.lifts||{}).length} lifts${(state.carry.races||[]).length?` and ${state.carry.races.length} race result${state.carry.races.length>1?'s':''}`:''}.`:''}</div></div>`;
  return h;
}
function prefsSettings(){
  const s=state.settings;
  return `<div class="card">
    <div class="sw"><span>Auto-Start Rest Timer When a Set Is Checked</span><input type="checkbox" data-ch="autoTimer" ${s.autoTimer?'checked':''}></div>
    <div class="sw"><span>Keep Screen On (Workout Mode)</span><input type="checkbox" data-ch="wake" ${s.wake?'checked':''}></div>
    <div class="sw"><span>Track Sleep in Session Notes<br><span class="mute small">Turn off if you track sleep in another app. The fatigue check then ignores sleep.</span></span><input type="checkbox" data-ch="trackSleep" ${s.trackSleep?'checked':''}></div>
    <div class="sw"><span>Vibrate When Rest Ends<br><span class="mute small">Android only: iPhone web apps can't vibrate.</span></span><input type="checkbox" data-ch="vibrate" ${s.vibrate?'checked':''}></div>
    <div class="sw"><span>Distance Units</span><select data-ch="units" style="width:auto"><option value="mi" ${s.units==='mi'?'selected':''}>Miles</option><option value="km" ${s.units==='km'?'selected':''}>Kilometers</option></select></div>
  </div>
  <div class="card"><h3>Rest Timer</h3><div class="mute small" style="margin-top:4px">Start a timer by hand.</div><div class="row" style="margin-top:10px">
    ${[60,90,120,150,180].map(n=>`<button class="btn" data-act="timer" data-s="${n}">${n>=120?(n/60)+' min':n+' s'}</button>`).join('')}</div></div>`;
}
function equipSettings(){
  const s=state.settings,eq=s.equip,rw=s.rw||{};
  const ratioRow=a=>{
    if(a.rpeOnly)return '';
    const r=(s.altRatios||{})[a.k];
    if(!r||!r.n)return r&&r.reset?`<div class="mute small">Ratio reset ${esc(fmtShort(pk(r.reset)))}. Default ×${a.ratio}.</div>`:'';
    return `<div class="small" style="margin-top:2px">${r.n>=2?`Learned Ratio ×${r.ratio}`:'Learning'} <span class="mute">(default ×${a.ratio}, your ×${r.personal}, ${r.n} session${r.n>1?'s':''})</span> <button class="mini" data-act="resetRatio" data-k="${a.k}">Reset</button></div>`;
  };
  const rwIn=(k,label)=>`<div><label class="f">${label}</label><input type="number" inputmode="decimal" step="any" placeholder="lb" value="${esc(rw[k]!=null?rw[k]:'')}" data-in="rw" data-k="${k}"></div>`;
  const groups=progExercises().filter(([id])=>(ALTS[id]||[]).length);
  return `<div class="card"><h3>Equipment Profile</h3>
    <div class="mute small" style="margin:6px 0 4px">Targets round to what this equipment can load. Barbell targets round down so the ceiling is never exceeded.</div>
    <div class="sw"><span>Heaviest Dumbbell (lb)</span><input type="number" inputmode="decimal" step="any" value="${eq.dbMax}" data-ch="eq" data-f="dbMax"></div>
    <div class="sw"><span>Dumbbell Step (lb)</span><select data-ch="eq" data-f="dbStep"><option value="5" ${eq.dbStep===5?'selected':''}>5</option><option value="2.5" ${eq.dbStep===2.5?'selected':''}>2.5</option></select></div>
    <div class="sw"><span>Cable/Machine Stack Step (lb)</span><input type="number" inputmode="decimal" step="any" value="${eq.stackStep}" data-ch="eq" data-f="stackStep"></div>
    <div class="sw"><span>Barbell Weight (lb)</span><input type="number" inputmode="decimal" step="any" value="${eq.bar}" data-ch="eq" data-f="bar"></div>
    <div class="sw"><span>Smith Machine Bar Weight (lb)<br><span class="mute small">Varies by gym; check the label.</span></span><input type="number" inputmode="decimal" step="any" value="${eq.smithBar}" data-ch="eq" data-f="smithBar"></div>
    <div style="padding-top:10px"><span>Available Plates (lb)</span><div class="platebox">${PLATE_OPTS.map(p=>`<label><input type="checkbox" data-ch="plate" data-p="${p}" ${eq.plates.includes(p)?'checked':''}>${p}</label>`).join('')}</div></div></div>
  ${isHX()?`<div class="card"><h3>HYROX Race Weights</h3><div class="grid2" style="margin-top:10px">
    ${rwIn('push','Sled Push (Load Added, lb)')}${rwIn('pull','Sled Pull (Load Added, lb)')}${rwIn('bag','Sandbag Lunges (lb)')}${rwIn('farm',"Farmer's Carry (lb Each Hand)")}${rwIn('wb','Wall Ball (lb)')}</div>
    <div class="mute small" style="margin-top:8px">Station loads stop going up once they reach these. Race standards differ by division and can change, so check the current official HYROX rulebook.</div></div>`:''}
  <details ${ui.open.pref?'open':''} data-k="pref"><summary>Prescribed Exercises</summary>
    <div class="mute small" style="margin-bottom:6px">Pick which version of each exercise your plan shows by default: the plan's original or one of its approved alternates. Targets are converted, and progress carries over either way. You can still switch on any single day.</div>
    ${groups.map(([id,label])=>{const pref=prefAlt(id),al=altsFor(id);return al.length?`<div style="padding:9px 0;border-bottom:1px solid var(--line)"><label class="f" style="font-weight:700;color:var(--text)">${esc(label)}</label><select data-ch="pref" data-id="${id}"><option value="" ${pref?'':'selected'}>${esc(label)}</option>${al.map(a=>`<option value="${a.k}" ${pref===a.k?'selected':''}>${esc(a.name.replace(/ \(.*\)$/,''))}</option>`).join('')}</select></div>`:''}).join('')}
  </details>
  <details><summary>Approved Alternates</summary>
    <div class="mute small" style="margin-bottom:6px">Unticked options are hidden from the exercise and cardio menus. Learned ratios appear after you log alternate sets with an RPE.</div>
    <div class="wulab">Cardio (Run Days)</div>
    ${CARDIO.map(c=>`<div class="sw"><span>${esc(c.name)}<br><span class="mute small">${esc(c.ankle)}</span></span><input type="checkbox" data-ch="altOff" data-k="cardio:${c.k}" ${cardioOn(c)?'checked':''}></div>`).join('')}
    <div class="wulab" style="margin-top:12px">Lifts</div>
    ${groups.map(([id,label])=>`<div class="small" style="margin-top:10px;font-weight:700">${esc(label)}</div>`+ALTS[id].map(a=>`<div class="sw"><span>${esc(a.name)}${ratioRow(a)}</span><input type="checkbox" data-ch="altOff" data-k="lift:${a.k}" ${altOn(a)?'checked':''}></div>`).join('')).join('')}
  </details>`;
}
/* Every exercise in the current plan (Jump High included), in order of first appearance: [id, name] */
let _px={sig:'',list:[]};
function progExercises(){
  const sig=PROG+state.jump+JSON.stringify(state.jumpRanges)+state.settings.runLevel;if(_px.sig===sig)return _px.list;
  const seen=new Map();
  for(let wi=0;wi<Math.min(WEEKS,16);wi++)for(let di=0;di<7;di++){
    const e=entry(keyAt(wi,di));if(!e||TYPES[e.type].kind!=='lift')continue;
    const b=jumpBlock(e),items=rawLift(e,{}).concat(b?b.J.concat(b.T):[]);
    items.forEach(x=>{if(!x.check&&!seen.has(x.id)&&x.id!=='vj_test')seen.set(x.id,(EX_NAMES[x.id]||x.name).replace(/ \(.*\)$/,'')+(x.id==='l2_pull'?' (Lift 2)':''))});
  }
  _px={sig,list:[...seen.entries()]};return _px.list;
}
function hrSettings(){
  const s=state.settings,h=hrInfo();
  return `<div class="card"><h3>Heart Rate</h3>
    <div class="mute small" style="margin:6px 0 4px">All optional. Used only to show bpm ranges on run days.</div>
    <div class="sw"><span>Max HR (bpm)</span><input type="number" inputmode="numeric" value="${esc(s.maxHR)}" data-ch="hr" data-f="maxHR"></div>
    <div class="sw"><span>Resting HR (bpm)</span><input type="number" inputmode="numeric" value="${esc(s.restHR)}" data-ch="hr" data-f="restHR"></div>
    ${ageYears()!=null?`<div class="sw"><span>Age<br><span class="mute small">From your date of birth (Settings → Profile). Used to estimate max HR if Max HR is blank.</span></span><b>${ageYears()}</b></div>`:`<div class="sw"><span>Age<br><span class="mute small">Only used to estimate max HR if Max HR is blank. Or add your date of birth in Settings → Profile.</span></span><input type="number" inputmode="numeric" value="${esc(s.age)}" data-ch="hr" data-f="age"></div>`}
    <div class="small" style="margin-top:8px">${h?`Using max HR ${h.max}${h.est?' (estimate: Tanaka, 208 − 0.7 × age)':''}${h.rest!=null?` and resting HR ${h.rest} (heart-rate reserve)`:''}: Zone 2 ${h.z2.join('–')} · Tempo ${h.tempo.join('–')} · Intervals ${h.int.join('–')} bpm.`:'<span class="mute">No max HR yet.</span>'}</div></div>`;
}
function lookSettings(){
  const s=state.settings;
  const sw=t=>`<button class="thm ${curTheme().k===t.k?'on':''}" data-act="theme" data-k="${t.k}" aria-pressed="${curTheme().k===t.k}" style="--tb:${t.bg};--ta:${t.a};--tc:${t.b}"><span class="sw2" aria-hidden="true"><i></i><i></i></span>${esc(t.name)}</button>`;
  return `<div class="card"><h3>Color Theme</h3><div class="wulab" style="margin-top:10px">Light</div><div class="themes">${THEMES.filter(t=>t.light).map(sw).join('')}</div><div class="wulab" style="margin-top:12px">Dark</div><div class="themes">${THEMES.filter(t=>!t.light).map(sw).join('')}</div></div>
  <div class="card"><div class="sw"><span>Text Size</span><select data-ch="textSize" style="width:auto;min-width:150px">${TEXT_SIZES.map(([v,n])=>`<option value="${v}" ${s.textSize===v?'selected':''}>${n}</option>`).join('')}</select></div></div>`;
}
function dataSettings(){
  const pre=LS.get(KEYS.pre),olds=['trainer','hyrox2','hyrox1'].filter(k=>oldAppData(k));
  return `<div class="card"><h3>Backup</h3>
    <div class="mute small" style="margin:6px 0 10px">Data is stored in this browser only. Export a backup weekly, and always before updating the app's code. On iPhone, Safari and the Home Screen app keep separate data. ${state.lastBackup?`Last export: <b>${esc(fmtShortY(pk(state.lastBackup)))}</b>.`:'<b>No backup exported yet.</b>'}</div>
    <div class="row"><button class="btn primary" data-act="export">Export Backup</button><button class="btn" data-act="importPick">Import Backup</button></div>
    <div class="mute small" style="margin-top:8px">Import accepts SUMMIT, Trainer and HYROX Trainer (1.0 and 2.0) backups.</div>
    ${pre?`<div style="margin-top:10px"><button class="btn danger" data-act="undoImport">Undo Last Import or Plan Change</button><div class="mute small" style="margin-top:4px">Restores the data this device had right before the last import or start-date change.</div></div>`:''}</div>
  ${olds.length?`<div class="card"><h3>Other Apps on This Device</h3>${olds.map(k=>`<button class="btn" style="width:100%;margin-top:6px" data-act="copyOld" data-k="${k}">Copy From ${esc(KIND_NAME[k])}</button>`).join('')}<div class="mute small" style="margin-top:6px">Replaces SUMMIT's data with a copy. The other app is not changed.</div></div>`:''}
  <div class="card"><h3>Danger Zone</h3><div style="margin-top:10px"><button class="btn danger" data-act="reset">Erase All Data and Start Over</button></div></div>`;
}
function aboutSettings(){
  return `<div class="card"><div class="row between"><h3>Version</h3><span class="pill good">v${esc(APP_VERSION)}</span></div>
    <details style="margin:10px 0 0;padding:10px 12px" ${ui.open.wn?'open':''} data-k="wn"><summary style="font-size:15px">What's New</summary>${whatsNewHtml(true)}</details></div>
  <div class="card"><h3>User Manual</h3>
    <div class="mute small" style="margin:6px 0 10px">How every part of the app works, the plans, and the training rules behind the targets. Download it to read or search.</div>
    <div class="row"><button class="btn" data-act="manualPdf">Download PDF</button><button class="btn" data-act="manualTxt">Download TXT</button></div></div>
  <div class="mute small" style="text-align:center;margin-top:16px">SUMMIT v${esc(APP_VERSION)} · ${esc(progName())} · started ${esc(fmtShortY(START))}</div>`;
}
const SET_TITLES={profile:'Profile',plan:'Plan',goals:'Goals',prefs:'Workout Preferences',equip:'Equipment & Alternates',hr:'Heart Rate',look:'Appearance',data:'Backup & Data',about:'About'};
function viewData(){
  if(!ui.setTab)return settingsMenu();
  const body={profile:profileSettings,plan:planSettings,goals:goalsSettings,prefs:prefsSettings,equip:equipSettings,hr:hrSettings,look:lookSettings,data:dataSettings,about:aboutSettings}[ui.setTab]();
  return `<button class="btn ghost back" data-act="setTab" data-k="">‹ Settings</button><div class="page-title">${esc(SET_TITLES[ui.setTab])}</div>`+body;
}

/* ============================================================
   RENDER + NAV
   ============================================================ */
const $=s=>document.querySelector(s);
const $app=document.getElementById('app');
const NAV=[
 ['day','Today','<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/></svg>'],
 ['plan','Plan','<svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h10"/></svg>'],
 ['progress','Progress','<svg viewBox="0 0 24 24"><path d="M3 17l5-5 4 4 8-9"/><path d="M15 7h5v5"/></svg>'],
 ['data','Settings','<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/></svg>']
];
function render(){
  const y=window.scrollY;
  if(!state.program||ui.wiz){
    $app.innerHTML=ui.wiz?viewWizard():viewWelcome();
    $('#nav').innerHTML='';document.querySelector('nav').style.display=ui.wiz&&state.program?'':'none';
    if(ui.wiz&&state.program)$('#nav').innerHTML=NAV.map(n=>`<button class="${ui.view===n[0]?'on':''}" data-act="nav" data-v="${n[0]}">${n[2]}${n[1]}</button>`).join('');
    $('#modal').innerHTML=modalHtml();window.scrollTo(0,y);return;
  }
  document.querySelector('nav').style.display='';
  const views={day:viewDay,plan:viewPlan,progress:viewProgress,data:viewData};
  let body;
  if(ui.view==='day'&&ui.focus){const e=entry(ui.date);body=timedKind(e)?viewFocus():(ui.focus=null,viewDay())}
  else body=views[ui.view]();
  const right=ui.view==='day'?`<div class="clockbox"><div class="clock" id="clock">--:--:-- --</div><div class="cdate" id="clockDate"></div></div>`:'';
  $app.innerHTML=(ui.focus?'':`<div class="topbar"><div class="brand">SUMMIT<small>${esc(headWords().join(' · '))}</small></div>${right}</div>`)+body;
  $('#modal').innerHTML=modalHtml();
  $('#nav').innerHTML=NAV.map(n=>`<button class="${ui.view===n[0]?'on':''}" data-act="nav" data-v="${n[0]}">${n[2]}${n[1]}</button>`).join('');
  window.scrollTo(0,y);
  document.body.classList.toggle('infocus',!!ui.focus&&ui.view==='day');
  syncBig();
  tickClock();
}

/* ============================================================
   LIVE CLOCK + ALWAYS-CURRENT DATE + SESSION CLOCK + RACE CLOCK
   ============================================================ */
let lastToday=todayKey();
function tickClock(){
  const d=new Date(),el=document.getElementById('clock');
  if(el){
    el.textContent=d.toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:true});
    const dd=document.getElementById('clockDate');
    if(dd)dd.textContent=d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});
  }
  const sc=document.getElementById('sessClock');
  if(sc){const e=entry(ui.date);if(e&&e.log.t0){if(autoPause(e)){render();beep();return}sc.textContent=sessText(e);sc.classList.toggle('over',sessElapsed(e)/60000>sessPlanned(e))}}
  const t=fmtKey(d);
  if(t!==lastToday){
    const wasToday=ui.date===lastToday;
    lastToday=t;
    if(wasToday||ui.date<keyAt(0,0))initDate();
    render();
  }
}
setInterval(tickClock,1000);
setInterval(()=>{const el=document.getElementById('rcTime');if(!el)return;const l=state.logs[ui.date];const c=l&&l.clock;if(c&&c.t0!=null&&c.end==null)el.textContent=fmtMs(clockEl(c))},250);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){tickClock();tick()}});
window.addEventListener('focus',()=>{tickClock();tick()});
window.addEventListener('pageshow',()=>{tickClock();tick()});

/* ============================================================
   REST TIMER: end time is stored, so it survives locks, app switches and reloads
   ============================================================ */
let timer={end:0,iv:null,hide:null,fired:false},actx=null;
function ctx(){try{if(!actx)actx=new (window.AudioContext||window.webkitAudioContext)();if(actx.state==='suspended')actx.resume()}catch(e){}return actx}
const untilText=end=>'Rest until '+new Date(end).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});
function persistTimer(){LS.set(KEYS.timer,JSON.stringify({end:timer.end,fired:timer.fired}))}
function startTimer(sec){
  ctx();clearInterval(timer.iv);clearTimeout(timer.hide);
  timer.end=Date.now()+sec*1000;timer.fired=false;persistTimer();
  $('#timer').className='show';tick();timer.iv=setInterval(tick,250);
}
function syncBig(){
  const b=document.getElementById('ftimer');if(!b)return;
  const t=$('#timer'),on=t.classList.contains('show'),dn=t.classList.contains('done');
  b.className='ftimer'+(on?' show':'')+(dn?' done':'');
  $('#ftTime').textContent=$('#timerTime').textContent;$('#ftUntil').textContent=$('#timerUntil').textContent;
  $('#ftLab').textContent=dn?'Rest Over · Next Set':'Rest';
}
function tick(){tickCore();syncBig()}
function tickCore(){
  if(!timer.end)return;
  const now=Date.now(),rem=Math.ceil((timer.end-now)/1000);
  if(rem<=0){
    clearInterval(timer.iv);timer.iv=null;
    if(now-timer.end>30*60*1000){stopTimer();return}
    $('#timerTime').textContent='Go!';$('#timerUntil').textContent='Rest over';$('#timer').className='show done';
    if(!timer.fired){timer.fired=true;persistTimer();if(now-timer.end<15000)beep()}
    clearTimeout(timer.hide);timer.hide=setTimeout(stopTimer,6000);return;
  }
  $('#timer').className='show';
  if(!timer.iv)timer.iv=setInterval(tick,250);
  $('#timerTime').textContent=Math.floor(rem/60)+':'+pad(rem%60);
  $('#timerUntil').textContent=untilText(timer.end);
}
function stopTimer(){clearInterval(timer.iv);timer.iv=null;clearTimeout(timer.hide);timer.end=0;LS.del(KEYS.timer);$('#timer').className='';syncBig()}
function restoreTimer(){try{const t=JSON.parse(LS.get(KEYS.timer));if(t&&t.end&&Date.now()-t.end<30*60*1000){timer.end=t.end;timer.fired=!!t.fired;tick()}else LS.del(KEYS.timer)}catch(e){}}
function beep(){
  try{const c=ctx();[0,.25,.5].forEach(t=>{const o=c.createOscillator(),g=c.createGain();o.connect(g);g.connect(c.destination);o.frequency.value=880;g.gain.value=.2;o.start(c.currentTime+t);o.stop(c.currentTime+t+.15)})}catch(e){}
  try{if(state.settings.vibrate&&navigator.vibrate)navigator.vibrate([200,100,200])}catch(e){}
}
let wl=null;
async function setWake(on){
  try{if(on&&'wakeLock' in navigator){wl=await navigator.wakeLock.request('screen')}else if(wl){await wl.release();wl=null}}catch(e){}
}
document.addEventListener('visibilitychange',()=>{if(state.settings.wake&&document.visibilityState==='visible')setWake(true)});

/* ============================================================
   OFFLINE: service worker + "Update ready" banner
   ============================================================ */
let swReg=null,swReload=false;
function showUpd(){$('#upd').classList.add('show')}
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)){
  window.addEventListener('load',()=>{
    navigator.serviceWorker.register('./sw.js').then(reg=>{
      swReg=reg;
      if(reg.waiting&&navigator.serviceWorker.controller)showUpd();
      reg.addEventListener('updatefound',()=>{const w=reg.installing;if(w)w.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)showUpd()})});
    }).catch(()=>{});
    navigator.serviceWorker.addEventListener('controllerchange',()=>{if(swReload){swReload=false;location.reload()}});
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&swReg)swReg.update().catch(()=>{})});
  });
}

/* ============================================================
   EVENTS
   ============================================================ */
function downloadBlob(name,blob){
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),60000);
}
/* Share sheet first (save to Files, email, Drive), download as the fallback. Resolves false if cancelled. */
async function shareOrDownload(name,text){
  try{
    const f=new File([text],name,{type:'application/json'});
    if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'SUMMIT backup'});return true}
  }catch(e){if(e&&e.name==='AbortError')return false}
  downloadBlob(name,new Blob([text],{type:'application/json'}));return true;
}
function ensureSet(id,i){
  const l=L(ui.date);l.ex=l.ex||{};
  const [b,k]=String(id).split('__');l.alt=l.alt||{};
  if(k)l.alt[b]=k;else if(l.alt[b]==null&&prefAlt(b))l.alt[b]='_main';   // remember which version was logged
  if(!Object.keys(l.alt).length)delete l.alt;
  const x=(l.ex[id]=l.ex[id]||{sets:[]});x.sets=x.sets||[];
  while(x.sets.length<=i)x.sets.push({});
  if(!x.sets[i])x.sets[i]={};
  return x.sets[i];
}
function refreshWarm(id){
  const e=entry(ui.date);if(!e)return;
  const it=buildLift(e).find(x=>x.id===id);if(!it||!it.warm)return;
  const box=document.getElementById('wu_'+id),inp=document.getElementById('w_'+id+'_0');
  if(box&&inp)box.innerHTML=warmHtml(it,e,num(inp.value));
}
function afterAltChange(id){const k=String(id).split('__')[1];if(k)learnRatio(k)}
async function exportNow(){
  const ok=await shareOrDownload(`summit-backup-${todayKey()}.json`,JSON.stringify(state,null,2));
  if(!ok)return;
  state.lastBackup=todayKey();save();
  if(ui.verPrompt){ui.verPrompt=false;LS.set(KEYS.ver,APP_VERSION)}
  render();
}
function adopt(s,kind){
  if(state.program||hasData())LS.set(KEYS.pre,JSON.stringify(state));
  state=parseState(convertBackup(s,kind));save();rebuildPlan();initDate();applyTheme();
  ui.wiz=null;ui.view='day';ui.focus=null;ui.setTab=null;ui.draft=null;LS.set(KEYS.ver,APP_VERSION);ui.verPrompt=false;render();window.scrollTo(0,0);
}
function importMsg(v,kind){
  const range=v.n?` from ${fmtShortY(pk(v.first))} to ${fmtShortY(pk(v.last))}`:'';
  const where={summit:'',trainer:'\n\nIt continues in the Hybrid plan (the Trainer plan) on its original calendar (Week 1 = Oct 26, 2026), so every workout stays in the same week and day.',
    hyrox1:'\n\nIt continues in the HYROX plan on HYROX Trainer 1.0\'s calendar (Week 1 = Nov 9, 2026).',hyrox2:'\n\nIt continues in the HYROX plan with the same start date, race date and settings.'}[kind]||'';
  return `This ${KIND_NAME[kind]||''} backup has ${v.n} logged day${v.n===1?'':'s'}${range}.${where}`;
}
function importFile(text){
  let s;try{s=JSON.parse(text)}catch(e){alert('That file is not a valid backup (it is not readable JSON).');return}
  const v=validateBackup(s);
  if(!v.ok){alert(v.err);return}
  const kind=v.kind;
  if(!confirm(importMsg(v,kind)+`\n\n${state.program||hasData()?'Replace the data in SUMMIT with it? Your current data is kept on this device so you can use Undo Last Import (Settings → Backup & Data).':'Import it?'}`))return;
  adopt(s,kind);
}
const H={
  nav:t=>{ui.view=t.dataset.v;ui.focus=null;ui.wiz=null;if(ui.view==='data'){ui.setTab=null;ui.draft=null}render();window.scrollTo(0,0)},
  goto:t=>{ui.date=t.dataset.d;ui.view='day';ui.focus=null;render()},
  today:()=>{initDate();render()},
  weekNav:t=>{const e=entry(ui.date),wi=Math.max(0,Math.min(WEEKS-1,e.loc.wi+Number(t.dataset.d)));
    ui.date=keyAt(wi,e.loc.di);if(ui.date<firstDayKey())ui.date=firstDayKey();render()},
  status:t=>{const l=L(ui.date),s=t.dataset.s;
    if(s==='done'&&l.status!=='done'&&l.t0&&!l.t1){ui.modal='finish';render();return}
    l.status=l.status===s?undefined:s;if(!l.status)delete l.status;
    if(l.status!=='done'&&l.t1){l.tp=l.t1;delete l.t1;delete l.auto}
    save();render()},
  startAsk:()=>{ui.modal='start';render()},
  otherNew:t=>{ui.modal={kind:'other',mode:t.dataset.k};render()},
  otherEdit:t=>{ui.modal={kind:'other',i:Number(t.dataset.i)};render()},
  otag:t=>{const on=!t.classList.contains('on');t.classList.toggle('on',on);t.setAttribute('aria-pressed',on)},
  otherSave:()=>{
    const m=ui.modal,l=L(ui.date),list=l.other=l.other||[],old=m.i!=null?list[m.i]:null;
    const mins=num($('#oMins').value);
    if(!(mins>0)){alert('Enter how many minutes the workout took.');return}
    const kind=old?old.kind:(m.mode==='replace'?'replace':'extra');
    const cov=document.querySelector('input[name=oCov]:checked');
    const o=normOther([{kind,type:$('#oType').value,mins,rpe:$('#oRpe').value,hr:$('#oHr').value,dist:$('#oDist').value,race:$('#oRace').checked,
      tags:[...document.querySelectorAll('#modal .tagchip.on')].map(b=>b.dataset.k),covers:cov?cov.value:null,note:$('#oNote').value}])[0];
    if(old)list[m.i]=o;else list.push(o);
    if(kind==='replace'&&l.status!=='done'){l.status='done';l.diffSet=true}
    ui.modal=null;save();render();
  },
  otherDel:()=>{
    const m=ui.modal,l=L(ui.date);if(!confirm('Delete this workout?'))return;
    (l.other||[]).splice(m.i,1);if(l.other&&!l.other.length)delete l.other;
    if(!isReplaced(l)&&l.diffSet){delete l.status;delete l.diffSet}
    ui.modal=null;save();render();
  },
  modalClose:()=>{ui.modal=null;render()},
  startConfirm:()=>{
    const l=L(ui.date);l.t0=Date.now();['t1','tp','pz','lim','auto'].forEach(k=>delete l[k]);
    if(l.status==='skipped')delete l.status;
    ui.modal=null;ui.focus={step:0,sub:0};save();render();window.scrollTo(0,0);
    if(state.settings.wake)setWake(true);
  },
  finishAsk:()=>{ui.modal='finish';render()},
  finishConfirm:()=>{const l=L(ui.date);l.t1=l.tp||Date.now();delete l.tp;l.status='done';ui.modal='summary';ui.focus=null;stopTimer();save();render();window.scrollTo(0,0)},
  summaryOpen:()=>{ui.modal='summary';render()},
  resumeClock:()=>{const l=L(ui.date);if(!l.tp)return;const now=Date.now();l.pz=(l.pz||0)+(now-l.tp);delete l.tp;delete l.auto;
    l.lim=sessElapsed(entry(ui.date))+10*60000;save();render()},
  chk:t=>{const l=L(ui.date);l.chk=l.chk||{};l.chk[t.dataset.id]=!l.chk[t.dataset.id];save();render()},
  wu:t=>{const l=L(ui.date);l.wu=l.wu||{};l.wu[t.dataset.k]=!l.wu[t.dataset.k];save();render()},
  set:t=>{
    const id=t.dataset.id,i=Number(t.dataset.i),s=ensureSet(id,i);
    const w=document.getElementById(`w_${id}_${i}`),r=document.getElementById(`r_${id}_${i}`),D=t.dataset;
    if(w)s.w=w.value;if(r)s.r=r.value;
    s.d=!s.d;
    if(s.d){
      if(w&&w.value===''&&D.tw!=='')s.w=D.tw;
      if(r&&r.value===''&&D.tr!=='')s.r=D.tr;
      if(D.eqw!=null){s.eqW=D.eqw;s.eqR=D.eqr;s.tr=D.tr}
    }
    afterAltChange(id);
    if(ui.focus&&s.d){
      const steps=focusSteps(focusItems(entry(ui.date))),g=steps[ui.focus.step];
      if(g&&g.length>1&&g.round==null){const o=1-ui.focus.sub;if(g[o]&&doneOf(g[o])<g[o].sets)ui.focus.sub=o}
    }
    save();render();
    if(s.d&&state.settings.autoTimer&&Number(t.dataset.rest)>0)startTimer(Number(t.dataset.rest));
  },
  copy:t=>{
    const id=t.dataset.id,w0=document.getElementById(`w_${id}_0`),r0=document.getElementById(`r_${id}_0`);
    const e=entry(ui.date),it=(buildLift(e).concat(TYPES[e.type].kind==='run'?buildRun(e).items:[])).find(x=>x.id===id);if(!it)return;
    for(let i=1;i<it.sets;i++){const s=ensureSet(id,i);if(s.d)continue;if(w0)s.w=w0.value;if(r0)s.r=r0.value}
    const s0=ensureSet(id,0);if(w0&&s0.w==null)s0.w=w0.value;if(r0&&s0.r==null)s0.r=r0.value;
    save();render();
  },
  plates:t=>{
    const id=t.dataset.id,i=t.dataset.i,k=id+'_'+i;ui.plateShow[k]=!ui.plateShow[k];
    const e=entry(ui.date),it=buildLift(e).find(x=>x.id===id);if(!it)return;
    t.textContent=plateLine(it,id,i,t.dataset.tw===''?null:Number(t.dataset.tw));
  },
  timer:t=>startTimer(Number(t.dataset.s)),
  timerStop:()=>stopTimer(),
  timerAdd:()=>{if($('#timer').classList.contains('done')||!timer.end){startTimer(30)}else{timer.end+=30000;persistTimer();tick()}},
  addWeeks:t=>{state.extra=Math.min(60,(state.extra||0)+Number(t.dataset.n));save();rebuildPlan();render()},
  removeWeek:()=>{
    if(!state.extra)return;
    if((state.inserts||[]).some(x=>x.after===PLAN_WEEKS)){alert(`Undo the calendar change after Week ${PLAN_WEEKS} first (Plan → Calendar Changes).`);return}
    if(!confirm('Remove the last added week? Anything logged in that week will be hidden (it stays in your data if you add the week back).'))return;
    state.extra--;save();rebuildPlan();if(ui.date>fmtKey(END))ui.date=fmtKey(END);render();
  },
  ins:t=>{
    const ci=Number(t.dataset.ci),k=t.dataset.k,w=CAL[ci];
    const msg=k==='pause'
      ?`Insert a pause week after ${weekLabel(w)}? Every later week moves 1 week later (the plan would end ${fmtShort(addDays(END,7))}).`
      :`Repeat ${weekLabel(w)} next week with the same loads (no increase)? Every later week moves 1 week later.`;
    if(!confirm(msg))return;
    const r=insertAfter(ci,k);if(r.err){alert(r.err);return}
    save();render();
  },
  undoIns:()=>{
    const u=undoInsertInfo();if(!u)return;
    if(u.later.length){alert(`Can't undo: you have ${u.later.length} logged day${u.later.length>1?'s':''} after the ${u.label}. Undoing would move them to different plan weeks.`);return}
    if(!confirm(`Undo the last calendar change (${u.label}, week of ${fmtShort(dateAt(u.ci,0))})?${u.days.length?` ${u.days.length} logged day${u.days.length>1?'s':''} in that week will be hidden (kept in your data and backups, not deleted).`:''} Later weeks move back 1 week.`))return;
    const r=undoInsert();if(r.err){alert(r.err);return}
    save();if(ui.date>fmtKey(END))ui.date=fmtKey(END);render();
  },
  move:t=>{
    const e=entry(ui.date),to=t.dataset.to,te=entry(to);if(!e||!te||e.log.move||te.log.move)return;
    const past=e.key<todayKey(),a=L(e.key),b=L(to),X=e.type,Y=te.type;
    a.move={to,type:X,prev:a.type==null?null:a.type};b.move={from:e.key,type:Y,prev:b.type==null?null:b.type};
    b.type=X;a.type=past?'OFF':Y;
    if(b.type===te.day.t)delete b.type;if(a.type===e.day.t)delete a.type;
    save();ui.date=to;ui.open.mod=false;render();window.scrollTo(0,0);
  },
  unmove:()=>{
    const l=L(ui.date),m=l.move;if(!m)return;
    const restore=g=>{if(!g||!g.move)return;const p=g.move.prev;if(p==null)delete g.type;else g.type=p;delete g.move};
    restore(state.logs[m.to||m.from]);restore(l);save();render();
  },
  rcStart:()=>{ctx();const l=L(ui.date);l.clock={t0:Date.now(),sp:[],end:null};save();render()},
  rcSplit:()=>{
    const e=entry(ui.date),l=L(ui.date),c=l.clock;if(!c||c.t0==null||c.end!=null)return;
    const segs=hxSegments(e),el=Date.now()-c.t0;c.sp=c.sp||[];c.sp.push(el);
    if(c.sp.length>=segs.length){c.end=el;l.run=l.run||{};if(!l.run.dur)l.run.dur=fmtMs(el)}
    else{const nx=segs[c.sp.length];if(nx&&nx.k==='rest')startTimer(hxCfg(e,buildLift(e).hxL).rest)}
    save();render();
  },
  rcStop:()=>{const l=L(ui.date),c=l.clock;if(!c||c.t0==null)return;c.end=Date.now()-c.t0;l.run=l.run||{};if(!l.run.dur)l.run.dur=fmtMs(c.end);save();render()},
  rcReset:()=>{if(!confirm('Reset the race clock and its splits? The total time box is kept.'))return;const l=L(ui.date);delete l.clock;save();render()},
  earlyDeload:t=>{state.deloadOverride[t.dataset.w]=true;save();rebuildPlan();render()},
  cancelDeload:t=>{if(!confirm('Cancel the early deload and go back to the planned week?'))return;delete state.deloadOverride[t.dataset.w];save();rebuildPlan();render()},
  fatigueDismiss:t=>{state.fatigueDismissed=t.dataset.k;save();render()},
  verOk:()=>{ui.verPrompt=false;LS.set(KEYS.ver,APP_VERSION);render()},
  bkDismiss:()=>{LS.set(KEYS.bk,todayKey());render()},
  focus:()=>{const steps=focusSteps(focusItems(entry(ui.date)));let s=steps.findIndex(g=>stepDone(g)<stepUnits(g));ui.focus={step:s<0?0:s,sub:0};const g=steps[ui.focus.step];if(g&&g.length>1&&g.round==null){const j=g.findIndex(x=>doneOf(x)<x.sets);ui.focus.sub=j<0?0:j}render();window.scrollTo(0,0)},
  focusExit:()=>{ui.focus=null;render()},
  fprev:()=>{if(ui.focus){ui.focus.step--;ui.focus.sub=0;render();window.scrollTo(0,0)}},
  fnext:()=>{if(ui.focus){ui.focus.step++;ui.focus.sub=0;render();window.scrollTo(0,0)}},
  fsub:t=>{if(ui.focus){ui.focus.sub=Number(t.dataset.k);render()}},
  theme:t=>{state.settings.theme=t.dataset.k;save();applyTheme();render()},
  manualPdf:()=>{const r=manualPdf();downloadBlob(`summit-user-manual-v${APP_VERSION}.pdf`,new Blob([r.bytes],{type:'application/pdf'}))},
  manualTxt:()=>downloadBlob(`summit-user-manual-v${APP_VERSION}.txt`,new Blob([manualTxt()],{type:'text/plain;charset=utf-8'})),
  progTab:t=>{ui.progTab=t.dataset.k;render()},
  toGoals:()=>{ui.view='data';ui.setTab='goals';ui.focus=null;render();window.scrollTo(0,0)},
  setTab:t=>{ui.setTab=t.dataset.k||null;ui.draft=null;render();window.scrollTo(0,0)},
  addRace:()=>{
    const d=$('#rDate').value,km=num($('#rKm').value),mins=parseDur($('#rTime').value);
    if(!isKey(d)||!km||!mins){alert('Enter a date, a distance and a time (e.g. 24:30 or 1:52:10).');return}
    state.races=(state.races||[]).concat([{date:d,km,mins,label:''}]);save();render();
  },
  delRace:t=>{const d=t.dataset.d,km=num(t.dataset.km);if(!confirm('Delete this result?'))return;
    let gone=false;state.races=(state.races||[]).filter(r=>{if(!gone&&r.date===d&&Math.abs(r.km-km)<1e-6){gone=true;return false}return true});save();render()},
  addBody:()=>{
    const d=$('#bDate').value,bw=num($('#bBw').value),wa=num($('#bWaist').value);
    if(!isKey(d)||(bw==null&&wa==null))return;
    state.body=state.body.filter(b=>b.date!==d);state.body.push({date:d,bw,waist:wa});save();render();
  },
  delBody:t=>{state.body=state.body.filter(b=>b.date!==t.dataset.d);save();render()},
  chartMode:t=>{ui.chartMode=t.dataset.k;render()},
  resetRatio:t=>{const a=altByKey(t.dataset.k);if(!confirm(`Reset the learned ratio for ${a?a.name:'this alternate'} to the default? Sessions logged before today will be ignored.`))return;resetRatio(t.dataset.k);save();render()},
  export:()=>exportNow(),
  importPick:()=>$('#importFile').click(),
  copyOld:t=>{const k=t.dataset.k,s=oldAppData(k);if(!s)return;const v=validateBackup(s);if(!v.ok){alert(v.err);return}
    if(!confirm(importMsg(v,v.kind)+`\n\nCopy it into SUMMIT? ${KIND_NAME[k]} itself is not changed.`))return;adopt(s,v.kind)},
  undoImport:()=>{
    const pre=LS.get(KEYS.pre);if(!pre)return;
    let s;try{s=JSON.parse(pre)}catch(e){alert('The saved copy could not be read.');return}
    const v=validateBackup(s);
    if(!confirm(`Restore the data from before the last import or plan change (${v.ok?v.n:'?'} logged days)? The currently loaded data will be replaced.`))return;
    state=parseState(s);save();LS.del(KEYS.pre);rebuildPlan();initDate();applyTheme();ui.draft=null;render();
  },
  swUpdate:()=>{swReload=true;if(swReg&&swReg.waiting)swReg.waiting.postMessage({type:'SKIP_WAITING'});else location.reload()},
  reset:()=>{if(confirm('Erase ALL SUMMIT data on this device, including your plan choice? This cannot be undone. (Trainer and HYROX Trainer are not affected.)')){state=defaults();save();rebuildPlan();initDate();ui.view='day';ui.setTab=null;applyTheme();render()}},
  /* start-up and plan changes */
  openProfile:()=>{ui.view='data';ui.setTab='profile';ui.focus=null;render();window.scrollTo(0,0)},
  bwLater:()=>{state.settings.bwSnooze=fmtKey(addDays(pk(todayKey()),3));save();render()},
  bwSave:()=>{const v=num((document.getElementById('bwQuick')||{}).value);if(!(v>0&&v<1000)){alert('Enter your bodyweight in lbs.');return}addBW(v);delete state.settings.bwSnooze;save();render()},
  bwSaveProf:()=>{const v=num((document.getElementById('profBw')||{}).value);if(!(v>0&&v<1000)){alert('Enter your bodyweight in lbs.');return}addBW(v);save();render()},
  wizStart:()=>{ui.wiz=wizInit();render();window.scrollTo(0,0)},
  wizSwitch:()=>{ui.wiz=wizInit({program:PROG==='hybrid'?'lift':'hybrid',jump:false,startDate:fmtKey(nextMonday(addDays(pk(todayKey()),1)))});render();window.scrollTo(0,0)},
  wizBack:()=>{ui.wiz=null;render();window.scrollTo(0,0)},
  wizLevel:t=>{ui.wiz.runLevel=t.dataset.k;render()},
  wizProg:t=>{ui.wiz.program=t.dataset.k;if(!PROGRAMS[t.dataset.k].jump)ui.wiz.jump=false;if(t.dataset.k==='hyrox'&&ui.wiz.weekStart==='1'&&!state.program)ui.wiz.weekStart='date';render()},
  wizGo:()=>{
    const w=ui.wiz;if(!isKey(w.startDate)){alert('Pick a start date first.');return}
    if(profileMissing().length){const m=[];if(!isKey(w.dob||state.settings.dob))m.push('date of birth');if(!(w.sex||state.settings.sex))m.push('sex');if(!(num(w.bw)>0)&&!latestBW())m.push('bodyweight');
      if(m.length){alert(`Please add your ${m.join(', ')} first. SUMMIT uses them for your scores.`);return}}
    const o={program:w.program,jump:w.jump,startDate:w.startDate,runLevel:w.program==='run'?w.runLevel:state.settings.runLevel};
    if(w.program==='hyrox')Object.assign(o,{weekStart:String(w.weekStart),startWeek:Number(w.startWeek)||1,fitRace:!!w.fitRace,raceDate:isKey(w.raceDate)?w.raceDate:'',raceName:w.raceName||''});
    else Object.assign(o,{weekStart:'date',startWeek:1,fitRace:false,raceDate:'',raceName:''});
    if(state.program&&!confirm(`Switch to ${PROGRAMS[w.program].name}${w.jump?' + Jump High':''}? ${wizSummary(w)}\n\nYour current plan is saved under Settings → Plan → Previous Plans.`))return;
    const r=startProgram(o);if(r.err){alert(r.err);return}
    if(w.program==='hyrox'){state.settings.goalTime=w.goalTime||state.settings.goalTime;state.settings.best5k=w.best5k||state.settings.best5k}
    else state.settings.units=w.units||state.settings.units;
    if(isKey(w.dob))state.settings.dob=w.dob;if(w.sex==='M'||w.sex==='F')state.settings.sex=w.sex;
    if(num(w.bw)>0&&num(w.bw)<1000){const d=todayKey();state.body=state.body.filter(b=>b.date!==d);state.body.push({date:d,bw:num(w.bw),waist:null})}
    save();ui.wiz=null;ui.view='day';ui.setTab=null;ui.draft=null;LS.set(KEYS.ver,APP_VERSION);applyTheme();initDate();render();window.scrollTo(0,0);
  },
  setPref:t=>{const p=state.settings.altPref=state.settings.altPref||{},k=t.dataset.k,id=t.dataset.id;if(k)p[id]=k;else delete p[id];
    const l=L(ui.date);if(l.alt){delete l.alt[id];if(!Object.keys(l.alt).length)delete l.alt}save();render()},
  restoreProg:t=>{const h=state.history[Number(t.dataset.i)];if(!h)return;
    if(!confirm(`Switch back to ${PROGRAMS[h.program].name}${h.jump?' + Jump High':''}? Your current plan is saved under Previous Plans.`))return;
    restoreProgram(Number(t.dataset.i));save();initDate();ui.draft=null;render()},
  applyPlan:()=>{
    const d=ui.draft;if(!d||!isKey(d.startDate)){alert('Pick a start date first.');return}
    const ns={startDate:d.startDate};
    if(isHX())Object.assign(ns,{weekStart:String(d.weekStart),startWeek:Number(d.startWeek)||1,fitRace:!!d.fitRace,raceDate:isKey(d.raceDate)?d.raceDate:'',raceName:d.raceName||''});
    const shift=planShift(ns);
    if(shift&&hasData()&&!confirm(`Your logged workouts will move ${Math.abs(shift)} day${Math.abs(shift)>1?'s':''} ${shift>0?'later':'earlier'}, so each stays in the same plan week and day. Apply? (Backup & Data → Undo can reverse this.)`))return;
    applyPlanSettings(ns);save();ui.draft=null;initDate();render();
  },
  draftReset:()=>{ui.draft=null;render()}
};
document.addEventListener('click',ev=>{const t=ev.target.closest('[data-act]');if(t&&H[t.dataset.act]&&!t.disabled)H[t.dataset.act](t,ev)});
document.addEventListener('toggle',ev=>{const d=ev.target;if(d&&d.dataset&&d.dataset.k)ui.open[d.dataset.k]=d.open},true);

const IN={
  sw:t=>{ensureSet(t.dataset.id,Number(t.dataset.i)).w=t.value;save();if(t.dataset.i==='0')refreshWarm(t.dataset.id);refreshHint(t.dataset.id);
    const g=document.getElementById(`t_${t.dataset.id}_${t.dataset.i}`);if(g)g.classList.toggle('over',overCap(t.value,num(t.dataset.cap)));
    const p=document.getElementById(`p_${t.dataset.id}_${t.dataset.i}`);if(p&&ui.plateShow[t.dataset.id+'_'+t.dataset.i])H.plates(p),H.plates(p)},
  sr:t=>{ensureSet(t.dataset.id,Number(t.dataset.i)).r=t.value;save();refreshHint(t.dataset.id)},
  var:t=>{const l=L(ui.date);l.vars=l.vars||{};l.vars[t.dataset.id]=t.value;save()},
  run:t=>{const l=L(ui.date);l.run=l.run||{};l.run[t.dataset.f]=t.value;if(t.dataset.f==='dist')l.run.u=state.settings.units;
    const e=entry(ui.date);if(t.dataset.f==='rpe'&&e&&TYPES[e.type].kind==='run'){if(t.value==='')delete l.rpe;else l.rpe=t.value}   // run-only day: Run Feel is the session RPE
    save();const c=$('#runCalc');if(c&&!l.cardio)c.innerHTML=runCalcText(l.run)},
  field:t=>{const l=L(ui.date);l[t.dataset.f]=t.value;save()},
  base:t=>{if(t.value==='')delete state.baselines[t.dataset.id];else state.baselines[t.dataset.id]=t.dataset.id==='race'?t.value:num(t.value);save()},
  setting:t=>{state.settings[t.dataset.f]=t.value.trim();save()},
  rw:t=>{if(t.value==='')delete state.settings.rw[t.dataset.k];else state.settings.rw[t.dataset.k]=num(t.value);save()},
  wiz:t=>{const w=ui.wiz;if(!w)return;w[t.dataset.f]=t.type==='checkbox'?t.checked:t.value;const el=$('#wizSum');if(el)el.textContent=wizSummary(w)},
  draft:t=>{const d=ui.draft;if(!d)return;d[t.dataset.f]=t.type==='checkbox'?t.checked:t.value}
};
document.addEventListener('input',ev=>{const t=ev.target;if(t.dataset&&t.dataset.in&&IN[t.dataset.in])IN[t.dataset.in](t)});
document.addEventListener('change',ev=>{
  const t=ev.target;
  if(t.dataset&&['base','setting','rw'].includes(t.dataset.in)){render();return}
  if(t.dataset&&(t.dataset.in==='wiz'||t.dataset.in==='draft')){IN[t.dataset.in](t);if(t.tagName==='SELECT'||t.type==='checkbox'||t.type==='date')render();return}   // typed fields: no re-render, so a tap on a button right after typing isn't lost
  if(t.id==='oType'){const ty=otherType(t.value);$('#oDistBox').style.display=ty.dist?'':'none';$('#oRaceBox').style.display=t.value==='run'?'':'none';return}
  if(t.id==='importFile'){
    const f=t.files[0];if(!f)return;const r=new FileReader();
    r.onload=()=>importFile(r.result);
    r.readAsText(f);t.value='';return;
  }
  const c=t.dataset&&t.dataset.ch;if(!c)return;
  const st=state.settings;
  if(c==='swap'){const l=L(ui.date),e=entry(ui.date);if(t.value===e.day.t)delete l.type;else l.type=t.value;delete l.dur;save();render()}
  else if(c==='dur'){const l=L(ui.date);if(t.value==='full')delete l.dur;else l.dur=t.value;save();render()}
  else if(c==='alt'){const l=L(ui.date);l.alt=l.alt||{};l.alt[t.dataset.id]=t.value||'_main';save();render()}
  else if(c==='pref'){const p=st.altPref=st.altPref||{};if(t.value)p[t.dataset.id]=t.value;else delete p[t.dataset.id];save();render()}
  else if(c==='cardio'){const l=L(ui.date);if(t.value)l.cardio=t.value;else delete l.cardio;save();render()}
  else if(c==='altOff'){const o=st.altOff=st.altOff||{};if(t.checked)delete o[t.dataset.k];else o[t.dataset.k]=true;save()}
  else if(c==='skip'){const l=L(ui.date);l.skip=l.skip||{};l.skip[t.dataset.id]=t.checked;save()}
  else if(c==='rpe'){L(ui.date).rpe=t.value;save()}
  else if(c==='dob'){if(isKey(t.value)&&t.value<=todayKey())state.settings.dob=t.value;else delete state.settings.dob;save();render()}
  else if(c==='sex'){if(t.value==='M'||t.value==='F')state.settings.sex=t.value;else delete state.settings.sex;save();render()}
  else if(c==='dlKnown'){const v=num(t.value);if(v>0&&v<2000)state.settings.dlKnown=v;else delete state.settings.dlKnown;save();render()}
  else if(c==='longRun'){const v=num(t.value);if(v>0&&v<=300){state.settings.longRun=v;state.settings.longRunAt=fmtKey(new Date())}else{delete state.settings.longRun;delete state.settings.longRunAt}save();render()}
  else if(c==='runTm'){const l=L(ui.date);l.run=l.run||{};if(t.checked)l.run.tm=true;else delete l.run.tm;save();render()}
  else if(c==='runrpe'){const l=L(ui.date);l.run=l.run||{};l.run.rpe=t.value;l.rpe=t.value;save()}
  else if(c==='srpe'){const s=ensureSet(t.dataset.id,Number(t.dataset.i));if(t.value==='')delete s.rpe;else s.rpe=t.value;afterAltChange(t.dataset.id);save()}
  else if(c==='eq'){const v=num(t.value),f=t.dataset.f;if(v!=null&&v>=0&&(v>0||f==='bar'||f==='smithBar'))st.equip[f]=v;save();render()}
  else if(c==='plate'){const p=Number(t.dataset.p),a=st.equip.plates.filter(x=>x!==p);if(t.checked)a.push(p);st.equip.plates=a.sort((x,y)=>y-x);save()}
  else if(c==='hr'){st[t.dataset.f]=t.value;save();render()}
  else if(c==='goal'){GOALS().date=isKey(t.value)?t.value:'';save()}
  else if(c==='goalLift'){const g=GOALS(),id=t.dataset.id,x=g.lifts[id]||{kind:'top'};
    const sel=t.closest('.grow3').querySelector('select');x.kind=sel&&sel.value==='e1'?'e1':'top';
    if(t.dataset.f==='w'){const v=num(t.value);if(v>0){x.w=v;g.lifts[id]=x}else delete g.lifts[id]}
    else if(x.w)g.lifts[id]=x;
    save()}
  else if(c==='goalRun'){const g=GOALS(),v=parseDur(t.value);if(v>0)g.runs[t.dataset.k]=v;else delete g.runs[t.dataset.k];save();render()}
  else if(c==='goalZ2'){const g=GOALS(),v=parseDur(t.value);g.z2=v>0?paceKm(v):null;save();render()}
  else if(c==='goalVJ'){const g=GOALS(),v=num(t.value);g.vj=v>0?v:null;save();render()}
  else if(c==='chartLift'){ui.chartLift=t.value;render()}
  else if(c==='msWeek'){ui.msWeek=Number(t.value);render()}
  else if(c==='runMode'){ui.runMode=t.value;render()}
  else if(c==='autoTimer'){st.autoTimer=t.checked;save()}
  else if(c==='wake'){st.wake=t.checked;save();setWake(t.checked)}
  else if(c==='trackSleep'){st.trackSleep=t.checked;save()}
  else if(c==='vibrate'){st.vibrate=t.checked;save()}
  else if(c==='units'){st.units=t.value;save()}
  else if(c==='textSize'){st.textSize=Number(t.value);save();applyTheme();render()}
  else if(c==='runLevel'){st.runLevel=RUN_LEVELS[t.value]?t.value:'reg';save();rebuildPlan();render()}
  else if(c==='jump'){setJump(t.checked);save();rebuildPlan();render()}
  else if(c==='focusStation'){st.focusStation=t.value;save();render()}
});

render();
restoreTimer();
if(state.settings.wake)setWake(true);
