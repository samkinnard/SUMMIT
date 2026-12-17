"use strict";
/* ============================================================
   core.js: helpers, storage, calendar, backup import (no DOM access)
   Load order: plan.js → core.js → sessions.js → engine.js → manual.js → ui.js
   test.html sets window.SUMMIT_KEY to a throwaway key, so tests never touch real data.
   ============================================================ */
const APP_VERSION='1.3.0';   // bump this AND CACHE_VERSION in sw.js on every upload
const WHATS_NEW=[
  {v:'1.3.0',date:'Dec 2026',items:[
    'New Score tab in Progress (Scores in Hybrid). "All Stats" is now "Stats".',
    'Strength Score (Hybrid, Lift Heavy): IPF GL points from your estimated squat, bench and deadlift maxes. Hybrid counts the Romanian deadlift as a deadlift equivalent.',
    'Run Score (Hybrid, Run Fast): Daniels–Gilbert running fitness, with predicted 5K, 10K, half and marathon times.',
    'HYROX Score: your predicted HYROX Open finish, from your runs, race-clock station splits and typical Roxzone time.',
    'Every score shows your percentile for your age and sex. Hybrid shows both scores side by side at the top; tap Details or More for the numbers behind them.',
    'Settings → Profile: date of birth, sex and bodyweight, with a monthly bodyweight reminder on Today.']},
  {v:'1.2.0',date:'Dec 2026',items:[
    'Pace targets on every Hybrid and Run Fast run, from your latest 5K or 10K. Without a new test they get a little faster (about 1.5%) at most every 4 weeks, and only when your interval and tempo runs were on target.',
    'A progress tag on each run (↑ Step Up, = Hold or ⚠ Capped) with your last run of the same kind and a one-line reason.',
    'Safety checks: no run more than 10% longer than your longest run in the last 30 days, weekly running within 30% of your 3-week average, and no step up after a run that felt too hard.',
    'Hybrid running now builds through each block: intervals 4×3 → 5×3 → 4×4 → 5×4 min, tempo 15 → 25 min and 3 × 8 min, long run 50 → 60 min (up to 75 in extra cycles), Zone 2 45 → 55 min.',
    'Progress → Stats: Weekly Running Minutes chart and Running Records. The workout summary lists new running records.',
    'Settings → Plan: Running Starting Points (best recent 5K, longest recent run) and an optional rep-pace box on interval and tempo days.']},
  {v:'1.1.0',date:'Dec 2026',items:[
    'Five new light color themes: Summit Stone (matches the app icon), Glacier, Sandstone, Sage and Blossom.',
    'Settings → Appearance groups themes into Light and Dark.',
    'New app icon: a contour map with a highlighted summit ring and peak.',
    'Two new text sizes, Small and Smaller, in Settings → Appearance.',
    'Layout fixes at large text sizes and on narrow phones: set rows keep RPE on the same line, menus no longer cut off long names, day badges sit on the corner of the day, and the Muscle Group chart shows full bars.',
    'Goal charts stay hidden until there are 3+ results over at least 2 weeks, enough to plot a trend and project it. Before that, the goal card shows your current number and target only.',
    'The start-up page no longer mentions the older apps; Import Backup still accepts their backups.',
    'Run log: new Ran on a treadmill checkbox. Zone 2 pace tracking uses one surface (treadmill or outdoor), and treadmill 5K/10K tests are marked on charts and goal cards. Runs logged before this update count as outdoor.']},
  {v:'1.0.0',date:'Dec 2026',items:[
    'SUMMIT replaces Trainer. Pick a plan: Hybrid (the Trainer plan), Lift Heavy, Run Fast or HYROX.',
    'Jump High: add vertical-jump training (plyometrics, approach jumps and tendon work) to Hybrid, Lift Heavy or Run Fast.',
    'Trainer and HYROX Trainer backups import directly and pick up exactly where you left off.',
    'Modify Session: session length, swap, injury alternate, move to another day and other workouts in one menu.',
    'Session lengths are estimated from the actual sets and rest, and the shorter options are always 10 and 20 minutes under the plan.',
    'On run-only days, your Run Feel fills in the session RPE.',
    'Sleep tracking can be turned off (Settings → Workout Preferences).',
    'Settings are grouped into sections, and this list is collapsible.',
    'Strength sessions are kept to about 60 minutes. Runs and HYROX circuits can run longer.',
    'Run Fast asks for your running level and sets your weekly volume to match.',
    'Every exercise has approved alternates, and you can choose which one is your prescribed exercise (Settings → Equipment & Alternates).',
    'Daylight is the default color theme.',
    'Switching plans keeps all your data, and your latest lifts and race results set the new plan\'s starting weights and paces.']}
];

/* ---------------- small helpers ---------------- */
const pad=n=>String(n).padStart(2,'0');
const fmtKey=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const pk=k=>{const [y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
const addDays=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const dateAt=(wi,di)=>addDays(START,wi*7+di);
const keyAt=(wi,di)=>fmtKey(dateAt(wi,di));
const fmtLong=d=>d.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'});
const fmtShort=d=>d.toLocaleDateString('en-US',{month:'short',day:'numeric'});
const fmtShortY=d=>d.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=v=>{if(v===''||v==null)return null;const n=parseFloat(v);return isFinite(n)?n:null};
const roundTo=(v,inc)=>Math.round(v/inc)*inc;
const floorTo=(v,s)=>Math.floor(v/s+1e-9)*s;
const ceilTo=(v,s)=>Math.ceil(v/s-1e-9)*s;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const avg=a=>a.length?a.reduce((p,c)=>p+c,0)/a.length:null;
const trim=n=>String(Math.round(n*10)/10);
const isKey=k=>typeof k==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(k)&&fmtKey(pk(k))===k;
const isObj=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
const DAY_MS=86400000;
const JUMP_ALL='1900-01-01';
/* Text size options (scale factor, label). The whole app scales, buttons included. */
const TEXT_SIZES=[[.85,'Smaller'],[.92,'Small'],[1,'Standard'],[1.15,'Large'],[1.3,'Extra Large']];
const round5=m=>Math.max(5,Math.round(m/5)*5);

/* ---------------- storage ---------------- */
const KEY=(typeof window!=='undefined'&&window.SUMMIT_KEY)||'summit.v1';
const KEYS={pre:KEY+'.preimport',ver:KEY+'.appver',timer:KEY+'.timer',bk:KEY+'.bkdismiss'};
/* Older apps on the same web address (read only: SUMMIT never changes them) */
const OLD_KEYS={trainer:'hybrid15.v1',hyrox2:'hyrox2.v1',hyrox1:'hyrox.v1'};
const LS={
  get(k){try{return localStorage.getItem(k)}catch(e){return null}},
  set(k,v){try{localStorage.setItem(k,v);return true}catch(e){return false}},
  del(k){try{localStorage.removeItem(k)}catch(e){}}
};
const PLATE_OPTS=[45,35,25,10,5,2.5];
function defEquip(){return {dbMax:80,dbStep:5,stackStep:5,bar:45,smithBar:15,plates:PLATE_OPTS.slice()}}
function defSettings(){return {units:'mi',autoTimer:true,wake:false,altOff:{},equip:defEquip(),altRatios:{},maxHR:'',restHR:'',age:'',
  theme:'daylight',textSize:1,altPref:{},trackSleep:true,vibrate:true,
  startDate:'',weekStart:'date',startWeek:1,fitRace:false,raceDate:'',raceName:'',goalTime:'',best5k:'',rw:{},focusStation:'auto',runLevel:'reg'}}
function defaults(){return {app:'summit',v:1,program:null,jump:false,legacy:'',logs:{},baselines:{},body:[],extra:0,
  settings:defSettings(),deloadOverride:{},inserts:[],hiddenLogs:[],races:[],history:[],carry:null}}
function normalize(s){
  s.app='summit';s.v=1;
  if(!PROGRAMS[s.program])s.program=null;
  s.jump=!!s.jump&&!!(s.program&&PROGRAMS[s.program].jump);
  /* Jump High date ranges: [{from,to?}]. Jump work only shows on days inside a range, so days logged before
     Jump High was turned on keep showing exactly what was done. '1900-01-01' = from the start of the plan. */
  s.jumpRanges=(Array.isArray(s.jumpRanges)?s.jumpRanges:(s.jump?[{from:JUMP_ALL}]:[])).filter(r=>isObj(r)&&isKey(r.from)).map(r=>({from:r.from,to:isKey(r.to)?r.to:undefined}));
  if(s.jump&&!s.jumpRanges.some(r=>!r.to))s.jumpRanges.push({from:fmtKey(new Date())});
  if(!s.jump)s.jumpRanges.forEach(r=>{if(!r.to)r.to=fmtKey(addDays(new Date(),-1))});
  s.legacy=typeof s.legacy==='string'?s.legacy:'';
  s.extra=Math.max(0,Math.min(60,parseInt(s.extra)||0));
  s.body=Array.isArray(s.body)?s.body:[];s.baselines=isObj(s.baselines)?s.baselines:{};
  if(!isObj(s.logs))s.logs={};
  for(const k in s.logs){
    const l=s.logs[k];
    if(!isObj(l)){delete s.logs[k];continue}
    if(l.short&&!l.dur)l.dur='40';delete l.short;
    if(l.other){l.other=normOther(l.other);if(!l.other.length)delete l.other}
    if(isObj(l.run)){if(l.run.tm===true)l.run.tm=true;else delete l.run.tm}   // treadmill flag: anything but true (including older data) = not a treadmill run
    if(l.ex)for(const id in l.ex){
      const x=l.ex[id];
      if(!isObj(x)){delete l.ex[id];continue}
      if(!x.sets){
        const arr=Array.isArray(x.s)?x.s:[];
        x.sets=arr.map(d=>({w:x.w==null?'':x.w,r:'',d:!!d}));
        if(!x.sets.length&&x.w!=null&&x.w!=='')x.sets=[{w:x.w,r:'',d:false}];
        delete x.s;delete x.w;
      }else x.sets=(Array.isArray(x.sets)?x.sets:[]).map(v=>v||{});
      x.sets.forEach(z=>{if(isObj(z)&&z.rpe==null&&z.e!=null&&z.e!=='')z.rpe=String(z.e)});   // HYROX set RPE
    }
  }
  const st=s.settings=Object.assign(defSettings(),isObj(s.settings)?s.settings:{});
  st.altOff=isObj(st.altOff)?st.altOff:{};
  st.altRatios=isObj(st.altRatios)?st.altRatios:{};
  st.rw=isObj(st.rw)?st.rw:{};
  st.altPref=isObj(st.altPref)?st.altPref:{};
  const e=Object.assign(defEquip(),isObj(st.equip)?st.equip:{}),de=defEquip();
  ['dbMax','dbStep','stackStep','bar','smithBar'].forEach(f=>{const n=num(e[f]);e[f]=(n==null||n<0||(f!=='smithBar'&&f!=='bar'&&n===0))?de[f]:n});
  e.plates=(Array.isArray(e.plates)?e.plates:de.plates).map(Number).filter(p=>PLATE_OPTS.includes(p));
  st.equip=e;
  ['maxHR','restHR','age'].forEach(f=>{if(st[f]==null)st[f]=''});
  st.startWeek=Math.max(1,Math.min(HX_BASE_LEN,parseInt(st.startWeek)||1));
  if(!['date','0','1','2','3','4','5','6'].includes(String(st.weekStart)))st.weekStart='date';
  st.weekStart=String(st.weekStart);
  st.textSize=TEXT_SIZES.some(t=>t[0]===Number(st.textSize))?Number(st.textSize):1;
  st.fitRace=!!st.fitRace;st.trackSleep=st.trackSleep!==false;st.vibrate=st.vibrate!==false;
  if(!isKey(st.startDate))st.startDate='';
  if(!isKey(st.raceDate))st.raceDate='';
  if(!RUN_LEVELS[st.runLevel])st.runLevel='reg';
  if(!isKey(st.dob))delete st.dob;if(st.sex!=='M'&&st.sex!=='F')delete st.sex;if(!(num(st.dlKnown)>0))delete st.dlKnown;else st.dlKnown=num(st.dlKnown);if(!isKey(st.bwSnooze))delete st.bwSnooze;
  if(!(num(st.longRun)>0&&num(st.longRun)<=300)||!isKey(st.longRunAt)){delete st.longRun;delete st.longRunAt}else st.longRun=num(st.longRun);
  if(!isObj(s.carry))s.carry=null;
  s.deloadOverride=isObj(s.deloadOverride)?s.deloadOverride:{};
  s.inserts=(Array.isArray(s.inserts)?s.inserts:[]).filter(x=>isObj(x)&&(x.kind==='pause'||x.kind==='repeat')&&parseInt(x.after)>=1);
  let mx=0;s.inserts.forEach(x=>{x.after=parseInt(x.after);if(x.kind==='repeat')x.of=parseInt(x.of)||x.after;mx=Math.max(mx,parseInt(x.seq)||0)});
  s.inserts.forEach(x=>{x.seq=parseInt(x.seq)||++mx});
  s.hiddenLogs=Array.isArray(s.hiddenLogs)?s.hiddenLogs:[];
  s.history=Array.isArray(s.history)?s.history.filter(isObj):[];
  st.goals=normGoals(st.goals);
  s.races=(Array.isArray(s.races)?s.races:[]).filter(r=>isObj(r)&&isKey(r.date)&&num(r.km)>0&&num(r.mins)>0).map(r=>({date:r.date,km:num(r.km),mins:num(r.mins),label:String(r.label||'')}));
  return s;
}
function parseState(s){const d=defaults();return normalize(Object.assign(d,s,{settings:Object.assign(d.settings,(s&&s.settings)||{})}))}
function load(){
  try{const s=JSON.parse(LS.get(KEY));if(s&&s.logs)return parseState(s)}catch(e){}
  return defaults();
}
function save(){_bc={};LS.set(KEY,JSON.stringify(state))}
const L=key=>(state.logs[key]=state.logs[key]||{});
function hasData(){return Object.keys(state.logs).some(k=>logHasData(state.logs[k]))}
function logHasData(l){
  if(!l)return false;
  return Object.keys(l).some(f=>{const v=l[f];if(v==null||v===''||v===false)return false;if(typeof v==='object')return Object.keys(v).length>0;return true});
}

/* ============================================================
   BACKUP IMPORT: SUMMIT, Trainer, HYROX Trainer 1.0 and HYROX 2.0 files
   ============================================================ */
function validateBackup(s){
  if(!isObj(s))return {ok:false,err:'That file is not a valid backup (not a JSON object).'};
  if(!isObj(s.logs))return {ok:false,err:'That file is not a valid backup: it has no "logs" section.'};
  const keys=Object.keys(s.logs);
  const bad=keys.filter(k=>!isKey(k)||!isObj(s.logs[k]));
  if(bad.length)return {ok:false,err:`That file is not a valid backup: ${bad.length} log entr${bad.length>1?'ies have':'y has'} an invalid date (e.g. "${String(bad[0]).slice(0,20)}").`};
  if(s.body!=null&&!Array.isArray(s.body))return {ok:false,err:'That file is not a valid backup: "body" is not a list.'};
  if(s.settings!=null&&!isObj(s.settings))return {ok:false,err:'That file is not a valid backup: "settings" is not an object.'};
  const days=keys.filter(k=>logHasData(s.logs[k])).sort();
  return {ok:true,n:days.length,first:days[0]||null,last:days[days.length-1]||null,kind:detectBackup(s)};
}
const KIND_NAME={summit:'SUMMIT',trainer:'Trainer',hyrox1:'HYROX Trainer 1.0',hyrox2:'HYROX Trainer 2.0'};
function detectBackup(s){
  if(!isObj(s)||!isObj(s.logs))return null;
  if(s.app==='summit')return 'summit';
  const st=isObj(s.settings)?s.settings:{};
  const hxId=/^(boxsq|hx_|cablerow|legcurl$|plank$|lunge$)/;
  const hxLog=Object.values(s.logs).some(l=>isObj(l)&&(['LOWER','UPPER','HYROX','RACE','TEST5K'].includes(l.type)||(isObj(l.ex)&&Object.keys(l.ex).some(k=>hxId.test(k)))||isObj(l.clock)));
  const hx=s.v2||'rw' in st||'best5k' in st||'raceDate' in st||'dbStep' in st||Array.isArray(s.deloads)||hxLog;
  if(hx)return (s.v2||isKey(st.startDate))?'hyrox2':'hyrox1';
  return 'trainer';
}
/* Turn any supported backup into SUMMIT data. Logs are never moved: each keeps its date. */
function convertBackup(src,kind){
  const s=JSON.parse(JSON.stringify(src));kind=kind||detectBackup(s);
  if(kind==='summit')return s;
  const st=s.settings=isObj(s.settings)?s.settings:{};
  if(kind==='trainer'){
    s.program='hybrid';s.jump=false;s.legacy='trainer';
    if(!st.theme)st.theme='miami';   // keep the look Trainer users had (Trainer's default theme)
    st.startDate=TRAINER_START;st.weekStart='date';st.startWeek=1;
  }else{
    s.program='hyrox';s.jump=false;s.legacy=kind;
    if(kind==='hyrox1'||!isKey(st.startDate)){st.startDate=HYROX1_START;st.weekStart='date';st.startWeek=1;st.fitRace=false}
    s.deloadOverride={};
    (Array.isArray(s.deloads)?s.deloads:[]).forEach(n=>{n=Number(n);if(n>0)s.deloadOverride[String(n)]=true});
    delete s.deloads;delete s.v2;delete s.appv;delete s.importedV1;delete s.fatigueDismiss;
    st.equip=Object.assign(defEquip(),isObj(st.equip)?st.equip:{},{dbStep:Number(st.dbStep)===2.5?2.5:5,stackStep:2.5});   // HYROX moved cable lifts in 2.5 lb steps
    if(num(st.lastExport)>0)s.lastBackup=fmtKey(new Date(num(st.lastExport)));
    st.theme=st.theme==='light'?'daylight':'volt';
    delete st.dbStep;delete st.lastExport;delete st.bkSnooze;delete st.seenVersion;
  }
  s.app='summit';
  return s;
}
function oldAppData(kind){try{const r=LS.get(OLD_KEYS[kind]);if(!r)return null;const s=JSON.parse(r);return s&&isObj(s.logs)?s:null}catch(e){return null}}

/* ============================================================
   CALENDAR
   CAL[ci] = one calendar week starting START + ci*7 days.
   w.n = the PLAN week number used by progression rules (a repeat of Week 8 has n=8).
   Hybrid / Lift Heavy / Run Fast: weeks run Monday to Sunday, from the plan's start date.
   HYROX: any start weekday, optional later start week, optional race date with a taper (HYROX 2.0 rules).
   ============================================================ */
let PROG='hybrid',TYPES=TR_TYPES,LIFTS=LIFTS_BY.hybrid;
let CAL=[],WEEKS=15,PLAN_WEEKS=15,PLAN_FIRST=1,START=null,END=null,RACE=null;
const isHX=()=>PROG==='hyrox';
/* Is Jump High active on this date? */
function jumpOn(key){return (state.jumpRanges||[]).some(r=>key>=r.from&&(!r.to||key<=r.to))}
/* Turn Jump High on or off from a given day (today, or tomorrow if today is already logged) */
function setJump(on){
  if(!PROGRAMS[PROG].jump)on=false;
  const t=fmtKey(new Date()),from=logHasData(state.logs[t])?fmtKey(addDays(new Date(),1)):t;
  const R=state.jumpRanges=state.jumpRanges||[];
  if(on&&!state.jump){
    if(!hasData()||fmtKey(START)>=from)R.push({from:JUMP_ALL});else R.push({from});
  }else if(!on&&state.jump){
    R.forEach(r=>{if(!r.to)r.to=fmtKey(addDays(pk(from),-1))});
    for(let i=R.length-1;i>=0;i--)if(R[i].to<R[i].from)R.splice(i,1);
  }
  state.jump=on;
}
const jumpSince=()=>{const r=(state.jumpRanges||[]).find(r=>!r.to);return r&&r.from!==JUMP_ALL?r.from:null};
const progName=()=>PROGRAMS[PROG].name+(state.jump?' + Jump High':'');
function headWords(){const p=PROGRAMS[PROG];return state.jump?p.jwords:p.words}
const blockName=b=>isHX()?`Block ${b} · ${HX_BLOCKS[b]||'Extension'}`:(TR_BLOCKS[b]||`Block ${b} · Extension`);
const blockShort=b=>isHX()?(HX_BLOCKS[b]||'Extension'):((TR_BLOCKS[b]||'Extension').replace(/^Block \d+ · /,''));
function legacyTrainer(){return PROG==='hybrid'&&state.legacy==='trainer'&&state.settings.startDate===TRAINER_START}
/* Monday on or after a date */
function nextMonday(d){return addDays(d,(8-d.getDay())%7)}
function trStart(st){return isKey(st.startDate)?nextMonday(pk(st.startDate)):nextMonday(pk(fmtKey(new Date())))}
function hxStartFrom(st){
  const sd=isKey(st.startDate)?pk(st.startDate):pk(fmtKey(new Date()));
  if(st.weekStart==='date'||st.weekStart==null||st.weekStart==='')return sd;
  const want=Number(st.weekStart);return addDays(sd,(want-sd.getDay()+7)%7);
}
function hxRaceWeeksFrom(st){
  if(!isKey(st.raceDate))return null;
  const d=Math.round((pk(st.raceDate)-hxStartFrom(st))/DAY_MS);
  return d<0?null:Math.floor(d/7)+1;
}
function hxPlanLen(st,extra){
  const sw=Number(st.startWeek)||1,rw=st.fitRace?hxRaceWeeksFrom(st):null;
  const base=rw!=null?rw:(HX_BASE_LEN-sw+1);
  return Math.max(1,Math.min(80,base+(extra||0)));
}
/* Date that plan Week 1, day 1 falls on (used to move logs when the start date changes) */
function anchorFor(prog,st){
  if(prog==='hyrox')return addDays(hxStartFrom(st),-7*((Number(st.startWeek)||1)-1));
  return trStart(st);
}
const dayName=(di,long)=>(long?DOWL:DOWS)[(START.getDay()+di)%7];
const fillDays=s=>String(s==null?'':s).replace(/\{([dD])(\d)\}/g,(m,c,i)=>dayName(Number(i),c==='D'));

const _pw={};
function stripHol(d){const o=Object.assign({},d);delete o.hol;if(o.gen)o.note=o.gen;else delete o.note;delete o.gen;return o}
function planWeek(n){
  const key=PROG+(legacyTrainer()?'L':'')+(PROG==='run'?state.settings.runLevel:'')+n;
  if(_pw[key])return _pw[key];
  let w;
  if(PROG==='hybrid'){
    w=n<=15?HYBRID_PLAN[n-1]:hybridExt(n);
    if(!legacyTrainer())w=Object.assign({},w,{days:(n===1?HYBRID_W1_NEW:w.days).map(d=>d.hol?stripHol(d):d)});
  }else if(PROG==='lift')w=lhWeek(n);
  else if(PROG==='run')w=rfWeek(n,state.settings.runLevel);
  else w=n<=HX_BASE_LEN?HX_PLAN[n-1]:hxGenWeek(n);
  return _pw[key]=w;
}
const overrideOn=wid=>!!(state.deloadOverride||{})[wid];
function isEarly(n){return overrideOn(String(n))&&!planWeek(n).deload}
function isDeloadN(n){return !!planWeek(n).deload||isEarly(n)}
/* Early deload (user's choice after fatigue signs) */
function deloadify(w){
  if(isHX()){
    const days=w.days.map(d=>{
      if(d.t==='QA')return D('QA',{reps:3,note:'Early deload: 3 × 800 m, full recoveries.'});
      if(d.t==='QB')return D('EASY',{min:'30',note:'Early deload: easy run instead of the tempo.'});
      if(d.t==='Z2')return D('Z2',{min:'30',mi:'3'});
      if(d.t==='HYROX')return D('HYROX',{rd:2,rest:180,note:'Early deload: 2 rounds at an easy, steady pace.'});
      return d;
    });
    return Object.assign({},w,{deload:true,early:true,forced:true,rpe:'Deload',days,
      focus:'Early deload: lifts at 90% of your last build week with fewer sets, 2-round circuit, easy runs. Next week picks up from your last build week.'});
  }
  const run=d=>{
    if(d.t==='LIFT2')return D('OFF',{note:'No Lift 2 in a deload week. Off, or an easy walk.'});
    if(d.t==='STR_B')return D('MOB',{note:'Early deload: no Strength B. Mobility, or an easy walk.'});
    if(d.t==='QA'||d.t==='QB'||d.t==='TEST10K'||d.t==='TEST5K')return D('EASY',{min:'30',note:'Early deload: easy run instead of the planned quality session.'});
    if(d.t==='LONG')return PROG==='run'?D('LONG',{min:String(Math.round((parseInt(d.min)||60)*.7/5)*5),note:'Early deload: shorter long run, easy effort.'}):D('Z2',{min:'35',note:'Early deload: shorter Zone 2 instead of the long run.'});
    if(d.t==='Z2')return D('Z2',{min:'35',strides:d.strides});
    if(d.t==='Z2C')return D('Z2C',{min:'30'});
    return d.fin?Object.assign({},d,{fin:null}):d;
  };
  return Object.assign({},w,{deload:true,early:true,rpe:'Deload',test:false,
    focus:'Early deload (your choice after fatigue signs): 90% loads, sets cut by a third, no finishers, easy runs only.',days:w.days.map(run)});
}
function calPlan(n){
  let w=Object.assign({},planWeek(n),{kind:'plan',wid:String(n),label:`Week ${n}`});
  if(!w.deload&&!(isHX()&&w.test)&&overrideOn(w.wid))w=deloadify(w);
  return w;
}
const PAUSE_DAYS=[
  D('OFF',{note:'Pause week. Rest, recover, travel.'}),
  D('EASY',{min:'20-30',note:'Optional: easy cardio only if you feel well. No fever, no chest symptoms.'}),
  D('MOB'),D('OFF'),D('MOB'),
  D('EASY',{min:'20-30',note:'Optional easy cardio or a walk.'}),
  D('MOB',{note:'Next week the plan picks up where you left off.'})
];
function calInsert(x){
  const wid='i'+x.seq;
  if(x.kind==='pause'){
    const src=planWeek(x.after);
    return {n:x.after,kind:'pause',pause:true,wid,seq:x.seq,label:'Pause Week',block:src.block,rpe:'Easy',lifts:src.lifts,
      focus:`Pause week after Week ${x.after} (illness or travel): rest, mobility and optional easy cardio. The plan resumes next week.`,days:PAUSE_DAYS};
  }
  const src=planWeek(x.of);
  let w=Object.assign({},src,{n:x.of,kind:'repeat',repeat:true,wid,seq:x.seq,label:`Week ${x.of} (Repeat)`,test:false,
    focus:`Repeat of Week ${x.of}: same sessions and the same loads, no increase.`});
  if(!w.deload&&overrideOn(wid))w=deloadify(w);
  return w;
}
/* HYROX taper (HYROX 2.0): the week holding race day tapers, and the last days of the week before */
function taperLead(w,from){
  const days=w.days.map((d,di)=>{
    if(di<from)return d;
    if(d.t==='QA')return D('QA',{reps:4,note:'Taper: 4 × 800 m at 5K pace. Same speed, less volume.'});
    if(d.t==='QB')return D('QB',{tmi:1,note:'Taper: 1 mi tempo. Comfortably hard, stop fresh.'});
    if(d.t==='TEST5K')return D('EASY',{min:'30',note:'Taper: no time trial this close to the race. Easy run.'});
    if(d.t==='Z2')return D('Z2',{min:'35',mi:'3.5'});
    if(d.t==='HYROX')return D('HYROX',{rd:2,rest:150,race:true,note:'Taper: 2 rounds at goal race pace with full rest. Smooth transitions.'});
    return d;
  });
  if(from>0)return Object.assign({},w,{days,taperFrom:from,test:false,focus:w.focus+` Taper starts {D${from}}: shorter sessions, same intensity.`});
  return Object.assign({},w,{deload:true,early:true,forced:true,taper:true,test:false,rpe:'Taper',days,
    focus:'Taper begins: volume drops about a third, intensity stays. Lifts at 90% of your last build week.'});
}
function taperWeek(w,ri,raceLabel){
  const days=w.days.map((d,di)=>{
    const g=ri-di;
    if(g===0)return D('RACE',{note:`Race day${raceLabel?': '+raceLabel:''}. Trust the training.`});
    if(g<0)return D('OFF',{note:'Recovery after the race: walk, mobility, sleep. Easy training resumes next week.'});
    if(g===1)return D('EASY',{min:'20',note:'Shakeout: 15–20 min easy with 4 × 20 s strides. Lay out your race kit.'});
    if(g===2)return D('OFF',{note:'Rest. Hydrate, eat normally, sleep.'});
    if(d.t==='LOWER'&&g<=4)return D('MOB',{note:'Taper: no heavy legs this close to the race. Mobility instead.'});
    if(d.t==='QA')return D('QA',{reps:3,note:'Sharpener: 3 × 800 m at 5K pace, full recoveries.'});
    if(d.t==='QB'||d.t==='TEST5K')return D('EASY',{min:'25',note:'Taper: 25 min easy with 4 × 20 s strides.'});
    if(d.t==='Z2')return D('Z2',{min:'30',mi:'3'});
    if(d.t==='HYROX')return D('HYROX',{rd:2,rest:180,race:true,note:'Race-pace sharpener: 2 rounds at goal pace, full rest. Finish feeling you could do more.'});
    if(d.t==='OFF')return D('OFF',{note:'Rest.'});
    return d;
  });
  return Object.assign({},w,{deload:true,early:true,forced:true,taper:true,raceWeek:true,test:false,rpe:'Taper',days,
    focus:'Race week taper: short, sharp sessions and plenty of rest. Arrive fresh.'});
}
function rebuildPlan(){
  _bc={};
  PROG=PROGRAMS[state.program]?state.program:'hybrid';
  TYPES=isHX()?HX_TYPES:TR_TYPES;LIFTS=LIFTS_BY[PROG];
  const st=state.settings;
  START=isHX()?hxStartFrom(st):trStart(st);
  let len;
  if(isHX()){PLAN_FIRST=Number(st.startWeek)||1;len=hxPlanLen(st,state.extra)}
  else{PLAN_FIRST=1;len=15+(state.extra||0)}
  PLAN_WEEKS=PLAN_FIRST+len-1;
  CAL=[];
  const ins=state.inserts||[];
  for(let n=PLAN_FIRST;n<=PLAN_WEEKS;n++){
    CAL.push(calPlan(n));
    ins.filter(x=>x.after===n).forEach(x=>CAL.push(calInsert(x)));
  }
  RACE=null;
  if(isHX()&&isKey(st.raceDate)){
    const d=Math.round((pk(st.raceDate)-START)/DAY_MS);
    if(d>=0&&d<CAL.length*7){
      const wi=Math.floor(d/7),ri=d%7;RACE={wi,ri,key:st.raceDate};
      CAL[wi]=taperWeek(CAL[wi],ri,st.raceName||'');
      if(wi>0&&!CAL[wi-1].raceWeek&&!CAL[wi-1].pause)CAL[wi-1]=taperLead(CAL[wi-1],Math.max(0,ri-2));
    }
  }
  CAL.forEach((w,i)=>w.ci=i);
  WEEKS=CAL.length;END=addDays(START,WEEKS*7-1);
}
/* First plan (not repeat/pause) calendar week with plan number n */
function calByN(n){return CAL.find(w=>w.n===n&&w.kind==='plan')||null}
function locate(key){
  if(!isKey(key)||!START)return null;
  const diff=Math.round((pk(key)-START)/DAY_MS);
  if(diff<0||diff>=WEEKS*7)return null;
  return {wi:Math.floor(diff/7),di:diff%7};
}
function entry(key){
  const loc=locate(key);if(!loc)return null;
  const week=CAL[loc.wi],day=week.days[loc.di],log=state.logs[key]||{};
  return {key,loc,week,day,type:(log.type&&TYPES[log.type])?log.type:day.t,log,date:pk(key)};
}
function status(e){return e.type==='SKIP'?'skipped':(e.log.status||'')}
const weekLabel=w=>w.label||`Week ${w.n}`;

/* Logged days on or after calendar week ci */
function loggedFrom(ci){const k0=keyAt(ci,0);return Object.keys(state.logs).filter(k=>k>=k0&&k<=fmtKey(END)&&logHasData(state.logs[k])).sort()}
function insertAfter(ci,kind){
  const w=CAL[ci];if(!w)return {err:'That week is outside the plan.'};
  if(kind==='repeat'&&w.pause)return {err:'A pause week cannot be repeated.'};
  if(w.taper)return {err:'Race weeks can\'t be repeated or paused. Change the race date in Settings → Plan instead.'};
  const later=loggedFrom(ci+1);
  if(later.length)return {err:`You already have ${later.length} logged day${later.length>1?'s':''} after ${weekLabel(w)} (first: ${fmtShort(pk(later[0]))}). Inserting a week would move those logs to different plan weeks, so this is blocked. Use it on the current week instead.`};
  const ins=state.inserts=state.inserts||[];
  const seq=1+ins.reduce((m,x)=>Math.max(m,x.seq||0),0);
  const rec={after:w.n,kind,seq};if(kind==='repeat')rec.of=w.n;
  let idx;
  if(w.kind==='plan'){idx=ins.findIndex(x=>x.after===w.n);if(idx<0)idx=ins.length}
  else idx=ins.findIndex(x=>x.seq===w.seq)+1;
  ins.splice(idx,0,rec);
  rebuildPlan();
  return {ok:true,rec};
}
function lastInsert(){const ins=state.inserts||[];if(!ins.length)return null;return ins.reduce((a,b)=>(b.seq>a.seq?b:a))}
function undoInsertInfo(){
  const x=lastInsert();if(!x)return null;
  const ci=CAL.findIndex(w=>w.wid==='i'+x.seq);if(ci<0)return null;
  const days=[0,1,2,3,4,5,6].map(d=>keyAt(ci,d)).filter(k=>logHasData(state.logs[k]));
  return {x,ci,label:weekLabel(CAL[ci]),days,later:loggedFrom(ci+1)};
}
function undoInsert(){
  const u=undoInsertInfo();if(!u)return {err:'Nothing to undo.'};
  if(u.later.length)return {err:`Can't undo: you have ${u.later.length} logged day${u.later.length>1?'s':''} after the ${u.label}. Undoing would move them to different plan weeks.`};
  const today=fmtKey(new Date());
  u.days.forEach(k=>{state.hiddenLogs.push({date:k,from:u.label,hiddenOn:today,log:state.logs[k]});delete state.logs[k]});
  state.inserts=state.inserts.filter(x=>x.seq!==u.x.seq);
  delete state.deloadOverride['i'+u.x.seq];
  rebuildPlan();
  return {ok:true,hidden:u.days.length};
}

/* ============================================================
   PLAN SETUP, PROGRAM SWITCH AND START-DATE CHANGES
   ============================================================ */
const PLAN_FIELDS=['startDate','weekStart','startWeek','fitRace','raceDate','raceName','runLevel'];
function lastLoggedKey(){const k=Object.keys(state.logs).filter(k=>isKey(k)&&logHasData(state.logs[k])).sort();return k.length?k[k.length-1]:null}
/* First-time setup or a switch to a different program. o = {program, jump, startDate, weekStart, startWeek, fitRace, raceDate, raceName} */
function startProgram(o){
  const st=state.settings;
  if(state.program){
    const last=lastLoggedKey(),ns=Object.assign({},st,o),S=o.program==='hyrox'?hxStartFrom(ns):trStart(ns);
    if(last&&fmtKey(S)<=last)return {err:`The new plan must start after your last logged workout (${fmtShortY(pk(last))}), so your history stays with the plan it belongs to.`};
    saveCarry();   // starting points for the new plan come from everything logged so far
    state.history.push({program:state.program,jump:state.jump,jumpRanges:state.jumpRanges,legacy:state.legacy,extra:state.extra,inserts:state.inserts,deloadOverride:state.deloadOverride,
      settings:PLAN_FIELDS.reduce((a,f)=>(a[f]=st[f],a),{}),start:fmtKey(START),end:fmtKey(END),saved:fmtKey(new Date())});
    state.extra=0;state.inserts=[];state.deloadOverride={};state.legacy='';
  }
  state.program=o.program;state.jump=!!o.jump&&!!PROGRAMS[o.program].jump;state.jumpRanges=state.jump?[{from:JUMP_ALL}]:[];
  PLAN_FIELDS.forEach(f=>{if(o[f]!==undefined)st[f]=o[f]});
  normalize(state);rebuildPlan();
  return {ok:true};
}
/* Go back to a plan from history (the current one is saved to history first) */
function restoreProgram(i){
  const h=state.history[i];if(!h)return {err:'Not found.'};
  const st=state.settings;saveCarry();
  const cur={program:state.program,jump:state.jump,jumpRanges:state.jumpRanges,legacy:state.legacy,extra:state.extra,inserts:state.inserts,deloadOverride:state.deloadOverride,
    settings:PLAN_FIELDS.reduce((a,f)=>(a[f]=st[f],a),{}),start:fmtKey(START),end:fmtKey(END),saved:fmtKey(new Date())};
  state.history.splice(i,1,cur);
  state.program=h.program;state.jump=!!h.jump;state.jumpRanges=Array.isArray(h.jumpRanges)?h.jumpRanges:(h.jump?[{from:JUMP_ALL}]:[]);state.legacy=h.legacy||'';state.extra=h.extra||0;state.inserts=h.inserts||[];state.deloadOverride=h.deloadOverride||{};
  Object.assign(st,h.settings||{});
  normalize(state);rebuildPlan();return {ok:true};
}
/* Same program, new start settings: logs move with the plan so each stays in its plan week and day */
function planShift(ns){
  const oldA=anchorFor(PROG,state.settings),newA=anchorFor(PROG,Object.assign({},state.settings,ns));
  return Math.round((newA-oldA)/DAY_MS);
}
function shiftLogs(logs,days){
  if(!days)return logs;
  const out={};for(const k in logs)out[isKey(k)?fmtKey(addDays(pk(k),days)):k]=logs[k];return out;
}
function applyPlanSettings(ns){
  const shift=planShift(ns);
  if(shift&&hasData()){LS.set(KEYS.pre,JSON.stringify(state));state.logs=shiftLogs(state.logs,shift)}
  if(PROG==='hybrid'&&state.legacy==='trainer'&&ns.startDate&&ns.startDate!==TRAINER_START)state.legacy='';
  Object.assign(state.settings,ns);normalize(state);rebuildPlan();
  return {ok:true,shift};
}

let _bc={};   // session-build cache, cleared by save() and rebuildPlan()
/* state is created at the end of engine.js, once every helper is defined */
