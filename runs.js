/* ============================================================
   RUN PROGRESSION (v1.2) for Hybrid and Run Fast. HYROX keeps its own run plan and pace targets.
   Pace targets, "Last time / Next step", running records, and the safety checks below.

   SAFETY CHECKS (applied to every planned run before it is shown):
   1. Single run: never more than 10% longer than your longest run in the last 30 days.
      Frandsen et al., Br J Sports Med 2025 (Garmin-RUNSAFE, 5,205 runners): injury rate rose when one
      session's distance went more than 10% past the longest run of the previous 30 days.
      SUMMIT measures it in minutes, because not every run has a distance.
   2. Week: planned running minutes no more than 30% above your average of the previous 3 weeks.
      Nielsen et al., JOSPT 2014: novice runners who raised weekly distance by more than 30%
      had more distance-related injuries. Only counts weeks you logged, and only once 2 of the 3 have runs.
   3. Check before stepping up: a session bigger than the last one of the same kind only if the last one
      was finished at or under its target effort (Run Feel). Hard sessions grow one step at a time:
      at most one more rep, or about 25% more hard minutes (4 min minimum step), than last time.
      This is SUMMIT's coaching rule, not a published threshold.
   4. Pace targets come from your latest 5K/10K test or race. With no new test, targets get faster by
      1.5% of 5K time at most once every 4 weeks, and only when your last 3 quality runs were on target.
      Daniels: with no race, raise VDOT about 1 unit every 4-6 weeks if training is going well;
      1.5% is a little under one VDOT unit for most recreational runners.
   All of these are estimates and rules of thumb, not medical advice.
   ============================================================ */
const RUN_PROG=()=>PROG==='hybrid'||PROG==='run';
const RG={spike:1.10,week:1.30,look:30,floor:20,bumpDays:28,bump:0.985,maxBumps:6};
const HOLD_RPE={Z2:6,EASY:6,LONG:7,QB:9,QA:10};   // last run of the same kind at or above this Run Feel: repeat it first
const TGT_RPE={Z2:'3–4',EASY:'3–4',LONG:'3–5',QB:'7',QA:'8–9'};
const daysBetween=(a,b)=>Math.round((pk(b)-pk(a))/DAY_MS);
const RUN_NAME={Z2:'Zone 2 run',EASY:'easy run',LONG:'long run',QA:'interval session',QB:'tempo / threshold session',TEST5K:'5K',TEST10K:'10K',OTHER:'run'};

/* What the plan asks for on this day, before any checks (same defaults as the session builder) */
function runBase(e){
  const {day,type}=e,swapped=e.log.type&&e.log.type!==day.t;
  const own=k=>(!swapped&&day[k]!=null&&day[k]!=='')?day[k]:null;
  if(['Z2','EASY','LONG'].includes(type)){const def={Z2:45,EASY:35,LONG:50}[type];return {kind:'easy',min:parseInt(String(own('min')||DEFMIN[type]||''))||def}}
  if(type==='QA')return {kind:'qa',k:Number(own('k'))||4,w:Number(own('w'))||4,r:Number(own('r'))||3,eff:own('eff')||'I'};
  if(type==='QB'){const reps=Number(own('reps'))||0;return reps?{kind:'qb',reps,min:Number(own('min'))||8,rec:Number(own('rec'))||2}:{kind:'qb',reps:0,min:Number(own('min'))||15,rec:0}}
  if(type==='TEST5K')return {kind:'test',km:5};
  if(type==='TEST10K')return {kind:'test',km:10};
  return {kind:'none'};
}
const hardMin=b=>b.kind==='qa'?b.k*b.w:(b.kind==='qb'?(b.reps?b.reps*b.min:b.min):0);
function baseMins(b){
  if(b.kind==='easy')return b.min;
  if(b.kind==='qa')return 10+b.k*b.w+(b.k-1)*b.r+5;
  if(b.kind==='qb')return b.reps?10+b.reps*b.min+(b.reps-1)*b.rec+5:10+b.min+5;
  if(b.kind==='test')return b.km===5?45:60;
  return 0;
}
function sizeTxt(b){
  if(b.kind==='easy')return `${b.min} min`;
  if(b.kind==='qa')return `${b.k} × ${fmtMin(b.w)}`;
  if(b.kind==='qb')return b.reps?`${b.reps} × ${b.min} min`:`${b.min} min tempo`;
  return '';
}
/* Shrink a hard session until its hard minutes fit */
function fitHard(b,max){
  b=Object.assign({},b);
  if(b.kind==='qa'){while(b.k*b.w>max+0.01&&b.k>3)b.k--;if(b.k*b.w>max+0.01)b.w=Math.max(1,Math.floor(max/b.k*2)/2)}
  else if(b.kind==='qb'){
    if(b.reps){while(b.reps*b.min>max+0.01&&b.reps>2)b.reps--;if(b.reps*b.min>max+0.01)b.min=Math.max(5,Math.floor(max/b.reps))}
    else b.min=Math.max(10,Math.floor(max/5)*5);
  }
  return b;
}

/* ---------- running history: logged runs (not cardio alternates) and "Other workout" runs ---------- */
function runHist(){
  if(_bc.RH)return _bc.RH;
  const out=[];
  for(const k of sortedKeys()){
    const e=entry(k);if(!e||TYPES[e.type].kind!=='run'||e.type==='Z2C'||cardioOf(e))continue;
    const r=e.log.run||{},st=status(e);if(st==='skipped')continue;
    let m=parseDur(r.dur),est=false;
    if(m==null){if(st!=='done')continue;m=baseMins(runBase(e));est=true}   // ticked Done without a time: count the plan's minutes
    if(!(m>0))continue;
    const x=distIn(r);
    out.push({key:k,type:e.type,e,mins:m,est,dist:est?null:x,pace:(!est&&x)?m/x:null,hr:num(r.hr),rpe:num(r.rpe),rep:parseDur(r.rep),tm:r.tm===true,short:targetOf(e)!=null,src:'plan'});
  }
  otherLogs().filter(o=>o.type==='run'&&o.mins>0).forEach(o=>out.push({key:o.key,type:'OTHER',mins:o.mins,dist:o.dist,pace:o.dist?o.mins/o.dist:null,hr:o.hr,rpe:o.rpe,src:'other',race:o.race}));
  out.sort((a,b)=>a.key<b.key?-1:(a.key>b.key?1:0));
  return _bc.RH=out;
}
/* History as seen from a day. For a future day, planned runs between today and that day count as done as planned
   (projected), so future weeks preview sensibly. Projected runs never trigger holds or step-up messages. */
function histFor(key){
  const ck='HF|'+key;if(_bc[ck])return _bc[ck];
  const today=fmtKey(new Date());
  let out=runHist().filter(h=>h.key<key);
  if(key>today){
    const done=new Set(out.map(h=>h.key)),proj=[];
    for(let d=pk(today);fmtKey(d)<key;d=addDays(d,1)){
      const k=fmtKey(d);if(done.has(k))continue;const e=entry(k);
      if(!e||TYPES[e.type].kind!=='run'||e.type==='Z2C'||cardioOf(e)||status(e)==='skipped')continue;
      const m=baseMins(dayRule(e).size);if(m>0)proj.push({key:k,type:e.type,e,mins:m,proj:true,src:'plan'});
    }
    out=out.concat(proj).sort((a,b)=>a.key<b.key?-1:(a.key>b.key?1:0));
  }
  return _bc[ck]=out;
}
/* Before you have 30 days of logs: the longest run you said you've done recently, or a starting value for the plan */
const PRIOR_LONG={new:30,reg:50,exp:70};
function priorLong(key){
  const s=state.settings,set=num(s.longRun),at=isKey(s.longRunAt)?s.longRunAt:null;
  if(set>0&&at){const d=daysBetween(at,key);if(d>=0&&d<RG.look)return {m:set,src:'the longest recent run you entered in Settings'}}
  if(!START)return null;
  const d=daysBetween(fmtKey(START),key);
  if(d>=0&&d<RG.look)return {m:PROG==='run'?(PRIOR_LONG[s.runLevel]||50):45,src:'a starting value for your plan (set your own in Settings → Plan)'};
  return null;
}
function longestBefore(key){
  const k0=fmtKey(addDays(pk(key),-RG.look));
  let best=null;
  histFor(key).forEach(h=>{if(h.key>=k0&&(!best||h.mins>best.mins))best=h});
  const p=priorLong(key);
  if(p&&(!best||p.m>best.mins))return {mins:p.m,prior:true,src:p.src};
  return best?{mins:best.mins,key:best.key,prior:false,proj:!!best.proj}:null;
}
function weekRunMins(wi){
  if(wi<0||!CAL[wi])return 0;
  const k0=keyAt(wi,0),k1=keyAt(wi,6),k2=fmtKey(addDays(pk(k1),1));
  return histFor(k2).filter(h=>h.key>=k0).reduce((a,h)=>a+h.mins,0);
}

/* ---------- rules 1 and 3 for one day ---------- */
function dayRule(e){
  const ck='DR|'+e.key+'|'+e.type;if(_bc[ck])return _bc[ck];
  const b=runBase(e),res={base:b,size:Object.assign({},b),notes:[]};
  _bc[ck]=res;   // set early: a rule never looks at later days, but this guards against loops
  if(b.kind==='none')return res;
  const HA=histFor(e.key),lastAny=HA.slice().reverse().find(h=>h.src==='plan'&&h.type===e.type);
  const last=HA.filter(h=>!h.proj).reverse().find(h=>h.src==='plan'&&h.type===e.type);
  res.last=last||null;
  const preview=!!(lastAny&&lastAny.proj);   // a planned (not yet done) one comes first: no check yet
  const label=RUN_NAME[e.type];
  /* rule 3: check the last one of the same kind (within 6 weeks) before stepping up */
  if(last&&!preview&&daysBetween(last.key,e.key)<=42&&b.kind!=='test'){
    const lastSize=b.kind==='easy'?{kind:'easy',min:Math.round(last.mins)}:dayRule(last.e).size;
    const thr=HOLD_RPE[e.type],hard=last.rpe!=null&&last.rpe>=thr;
    const lastPlan=b.kind==='easy'?dayRule(last.e).size.min:null;
    const cutShort=b.kind==='easy'&&!last.est&&!last.short&&lastPlan&&last.mins<0.85*lastPlan;
    const now=b.kind==='easy'?res.size.min:hardMin(res.size),prev=b.kind==='easy'?lastSize.min:hardMin(lastSize);
    if(now>prev+0.01){
      if(hard||cutShort||(b.kind!=='easy'&&last.short)){
        if(b.kind==='easy')res.size.min=Math.max(RG.floor,prev);else res.size=fitHard(res.size,prev);
        res.hold=true;
        res.notes.push({k:'hold',t:hard?`${sizeTxt(res.size)} again: last one felt like RPE ${last.rpe} (target ${TGT_RPE[e.type]}).`
          :`${sizeTxt(res.size)} again: last one ended early (${Math.round(last.mins)} of ${b.kind==='easy'?lastPlan:baseMins(lastSize)} min).`});
      }else{
        if(b.kind!=='easy'){const allow=prev+Math.max(b.kind==='qb'&&!b.reps?5:4,prev*0.25);if(now>allow+0.01){res.size=fitHard(res.size,allow);res.notes.push({k:'step',t:`${sizeTxt(res.size)} today (plan: ${sizeTxt(b)}): one step at a time.`})}}
        if(!res.notes.length)res.notes.push({k:'up',t:last.rpe!=null?`${sizeTxt(res.size)} today: last one was on target.`
          :`${sizeTxt(res.size)} today. Log Run Feel so SUMMIT can check each step.`});
      }
    }
  }
  /* rule 1: no single run more than 10% past the longest run of the last 30 days */
  const L=longestBefore(e.key);res.longest=L;
  if(b.kind==='test'){
    const pb=paceBasis(e.key);
    if(L){const est=pb?Math.round(riegel(pb.t5,5,b.km))+(b.km===10?15:20):(b.km===10?75:45);if(est>L.mins*RG.spike)res.notes.push({k:'spike',t:`About ${est} min with warm-up: over 10% past your longest recent run (${Math.round(L.mins)} min). Keep it steady.`})}
    return res;
  }
  const cap=L?Math.floor(L.mins*RG.spike):30;
  const mins=baseMins(res.size);
  if(mins>cap){
    if(b.kind==='easy')res.size.min=Math.max(15,cap);
    else{let g=0;while(baseMins(res.size)>cap&&g++<12){const s=res.size;if(s.kind==='qa'&&s.k>2)s.k--;else if(s.kind==='qb'&&s.reps>2)s.reps--;else if(s.kind==='qb'&&!s.reps&&s.min>10)s.min-=5;else break}}
    res.spike=true;res.notes=res.notes.filter(n=>n.k!=='up');
    res.notes.push({k:'spike',t:L?`Capped at ${baseMins(res.size)} min: 10% over your longest recent run (${Math.round(L.mins)} min${L.prior?', '+(L.src.startsWith('the longest')?'from Settings':'starting value'):''}).`
      :`Capped at ${baseMins(res.size)} min: no runs logged in the last 30 days.`});
  }
  return res;
}

/* ---------- rule 2: weekly total vs the 3 weeks before ---------- */
function weekTrim(wi){
  const ck='WT|'+wi;if(_bc[ck])return _bc[ck];
  const res={map:{},chronic:null,allowed:null,planned:0};_bc[ck]=res;
  if(!CAL[wi]||wi<2)return res;
  const prev=[1,2,3].map(d=>wi-d).filter(i=>i>=0).map(weekRunMins);
  if(prev.filter(m=>m>0).length<2)return res;
  const chronic=prev.reduce((a,b)=>a+b,0)/prev.length,allowed=Math.round(chronic*RG.week);
  const today=fmtKey(new Date()),k0=keyAt(wi,0),k1=keyAt(wi,6);
  let total=otherLogs().filter(o=>o.type==='run'&&o.mins>0&&o.key>=k0&&o.key<=k1).reduce((a,o)=>a+o.mins,0);
  const cands=[];
  for(let di=0;di<7;di++){
    const k=keyAt(wi,di),e=entry(k);if(!e||TYPES[e.type].kind!=='run'||e.type==='Z2C'||cardioOf(e))continue;
    const st=status(e),d=parseDur((e.log.run||{}).dur);
    if(d!=null){total+=d;continue}
    if(st==='skipped')continue;
    const dr=dayRule(e),m=baseMins(dr.size);
    if(st==='done'){total+=m;continue}
    if(k<today)continue;   // past and not logged: not run
    total+=m;
    if(dr.size.kind==='easy')cands.push({k,m,pri:e.day.opt?0:({LONG:1,Z2:2,EASY:3}[e.type]||4)});
  }
  Object.assign(res,{chronic,allowed,planned:total});
  let over=total-allowed;
  if(over>3){   // a few minutes over is rounding, not a spike
    cands.sort((a,b)=>a.pri-b.pri||(a.k<b.k?-1:1));
    for(const c of cands){if(over<=0)break;const cut=Math.min(over,c.m-RG.floor);if(cut<=0)continue;
      const nm=Math.max(RG.floor,Math.floor(c.m-cut));if(c.m-nm<3)continue;res.map[c.k]=nm;over-=c.m-nm}
    res.left=Math.max(0,Math.round(over));
  }
  return res;
}

/* ---------- all checks for one session (null when not Hybrid or Run Fast) ---------- */
function runGuard(e){
  if(!RUN_PROG()||!e||TYPES[e.type].kind!=='run'||e.type==='Z2C')return null;
  const ck='RG|'+e.key+'|'+e.type;if(_bc[ck])return _bc[ck];
  const dr=dayRule(e),g={size:Object.assign({},dr.size),base:dr.base,notes:dr.notes.slice(),last:dr.last,longest:dr.longest};
  if(g.size.kind==='easy'&&parseDur((e.log.run||{}).dur)==null){
    const wt=weekTrim(e.loc.wi),m=wt.map[e.key];
    if(m!=null&&m<g.size.min){const was=g.size.min;g.size.min=m;g.week=true;g.notes=g.notes.filter(n=>n.k!=='up');
      g.notes.push({k:'week',t:`Capped at ${m} min (plan ${was}): keeps this week within 30% of your recent average.`})}
  }
  return _bc[ck]=g;
}

/* ============================================================
   PACE TARGETS
   ============================================================ */
function paceBasis(key){
  key=key||fmtKey(new Date());
  const ck='PB|'+key;if(_bc[ck]!==undefined)return _bc[ck];
  const t=+pk(key);let src=null;
  raceSources().forEach(s=>{if(s.t<=t&&s.km>=3&&s.km<=21.2&&(!src||s.t>=src.t))src=s});
  let b=null;
  if(src)b={t5:riegel(src.mins,src.km,5),from:fmtKey(new Date(src.t)),tm:!!src.tm,
    src:src.src==='baseline'?'your pre-plan race result':`your ${fmtShort(new Date(src.t))} ${kmName(src.km)} ${src.src==='test'?(src.tm?'treadmill test':'test'):'race'}`};
  else{const f=parseDur(state.settings.best5k);if(f!=null&&f>=10&&f<=90&&START)b={t5:f,from:fmtKey(START),src:'the 5K time in Settings'}}
  if(!b||!(b.t5>=10&&b.t5<=120))return _bc[ck]=null;
  /* without a new test: one small step every 4+ weeks, only if the last 3 quality runs were on target */
  const Q=runHist().filter(h=>h.src==='plan'&&!h.est&&(h.type==='QA'||h.type==='QB'));
  let cur=b.from,n=0,last=null;
  while(daysBetween(cur,key)>=RG.bumpDays&&n<RG.maxBumps){
    const end=fmtKey(addDays(pk(cur),RG.bumpDays)),t5=b.t5*Math.pow(RG.bump,n);
    const qs=Q.filter(h=>h.key>cur&&h.key<=end).slice(-3);
    const ok=qs.length>=3&&qs.every(h=>h.rpe!=null&&h.rpe<=(h.type==='QA'?9:8)&&!h.short&&repOk(h,t5));
    if(ok){n++;last=end}
    cur=end;
  }
  b.base=b.t5;b.t5=b.t5*Math.pow(RG.bump,n);b.steps=n;b.lastStep=last;
  return _bc[ck]=b;
}
function zoneOf(type,e){if(type==='QB')return 'T';if(type==='QA')return (e&&runBase(e).eff==='R')?'R':'I';return 'E'}
function repOk(h,t5){if(h.rep==null)return true;const z=paceTargets(t5)[zoneOf(h.type,h.e)];return h.rep<=z[1]+secU(3)}
const secU=s=>(state.settings.units==='mi'?s:s*0.62137)/60;   // seconds per mile → minutes per your unit
/* Training paces from a 5K time (minutes per your unit). Close to Daniels' VDOT paces for 5K times of about 18–35 min:
   I (intervals) ≈ 5K race pace; R (10K effort) = 10K pace via Riegel; T (tempo/threshold) ≈ 7–9.5% slower than 5K pace;
   E (easy) ≈ 22–38% slower than 5K pace, or slower. */
function paceTargets(t5){
  const u=state.settings.units,toU=m=>u==='mi'?m*MI_KM:m;
  const p5=toU(t5/5),p10=toU(riegel(t5,5,10)/10);
  return {I:[p5-secU(2),p5+secU(4)],R:[p10-secU(3),p10+secU(5)],T:[p5*1.07,p5*1.095],E:[p5*1.22,p5*1.38]};
}
const ZONE_TXT={I:'about 5K race pace',R:'10K race pace',T:'threshold (tempo) pace',E:'easy pace'};
function paceLine(e){
  if(!RUN_PROG()||cardioOf(e))return '';
  const t=e.type;if(!['Z2','EASY','LONG','QA','QB'].includes(t))return '';
  const pb=paceBasis(e.key),u=state.settings.units;
  if(!pb)return 'Pace targets: log a 5K or 10K, record a race, or add your best recent 5K in Settings → Plan.';
  const z=zoneOf(t,e),r=paceTargets(pb.t5)[z];
  const from=`From ${pb.src}${pb.steps?`, plus ${pb.steps} small step${pb.steps>1?'s':''} for on-target training since then`:''}${pb.tm?' (treadmill: often a little fast outdoors)':''}.`;
  if(z==='E')return `Easy pace guide: ${fmtPace(r[0])}–${fmtPace(r[1])} /${u} or slower. Effort and the talk test come first. ${from}`;
  return `Target pace: ${fmtPace(r[0])}–${fmtPace(r[1])} /${u} (${ZONE_TXT[z]}). ${from}`;
}
/* Pace check of a logged quality run against its target */
function repVerdict(h){
  if(!h||h.rep==null)return '';
  const pb=paceBasis(h.key);if(!pb)return '';
  const r=paceTargets(pb.t5)[zoneOf(h.type,h.e)],u=state.settings.units;
  if(h.rep<r[0]-secU(5))return `Reps ${fmtPace(h.rep)} /${u}: faster than the ${fmtPace(r[0])}–${fmtPace(r[1])} target. Faster isn't better here; save it for test day.`;
  if(h.rep>r[1]+secU(3))return `Reps ${fmtPace(h.rep)} /${u}: slower than the ${fmtPace(r[0])}–${fmtPace(r[1])} target.`;
  return `Reps ${fmtPace(h.rep)} /${u}: on target (${fmtPace(r[0])}–${fmtPace(r[1])}).`;
}

/* ============================================================
   RECORDS AND WEEKLY MINUTES (Progress → Stats, and the Workout Complete summary)
   ============================================================ */
function runRecordsFrom(H,tests){
  const R={};
  const better=(id,v,h,low,extra)=>{if(v==null||!isFinite(v))return;if(!R[id]||(low?v<R[id].v:v>R[id].v))R[id]=Object.assign({v,key:h.key,tm:!!h.tm},extra||{})};
  H.forEach(h=>{
    if(h.est)return;
    better('long',h.mins,h,false);
    if(h.dist)better('dist',h.dist,h,false);
    if(h.type==='QA'&&h.rep!=null)better('rep',h.rep,h,true);
    if(h.type==='QB'&&h.rep!=null)better('tempo',h.rep,h,true);
  });
  tests.forEach(x=>{const id=Math.abs(x.km-5)<0.3?'t5':(Math.abs(x.km-10)<0.3?'t10':null);if(id)better(id,riegel(x.mins,x.km,id==='t5'?5:10),{key:x.key,tm:x.tm},true)});
  return R;
}
const REC_DEF=[['long','Longest Run',v=>`${Math.round(v)} min`],['dist','Longest Distance',v=>`${trim(Math.round(v*10)/10)} ${state.settings.units}`],
  ['t5','Fastest 5K',fmtDur],['t10','Fastest 10K',fmtDur],['rep','Fastest Interval Reps',v=>`${fmtPace(v)} /${state.settings.units}`],['tempo','Fastest Tempo Reps',v=>`${fmtPace(v)} /${state.settings.units}`]];
function runTests(){return tenKTests().concat(fiveKTests()).map(x=>({key:x.key,km:x.km,mins:x.mins,tm:x.tm}))}
function runRecords(){return runRecordsFrom(runHist(),runTests())}
/* Records set on this day (only when there was an earlier one to beat) */
function runPRsOn(key){
  const before=runRecordsFrom(runHist().filter(h=>h.key<key),runTests().filter(x=>x.key<key));
  const all=runRecords();
  return REC_DEF.filter(([id])=>all[id]&&all[id].key===key&&before[id]).map(([id,name,f])=>({id,name,txt:f(all[id].v),prev:f(before[id].v)}));
}
function recordsHtml(){
  const R=runRecords(),have=REC_DEF.filter(([id])=>R[id]);
  let h=`<div class="card"><h3>Running Records</h3>`;
  if(!have.length)return h+`<div class="empty">Log time and distance on your runs. Longest run, fastest 5K and 10K, and fastest interval and tempo reps show up here.</div></div>`;
  h+=`<table style="margin-top:8px">${have.map(([id,name,f])=>`<tr><td>${esc(name)}</td><td><b>${f(R[id].v)}</b>${R[id].tm?' <span class="mute small">treadmill</span>':''}</td><td class="mute small">${esc(fmtShort(pk(R[id].key)))}</td></tr>`).join('')}</table>`;
  return h+`<div class="mute small" style="margin-top:8px">5K and 10K are from test runs (other distances converted with the Riegel formula). Rep paces come from the optional "Avg pace of hard reps" box.</div></div>`;
}
function weeklyRunChart(){
  const H=runHist(),w=CAL.map((x,i)=>{const k0=keyAt(i,0),k1=keyAt(i,6);return H.filter(h=>h.key>=k0&&h.key<=k1).reduce((a,h)=>a+h.mins,0)});
  return barChart(w,CAL.map(x=>shortLabel(x).replace('W','')),(i,v)=>`${weekLabel(CAL[i])}: ${Math.round(v)} min`,{small:WEEKS>16})
    +'<div class="mute small">Running minutes per week from your logs (runs and "Other workout" runs; cardio alternates are left out). Planned weeks stay within 30% of your average for the 3 weeks before.</div>';
}

/* ---------- Progress tag (day screen): ↑ Step Up / = Hold / ⚠ Capped, last run of the same kind, and the reason ---------- */
const STAG={up:['up','↑ Step Up'],step:['up','↑ Step Up'],hold:['hold','= Hold'],spike:['cap','⚠ Capped'],week:['cap','⚠ Capped'],same:['hold','= Same'],first:['hold','New']};
function runStepHtml(e){
  const g=runGuard(e);if(!g||cardioOf(e))return '';
  const label=RUN_NAME[e.type]||'run',u=state.settings.units,l=g.last;
  const pri=['spike','week','hold','step','up'],top=pri.find(k=>g.notes.some(n=>n.k===k));
  let tag=top||(l?'same':(g.base.kind==='test'?null:'first'));
  if(!tag)return '';
  const [cls,txt]=STAG[tag];
  let last;
  if(l){const bits=[`${Math.round(l.mins)} min`];if(l.pace&&!(l.type==='QA'||l.type==='QB'))bits.push(`${fmtPace(l.pace)}/${u}`);bits.push(l.rpe!=null?`RPE ${l.rpe}`:'no RPE');
    last=`Last: ${esc(fmtShort(pk(l.key)))} · ${esc(bits.join(' · '))}${l.tm?' · treadmill':''}`}
  else last=`No earlier ${esc(label)} logged`;
  const lines=g.notes.map(n=>n.t);
  if(!g.notes.length)lines.push(l?(l.rpe!=null&&l.rpe>=HOLD_RPE[e.type]?`Same size as last time. Aim to finish it a little easier (RPE ${TGT_RPE[e.type]}).`:'Same size as last time.'):'Log time, distance and Run Feel: the next one is checked against it.');
  const rv=l?repVerdict(l):'';if(rv)lines.push(rv);
  return `<div class="card stepcard"><div class="stephead"><span class="stag ${cls}">${txt}</span><span class="small">${last}</span></div>${lines.map(t=>`<div class="small mute" style="margin-top:4px">${esc(t)}</div>`).join('')}</div>`;
}
