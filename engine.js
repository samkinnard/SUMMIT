"use strict";
/* ============================================================
   engine.js: progression engine, alternates, stats and goals (no DOM access)
   Targets: the same rules as Trainer (ACSM/NSCA-based ceilings, RPE-aware steps) for every plan.
   HYROX station loads (sled, sandbag, carries) use the HYROX 2.0 rule: up only after two clean weeks.
   ============================================================ */
const ALL_LIFT_IDS=[...new Set(Object.values(LIFTS_BY).flat().map(l=>l.id))];
/* ============================================================
   EQUIPMENT PROFILE: what your gym can actually load
   ============================================================ */
const EQ=()=>state.settings.equip;
function plateList(){return (EQ().plates||[]).map(Number).filter(p=>p>0).sort((a,b)=>b-a)}
function minPlate(){const p=plateList();return p.length?p[p.length-1]:null}
let _pl={sig:null,best:null};
/* Fewest-plates breakdown for every per-side load up to 400 lb (0.25 lb resolution).
   Assumes you have enough pairs of each ticked plate. */
function plateDP(){
  const p=plateList(),sig=p.join(',');if(_pl.sig===sig)return _pl.best;
  const U=4,MAX=400*U,best=new Array(MAX+1).fill(null);best[0]=[];
  const pi=p.map(q=>Math.round(q*U));
  for(let s=1;s<=MAX;s++){for(let j=0;j<pi.length;j++){const q=pi[j];if(q<=s&&best[s-q]&&(!best[s]||best[s-q].length+1<best[s].length))best[s]=best[s-q].concat([p[j]])}}
  best.forEach(b=>b&&b.sort((x,y)=>y-x));
  _pl={sig,best};return best;
}
function sidePlates(total,bar){
  const side=(total-bar)/2,U=4,i=Math.round(side*U);
  if(side<-1e-9||Math.abs(side*U-i)>1e-6)return null;
  const b=plateDP();return i<b.length?b[i]:null;
}
function floorLoadable(w,bar){
  if(w<=bar+1e-9)return bar;
  const b=plateDP();let i=Math.min(b.length-1,Math.floor((w-bar)/2*4+1e-6));
  while(i>0&&!b[i])i--;return bar+2*i/4;
}
function ceilLoadable(w,bar){
  if(w<=bar+1e-9)return bar;
  const b=plateDP();let i=Math.ceil((w-bar)/2*4-1e-6);
  while(i<b.length&&!b[i])i++;return i<b.length?bar+2*i/4:floorLoadable(w,bar);
}
/* "45 + 25 + 5 per side" for a total load */
function plateText(total,bar){
  if(total==null)return null;
  if(Math.abs(total-bar)<1e-9)return 'Bar only';
  const s=sidePlates(total,bar);
  return s&&s.length?s.map(trim).join(' + ')+' per side':null;
}
function eqOf(it){return it.eq||'other'}
function barOf(it){return eqOf(it)==='smith'?EQ().smithBar:EQ().bar}
const isPlateLoaded=it=>eqOf(it)==='bb'||eqOf(it)==='smith';
/* Progression step for an item, given the profile */
function stepOf(it){
  const q=eqOf(it),inc=it.inc||2.5,e=EQ(),mp=minPlate()||2.5;
  if(q==='bb'||q==='smith')return Math.max(inc,5,2*mp);
  if(q==='db')return Math.max(inc,e.dbStep);
  if(q==='stack')return Math.max(inc,e.stackStep);
  if(q==='added')return Math.max(inc,mp);
  return inc;
}
/* Largest load the equipment can produce that is ≤ w (never rounds up past a ceiling) */
function fitDown(it,w){
  if(w==null)return w;
  const q=eqOf(it),e=EQ();
  if(q==='bb'||q==='smith')return floorLoadable(w,barOf(it));
  if(w<=0)return 0;
  if(q==='db')return Math.min(e.dbMax,Math.max(e.dbStep,floorTo(w,e.dbStep)));
  if(q==='stack')return Math.max(e.stackStep,floorTo(w,e.stackStep));
  if(q==='added')return floorTo(w,minPlate()||2.5);
  return w;
}
/* Smallest producible load ≥ w */
function fitUp(it,w){
  if(w==null)return w;
  const q=eqOf(it),e=EQ();
  if(q==='bb'||q==='smith')return ceilLoadable(w,barOf(it));
  if(q==='db')return Math.min(e.dbMax,ceilTo(w,e.dbStep));
  if(q==='stack')return ceilTo(w,e.stackStep);
  if(q==='added')return ceilTo(w,minPlate()||2.5);
  return w;
}
/* ============================================================
   HISTORY LOOKUPS (progression engine)
   ============================================================ */
function sortedKeys(){return Object.keys(state.logs).filter(k=>locate(k)).sort()}
/* Sets that count for a main exercise's progression. When an alternate was used,
   each alternate set stands in for the main lift at the main-lift target it was matched to
   (eqW/eqR saved when the set was tapped done). Missing the alternate's reps counts as a missed set. */
function mainSets(l,id){
  if(!l||!l.ex)return null;
  let ak=l.alt&&l.alt[id];
  if(ak==='_main')ak='';
  else if(!ak&&!l.ex[id]){const k=Object.keys(l.ex).find(k=>k.startsWith(id+'__'));if(k)ak=k.split('__')[1]}
  if(ak){
    const x=l.ex[id+'__'+ak];if(!x||!x.sets)return null;
    return x.sets.map(s=>{s=s||{};const r=num(s.r),tr=num(s.tr),er=num(s.eqR);
      return {w:s.d?s.eqW:'',r:s.d&&er!=null?((r==null||tr==null||r>=tr)?er:er-1):'',d:!!s.d,rpe:s.rpe,alt:true}});
  }
  const x=l.ex[id];return x&&x.sets?x.sets:null;
}
function topW(l,id){
  const sets=mainSets(l,id);
  if(!sets||(l.skip&&l.skip[id]))return null;
  let best=null,bestDone=null;
  sets.forEach(s=>{s=s||{};const w=num(s.w);if(w==null)return;if(best==null||w>best)best=w;if(s.d&&(bestDone==null||w>bestDone))bestDone=w});
  return bestDone!=null?bestDone:best;
}
/* Latest logged sets of exercise id in plan week wk, looking only at calendar weeks before `before` */
function setsInWeek(id,wk,before){
  const ks=sortedKeys().filter(k=>{const ci=locate(k).wi,w=CAL[ci];return w.n===wk&&!w.pause&&(before==null||ci<before)}).reverse();
  for(const k of ks){
    const l=state.logs[k];if(l.skip&&l.skip[id])continue;
    const ms=mainSets(l,id);if(!ms)continue;
    const sets=ms.map(s=>(s=s||{},{w:num(s.w),r:num(s.r),d:!!s.d,rpe:num(s.rpe)}));
    if(sets.some(s=>s.d||s.w!=null||s.r!=null))return sets;
  }
  return null;
}
function findRef(id,from,before){
  for(let wk=from;wk>=1;wk--){
    if(wk!==from&&isDeloadN(wk))continue;
    const s=setsInWeek(id,wk,before);if(s)return {sets:s,wk};
  }
  return null;
}
/* Progression rule for a CALENDAR week (handles pause, repeat and early-deload weeks) */
function ruleFor(cw){
  if(cw.pause)return {from:cw.n,mode:'hold'};
  if(cw.repeat&&!cw.early)return {from:cw.n,mode:'hold',repeat:true};
  const r=cw.repeat?{from:cw.n,mode:'hold'}:baseRule(cw.n);if(!r)return null;
  if(cw.early)return {from:effFrom(r.from),mode:'pct',pct:.9,early:true};
  return Object.assign({},r,{from:effFrom(r.from)});
}
/* If the reference week was turned into an early deload, reference the week before it instead */
function effFrom(m){let g=0;while(m>=1&&isEarly(m)&&g++<60){const b=baseRule(m);if(!b)break;m=b.from}return m}
function repRange(it,week){
  if(it.rng)return it.rng;
  if(it.main){const R=Number(week.lifts.split('x')[1]);return [R,R]}
  const m=String(it.reps).match(/\d+/g)||['8'];
  return [Number(m[0]),Number(m[m.length-1])];
}
/* Week RPE used for alternate conversion: first number of the range (unchanged from v1) */
function weekRPE(w){if(w.deload)return 6.5;const m=String(w.rpe).match(/\d+(\.\d+)?/);return m?Number(m[0]):8}
/* Planned RPE "T" for effort-based progression: TOP of the range ("7.5–8" → 8); Deload → 6.5 */
function topRPE(s){if(/deload/i.test(String(s)))return 6.5;const m=String(s).match(/\d+(\.\d+)?/g);return m?Number(m[m.length-1]):8}
function plannedT(n){return isDeloadN(n)?6.5:topRPE(planWeek(n).rpe)}
function suggestL2(it,e){
  const mk=keyAt(e.loc.wi,it.l2==='squat'?0:2);
  let base=topW(state.logs[mk],it.l2),src=it.l2==='squat'?"this week's Monday squat":"this week's Wednesday bench";
  if(base==null){
    for(const k of sortedKeys().filter(k=>k<e.key).reverse()){
      if(CAL[locate(k).wi].deload)continue;
      const w=topW(state.logs[k],it.l2);if(w!=null){base=w;src='your latest '+it.l2;break}
    }
  }
  if(base==null)return null;
  const inc=stepOf(it),w=fitDown(it,roundTo(base*it.pct,inc)),cap=Math.max(w,fitDown(it,floorTo(base*.75,inc)));
  return {sets:Array.from({length:it.sets},()=>({w,r:5,cap})),why:`70% of ${src} (${trim(base)}); ceiling 75%. RPE 6, never grindy.`};
}
/* "sets 1–2, 4" style list */
function setList(a){
  const g=[];a.forEach(n=>{const l=g[g.length-1];if(l&&n===l[1]+1)l[1]=n;else g.push([n,n])});
  return (a.length>1?'sets ':'set ')+g.map(([x,y])=>x===y?x:`${x}–${y}`).join(', ');
}
/* ---------- Week-to-week ceiling ("Do Not Exceed") ----------
   Based on ACSM 2009 position stand (2–10% load increase once the target is exceeded)
   and NSCA guidance (upper body ≈ +5–10 lb, lower body ≈ +10–15 lb per jump for trained lifters).
   Ceiling = last week's weight + the smaller of 10% or the exercise's absolute cap (it.cap),
   never less than one increment, then rounded DOWN to a load your equipment can produce.
   Isolation work (it.iso) and hold / deload / re-entry weeks: the target IS the ceiling. */
function rawCeiling(it,refW){
  const inc=stepOf(it),abs=it.cap!=null?it.cap:inc*2;
  return fitDown(it,floorTo(refW+Math.max(inc,Math.min(refW*0.10,abs)),inc));
}
function ceilingFor(it,refW,target,increasing){
  if(target==null)return null;
  if(!increasing||it.iso)return target;
  return Math.max(target,rawCeiling(it,refW));
}
function suggest(it,e){
  const wk=e.week;
  if((it.noW&&it.noR)||it.noProg)return null;
  if(wk.kind==='plan'&&wk.n===1)return carrySuggest(it,e);
  if(it.station)return suggestStation(it,e);
  if(it.l2)return suggestL2(it,e);
  const rule=ruleFor(wk);if(!rule)return carrySuggest(it,e);
  const ref=findRef(it.id,rule.from,e.loc.wi);if(!ref)return carrySuggest(it,e);
  const inc=stepOf(it);
  const gap=rule.mode==='inc'&&ref.wk!==rule.from;          // skipped week: hold, no increase
  const mode=gap?'hold':rule.mode;
  const [lo,hi]=repRange(it,wk),refWk=planWeek(ref.wk);
  const refHi=it.main?Number(refWk.lifts.split('x')[1]):hi;
  const T=plannedT(ref.wk),ranged=!it.main&&lo!==hi;
  const steer=goalSteer(it.id),easyGap=steer?1:1.5;      // a behind lift goal lowers the "felt easy" bar by half a point
  const hit=s=>s.r==null||s.r>=refHi;
  const done=ref.sets.filter(s=>s.d);
  const noDone=done.length===0;
  const allClean=!noDone&&done.every(hit);
  const setClean=i=>(i<ref.sets.length&&ref.sets[i].d)?hit(ref.sets[i]):allClean;
  const fw=(ref.sets.find(s=>s.w!=null)||{}).w;
  const sets=[],up=[],held=[],ez=[],rh=[];let atMax=false;
  for(let i=0;i<it.sets;i++){
    const rs=ref.sets[Math.min(i,ref.sets.length-1)];
    const own=i<ref.sets.length&&ref.sets[i].d,rp=own?ref.sets[i].rpe:null;
    const cl=mode==='inc'&&setClean(i);
    let hard=false,easy=false;
    if(mode==='inc'&&rp!=null){
      if(rp>=T+1||rp>=10)hard=true;
      else if(cl&&rp<=T-easyGap&&!it.iso&&!ranged&&!it.noW)easy=true;
    }
    if(mode==='inc'){
      if(hard&&(cl||ranged))rh.push(i+1);
      else if(!cl)held.push(i+1);
      else if(easy)ez.push(i+1);
      else up.push(i+1);
    }
    const c=cl&&!(hard&&(cl||ranged));
    let w=rs.w!=null?rs.w:(fw!=null?fw:null),r=null,cap=null;
    if(it.noW)w=null;
    else if(w!=null){
      const refW=w;
      if(mode==='pct'){w=fitDown(it,Math.max(0,roundTo(w*rule.pct,inc)));cap=w}
      else if(c){
        let cand=fitDown(it,refW+(easy?2*inc:inc));
        if(!(cand>refW+1e-9))cand=fitUp(it,refW+1e-6);
        if(!(cand>refW+1e-9)){w=fitDown(it,refW);cap=w;atMax=true}
        else{
          const rc=it.iso?cand:rawCeiling(it,refW);
          w=easy?Math.max(fitDown(it,Math.min(cand,rc)),Math.min(cand,fitUp(it,refW+1e-6))):cand;
          cap=ceilingFor(it,refW,w,true);
        }
      }else{w=fitDown(it,refW);cap=w}
      if(eqOf(it)==='db'&&w>=EQ().dbMax)atMax=atMax||w>=EQ().dbMax&&refW>=EQ().dbMax;
    }
    if(!it.noR){
      const rr=rs.r;
      if(it.main||lo===hi)r=lo;
      else if(mode==='pct')r=lo;
      else if(mode==='hold'||noDone)r=Math.min(hi,rr!=null?rr:lo);
      else if(hard)r=Math.min(hi,rr!=null?rr:lo);
      else r=c?(it.noW?hi:lo):Math.min(hi,(rr!=null?rr:lo-1)+1);
    }
    sets.push({w,r,cap});
  }
  let why;
  const fb=ref.wk!==rule.from?' (nearest logged week)':'';
  const reset=lo!==hi&&!it.main?' and reps reset':'';
  const adds=!it.main&&lo!==hi;
  const mr=a=>trim(Math.max(...a.map(i=>ref.sets[i-1].rpe)));
  const nr=a=>trim(Math.min(...a.map(i=>ref.sets[i-1].rpe)));
  const all=a=>a.length===it.sets;
  if(gap)why=`Week ${rule.from} wasn't logged, so starting from your Week ${ref.wk} weights (no increase after a gap)`;
  else if(mode==='pct')why=`${rule.early?'Early deload: ':(wk.deload?'Deload: ':'')}${Math.round(rule.pct*100)}% of your Week ${ref.wk} weights${fb}`;
  else if(mode==='hold')why=rule.repeat?`Repeat week: same loads as your Week ${ref.wk}${fb}, no increase`:(wk.pause?`Pause week: your Week ${ref.wk} weights, no increase`:`Starting from your Week ${ref.wk} weights${fb}`);
  else if(noDone)why=`Week ${ref.wk} had no sets marked done, so the ${it.noW?'reps are':'weight is'} held. Tap each set as done to progress.`;
  else if(!ez.length&&!rh.length){
    if(!held.length)why=it.noW?`Week ${ref.wk}: every rep hit, building toward ${hi}`:`Week ${ref.wk}: every set clean, +${trim(inc)} lb${reset}`;
    else if(!up.length)why=`Week ${ref.wk}: not every rep was hit, so ${it.noW?'adding a rep':'same weight'}`;
    else why=it.noW?`Week ${ref.wk}: ${setList(up)} hit every rep, building toward ${hi}; ${setList(held)} adding a rep`
      :`Week ${ref.wk}: ${setList(up)} clean, +${trim(inc)} lb${reset}; ${setList(held)} held${adds?' (+1 rep)':''}`;
  }else{
    const seg=[];
    if(up.length)seg.push(it.noW?`${setList(up)} hit every rep`:`${all(up)?'every set':setList(up)} clean, +${trim(inc)} lb${reset}`);
    if(ez.length)seg.push(`${all(ez)?'':setList(ez)+' '}clean at RPE ${nr(ez)} (felt easy), bigger step up to the ceiling${steer?` (your goal is behind, so this applies from RPE ${trim(T-easyGap)})`:''}`);
    if(rh.length)seg.push(ranged?`${all(rh)?'':setList(rh)+' '}RPE ${mr(rh)}, holding reps`:`${all(rh)?'':setList(rh)+' '}clean but RPE ${mr(rh)}, holding`);
    if(held.length)seg.push(`${setList(held)} missed reps, ${it.noW?'adding a rep':'same weight'}${adds&&!it.noW?' (+1 rep)':''}`);
    why=`Week ${ref.wk}: ${seg.join('; ')}`;
  }
  if(atMax)why+=`. At your heaviest dumbbell (${trim(EQ().dbMax)} lb): add reps within the range or slow the lowering`;
  return {sets,why};
}
/* ---------- alternates ---------- */
const altOn=a=>!((state.settings.altOff||{})['lift:'+a.k]);
const altsFor=id=>(ALTS[id]||[]).filter(altOn);
function altByKey(k){for(const g in ALTS)for(const a of ALTS[g])if(a.k===k)return a;return null}
function altItem(x,a){
  return Object.assign({},x,{id:x.id+'__'+a.k,name:a.name,wl:a.wl||x.wl,inc:a.inc||x.inc,eq:a.eq||'other',warm:null,gen:false,l2:null,
    alt:a,base:x,note:a.note||'',reps:a.repsLabel||x.reps,noW:a.noW!=null?a.noW:x.noW,noR:a.noR!=null?a.noR:x.noR});
}
/* Your prescribed version of an exercise: the plan's original, or an approved alternate you chose in Settings */
function prefAlt(id){const k=(state.settings.altPref||{})[id];return k&&altsFor(id).some(a=>a.k===k)?k:''}
/* Which version to show on a day: the day's own choice, else what was already logged, else your prescribed version */
function chosenAlt(e,id){
  const sel=e.log.alt&&e.log.alt[id];
  if(sel!==undefined&&sel!==null)return sel==='_main'?'':sel;
  const ex=e.log.ex||{},has=x=>x&&(x.sets||[]).some(s=>s&&(s.d||(s.w!=null&&s.w!=='')||(s.r!=null&&s.r!=='')));
  if(has(ex[id]))return '';
  const k=Object.keys(ex).find(k=>k.startsWith(id+'__')&&has(ex[k]));if(k)return k.split('__')[1];
  return prefAlt(id);
}
function useAlts(items,e){
  return items.map(x=>{if(x.check)return x;const k=chosenAlt(e,x.id);if(!k)return x;const a=altsFor(x.id).find(a=>a.k===k);return a?altItem(x,a):x});
}
function latestBW(){const b=state.body.filter(b=>b.bw!=null).sort((a,b)=>a.date<b.date?-1:1);return b.length?b[b.length-1].bw:null}
const altMax=a=>a.eq==='db'?EQ().dbMax:(a.max||null);
/* Learned ratio: after 2+ sessions the default is blended with your own (50% at 2, 75% at 3, 100% from 4),
   kept within 0.5×–1.5× of the default. Stored in settings.altRatios[k] = {n, personal, ratio, reset?}. */
function altRatio(a){
  const r=(state.settings.altRatios||{})[a.k];
  if(r&&r.n>=2&&r.ratio>0)return {ratio:r.ratio,personal:true,n:r.n};
  return {ratio:a.ratio,personal:false,n:r&&r.n||0};
}
function learnRatio(k){
  const a=altByKey(k);if(!a||a.rpeOnly||!a.ratio)return null;
  const store=state.settings.altRatios=state.settings.altRatios||{};
  const reset=(store[k]&&store[k].reset)||'';
  const sess=[];
  for(const key of sortedKeys()){
    if(reset&&key<=reset)continue;
    const l=state.logs[key];if(!l.alt)continue;
    for(const mid in l.alt){
      if(l.alt[mid]!==k)continue;
      const x=l.ex&&l.ex[mid+'__'+k];if(!x||!x.sets)continue;
      const e=entry(key),rirM=clamp(10-weekRPE(e.week),0,5),bw=a.bw?latestBW():0;
      if(a.bw&&bw==null)continue;
      const rs=[];
      for(const s of x.sets){
        if(!s||!s.d)continue;
        const w=num(s.w),r=num(s.r),rp=num(s.rpe),ew=num(s.eqW),er=num(s.eqR);
        if(w==null||w<=0||r==null||r<=0||rp==null||ew==null||er==null)continue;
        const mainE1=(ew+bw)*(1+(er+rirM)/30);if(mainE1<=0)continue;
        rs.push(w*(1+(r+clamp(10-rp,0,5))/30)/mainE1);
      }
      if(rs.length)sess.push(avg(rs));
    }
  }
  const n=sess.length;
  if(!n){if(reset)store[k]={reset};else delete store[k];return null}
  const pers=clamp(avg(sess.slice(-6)),.5*a.ratio,1.5*a.ratio);
  const wt=n>=4?1:n===3?.75:n===2?.5:0;
  const rec={n,personal:Math.round(pers*1000)/1000,ratio:Math.round((a.ratio*(1-wt)+pers*wt)*1000)/1000};
  if(reset)rec.reset=reset;
  store[k]=rec;return rec;
}
function resetRatio(k){const store=state.settings.altRatios=state.settings.altRatios||{};store[k]={reset:fmtKey(new Date())}}
/* Same-effort conversion (Epley with reps-in-reserve): est. max = load × (1 + (reps + RIR)/30) */
function convertAlt(a,base,ms,mr,rpe){
  if(a.rpeOnly||ms.w==null)return {w:null,r:a.noR?null:mr,cap:null};
  let mw=ms.w,mc=ms.cap!=null?ms.cap:ms.w,bw=null;
  if(a.bw){bw=latestBW();if(bw==null)return {w:null,r:mr,cap:null,needBW:true};mw+=bw;mc+=bw}
  const ai={eq:a.eq||'other',inc:a.inc},inc=stepOf(ai),mx=altMax(a),ratio=altRatio(a).ratio;
  const rir=Math.max(0,Math.min(5,10-rpe)),f=r=>1+(r+rir)/30;
  const dn=v=>fitDown(ai,floorTo(v,inc)),near=v=>fitDown(ai,roundTo(v,inc));
  if(base.noR||mr==null){
    let w=near(mw*ratio),cap=Math.max(w,dn(mc*ratio));
    if(mx){w=Math.min(w,mx);cap=Math.min(cap,mx)}
    return {w,r:null,cap};
  }
  const e1=mw*f(mr)*ratio,e1c=mc*f(mr)*ratio;
  let r=mr,w=e1/f(r),cap=e1c/f(r),maxed=false,short=false;
  if(mx&&w>mx){
    maxed=true;const need=Math.round(30*(e1/mx)-30-rir);
    short=need>20;r=Math.min(20,Math.max(mr,need));w=mx;cap=mx;
  }
  w=near(w);cap=Math.max(w,dn(cap));
  if(mx){w=Math.min(w,mx);cap=Math.min(cap,mx)}
  return {w,r,cap:Math.max(cap,w),maxed,short};
}
const unitWord=wl=>({'lb':'lbs','lb each':'lbs each','added lb':'lbs added','lb total':'lbs total'})[wl]||wl;
function altSuggest(it,e){
  const base=it.base,a=it.alt,ms=suggest(base,e),rpe=weekRPE(e.week),[lo]=repRange(base,e.week);
  const bn=base.name.replace(/ \(.*\)$/,'').replace(/ @.*$/,'');
  if(!ms||!ms.sets.length){
    return {none:true,sets:Array.from({length:it.sets},()=>({w:null,r:it.noR?null:lo,cap:null})),
      why:`No ${bn} target yet, so pick a weight that lands at RPE ${rpe}. This set does not move ${bn} progression.`};
  }
  let maxed=false,short=false,needBW=false;
  const sets=[];
  for(let i=0;i<it.sets;i++){
    const m=ms.sets[Math.min(i,ms.sets.length-1)],mr=base.noR?null:(m.r!=null?m.r:lo);
    const c=convertAlt(a,base,m,mr,rpe);
    if(c.maxed)maxed=true;if(c.short)short=true;if(c.needBW)needBW=true;
    sets.push(Object.assign(c,{eqW:m.w,eqR:mr}));
  }
  const m0=ms.sets[0],u=unitWord(base.wl),pr=a.rpeOnly?{personal:false}:altRatio(a);
  let why=a.rpeOnly
    ?`Same sets and reps as ${bn}. Pick the load that lands at RPE ${rpe}.`
    :`Matched to this week's ${bn} target (${m0.w!=null?trim(m0.w)+' '+u:'–'}${m0.r!=null?' × '+m0.r:''}) at the same effort, RPE ${rpe}.`;
  if(pr.personal)why+=` Personalized ratio ×${pr.ratio} from ${pr.n} of your sessions (default ×${a.ratio}).`;
  if(needBW)why+=' Add your bodyweight in Progress → Body to get a number.';
  if(maxed)why+=` The matched load is heavier than ${a.eq==='db'?'your heaviest dumbbell':'the max'} (${trim(altMax(a))} lb), so reps go up to keep the effort equal (volume-matched).`;
  if(short)why+=' Still easier than the main lift at 20 reps: slow the lowering to 3 s.';
  if(!a.rpeOnly&&!pr.personal)why+=' Log an RPE on each set to personalize this ratio.';
  why+=` Counts toward ${bn} progression when every set is tapped done at the target reps.`;
  return {sets,why,alt:true,personal:!!pr.personal};
}
/* Recommendation line under each set: "Target = XX lbs for X reps. Do Not Exceed XX lbs." */
function tgtText(it,sg,e){
  const u=unitWord(it.wl),rpe=weekRPE(e.week);
  if(sg.needBW)return `Target: add your bodyweight in Progress → Body${sg.r!=null?`, then ${sg.r} reps`:''}.`;
  if(sg.w!=null){
    const cap=sg.cap!=null?` Do Not Exceed ${trim(sg.cap)} ${u}.`:'';
    return it.noR||sg.r==null?`Target = ${trim(sg.w)} ${u}.${cap}`:`Target = ${trim(sg.w)} ${u} for ${sg.r} reps.${cap}`;
  }
  if(it.alt&&it.alt.rpeOnly){
    if(it.noR||sg.r==null)return `Target = ${it.reps} at RPE ${rpe}.`;
    return it.noW?`Target = ${sg.r} reps at RPE ${rpe}.`:`Target = RPE ${rpe} for ${sg.r} reps (pick the weight).`;
  }
  if(sg.r!=null)return `Target = ${sg.r} reps.`;
  return '';
}
/* Warm-up ramp rows for a working weight W */
function warmRows(it,e,W){
  const cfg=RAMPS[it.warm];if(!cfg)return null;
  const unit=it.wl==='lb each'?'lb each':'lb';
  let rows=[];
  if(it.warm==='pull'){
    if(W!=null&&W>0)rows=['Bodyweight × 5',`${trim(roundTo(W*.5,2.5))} lb × 3`];
    return rows;
  }
  if(W==null||!(W>0))return null;
  const bar=it.bar!=null?it.bar:(cfg.bar==='bb'?EQ().bar:cfg.bar),step=it.step||(cfg.step==='db'?EQ().dbStep:cfg.step);
  let ramp=cfg.ramp.slice();
  if(cfg.top&&!e.week.deload&&/9/.test(e.week.rpe))ramp.push([.9,1]);
  if((it.lvl||0)>=2)ramp=ramp.slice(-2);
  let prev=-1;
  ramp.forEach(([p,r])=>{let w=Math.max(bar,roundTo(W*p,step));if(isPlateLoaded(it))w=floorLoadable(w,bar);if(w<W&&w!==prev){rows.push(`${trim(w)} ${unit} × ${r}`);prev=w}});
  if(!rows.length)rows=['One light feel-out set × 5'];
  return rows;
}
function parseDur(s){
  if(s==null||s==='')return null;s=String(s).trim();
  if(s.includes(':')){const p=s.split(':').map(Number);if(p.some(isNaN))return null;return p.length>=3?p[0]*60+p[1]+p[2]/60:p[0]+p[1]/60}
  const v=parseFloat(s);return isFinite(v)?v:null;
}
function fmtPace(m){if(m==null||!isFinite(m))return '–';let mm=Math.floor(m),ss=Math.round((m-mm)*60);if(ss===60){mm++;ss=0}return `${mm}:${pad(ss)}`}
function fmtDur(m){if(m==null)return '–';const h=Math.floor(m/60),r=m-h*60;let mm=Math.floor(r),ss=Math.round((r-mm)*60);if(ss===60){mm++;ss=0}return h?`${h}:${pad(mm)}:${pad(ss)}`:`${mm}:${pad(ss)}`}
function runLogs(){
  const out=[];
  for(const k of sortedKeys()){
    const e=entry(k);if(TYPES[e.type].kind!=='run')continue;
    const r=e.log.run||{},d=parseDur(r.dur),x=distIn(r);
    const alt=!!cardioOf(e);
    out.push({key:k,e,alt,tm:!alt&&r.tm===true,dur:d,dist:alt?null:x,hr:num(r.hr),pace:(!alt&&d!=null&&x)?d/x:null});
  }
  return out;
}
/* ============================================================
   HEART-RATE ZONES (rules of thumb, estimates only)
   Max HR: your number, else Tanaka estimate 208 − 0.7 × age.
   With resting HR: heart-rate-reserve (Karvonen) method, rest + % × (max − rest). Otherwise % of max HR.
   ============================================================ */
function hrInfo(){
  const s=state.settings;let max=num(s.maxHR),est=false;const age=(typeof ageYears==='function'&&ageYears()!=null)?ageYears():num(s.age),rest=num(s.restHR);
  if((max==null||max<100||max>230)&&age!=null&&age>=10&&age<=100){max=Math.round(208-0.7*age);est=true}
  if(max==null||max<100||max>230)return null;
  const hrr=rest!=null&&rest>=30&&rest<max-40?rest:null;
  const z=(a,b)=>hrr!=null?[Math.round(hrr+a*(max-hrr)),Math.round(hrr+b*(max-hrr))]:[Math.round(a*max),Math.round(b*max)];
  return {max,est,rest:hrr,method:hrr!=null?'hrr':'max',z2:z(.6,.7),tempo:z(.8,.87),int:z(.88,.95)};
}
 
/* ============================================================
   10K PREDICTION: Riegel formula T2 = T1 × (D2/D1)^1.06 (a rule of thumb; less reliable far from the test distance)
   ============================================================ */
function riegel(mins,km,toKm){return mins*Math.pow(toKm/km,1.06)}
function parseRace(txt){
  const t=String(txt||'').toLowerCase();
  const tm=t.match(/\b(\d{1,2}:)?\d{1,2}:\d{2}\b/);if(!tm)return null;
  const mins=parseDur(tm[0]);
  let km=null;
  if(/half/.test(t))km=21.0975;else if(/marathon/.test(t))km=42.195;
  else{const dm=t.replace(tm[0],' ').match(/(\d+(?:\.\d+)?)\s*(k|km|mi|mile|miles)\b/);if(dm)km=Number(dm[1])*(/^m/.test(dm[2])?MI_KM:1)}
  if(!km||!mins||km<3)return null;
  return {km,mins};
}
function tenKTests(){
  return runLogs().filter(r=>!r.alt&&r.e.type==='TEST10K'&&r.dur!=null).map(r=>{
    const x=distIn(r.e.log.run),km=x?x*(state.settings.units==='mi'?MI_KM:1):10;
    return {key:r.key,km,mins:r.dur,tm:r.tm,pred:riegel(r.dur,km,10)};
  }).filter(t=>t.km>=3);
}
function predict10k(){
  const t=tenKTests(),b=parseRace(state.baselines.race);
  const base=b?{key:null,src:'baseline',km:b.km,mins:b.mins,pred:riegel(b.mins,b.km,10)}:null;
  if(t.length){
    const last=t[t.length-1],prev=t.length>1?t[t.length-2]:base;
    return {pred:last.pred,src:'test',key:last.key,km:last.km,prev:prev?prev.pred:null,prevSrc:prev?(prev.key?'test':'baseline'):null,prevKey:prev&&prev.key};
  }
  if(base)return {pred:base.pred,src:'baseline',km:base.km,prev:null};
  return null;
}
 
/* ============================================================
   EFFORT / FATIGUE (early deload suggestion)
   ============================================================ */
const MAIN_IDS=()=>MAIN_BY[PROG]||[];
function liftSessions(upto){
  return sortedKeys().filter(k=>k<=upto).reverse().map(entry).filter(e=>{
    if(TYPES[e.type].kind!=='lift'||e.week.deload||e.week.pause)return false;
    if(status(e)==='done')return true;
    const ex=e.log.ex||{};return Object.keys(ex).some(id=>(ex[id].sets||[]).some(s=>s&&s.d));
  });
}
function sessMainSets(e){
  const out=[];
  for(const id of MAIN_IDS()){const ms=mainSets(e.log,id);if(ms)ms.forEach(s=>s&&out.push(s))}
  return out;
}
function fatigueCheck(upto){
  const all=liftSessions(upto),s=all.filter(e=>MAIN_IDS().some(id=>mainSets(e.log,id))).slice(0,2),a2=all.slice(0,2);
  const reasons=[];
  const missed=e=>{const R=Number(e.week.lifts.split('x')[1]);return sessMainSets(e).some(x=>(x.d||num(x.r)!=null)&&num(x.r)!=null&&num(x.r)<R)};
  if(s.length===2&&s.every(missed))reasons.push('missed reps on a main lift in both of your last 2 Legs/Push/Pull sessions');
  if(state.settings.trackSleep&&a2.length===2&&a2.every(e=>num(e.log.rpe)>=9&&num(e.log.sleep)!=null&&num(e.log.sleep)<6))reasons.push('session RPE 9+ with under 6 h of sleep in both sessions');
  const d=[];s.forEach(e=>{const T=topRPE(e.week.rpe);sessMainSets(e).forEach(x=>{const r=num(x.rpe);if(x.d&&r!=null)d.push(r-T)})});
  if(s.length===2&&d.length>=2&&avg(d)>=1.5)reasons.push(`main-lift sets averaged ${trim(avg(d))} RPE above plan`);
  return reasons.length?{reasons,key:all[0].key,ci:all[0].loc.wi}:null;
}
/* First non-pause calendar week after ci */
function nextLiftWeek(ci){for(let i=ci+1;i<CAL.length;i++)if(!CAL[i].pause)return CAL[i];return null}
 
/* ============================================================
   ESTIMATED MAX, PRs, MUSCLE-GROUP VOLUME
   ============================================================ */
/* Epley; when a set RPE is logged, reps-in-reserve = 10 − RPE is added to the reps */
function e1rm(w,r,rpe){if(w==null||r==null||r<=0)return null;const rir=rpe!=null?clamp(10-rpe,0,5):0;return w*(1+(r+rir)/30)}
function exName(id){const p=id.split('__');if(p[1]){const a=altByKey(p[1]);return a?a.name:id}return EX_NAMES[id]||id}
/* Walk every log in date order; a done set is a PR when it beats the previous best estimated max or top weight
   for that exact exercise (an alternate is tracked separately from its main lift). First session sets the baseline. */
function computePRs(){
  const best={},bySet={},list=[];
  for(const k of sortedKeys()){
    const l=state.logs[k];if(!l.ex)continue;
    for(const id in l.ex){
      const base=id.split('__')[0];if(l.skip&&l.skip[base])continue;
      const sets=l.ex[id].sets||[];
      sets.forEach((s,i)=>{
        if(!s||!s.d)return;const w=num(s.w),r=num(s.r);if(w==null||w<=0)return;
        const e1=r!=null&&r>0?e1rm(w,r,num(s.rpe)):null,b=best[id];
        if(b){
          const isW=w>b.w+1e-9,isE=e1!=null&&b.e1!=null&&e1>b.e1+1e-9;
          if(isW||isE){(bySet[k]=bySet[k]||{})[id+'#'+i]=true;list.push({key:k,id,i,w,r,e1,kind:isW?'Top Weight':'Est. Max'})}
          b.w=Math.max(b.w,w);if(e1!=null)b.e1=Math.max(b.e1||0,e1);
        }else best[id]={w,e1};
      });
    }
  }
  return {bySet,list};
}
function muscleSets(ci){
  const out={};MUSCLES.forEach(([g])=>out[g]=0);
  for(let di=0;di<7;di++){
    const l=state.logs[keyAt(ci,di)];if(!l||!l.ex)continue;
    for(const id in l.ex){
      const [b,k]=id.split('__'),gs=(k&&ALT_MUSCLE[k])||EX_MUSCLE[b]||[];
      const n=(l.ex[id].sets||[]).filter(s=>s&&s.d).length;
      gs.forEach(g=>out[g]+=n);
    }
  }
  return out;
}
/* Weekly lift series. mode 'top' = top weight, 'e1' = estimated max. Alternate-only weeks are flagged hollow. */
function liftSeries(id,mode){
  const byWeek={};
  for(const k of sortedKeys()){
    const l=state.logs[k];if(l.skip&&l.skip[id])continue;
    const ms=mainSets(l,id);if(!ms)continue;
    const isAlt=!!(l.alt&&l.alt[id]&&l.alt[id]!=='_main')||(!l.ex[id]&&Object.keys(l.ex||{}).some(k=>k.startsWith(id+'__')));
    let v=null;
    if(mode==='e1'){
      const bw=id==='pullups'?latestBW():null;
      const dn=ms.filter(s=>s&&s.d),pool=dn.length?dn:ms;
      pool.forEach(s=>{const w=num(s.w),r=num(s.r);if(w==null)return;const x=e1rm(w+(bw||0),r,num(s.rpe));if(x!=null&&(v==null||x>v))v=x});
    }else v=topW(l,id);
    if(v==null)continue;
    const ci=locate(k).wi,cur=byWeek[ci];
    if(!cur)byWeek[ci]={v,alt:isAlt};
    else{if(v>cur.v)cur.v=v;if(!isAlt)cur.alt=false}
  }
  return Object.keys(byWeek).map(Number).sort((a,b)=>a-b).map(ci=>({label:shortLabel(CAL[ci]),v:byWeek[ci].v,hollow:byWeek[ci].alt,ci}));
}
const shortLabel=w=>w.pause?'P':`W${w.n}${w.repeat?'R':''}`;

/* ============================================================
   OTHER WORKOUTS: quick logs for sessions that replaced the plan or came on top of it.
   Stored on the day's log as l.other = [{kind:'replace'|'extra', type, mins, rpe, tags, dist, hr, race, covers, note}].
   ============================================================ */
const OTHER_TYPES=[
  {k:'strength',name:'Strength',cardio:false},
  {k:'run',name:'Run',cardio:true,dist:true},
  {k:'cycle',name:'Cycling / Spin',cardio:true,dist:true},
  {k:'hiit',name:'HIIT / Bootcamp',cardio:true},
  {k:'cross',name:'CrossFit-Style',cardio:true},
  {k:'yoga',name:'Yoga / Pilates',cardio:false},
  {k:'swim',name:'Swim',cardio:true,dist:true},
  {k:'sport',name:'Sport',cardio:true},
  {k:'hike',name:'Hike / Walk',cardio:true,dist:true},
  {k:'climb',name:'Climbing',cardio:false},
  {k:'other',name:'Other',cardio:false}
];
const OTHER_TAGS=[['upper','Upper Body'],['lower','Lower Body'],['full','Full Body'],['core','Core'],['cardio','Cardio'],['mob','Mobility']];
const COVERS={all:'All of it',part:'Part of it',none:'Something else'};
const otherType=k=>OTHER_TYPES.find(t=>t.k===k)||OTHER_TYPES[OTHER_TYPES.length-1];
function normOther(a){
  return (Array.isArray(a)?a:[]).filter(isObj).map(o=>({
    kind:o.kind==='replace'?'replace':'extra',type:otherType(o.type).k,mins:num(o.mins)>0?num(o.mins):null,
    rpe:num(o.rpe)>=1&&num(o.rpe)<=10?num(o.rpe):null,tags:(Array.isArray(o.tags)?o.tags:[]).filter(t=>OTHER_TAGS.some(x=>x[0]===t)),
    dist:num(o.dist)>0?num(o.dist):null,hr:num(o.hr)>0?num(o.hr):null,race:!!o.race,
    covers:COVERS[o.covers]?o.covers:(o.kind==='replace'?'none':null),note:String(o.note||'').slice(0,500)}));
}
/* Every other workout, oldest first, with its date key and calendar week */
function otherLogs(){
  const out=[];
  for(const k of sortedKeys()){const l=state.logs[k];if(l.other&&l.other.length)l.other.forEach((o,i)=>out.push(Object.assign({key:k,i,ci:locate(k).wi},o)))}
  return out;
}
const otherCardio=o=>otherType(o.type).cardio||(o.tags||[]).includes('cardio');
const isReplaced=l=>!!(l&&l.other&&l.other.some(o=>o.kind==='replace'));

/* ============================================================
   GOALS: target weights and run times, with progress and on-track status.
   Lift goals read the same weekly series as the Progress charts.
   Run-time goals use your races, time trials, logged 10Ks and baseline race,
   converted to the goal distance with the Riegel formula (an estimate).
   ============================================================ */
const RUN_GOALS=[{k:'5k',name:'5K',km:5},{k:'10k',name:'10K',km:10},{k:'half',name:'Half Marathon',km:21.0975},{k:'mar',name:'Marathon',km:42.195}];
const GOAL_KINDS={top:'Top Set',e1:'Est. 1RM'};
function normGoals(g){
  g=isObj(g)?g:{};
  const out={date:isKey(g.date)?g.date:'',lifts:{},runs:{},z2:num(g.z2)>0?num(g.z2):null,vj:num(g.vj)>0?num(g.vj):null};
  const L=isObj(g.lifts)?g.lifts:{};
  ALL_LIFT_IDS.forEach(id=>{const x=L[id];if(isObj(x)&&num(x.w)>0)out.lifts[id]={w:num(x.w),kind:x.kind==='e1'?'e1':'top'}});
  const R=isObj(g.runs)?g.runs:{};
  RUN_GOALS.forEach(r=>{if(num(R[r.k])>0)out.runs[r.k]=num(R[r.k])});
  return out;
}
const GOALS=()=>state.settings.goals||(state.settings.goals=normGoals());
function hasGoals(){const g=GOALS();return LIFTS.some(l=>g.lifts[l.id])||Object.keys(g.runs).length+(g.z2?1:0)+(g.vj?1:0)>0}

/* Least-squares slope in units per week; needs 3+ points spanning 14+ days */
function weeklySlope(pts){
  if(pts.length<3)return null;
  const xs=pts.map(p=>p.t/DAY_MS),span=Math.max(...xs)-Math.min(...xs);if(span<14)return null;
  const mx=avg(xs),my=avg(pts.map(p=>p.v));let a=0,b=0;
  pts.forEach((p,i)=>{a+=(xs[i]-mx)*(p.v-my);b+=(xs[i]-mx)*(xs[i]-mx)});
  return b?a/b*7:null;
}
/* Shared status logic. better = 'up' (weights) or 'down' (times, paces). */
function goalStatus(o){
  const {start,current,target,better,slope}=o,up=better==='up',g=GOALS();
  const res=Object.assign({},o);
  if(current==null){res.status='nodata';return res}
  const reached=up?current>=target-1e-9:current<=target+1e-9;
  const span=start!=null?(up?target-start:start-target):0;
  res.pct=reached?100:(span>0?clamp(Math.round((up?current-start:start-current)/span*100),0,99):0);
  if(reached){res.status='done';return res}
  const gain=slope==null?null:(up?slope:-slope);   // improvement per week
  const need=up?target-current:current-target;
  if(gain!=null&&gain>0)res.eta=need/gain;
  if(g.date){
    const daysLeft=(pk(g.date)-pk(fmtKey(new Date())))/DAY_MS;
    res.daysLeft=daysLeft;
    if(daysLeft<0){res.status='missed';return res}
    if(gain==null){res.status='nodata';res.why='trend';return res}
    res.projected=current+(slope||0)*daysLeft/7;
    res.status=gain*daysLeft/7>=need?'on':'behind';
    return res;
  }
  res.status=gain==null?'nodata':(gain>0?'progress':'flat');
  if(gain==null)res.why='trend';
  return res;
}
function goalLift(id){
  const g=GOALS().lifts[id];if(!g)return null;
  const mode=g.kind==='e1'?'e1':'top',ser=liftSeries(id,mode);
  const pts=ser.map(p=>({t:+dateAt(p.ci,0),v:p.v,label:p.label,hollow:p.hollow,deload:!!CAL[p.ci].deload}));
  const bo=num(state.baselines[id]);
  const start=mode==='top'&&bo!=null?bo:(pts.length?pts[0].v:null);
  const recent=pts.slice(-3).map(p=>p.v),current=recent.length?Math.max(...recent):null;
  const slope=weeklySlope(pts.filter(p=>!p.deload).slice(-8));
  const l=LIFTS.find(x=>x.id===id);
  const unit=id==='pullups'&&mode==='top'?'lb added':'lb';
  return goalStatus({type:'lift',id,name:l?l.name.replace(/ \(.*\)$/,''):id,kind:mode,unit,start,current,target:g.w,better:'up',slope,pts});
}
/* Every race-type result we know of, oldest first: {t,km,mins,src,label} */
function raceSources(){
  const out=[];
  const b=parseRace(state.baselines.race);
  if(b)out.push({t:+addDays(START,-1),km:b.km,mins:b.mins,src:'baseline',label:'Baseline'});
  (state.races||[]).forEach(r=>out.push({t:+pk(r.date),km:r.km,mins:r.mins,src:'race',label:fmtShort(pk(r.date))}));
  tenKTests().forEach(x=>out.push({t:+pk(x.key),km:x.km,mins:x.mins,src:'test',tm:x.tm,label:fmtShort(pk(x.key))}));
  fiveKTests().forEach(x=>out.push({t:+pk(x.key),km:x.km,mins:x.mins,src:'test',tm:x.tm,label:fmtShort(pk(x.key))}));
  ((state.carry||{}).races||[]).forEach(r=>{if(isKey(r.date)&&r.km>=3&&r.mins>0)out.push({t:+pk(r.date),km:r.km,mins:r.mins,src:'race',label:fmtShort(pk(r.date))})});
  otherLogs().filter(o=>o.type==='run'&&o.race&&o.dist&&o.mins).forEach(o=>{const km=o.dist*(state.settings.units==='mi'?MI_KM:1);if(km>=3)out.push({t:+pk(o.key),km,mins:o.mins,src:'race',label:fmtShort(pk(o.key))})});
  return out.sort((a,b)=>a.t-b.t);
}
const kmName=km=>{const r=RUN_GOALS.find(x=>Math.abs(x.km-km)<0.05);return r?r.name:`${trim(km)} km`};
function goalRun(k){
  const tgt=GOALS().runs[k],rg=RUN_GOALS.find(x=>x.k===k);if(!tgt||!rg)return null;
  const pts=raceSources().map(s=>({t:s.t,v:riegel(s.mins,s.km,rg.km),label:s.label,src:s,hollow:!!s.tm}));
  const last=pts.length?pts[pts.length-1]:null;
  const res=goalStatus({type:'run',id:k,name:rg.name,start:pts.length?pts[0].v:null,current:last?last.v:null,target:tgt,better:'down',
    slope:weeklySlope(pts.slice(-6)),pts,from:last?last.src:null,km:rg.km});
  /* only a real result at this distance counts as achieved; a converted estimate is "predicted" */
  if(res.status==='done'&&last&&Math.abs(last.src.km-rg.km)>0.05)res.status='ready';
  return res;
}
const paceKm=p=>p==null?null:p/(state.settings.units==='mi'?MI_KM:1);       // min per user unit → min per km
const paceUnit=p=>p==null?null:p*(state.settings.units==='mi'?MI_KM:1);     // min per km → min per user unit
/* Zone 2 pace runs on one surface only: treadmill and outdoor paces aren't comparable.
   Uses whichever surface most of your last 6 Zone 2 runs were on (a tie goes outdoors). */
function z2PaceRuns(){
  const all=runLogs().filter(r=>!r.alt&&r.e.type==='Z2'&&r.pace!=null);
  const last=all.slice(-6),tmN=last.filter(r=>r.tm).length,tm=tmN*2>last.length;
  const runs=all.filter(r=>r.tm===tm);
  return {runs,tm,other:all.length-runs.length};
}
function z2SurfaceNote(){
  const z=z2PaceRuns();if(!z.other)return '';
  return z.tm?` Using treadmill runs only (most of your recent Zone 2 runs); ${z.other} outdoor run${z.other===1?' is':'s are'} left out.`
    :` Using outdoor runs only; ${z.other} treadmill run${z.other===1?' is':'s are'} left out because treadmill pace isn't comparable.`;
}
function goalZ2(){
  const tgt=GOALS().z2;if(!tgt)return null;
  const runs=z2PaceRuns().runs;
  const pts=runs.map(r=>({t:+r.e.date,v:paceKm(r.pace),label:fmtShort(r.e.date)}));
  const last3=pts.slice(-3).map(p=>p.v);
  return goalStatus({type:'z2',id:'z2',name:'Zone 2 Pace',start:pts.length?pts[0].v:null,current:last3.length?avg(last3):null,target:tgt,better:'down',
    slope:weeklySlope(pts.slice(-8)),pts});
}
/* Goal steering: a lift goal that is behind (or not improving) relaxes the easy-set threshold in suggest().
   Ceilings never change. Returns the goal status, or null when there is nothing to steer. */
function goalSteer(id){
  if(!LIFTS.some(l=>l.id===id)||!GOALS().lifts[id])return null;
  const G=goalLift(id);
  return G&&(G.status==='behind'||G.status==='flat')?G.status:null;
}
/* Run-day focus note from race-time and Zone 2 goals: {tone:'push'|'easy'|'long'|'done', names:[...]} */
function runGoalFocus(type){
  const g=GOALS(),rel=[];
  if(['QA','QB','TEST10K','TEST5K'].includes(type))['5k','10k','half'].forEach(k=>{if(g.runs[k])rel.push(goalRun(k))});
  if(type==='LONG')['half','mar','10k'].forEach(k=>{if(g.runs[k])rel.push(goalRun(k))});
  if(['Z2','EASY'].includes(type)&&g.z2)rel.push(goalZ2());
  const R=rel.filter(Boolean);if(!R.length)return null;
  const behind=R.filter(G=>G.status==='behind'||G.status==='flat');
  if(behind.length)return {tone:type==='LONG'?'long':(['Z2','EASY'].includes(type)?'easy':'push'),names:behind.map(G=>G.name),type};
  const done=R.filter(G=>G.status==='done'||G.status==='ready');
  if(done.length===R.length)return {tone:'done',names:done.map(G=>G.name),type};
  return {tone:'ok',names:R.map(G=>G.name),type};
}
function allGoals(){
  const g=GOALS(),out=[];
  LIFTS.forEach(l=>{if(g.lifts[l.id])out.push(goalLift(l.id))});
  RUN_GOALS.forEach(r=>{if(g.runs[r.k])out.push(goalRun(r.k))});
  if(g.z2)out.push(goalZ2());
  if(g.vj)out.push(goalVJ());
  return out;
}
/* ============================================================
   HYROX STATION LOADS: step up only after two clean weeks at the same load, stop at the race weight
   ============================================================ */
function topOf(sets){
  const d=sets.filter(s=>s.d&&s.w!=null),a=sets.filter(s=>s.w!=null);
  const use=d.length?d:a;return use.length?Math.max(...use.map(s=>s.w)):null;
}
function prevLogged(id,wk,before){
  for(let k=wk-1;k>=1;k--){if(isDeloadN(k))continue;const s=setsInWeek(id,k,before);if(s)return {sets:s,wk:k}}
  return null;
}
function suggestStation(it,e){
  const wk=e.week,rule=ruleFor(wk);if(!rule)return carrySuggest(it,e);
  const ref=findRef(it.id,rule.from,e.loc.wi);if(!ref)return carrySuggest(it,e);
  const top=topOf(ref.sets);if(top==null)return null;
  const inc=stepOf(it),[lo]=repRange(it,wk);
  const gap=rule.mode==='inc'&&ref.wk!==rule.from,mode=gap?'hold':rule.mode;
  const rw=num(state.settings.rw[it.station]);
  const unit=unitWord(it.wl);
  const allDone=ref.sets.every(s=>s.d&&(it.noR||(s.r!=null&&s.r>=lo)));
  const what=it.group==='C'?'round':'carry';
  let w=top,why;
  if(mode==='pct'){w=fitDown(it,Math.max(0,roundTo(top*rule.pct,inc)));why=`${wk.deload?'Deload: ':''}${Math.round(rule.pct*100)}% of your Week ${ref.wk} load`}
  else if(mode==='hold')why=gap?`Week ${rule.from} wasn't logged, so holding your Week ${ref.wk} load`:`Starting from your Week ${ref.wk} load`;
  else if(rw!=null&&top>=rw)why=`At your race weight (${trim(rw)} ${unit}). Hold it and get faster.`;
  else if(!allDone)why=`Week ${ref.wk}: not every ${what} was done without stops${it.noR?'':' at full reps'}, so the load holds`;
  else{
    const prev=prevLogged(it.id,ref.wk,e.loc.wi),pt=prev?topOf(prev.sets):null;
    if(pt==null||pt<top)why=`Holding ${trim(top)} ${unit}: station loads go up only after two clean weeks at the same load`;
    else{w=fitUp(it,top+inc-1e-6);if(!(w>top))w=top+inc;why=`Two clean weeks at ${trim(top)} ${unit}, +${trim(w-top)}`}
  }
  if(rw!=null&&w>rw&&top<=rw){w=rw;why+=' (capped at your race weight)'}
  return {sets:Array.from({length:it.sets},()=>({w,r:it.noR?null:lo,cap:w})),why};
}

/* ---------- 5K tests (Run Fast and HYROX) ---------- */
function fiveKTests(){
  return runLogs().filter(r=>!r.alt&&r.e.type==='TEST5K'&&r.dur!=null).map(r=>{
    const x=distIn(r.e.log.run),km=x?x*(state.settings.units==='mi'?MI_KM:1):5;
    return {key:r.key,km,mins:r.dur,tm:r.tm};
  }).filter(t=>t.km>=3);
}

/* ---------- vertical jump (Jump High) ---------- */
function jumpSeries(){
  const byWeek={};
  for(const k of sortedKeys()){
    const x=(state.logs[k].ex||{}).vj_test;if(!x||!x.sets)continue;
    const v=Math.max(...x.sets.map(s=>num(s&&s.w)).filter(v=>v!=null),-1);if(v<=0)continue;
    const ci=locate(k).wi;if(!byWeek[ci]||v>byWeek[ci].v)byWeek[ci]={v,key:k};
  }
  return Object.keys(byWeek).map(Number).sort((a,b)=>a-b).map(ci=>({label:shortLabel(CAL[ci]),v:byWeek[ci].v,ci,key:byWeek[ci].key}));
}
function goalVJ(){
  const tgt=GOALS().vj;if(!tgt)return null;
  const ser=jumpSeries(),pts=ser.map(p=>({t:+pk(p.key),v:p.v,label:p.label}));
  const bo=num(state.baselines.vj);
  return goalStatus({type:'vj',id:'vj',name:'Vertical Jump',unit:'in',start:bo!=null?bo:(pts.length?pts[0].v:null),current:pts.length?pts[pts.length-1].v:null,
    target:tgt,better:'up',slope:weeklySlope(pts.slice(-6)),pts});
}

/* ============================================================
   CARRY-OVER BETWEEN PLANS
   When you switch plans, the latest working sets of every lift (deload weeks skipped) and your 5K/10K results
   are saved in state.carry. The new plan uses them for Week 1 targets and for any lift it has no history for yet.
   Your logged workouts themselves are never deleted: they stay in your data, backups and Previous Plans.
   ============================================================ */
function buildCarry(){
  const prev=state.carry||{};
  const lifts=Object.assign({},prev.lifts||{}),keys=sortedKeys(),ids=new Set();
  keys.forEach(k=>{const l=state.logs[k];if(l.ex)Object.keys(l.ex).forEach(id=>ids.add(id.split('__')[0]))});
  for(const id of ids){
    let best=null;
    for(const k of keys.slice().reverse()){
      const w=CAL[locate(k).wi],l=state.logs[k];if(w.deload||w.pause||(l.skip&&l.skip[id]))continue;
      const ms=mainSets(l,id);if(!ms)continue;
      const done=ms.filter(x=>x&&x.d&&num(x.w)!=null);if(!done.length)continue;
      done.forEach(x=>{const wt=num(x.w),r=num(x.r),e1=r&&wt>0?e1rm(wt,r,num(x.rpe)):null;
        if(!best||(e1||wt)>(best.e1||best.w))best={w:wt,r,e1,date:k,prog:PROG}});
      break;
    }
    if(best)lifts[id]=best;
  }
  const races=(prev.races||[]).slice();
  tenKTests().concat(fiveKTests()).forEach(x=>{if(!races.some(r=>r.date===x.key&&Math.abs(r.km-x.km)<.05))races.push({date:x.key,km:x.km,mins:x.mins})});
  return {lifts,races,from:PROG,saved:fmtKey(new Date())};
}
function saveCarry(){try{if(state.program)state.carry=buildCarry()}catch(err){}}
function carrySuggest(it,e){
  const C=state.carry&&state.carry.lifts;if(!C||it.noW)return null;
  let src=C[it.id],ratio=1,from=it.id;
  if(!src)for(const [k,r] of (CARRY_MAP[it.id]||[]))if(C[k]){src=C[k];ratio=r;from=k;break}
  if(!src||!isKey(src.date)||src.date>=e.key)return null;
  const [lo]=repRange(it,e.week),reps=it.noR?null:lo,rpe=weekRPE(e.week),rir=clamp(10-rpe,0,5);
  const days=Math.round((pk(e.key)-pk(src.date))/DAY_MS),f=days>56?.9:(days>21?.95:1);
  let w;
  if(!(src.w>0))w=0;
  else if(src.e1&&reps)w=src.e1*ratio*f/(1+(reps+rir)/30);
  else w=src.w*ratio*f;
  if(w>0)w=fitDown(it,floorTo(w,stepOf(it)));
  const P=PROGRAMS[src.prog];
  return {sets:Array.from({length:it.sets},()=>({w,r:reps,cap:null})),carry:true,
    why:`Starting point from your ${P?P.name:'previous'} plan: ${exName(from)} ${trim(src.w)}${src.r?' × '+src.r:''} on ${fmtShort(pk(src.date))}${from!==it.id?', converted to this exercise':''}${f<1?`, minus ${Math.round((1-f)*100)}% after ${Math.round(days/7)} weeks`:''}. Aimed at RPE ${rpe}; adjust if it feels off`};
}

/* ---------------- boot ---------------- */
let state=load();
rebuildPlan();
