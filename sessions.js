"use strict";
/* ============================================================
   sessions.js: what each day's session contains, and how long it takes (no DOM access)
   Session length: the planned length is estimated from the actual sets, reps and rest.
   Shorter options are always 10 and 20 minutes under it; the session is trimmed step by step
   (finishers, then accessories and rest, then sets) until it fits.
   ============================================================ */
const chk=(id,name,note)=>({check:true,id,name,note});
const chkM=(id,label,mm,note)=>({check:true,id,label,mm,name:label,note});
const ex=(id,name,sets,reps,o)=>Object.assign({id,name,sets,reps,rest:0,restLabel:'',inc:2.5,wl:'lb',eq:EX_EQ[id]||'other'},o||{});
const MIN_LEN={lift:20,run:15};

/* ---------- session length target ---------- */
function targetOf(e){const d=num(e.log.dur);return d>0?d:null}
function modeOf(e){return targetOf(e)?String(targetOf(e)):'full'}

/* ============================================================
   LIFT, CIRCUIT AND STRENGTH DAYS
   ============================================================ */
function rawLift(e,o){
  o=o||{};
  const {week,day,type}=e,dl=week.deload,N=EX_NAMES;
  const [S,R]=String(week.lifts||'4x5').split('x').map(Number);
  const ms=dl?3:S,a=n=>dl?2:n;
  const M=(id,name,sets,reps,x)=>ex(id,name,sets,reps,Object.assign({main:true},x||{}));
  const wu=t=>chkM('wu','Warm-Up',[6,4,3,3,3],t);
  const mob=t=>chkM('mob','Mobility',[4,2,2,2,2],t);
  let it=[];
  /* ---------- Hybrid (Trainer) ---------- */
  if(type==='LEGS'){
    it=[wu('2 min easy cardio, ankle rocks 10/side, bodyweight squats, then 2 sets of 3 box jumps (or squat jumps): crisp, low fatigue.'),
      M('squat',N.squat,ms,R,{rest:165,restLabel:'2.5–3 min',inc:5,warm:'squat',s30:3,cap:15}),
      ex('rdl',N.rdl,dl?2:3,'8',{rest:120,restLabel:'2 min',inc:5,warm:'rdl',s30:2,cap:15}),
      ex('split',N.split,dl?2:3,'8/leg',{group:'A',rest:75,restLabel:'60–90 s',inc:5,wl:'lb each',s30:2,cap:5})];
    if(!dl)it.push(ex('calf',N.calf,3,'10–15',{group:'A',rest:75,restLabel:'60–90 s',inc:5,drop:30,rng:[10,15],iso:true}));
    if(!dl)it.push(day.fin==='FARMER'
      ?ex('farmer',N.farmer,5,'30 m',{rest:60,restLabel:'as needed',inc:5,drop:40,wl:'lb each',noR:true,cap:10})
      :ex('sled',N.sled,6,'20 m',{rest:40,restLabel:'40 s',inc:5,drop:40,noR:true,cap:20}));
    it.push(mob('Couch stretch or hip flexor stretch + thoracic spine rotations.'));
  }else if(type==='LEGS_LIGHT'){
    const g={gen:true,bar:0,step:2.5,eq:'other'};
    it=[chkM('wu','Warm-Up',[4,3,3],'2 min easy cardio, ankle rocks, bodyweight squats, a few jumps.'),
      M('squat',N.light_squat,3,'5',Object.assign({rest:150,restLabel:'2–3 min',inc:5,warm:'squat',note:'Back squat, goblet squat, DB or KB squat: whatever you have. Work up to a clean RPE 6–7.'},g)),
      ex('rdl',N.light_rdl,2,'8',Object.assign({rest:120,restLabel:'2 min',inc:5,warm:'rdl',note:'RDL, DB or KB deadlift, single-leg RDL. Clean RPE 6–7.'},g)),
      ex('split',N.light_split,2,'8/leg',{rest:75,restLabel:'60–90 s',inc:5,wl:'lb each',gen:true,eq:'other',note:'Split squat, reverse lunge, step-up.'}),
      mob('Couch stretch or hip flexor stretch + thoracic spine rotations.')];
  }else if(type==='PUSH'){
    it=[wu('Shoulder CARs, band pull-aparts, light bench ramp, then 3×4 med-ball chest passes or scoop throws.'),
      M('bench',N.bench,ms,R,{rest:165,restLabel:'2.5–3 min',warm:'bench',s30:3,cap:10}),
      ex('ohp',N.ohp,a(3),'8',{rest:120,restLabel:'2 min',wl:'lb each',warm:'ohp',s30:2,cap:5}),
      ex('incline',N.incline,a(3),'10',{group:'A',rest:70,restLabel:'60–75 s',wl:'lb each',s30:2,cap:5}),
      ex('lat',N.lat,a(3),'12–20',{group:'A',rest:70,restLabel:'60–75 s',wl:'lb each',drop:30,rng:[12,20],iso:true}),
      ex('tri',N.tri,a(2),'10–15',{group:'B',rest:60,restLabel:'60 s',drop:40,rng:[10,15],iso:true,note:'Add a third set if you are ahead of the clock.'}),
      ex('face',N.face,a(2),'12–20',{group:'B',rest:60,restLabel:'60 s',drop:40,rng:[12,20],iso:true}),
      mob('Hip flexors + thoracic spine.')];
  }else if(type==='PULL'){
    it=[wu('Shoulder CARs, scapular pull-ups, band pull-aparts, light pull-up ramp.'),
      M('pullups',N.pullups,ms,R,{rest:150,restLabel:'2.5 min',wl:'added lb',warm:'pull',s30:3,cap:5,note:'Enter 0 for bodyweight.'}),
      ex('row',N.row,a(3),'8',{rest:120,restLabel:'2 min',warm:'row',s30:2,cap:10}),
      ex('cable',N.cable,a(3),'10',{group:'A',rest:70,restLabel:'60–75 s',s30:2,cap:10}),
      ex('rdelt',N.rdelt,a(3),'12–20',{group:'A',rest:70,restLabel:'60–75 s',drop:30,rng:[12,20],iso:true}),
      ex('curl',N.curl,a(2),'8–12',{group:'B',rest:60,restLabel:'60 s',wl:'lb each',drop:40,rng:[8,12],iso:true}),
      ex('knee',N.knee,a(2),'10',{group:'B',rest:60,restLabel:'60 s',noW:true,drop:40}),
      ex('pallof',N.pallof,a(2),'10–15/side',{rest:30,drop:40,rng:[10,15],iso:true}),
      mob('Hip flexors + thoracic spine.')];
  }else if(type==='LIFT2'){
    it=[chkM('wu','Warm-Up',[4,3,3],'Easy cardio, a couple of ramp sets.'),
      ex('l2_squat',N.l2_squat,3,'5',{rest:105,restLabel:'90 s–2 min',inc:5,l2:'squat',pct:.7,gen:true,s30:2,note:'Back squat, goblet, DB or KB squat. RPE 6, never grindy. 3 sets if fresh, 2 if not.'}),
      ex('l2_bench',N.l2_bench,3,'5',{rest:105,restLabel:'90 s–2 min',l2:'bench',pct:.7,s30:2,note:'RPE 6, never grindy.'}),
      ex('l2_pull',N.l2_pull,3,'5',{rest:105,restLabel:'90 s–2 min',wl:'added lb',s30:2}),
      week.n<3
        ?ex('l2_ham',N.l2_ham,2,'10',{noW:true,rest:60,note:'2–3 min at the end.'})
        :ex('l2_nordic',N.l2_nordic,2,'3–5 → build to 6',{noW:true,rest:90,rng:[3,6],note:'Band or hands for assistance. Stop when form fails.'})];
  }
  /* ---------- Lift Heavy ---------- */
  else if(type==='LWR_A'){
    it=[wu('3 min bike or row, leg swings, bodyweight squats, glute bridges, 2 sets of 3 box jumps.'),
      M('squat',N.squat,ms,R,{rest:180,restLabel:'3 min',inc:5,warm:'squat',s30:3,cap:15}),
      ex('rdl',N.rdl,a(3),'6',{rest:150,restLabel:'2–2.5 min',inc:5,warm:'rdl',s30:2,cap:15}),
      ex('split',N.split,a(3),'8/leg',{group:'A',rest:75,restLabel:'60–90 s',inc:5,wl:'lb each',s30:2,cap:5}),
      ex('calf',N.calf,a(3),'10–15',{group:'A',rest:75,restLabel:'60–90 s',inc:5,drop:30,rng:[10,15],iso:true}),
      ex('knee',N.knee,2,'10',{rest:45,restLabel:'45 s',noW:true,drop:40})];
    it.push(mob('Couch stretch, adductor rock-backs, thoracic spine rotations.'));
  }else if(type==='UPR_A'){
    it=[wu('Shoulder CARs, band pull-aparts, scapular pull-ups, light bench ramp.'),
      M('bench',N.bench,ms,R,{rest:180,restLabel:'3 min',warm:'bench',s30:3,cap:10}),
      ex('pullups',N.pullups,a(3),'5',{rest:120,restLabel:'2 min',wl:'added lb',warm:'pull',s30:2,cap:5,note:'Enter 0 for bodyweight. Weight goes up once every set hits 5 clean.'}),
      ex('incline',N.incline,a(3),'8–10',{group:'A',rest:60,restLabel:'60 s',wl:'lb each',rng:[8,10],s30:2,cap:5}),
      ex('face',N.face,a(3),'12–20',{group:'A',rest:60,restLabel:'60 s',drop:30,rng:[12,20],iso:true}),
      ex('tri',N.tri,2,'10–15',{group:'B',rest:45,restLabel:'45 s',drop:40,rng:[10,15],iso:true}),
      ex('curl',N.curl,2,'8–12',{group:'B',rest:45,restLabel:'45 s',wl:'lb each',drop:40,rng:[8,12],iso:true}),
      mob('Doorway pec stretch, lat stretch, thoracic spine open-books.')];
  }else if(type==='LWR_B'){
    it=[wu('3 min bike or row, hip hinge drill, glute bridges, 2 sets of 3 broad jumps.'),
      M('dl',N.dl,dl?2:Math.max(3,S-1),R,{rest:180,restLabel:'3 min',inc:5,warm:'dl',s30:3,cap:20,note:'Reset every rep. Trap bar is fine: use the same bar every week.'}),
      ex('psquat',N.psquat,a(3),'4',{rest:150,restLabel:'2–2.5 min',inc:5,s30:2,cap:10,note:'2 s pause at the bottom. About 75–80% of Monday\'s squat working weight.'}),
      ex('thrust',N.thrust,a(3),'8',{group:'A',rest:75,restLabel:'60–90 s',inc:5,s30:2,cap:15}),
      ex('lcurl',N.lcurl,a(3),'10–12',{group:'A',rest:75,restLabel:'60–90 s',inc:5,drop:30,rng:[10,12],iso:true})];
    if(day.fin==='SLED'&&!dl)it.push(ex('sled',N.sled,5,'20 m',{rest:60,restLabel:'60 s',inc:5,drop:40,noR:true,cap:20,note:'Conditioning finisher: hard pushes, full minute between.'}));
    it.push(mob('Hip flexors, hamstrings, thoracic spine.'));
  }else if(type==='UPR_B'){
    it=[wu('Shoulder CARs, band pull-aparts, light press ramp, 2×3 med-ball overhead throws.'),
      M('press',N.press,ms,R,{rest:165,restLabel:'2.5–3 min',inc:5,warm:'press',s30:3,cap:10}),
      ex('row',N.row,a(3),'8',{rest:120,restLabel:'2 min',warm:'row',s30:2,cap:10}),
      ex('cgbench',N.cgbench,a(3),'6',{group:'A',rest:75,restLabel:'75 s',inc:5,s30:2,cap:10}),
      ex('cable',N.cable,a(3),'10',{group:'A',rest:75,restLabel:'75 s',s30:2,cap:10}),
      ex('lat',N.lat,2,'12–20',{group:'B',rest:45,restLabel:'45 s',wl:'lb each',drop:40,rng:[12,20],iso:true}),
      ex('rdelt',N.rdelt,2,'12–20',{group:'B',rest:45,restLabel:'45 s',drop:40,rng:[12,20],iso:true}),
      mob('Lat stretch, thoracic spine open-books, wrist and forearm stretch.')];
  }
  /* ---------- Run Fast ---------- */
  else if(type==='STR_A'){
    it=[chkM('wu','Warm-Up',[5,4,3,3,3],'3 min easy jog or bike, leg swings, ankle rocks, 2×10 pogo hops, bodyweight squats.'),
      M('squat',N.squat,ms,R,{rest:150,restLabel:'2–2.5 min',inc:5,warm:'squat',s30:2,cap:15,note:'Heavy and crisp, 2–3 reps in the tank. Strength, not fatigue.'}),
      ex('rdl',N.rdl,a(2),'6',{rest:120,restLabel:'2 min',inc:5,warm:'rdl',s30:2,cap:15}),
      ex('split',N.split,a(2),'8/leg',{group:'A',rest:60,restLabel:'60 s',inc:5,wl:'lb each',cap:5,drop:30}),
      ex('scalf',N.scalf,a(3),'12–15',{group:'A',rest:60,restLabel:'60 s',inc:5,rng:[12,15],iso:true,note:'Slow down, pause at the bottom. Soleus strength protects calves and Achilles.'}),
      ex('copen',N.copen,a(2),'20 s/side',{rest:45,restLabel:'45 s',noW:true,noR:true,drop:40,note:'Bent-knee version first. Groin and hip strength for running.'}),
      chkM('mob','Mobility',[3,2,2,2,2],'Hip flexors, calves, thoracic spine.')];
  }else if(type==='STR_B'){
    it=[chkM('wu','Warm-Up',[4,3,3,3,3],'Easy 3 min, band pull-aparts, glute bridges, scapular pull-ups.'),
      ex('stepup',N.stepup,a(3),'8/leg',{rest:75,restLabel:'60–90 s',inc:5,wl:'lb each',s30:2,cap:5,note:'Knee-height box. Drive through the whole foot; don\'t push off the back leg.'}),
      ex('pullups',N.pullups,a(3),'6–8',{rest:90,restLabel:'90 s',wl:'added lb',rng:[6,8],s30:2,cap:5,note:'Enter 0 for bodyweight.'}),
      ex('dbpress',N.dbpress,a(3),'8–10',{group:'A',rest:60,restLabel:'60 s',wl:'lb each',rng:[8,10],cap:5,s30:2}),
      ex('l2_nordic',N.l2_nordic,2,'3–5 → build to 6',{group:'A',rest:60,restLabel:'60 s',noW:true,rng:[3,6],note:'Band or hands for assistance. Stop when form fails.'}),
      ex('pallof',N.pallof,a(2),'10–15/side',{rest:30,drop:40,rng:[10,15],iso:true}),
      chkM('mob','Mobility',[3,2,2,2,2],'Hips, hamstrings, calves.')];
  }
  /* ---------- HYROX ---------- */
  else if(type==='LOWER'){
    it=[wu('2 min easy bike or row, ankle rocks 10/side, 10 bodyweight box squats, 10 glute bridges.'),
      M('boxsq',N.boxsq,ms,R,{rest:165,restLabel:'2.5–3 min',inc:5,cap:15,warm:'boxsq',s30:3,note:'Box at or just below parallel. Sit back, touch, stay tight, drive up.'}),
      ex('rdl',N.rdl,a(3),'8',{rest:120,restLabel:'2 min',inc:5,cap:15,warm:'rdl',s30:2}),
      ex('lunge',N.lunge,a(3),'10–12/leg',{group:'A',rest:75,restLabel:'60–90 s',cap:5,wl:'lb each',s30:2}),
      ex('legcurl',N.legcurl,a(3),'10–12',{group:'A',rest:75,restLabel:'60–90 s',inc:5,cap:10,drop:30}),
      ex('calf','Standing Calf Raise',a(3),'12–15',{group:'B',rest:60,restLabel:'60 s',inc:5,cap:10,drop:40}),
      ex('plank',N.plank,a(3),'45 s',{group:'B',rest:60,restLabel:'60 s',noW:true,noR:true,drop:40}),
      mob('Couch stretch or hip flexor stretch, hamstring stretch, thoracic spine rotations.')];
  }else if(type==='UPPER'){
    it=[wu('Shoulder CARs, band pull-aparts ×15, scapular pull-ups ×8, light bench ramp.'),
      M('bench',N.bench,ms,R,{rest:165,restLabel:'2.5–3 min',cap:10,warm:'bench',s30:3}),
      ex('pullups','Pull-Ups',a(3),'8–10',{rest:120,restLabel:'2 min',wl:'added lb',cap:5,s30:2,note:"Enter 0 for bodyweight. Can't get 8 yet? Use a band and note it."}),
      ex('cablerow',N.cablerow,a(3),'8–10',{group:'A',rest:75,restLabel:'60–90 s',cap:10,s30:2}),
      ex('ohp','Seated DB Shoulder Press',a(3),'8–10',{group:'A',rest:75,restLabel:'60–90 s',eq:'db',cap:5,wl:'lb each',drop:30}),
      ex('tri',N.tri,a(3),'10–12',{rest:60,restLabel:'60 s',cap:10,drop:40})];
    if(!dl)it.push(ex('farmer',"Farmer's Carry",4,'40 m',{rest:60,restLabel:'60 s',eq:'db',cap:10,station:'farm',wl:'lb each',noR:true,drop:40,note:'Heavy. Tall posture. Tap a carry done only if it was unbroken. Load goes up after two clean weeks at the same weight.'}));
    it.push(mob('Doorway pec stretch, lat stretch, thoracic spine open-books.'));
  }else if(type==='HYROX'){
    const c=hxCfg(e,o.L||0),rd=c.rd,rest=c.rest;
    const rl=rest>=120?`${trim(rest/60)} min`:`${rest} s`;
    const st=(id,name,reps,x)=>ex(id,name,rd,reps,Object.assign({group:'C',rest:0,restLabel:''},x||{}));
    const run=(i,m)=>st('hx_run'+(i+1),`Run ${m} m`,`${m} m`,{noW:true,noR:true,run:true,
      note:i===0?'Steady, about tempo effort or a bit easier. Settle your breathing on the way into the next station.':'Run straight into the next station. Same steady effort.'});
    const S=[];
    if(c.runs[0])S.push(run(0,c.runs[0]));
    S.push(st('hx_ski','SkiErg','500 m',{noW:true,noR:true}));
    S.push(st('hx_push','Sled Push','20 m',{noR:true,inc:10,wl:'added lb',cap:20,station:'push',note:'Log the load added to the sled. Tap done only if the push had no stops.'}));
    S.push(st('hx_pull','Sled Pull','20 m',{noR:true,inc:10,wl:'added lb',cap:20,station:'pull',note:'Sit low, hand over hand. Tap done only if it had no stops.'}));
    if(c.bbj)S.push(st('hx_bbj','Burpee Broad Jumps',String(c.bbj),{noW:true,note:'Chest to the floor, then jump forward with both feet. Smooth and steady. Log reps completed.'}));
    if(c.runs[1])S.push(run(1,c.runs[1]));
    S.push(st('hx_row','Row','500 m',{noW:true,noR:true}));
    S.push(st('hx_farm',"Farmer's Carry",'40 m',{noR:true,eq:'db',cap:10,station:'farm',wl:'lb each',note:'Tap done only if it was unbroken.'}));
    S.push(st('hx_lunge','Sandbag Walking Lunges','20',{inc:5,cap:10,station:'bag',note:'20 total steps, bag on the shoulders.'}));
    S.push(st('hx_wb','Wall Balls','20',{noW:true,rest,restLabel:rl,note:wbNote()+' Break into sets as needed; log reps completed. Last station: the rest timer after this one is your round rest.'}));
    const wf=(c.L===0&&!week.deload&&!o.core)?weakFocus():null;
    const extra=wf?[Object.assign(chk('weak',`Weak-Station Work: ${wf.name}`,`${WEAK_RX[wf.id]}. After the circuit, before mobility. ${wf.auto?'Picked from your race-clock splits (Progress → Stations).':'Chosen in Settings.'}`),{mins:6})]:[];
    it=[chkM('wu','Warm-Up',[8,6,5,5,5],'5 min easy row or SkiErg, leg swings, 10 air squats, 10 walking lunges, one light practice sled push and pull.')]
      .concat(S,extra,[mob('Hip flexors, calves, thoracic spine.')]);
  }
  return it;
}
function wbNote(){const b=num(state.settings.rw.wb);return b!=null?`Ball: ${trim(b)} lb (your race setting).`:'Use your race-division ball weight (set it in Settings → Equipment).'}

/* ---------- Jump High: add the jump and tendon blocks to the right days ---------- */
function jumpBlock(e){
  if(isHX()||!JUMP_DAYS[PROG]||!jumpOn(e.key))return null;
  const jd=JUMP_DAYS[PROG],w=e.week,t=e.type;
  if(w.pause)return null;
  const slot=t===jd.J1?'J1':(t===jd.J2?'J2':null);if(!slot)return null;
  const ph=jumpPhase(w),dl=!!w.deload;
  const hasJ2=w.days.some(d=>d.t===jd.J2);
  const mk=x=>Object.assign({},x,{noW:!x.loaded,noR:true,jump:true,eq:'other',wl:'lb',
    sets:dl?Math.max(1,Math.ceil(x.sets/2)):x.sets,rest:x.rest||45,restLabel:x.rest>=60?`${x.rest} s+, full rest`:'30–45 s',noProg:!!x.loaded});
  let J=JUMP[ph][slot].map(mk);
  const test=w.test&&(slot==='J2'||!hasJ2);
  if(test)J=[Object.assign({},VJ_TEST,{jump:true,eq:'other',rest:60,restLabel:'full rest',noProg:true})].concat(J.filter(x=>!['j_cmj','j_apprmax','j_appr','j_appr3'].includes(x.id)));
  const contacts=J.reduce((s,x)=>s+(x.c||0)*x.sets,0);
  if(J.length)J[0]=Object.assign({},J[0],{head:`Jump Block · about ${contacts} foot contacts${dl?' (deload: half volume)':''}. Fresh legs, max intent, stop if landings get sloppy.`});
  let T=[];
  if(slot==='J2'||!hasJ2){T=JUMP[ph].T.map(x=>Object.assign({},x,{noW:true,noR:true,tendon:true,rest:60,restLabel:'60 s',sets:dl?Math.max(1,x.sets-1):x.sets}));
    if(T.length)T[0]=Object.assign({},T[0],{head:'Tendon Block · knees and Achilles. Slow, controlled, pain under 3/10.'})}
  return {J,T};
}
function injectJump(items,e){
  const b=jumpBlock(e);if(!b)return items;
  const jd=JUMP_DAYS[PROG],rp=JUMP_REPLACE[PROG]||{},slot=e.type===jd.J1?'J1':'J2';
  const gone=(rp[slot]||[]).concat(slot==='J1'&&b.T.length?(rp.J1T||[]):[]);
  const out=items.filter(x=>!gone.includes(x.id));
  const wi=out.findIndex(x=>x.check&&x.id==='wu');
  out.splice(wi+1,0,...b.J);
  const mi=out.map(x=>x.check&&x.id==='mob').lastIndexOf(true);
  if(mi>=0)out.splice(mi,0,...b.T);else out.push(...b.T);
  return out;
}

/* ---------- trimming a session to a shorter length ----------
   Small steps, in this order, until the estimate fits: shorter warm-up and mobility → drop finishers →
   shorter main-lift rest → shorter accessory rest → drop optional accessories → fewer accessory sets →
   fewer jump sets → shortest rest and warm-up ramps → drop tendon work → one less main-lift set →
   fewer accessory sets → drop accessories (one always stays). Main lifts are never dropped. */
function trimOps(items){
  const ops=[],ids=f=>items.filter(f).map(x=>x.id).reverse();
  const acc=x=>!x.check&&!x.main&&!x.jump&&!x.tendon&&x.group!=='C';
  ops.push(['drop','weak']);ops.push(['chk',1]);
  ids(x=>x.drop===40).forEach(id=>ops.push(['drop',id]));
  ops.push(['mainRest',135]);ops.push(['accRest',60]);
  ids(x=>x.drop===30).forEach(id=>ops.push(['drop',id]));
  ids(x=>acc(x)&&x.s30!=null).forEach(id=>ops.push(['s30',id]));
  ops.push(['jumpSets']);
  ops.push(['mainRest',105]);ops.push(['ramp']);ops.push(['chk',2]);ops.push(['accRest',45]);
  ids(x=>x.tendon).forEach(id=>ops.push(['drop',id]));
  ids(x=>x.main).forEach(id=>ops.push(['sets-',id]));
  ids(acc).forEach(id=>ops.push(['sets-',id]));
  ids(acc).slice(0,-1).forEach(id=>ops.push(['drop',id]));
  return ops;
}
function applyOp(it,op){
  const [k,v]=op;
  if(k==='drop')return it.filter(x=>x.id!==v);
  it.forEach(x=>{
    if(k==='chk'&&x.check&&x.mm)setChk(x,v);
    else if(k==='mainRest'&&x.main&&x.rest>v){x.rest=v;x.restLabel=v>=135?'2–2.5 min':'90 s–2 min'}
    else if(k==='accRest'&&!x.check&&!x.main&&!x.jump&&!x.tendon&&x.group!=='C'&&x.rest>v){x.rest=v;x.restLabel=v+' s'}
    else if(k==='s30'&&x.id===v)x.sets=Math.min(x.sets,x.s30);
    else if(k==='jumpSets'&&x.jump)x.sets=Math.max(1,x.sets-1);
    else if(k==='ramp')x.lvl=2;
    else if(k==='sets-'&&x.id===v)x.sets=Math.max(x.main?2:1,x.sets-1);
  });
  return it;
}
function setChk(x,l){x.mins=x.mm[Math.min(l,x.mm.length-1)];x.name=`${x.label} (${x.mins} min)`}
/* Full-length strength sessions are capped at 60 min with gentle steps only (runs and HYROX circuits are never capped): shorter warm-up and mobility, finishers,
   slightly shorter accessory rest, then optional accessories. Main lifts and their rest are never touched. */
const FULL_CAP=60;
function fitItems(raw,e,T){
  let it=raw.map(x=>{const y=Object.assign({},x,{lvl:0});if(y.check&&y.mm)setChk(y,0);return y});
  let n=0;
  if(T!=null){const ops=trimOps(it);while(estItems(it,e)>T+1&&n<ops.length)it=applyOp(it,ops[n++])}
  else if(e.type!=='HYROX'){const ops=trimOps(it).filter(o=>(o[0]==='chk'&&o[1]===1)||(o[0]==='accRest'&&o[1]===60)||(o[0]==='drop'&&(o[1]==='weak'||[40,30].includes((it.find(x=>x.id===o[1])||{}).drop))));
    let m=0;while(estItems(it,e)>FULL_CAP+1&&m<ops.length)it=applyOp(it,ops[m++]);it.capped=m}
  it.steps=n;return it;
}
/* ---------- time estimate ---------- */
function workSec(it){
  const r=String(it.reps||'');
  let m=r.match(/(\d+(?:\.\d+)?)\s*s\b/);
  if(m)return Number(m[1])*(/side/.test(r)?2:1);
  m=r.match(/(\d+(?:\.\d+)?)\s*min\b/);if(m)return Number(m[1])*60;
  if(/\d\s*m$/.test(r))return 35;
  if(it.jump)return 20;
  const reps=(r.match(/\d+/g)||['8']).map(Number).slice(0,2),n=Math.max(...reps);
  let s=Math.min(70,15+n*3.5);if(/leg|side/.test(r))s*=1.7;if(it.main)s=Math.max(s,40);
  return s;
}
function rampRows(it,e){
  if(!it.warm)return 0;
  if(it.warm==='pull')return 2;
  const c=RAMPS[it.warm];if(!c||!c.ramp)return 0;
  let n=c.ramp.length+(c.top&&!e.week.deload&&/9/.test(e.week.rpe)?1:0);
  if((it.lvl||0)>=2)n=Math.min(n,2);
  return n;
}
function circuitSec(g){
  const rd=g[0].sets;let per=0;
  g.forEach(it=>{
    if(it.run){per+=(parseFloat(it.reps)||400)/1000*330;return}
    const s=STATIONS.find(x=>x.id===it.id);per+=(s?s.est*60*(it.id==='hx_bbj'?(parseFloat(it.reps)||10)/10:1):60)+15;
  });
  const rest=g[g.length-1].rest||0;
  return rd*per+(rd-1)*rest+60;
}
function estItems(items,e){
  let s=0,i=0;
  while(i<items.length){
    const it=items[i];
    if(it.check){s+=(it.mins!=null?it.mins:2)*60;i++;continue}
    if(it.group){
      const g=[];while(i<items.length&&items[i].group===it.group){g.push(items[i]);i++}
      if(it.group==='C'){s+=circuitSec(g);continue}
      const rounds=Math.max(...g.map(x=>x.sets));let per=0;
      g.forEach(x=>{per+=workSec(x)+(x.rest||45)});
      s+=rounds*per-(g[g.length-1].rest||45)+60*g.length+g.reduce((a,x)=>a+rampRows(x,e)*60,0);continue;
    }
    const rest=it.rest||45;
    s+=it.sets*workSec(it)+(it.sets-1)*rest+rampRows(it,e)*60+60;i++;
  }
  return s/60;
}
/* Lift-type session: builds the full session, then trims it to the chosen length */
function buildLift(e,o){
  o=o||{};
  if(TYPES[e.type].kind!=='lift')return [];
  const T=o.full?null:(o.T!==undefined?o.T:targetOf(e));
  const ck=`L|${e.key}|${e.type}|${T}|${o.core?1:0}|${o.noAlt?1:0}`;
  if(_bc[ck])return _bc[ck];
  let items=null,hxL=0;
  for(const Lv of (e.type==='HYROX'&&T!=null?[0,1,2,3]:[0])){
    items=fitItems(injectJump(rawLift(e,{L:Lv,core:o.core}),e),e,T);hxL=Lv;
    if(T==null||estItems(items,e)<=T+1)break;
  }
  const steps=items.steps;
  if(!o.noAlt)items=useAlts(items,e);
  items.steps=steps;items.hxL=hxL;
  return _bc[ck]=items;
}
function liftMins(e,o){const it=buildLift(e,Object.assign({noAlt:true},o||{}));return estItems(it,e)}

/* ---------- mobility day ---------- */
function buildMob(){
  return [chk('ankle','Ankle Rocks','2×10/side'),chk('9090','90/90 Hip Transitions','2×6/side'),
    chk('couch','Couch Stretch','2 min/side'),chk('tspine','Thoracic Spine Open-Books','2×8/side'),
    chk('cars','Shoulder CARs','2×5/side'),
    chk('hipstab','Hip Stability','Side plank 2×30 s/side + Copenhagen plank 2×15–20 s/side (bent-knee version first)'),
    chk('walk','Walk 20–30 min (Optional)','Only if you feel like it.')];
}

/* ============================================================
   HYROX CIRCUIT
   Levels: 0 = full; 1 = 2 rounds, at most one 200 m run; 2 = also 45 s round rest, no burpee broad jumps; 3 = no runs
   ============================================================ */
function hxCfg(e,L){
  const {week,day}=e,dl=week.deload,swapped=e.log.type&&e.log.type!==day.t;
  let rd=(!swapped&&day.rd)||(dl?2:3),rest=(!swapped&&day.rest)||(dl?180:150);
  let runs=hxRuns(week),bbj=hxBBJ(week);
  L=L||0;
  if(L>=1){rd=2;runs=runs.length?[Math.min(runs[0],200)]:[]}
  if(L>=2){rest=45;bbj=0}
  if(L>=3)runs=[];
  return {rd,rest,runs,bbj,L};
}

/* ============================================================
   RUN DAYS
   ============================================================ */
function buildRun(e,o){
  o=o||{};
  const T=o.full?null:(o.T!==undefined?o.T:targetOf(e));
  const ck=`R|${e.key}|${e.type}|${T}|${e.log.cardio||''}`;
  if(_bc[ck])return _bc[ck];
  const r=isHX()?hxRun(e,T):trRun(e,T);
  return _bc[ck]=(TYPES[e.type].kind==='run'?altRun(e,r):r);
}
const fmtMin=m=>m<1?`${Math.round(m*60)} s`:`${trim(m)} min`;
function trRun(e,T){
  const {week,day,type}=e,n=week.n,dl=week.deload;
  const swapped=e.log.type&&e.log.type!==day.t;
  const own=k=>(!swapped&&day[k]!=null&&day[k]!=='')?day[k]:null;
  const planned=String(own('min')||DEFMIN[type]||'');
  const cut=T!=null;
  const G=typeof runGuard==='function'?runGuard(e):null;   // v1.2 progression checks (Hybrid, Run Fast): runs.js
  let title='',lines=[],items=[],mins=TYPES[type]?TYPES[type].mins:0;
  if(['Z2','Z2C','EASY','LONG'].includes(type)){
    const def={Z2:45,Z2C:35,EASY:35,LONG:50}[type];let p=parseInt(planned)||def,pl=planned;
    if(G&&G.size.kind==='easy'&&G.size.min!==p){p=G.size.min;pl=String(p)}
    const short=cut&&T<p;
    mins=short?T:p;
    const mm=short?String(T):pl.replace('-','–');
    if(type==='Z2'){
      title=`Zone 2 · ${mm} min`;
      lines=['Conversational pace: you can speak full sentences (roughly 60–70% max HR, but the talk test wins).','Dark or icy morning: treadmill is the default fallback.'];
      const strides=PROG==='hybrid'?(n>=2||swapped):(!!own('strides')||swapped);
      if(strides&&mins>=20)items.push(chk('strides',`Finish With ${dl?'4':'4–6'} Strides`,'15 s fast and relaxed (not a sprint), 45 s walk back. The listed duration includes the strides.'));
    }else if(type==='Z2C'){
      title=`Zone 2 Cardio · ${mm} min`;
      lines=['Run, bike, rower or incline walk at a conversational effort (RPE 3–4): full sentences the whole time.','Before a lower-body day, the bike or rower spares your legs.'];
    }else if(type==='EASY'){
      title=`Easy Run · ${mm} min`;
      lines=[week.pause?'Optional. Easy effort only, and only if you feel well.':(day.opt&&!swapped?'Optional recovery run. Very easy. Skip it if your legs are heavy.':'Easy Zone 2 effort. No intervals, no strides.')];
    }else{
      title=`Long Run · ${mm} min`;
      lines=['Easy effort, same as Zone 2. No strides.'];
      if(mins>=75)lines.push('Over 75 min: take water and about 30–60 g of carbohydrate per hour (a gel or chews).');
    }
  }else if(type==='QA'){
    const gq=G&&G.size.kind==='qa'?G.size:null;
    const k0=gq?gq.k:(Number(own('k'))||4),w=gq?gq.w:(Number(own('w'))||4),r=gq?gq.r:(Number(own('r'))||3),eff=own('eff')||'I';
    let k=k0,warm=10,cd=5;
    const tot=()=>warm+k*w+(k-1)*r+cd;
    if(cut){const steps=[()=>warm>8&&(warm=8),()=>k>3&&k--,()=>warm>5&&(warm=5),()=>cd>4&&(cd=4),()=>k>2&&k--];
      let g=0;while(tot()>T+1&&g++<20){if(!steps.some(f=>f()))break}}
    mins=Math.round(tot());
    if(PROG==='hybrid'){
      title=`Quality A · ${k}×${fmtMin(w)} Hard`;
      lines=[n===3&&!swapped?'First time: hold RPE 8 and do not chase pace.':'Hard = RPE 8–9, about 5K effort (88–95% max HR by the end of each rep).'];
    }else{
      title=`Intervals · ${k}×${fmtMin(w)} ${eff==='R'?'@ 10K Effort':'Hard'}`;
      lines=[eff==='R'?'Strong but controlled: RPE 7–8, about 10K race effort. Even pacing.':'Hard: RPE 8–9, about 3–5K race effort. Even reps: the last as strong as the first.'];
    }
    items=[chk('qa_wu',`${warm} min Easy Warm-Up`,''),ex('qa_int','Hard Intervals',k,fmtMin(w),{rest:r*60,restLabel:`${trim(r)} min easy jog`,noW:true,noR:true}),chk('qa_cd',`${cd} min Cooldown`,'')];
  }else if(type==='QB'){
    const gb=G&&G.size.kind==='qb'?G.size:null;
    const reps=gb?gb.reps:(Number(own('reps'))||0);
    let warm=10,cd=5;
    if(reps){
      let k=reps,m=gb?gb.min:(Number(own('min'))||8);const rec=gb?gb.rec:(Number(own('rec'))||2);
      const tot=()=>warm+k*m+(k-1)*rec+cd;
      if(cut){let g=0;while(tot()>T+1&&g++<30){if(warm>5)warm=5;else if(k>2)k--;else if(m>5)m--;else break}}
      mins=Math.round(tot());
      title=`Threshold · ${k}×${m} min`;
      lines=['Threshold = RPE 7: comfortably hard, roughly the pace you could hold for an hour. Short phrases only.','Even pace across the reps. Easy jog between.'];
      items=[chk('qb_wu',`${warm} min Easy Warm-Up`,''),ex('qb_int','Threshold Reps',k,`${m} min`,{rest:rec*60,restLabel:`${trim(rec)} min easy jog`,noW:true,noR:true}),chk('qb_cd',`${cd} min Cooldown`,'')];
    }else{
      let t=gb?gb.min:(Number(own('min'))||15);
      if(cut&&warm+t+cd>T+1){warm=5;if(warm+t+cd>T+1)t=Math.max(10,T-warm-cd)}
      mins=warm+t+cd;
      title=PROG==='hybrid'?`Quality B · ${t} min Tempo`:`Threshold · ${t} min Tempo`;
      lines=[PROG==='hybrid'?'Tempo at RPE 7: 10K pace or slightly slower.':'Tempo = RPE 7: comfortably hard, roughly the pace you could hold for an hour. Short phrases only.'];
      items=[chk('qb_wu',`${warm} min Easy Warm-Up`,''),chk('qb_t',`${t} min Tempo @ RPE 7`,PROG==='hybrid'?'10K pace or slightly slower.':'Even pace. Don\'t start fast.'),chk('qb_cd',`${cd} min Cooldown`,'')];
    }
  }else if(type==='TEST10K'){
    title='10K';mins=60;
    if(PROG==='hybrid')lines=[n===15?'Optional. Easy to steady effort. Compare to your Week 12 time.':(n===12?'Time trial: strong, steady effort.':'Easy to steady effort. Do not race it.'),'Not home? Swap to Lift 2 or the bodyweight circuit using Modify Session.'];
    else lines=['Time trial: 10 min easy warm-up with 4 strides, then 10K at a strong, even effort. Start a little conservative and finish hard.','Same course or treadmill setting each time so results compare.'];
  }else if(type==='TEST5K'){
    title='5K Time Trial';mins=45;
    lines=['10 min easy warm-up with a few strides, then the 5K, then 10 min easy cooldown.','Strong, even effort: start a little conservative, finish hard. Same course each time.'];
  }
  if(G){const pl=paceLine(e);if(pl)lines.push(pl)}
  return {title,lines,items,mins};
}
/* HYROX runs (HYROX 2.0), with pace targets from your 5K */
const MI_KM=1.609344;
function fiveK(){
  const ks=sortedKeys().filter(k=>entry(k).type==='TEST5K');
  for(let i=ks.length-1;i>=0;i--){const r=state.logs[ks[i]].run||{};let d=parseDur(r.dur);const x=num(r.dist);
    if(d!=null&&x){const km=(r.u||state.settings.units)==='km'?x:x*MI_KM;if(km>=4&&km<=6)d=d*5/km}
    if(d!=null&&d>=10&&d<=90)return {min:d,src:`your ${fmtShort(pk(ks[i]))} 5K test`}}
  const cr=((state.carry||{}).races||[]).slice().sort((x,y)=>x.date<y.date?-1:1).pop();
  if(cr){const m=riegel(cr.mins,cr.km,5);if(m>=10&&m<=90)return {min:m,src:`your ${fmtShort(pk(cr.date))} result from your previous plan`}}
  const s=parseDur(state.settings.best5k);if(s!=null&&s>=10&&s<=90)return {min:s,src:'the 5K time in Settings'};
  return null;
}
function paces(){
  const f=fiveK();if(!f)return null;
  const u=state.settings.units,mi=u==='mi',per=mi?f.min/3.10686:f.min/5;
  const add=s=>per+(mi?s:s*0.62137)/60;
  return {src:f.src,u,five:f.min,rep:per,rep800:f.min/5*0.8,tempo:[add(20),add(35)],easy:[add(75),add(135)]};
}
function distIn(r){const x=num(r&&r.dist);if(x==null)return null;const u=state.settings.units,ru=r.u;
  if(!ru||ru===u)return x;return u==='km'?x*MI_KM:x/MI_KM}
function distTxt(mi){
  if(state.settings.units!=='km')return `${typeof mi==='number'?trim(mi):mi} mi`;
  return String(mi).split(/[–-]/).map(v=>trim(Math.max(.5,Math.round(Number(v)*MI_KM*2)/2))).join('–')+' km';
}
const NOPACE='Log a 5K test, or add your best recent 5K in Settings → Plan, to get pace targets.';
function hxRun(e,T){
  const {week,day,type}=e,n=week.n,dl=week.deload;
  const swapped=e.log.type&&e.log.type!==day.t;
  const own=k=>(!swapped&&day[k]!=null)?day[k]:null;
  const planned=String(own('min')||(HX_DEFMIN[type]||''));
  const P=paces(),u=state.settings.units,cut=T!=null;
  const easyLine=P?`Rough guide: ${fmtPace(P.easy[0])}–${fmtPace(P.easy[1])}/${u} or slower (from ${P.src}). The talk test beats the watch.`:NOPACE;
  let title='',lines=[],items=[],mins=TYPES[type]?TYPES[type].mins:0;
  if(type==='Z2'||type==='EASY'){
    const p=parseInt(planned)||(type==='Z2'?45:30),short=cut&&T<p;
    mins=short?T:p;const mm=short?String(T):planned.replace('-','–');
    if(type==='Z2'){
      title=`Aerobic Run · ${mm} min`;const mi=own('mi');
      lines=['Conversational pace: you can speak in full sentences. Avoid racing it.',easyLine,
        (mi&&!short)?`About ${distTxt(mi)} at your easy pace. The plan builds toward ${distTxt('4–5')}.`:`The plan builds toward ${distTxt('4–5')} at conversational pace.`];
    }else{title=`Easy Run · ${mm} min`;lines=['Easy, conversational effort. No intervals, no tempo.',easyLine]}
  }else if(type==='QA'){
    let k=Number(own('reps')||HX_DEFMIN.QA),warm=10,cd=10;
    const tot=()=>warm+k*4+(k-1)*2+cd;
    if(cut){let g=0;while(tot()>T+1&&g++<20){if(warm>8)warm=8;else if(cd>5)cd=5;else if(k>3)k--;else if(warm>5)warm=5;else if(k>2)k--;else break}}
    mins=tot();
    title=`Speed · ${k} × 800 m`;
    const tgt=P?`about ${fmtPace(P.rep800)} per 800 m (${fmtPace(P.rep)}/${u}, your 5K pace from ${P.src})`:null;
    if(n===1&&!swapped)lines=[tgt?`First time: aim a few seconds slower than ${tgt}. Controlled, not all-out.`:'First time: controlled, not all-out (RPE 7–8). '+NOPACE];
    else if(dl)lines=[tgt?`Deload: ${tgt}, with full recoveries.`:'Deload: same pace as your last build week, full recoveries.'];
    else lines=[tgt?`Target ${tgt}. Every rep the same pace or slightly faster.`:'Challenging but controlled (RPE 8): every rep the same pace or slightly faster. '+NOPACE];
    lines.push('Recover 2 min (easy jog or walk) between reps.');
    items=[chk('qa_wu',`${warm} min Easy Warm-Up Jog`,''),
      ex('qa_int','800 m Repeats',k,'800 m',{rest:120,restLabel:'2 min easy',noW:true,noR:true}),
      chk('qa_cd',`${cd} min Easy Cooldown`,'')];
  }else if(type==='QB'){
    let t=Number(own('tmi')||HX_DEFMIN.QB),wu=1,cd=1;
    const tot=()=>Math.round((wu+cd)*10+t*8);
    if(cut){let g=0;while(tot()>T+1&&g++<20){if(cd>.5)cd=.5;else if(t>1)t=Math.max(1,t-.5);else if(wu>.5)wu=.5;else break}}
    mins=tot();
    title=`Tempo · ${distTxt(t)}`;
    lines=[P?`Comfortably hard (RPE 7): about ${fmtPace(P.tempo[0])}–${fmtPace(P.tempo[1])}/${u} for the tempo portion (from ${P.src}). Short phrases only.`
      :'Comfortably hard (RPE 7): short phrases only. '+NOPACE];
    items=[chk('qb_wu',`${distTxt(wu)} Easy Warm-Up`,''),chk('qb_t',`${distTxt(t)} Tempo @ RPE 7`,'Even pace. Do not start fast.'),chk('qb_cd',`${distTxt(cd)} Easy Cooldown`,'')];
  }else if(type==='TEST5K'){
    title='5K Time Trial';mins=45;
    lines=[n===6?'First 5K test. Strong, even effort: start a little conservative, finish hard.':'Strong, even effort. Compare to your earlier 5K tests.',
      '10 min easy warm-up with a few strides, then the 5K, then 10 min easy cooldown.',
      'Use a track, a flat measured route, or a treadmill at 1% incline. Use the same option each time.',
      'Your result updates the pace targets for every run.'];
  }
  return {title,lines,items,mins};
}

/* ---------- cardio alternates (injury or no safe place to run) ---------- */
const cardioOn=c=>!((state.settings.altOff||{})['cardio:'+c.k]);
const cardioFor=type=>CARDIO.filter(c=>cardioOn(c)&&(!c.z2only||['Z2','Z2C','EASY','LONG'].includes(type)));
const cardioOf=e=>{const k=e.log.cardio;return k?cardioFor(e.type).find(c=>c.k===k)||null:null};
function altRun(e,r){
  const c=cardioOf(e);if(!c)return r;
  const t=e.type,base=r.title.replace(/^[^·]*· /,'');
  const lines=[`Cardio alternate: same minutes and same effort as the planned run. ${c.ankle}`,c.hr];
  let items=r.items.map(x=>Object.assign({},x));
  if(['Z2','Z2C','EASY','LONG'].includes(t))lines.unshift('Talk test: full sentences the whole time (RPE 3–4).');
  if(t==='QA')lines.unshift(`Hard = RPE 8–9 for each rep, easy recovery between. ${c.hard}.`);
  if(t==='QB')lines.unshift(`Tempo = RPE 7: comfortably hard, short phrases only. ${c.hard}.`);
  if(t==='TEST10K'||t==='TEST5K')lines.splice(0,lines.length,`No time trial on an alternate. Do ${t==='TEST5K'?30:45} min steady at RPE 6–7. ${c.ankle}`,c.hr);
  items=items.map(x=>{
    if(x.id==='strides')return Object.assign(x,{name:c.stride?'Finish With 4–6 Surges':'Skip Strides Today',note:c.stride||'Not on a walk.'});
    if(x.id==='qa_int'||x.id==='qb_int')return Object.assign(x,{name:x.id==='qa_int'?'Hard Intervals (RPE 8–9)':'Threshold Reps (RPE 7)',reps:/m$/.test(x.reps)?'about 3 min':x.reps,restLabel:x.restLabel.replace('jog','spin/paddle').replace('easy','easy spin/paddle')});
    return x;
  });
  const test=t==='TEST10K'||t==='TEST5K';
  return {title:`${c.name} · ${test?(t==='TEST5K'?'30':'45')+' min Steady':base}`,lines,items,mins:test?(t==='TEST5K'?30:45):r.mins,alt:c};
}

/* ============================================================
   SESSION LENGTH: planned minutes and the shorter options
   ============================================================ */
function hasLength(e){
  const k=TYPES[e.type].kind;
  if(k==='lift')return true;
  if(k==='run')return !['TEST10K','TEST5K'].includes(e.type);
  return false;
}
/* Planned length of the full session, rounded to 5 min */
function planMins(e){
  const k=TYPES[e.type].kind;
  if(k==='lift')return round5(liftMins(e,{full:true}));
  if(k==='run')return buildRun(e,{full:true}).mins;
  if(k==='mob')return 15;
  return 0;
}
/* Length of the session as it will be done today */
function sessMins(e){
  const T=targetOf(e),P=planMins(e),k=TYPES[e.type].kind;
  if(!T||T>=P)return P;
  if(k==='run')return buildRun(e).mins;
  return T;
}
function durOptions(e){
  if(!hasLength(e))return [];
  const P=planMins(e),k=TYPES[e.type].kind,min=MIN_LEN[k]||15;
  const out=[{v:'full',m:P,label:`Full Plan · ≈${P} min`}];
  const fits=m=>(k==='run'?buildRun(e,{T:m}).mins:liftMins(e,{T:m}))<=m+2;   // only offer lengths the session can really be cut to
  [10,20].forEach(d=>{if(P-d>=min&&fits(P-d))out.push({v:String(P-d),m:P-d,label:`${P-d} min`})});
  const T=targetOf(e);
  if(T&&T<P&&!out.some(o=>o.m===T))out.push({v:String(T),m:T,label:`${T} min (earlier choice)`});
  return out;
}
/* What a shorter version leaves out (shown on the Today screen) */
function cutNote(e){
  const T=targetOf(e),P=planMins(e);if(!T||T>=P)return '';
  const k=TYPES[e.type].kind;
  if(k==='run')return `${T}-min version: ${['Z2','Z2C','EASY','LONG'].includes(e.type)?'same easy effort, shorter run.':'same effort on the hard parts, fewer reps or a shorter warm-up.'}`;
  const full=buildLift(e,{full:true,noAlt:true}),cur=buildLift(e,{noAlt:true});
  if(e.type==='HYROX'){const c=hxCfg(e,cur.hxL);return `${T}-min version: ${c.rd} rounds${c.runs.length?`, ${c.runs.map(x=>x+' m').join(' + ')} running`:', no running between stations'}${c.rest<90?', 45 s round rest':''}${c.bbj?'':', no burpee broad jumps'}. Keep the stations, cut the volume.`}
  const gone=full.filter(x=>!x.check&&!cur.some(y=>y.id===x.id)).map(x=>x.name.replace(/ \(.*\)$/,''));
  const fewer=cur.filter(x=>!x.check&&full.some(y=>y.id===x.id&&y.sets>x.sets)).map(x=>x.name.replace(/ \(.*\)$/,''));
  const bits=[];
  if(gone.length)bits.push('skips '+gone.join(', '));
  if(fewer.length)bits.push('fewer sets on '+fewer.join(', '));
  if(cur.steps>=1)bits.push('shorter warm-up and rest');
  return `${T}-min version: ${bits.join('; ')||'shorter rest'}. Main lifts are never skipped.`;
}

/* ============================================================
   HYROX: race pace, splits, weak station (HYROX 2.0)
   ============================================================ */
const STN=Object.fromEntries(STATIONS.map(s=>[s.id,s]));
function racePace(){
  const g=parseDur(state.settings.goalTime);
  if(g==null||g<45||g>240)return null;
  const st={};STATIONS.forEach(s=>st[s.id]=g*RACE_SHARE.st*s.share);
  return {goal:g,run1k:g*RACE_SHARE.run/8,rox:g*RACE_SHARE.rox,stations:g*RACE_SHARE.st,st};
}
function rpTarget(it){
  const P=racePace();if(!P||!it)return null;
  if(it.run){const m=num(String(it.reps).replace(/[^\d.]/g,''));return m?P.run1k*m/1000:null}
  const s=STN[it.id];return s?P.st[s.id]*s.scale(it):null;
}
function hxSegments(e){
  const items=buildLift(e,{core:true,noAlt:true}).filter(x=>x.group==='C');if(!items.length)return [];
  const rd=items[0].sets,segs=[];
  for(let r=0;r<rd;r++){items.forEach(it=>segs.push({r,id:it.id,name:it.name,k:it.run?'run':'st',tgt:rpTarget(it)}));if(r<rd-1)segs.push({r,name:'Round Rest',k:'rest'})}
  return segs;
}
let STATS_CACHE=null;
function stationStats(){
  if(STATS_CACHE&&STATS_CACHE.v===JSON.stringify(state.settings.goalTime)+Object.keys(state.logs).length)return STATS_CACHE;
  const by={};STATIONS.forEach(s=>by[s.id]={id:s.id,name:s.name,pts:[]});
  for(const k of sortedKeys()){
    const e=entry(k);if(!e||e.type!=='HYROX')continue;
    const c=e.log.clock;if(!c||!c.sp||!c.sp.length)continue;
    const segs=hxSegments(e),items=buildLift(e,{core:true,noAlt:true}).filter(x=>x.group==='C');
    const acc={};let prev=0;
    c.sp.forEach((t,i)=>{const s=segs[i],d=(t-prev)/60000;prev=t;
      if(!s||s.k!=='st'||!by[s.id]||d<=0)return;
      const it=items.find(x=>x.id===s.id),norm=s.id==='hx_bbj'?10/((num(it&&it.reps))||10):1;
      (acc[s.id]=acc[s.id]||[]).push({d:d*norm,tgt:rpTarget(it)!=null?rpTarget(it)*norm:null})});
    for(const id in acc){const a=acc[id],av=a.reduce((x,y)=>x+y.d,0)/a.length;by[id].pts.push({key:k,date:e.date,v:av,tgt:a[0].tgt})}
  }
  const P=racePace(),list=STATIONS.map(s=>{
    const b=by[s.id],last=b.pts.slice(-3);
    if(!last.length)return Object.assign(b,{avg:null});
    const av=last.reduce((x,y)=>x+y.v,0)/last.length,tgt=P?last[last.length-1].tgt:null;
    return Object.assign(b,{avg:av,best:Math.min(...b.pts.map(p=>p.v)),first:b.pts[0].v,tgt,ratio:tgt?av/tgt:av/(s.share*s.scale({reps:10}))});
  });
  const have=list.filter(x=>x.avg!=null);
  if(!P&&have.length){const m=have.reduce((x,y)=>x+y.ratio,0)/have.length;have.forEach(x=>x.ratio=x.ratio/m)}
  const weakest=have.length>=4?have.slice().sort((a,b)=>b.ratio-a.ratio)[0]:null;
  return STATS_CACHE={list,weakest,mode:P?'goal':'share',v:JSON.stringify(state.settings.goalTime)+Object.keys(state.logs).length};
}
let _wf=false;
function weakFocus(){
  const f=state.settings.focusStation;
  if(f==='off')return null;
  if(f&&f!=='auto'&&STN[f])return {id:f,name:STN[f].name,auto:false};
  if(_wf)return null;               // stationStats builds circuits itself: no weak block while it runs
  _wf=true;try{const w=stationStats().weakest;return w?{id:w.id,name:w.name,auto:true}:null}finally{_wf=false}
}
function hxRunNote(e){
  const w=e.week;if(w.n<2||e.type!=='HYROX')return '';
  const c=hxCfg(e,buildLift(e,{noAlt:true}).hxL),cur=c.runs,pw=calByN(w.n-1),prev=pw?hxRuns(pw):[];
  const sum=a=>a.reduce((x,y)=>x+y,0);
  if(!cur.length||w.deload||c.L>0)return '';
  if(!prev.length)return `New this week: a ${cur[0]} m run starts each round, like the run into a HYROX station. Keep it steady. It builds slowly over the coming weeks.`;
  if(sum(cur)>sum(prev))return `Running between stations steps up a little this week: ${cur.map(x=>x+' m').join(' + ')} per round.`;
  return '';
}

/* ============================================================
   MOVE A SESSION to another day this week without stacking hard days (HYROX 2.0, now in every plan)
   ============================================================ */
const HARD_BY={hybrid:['LEGS','QA','QB','LONG','TEST10K'],lift:['LWR_A','LWR_B'],run:['QA','QB','LONG','TEST5K','TEST10K','STR_A'],hyrox:['LOWER','HYROX','QA','QB','TEST5K','RACE']};
const EASYISH=['OFF','MOB','EASY','SKIP','Z2C'];
function moveOptions(e){
  const today=fmtKey(new Date()),wi=e.loc.wi,X=e.type,past=e.key<today,out=[],HARD=HARD_BY[PROG];
  const typeAt=(k,sim)=>sim[k]!=null?sim[k]:((entry(k)||{}).type||'OFF');
  for(let di=0;di<7;di++){
    const k=keyAt(wi,di);if(k===e.key||k<today)continue;
    const t=entry(k);if(status(t)==='done'||t.log.move||t.type==='RACE'||t.type==='SKIP')continue;
    const sim={};sim[k]=X;sim[e.key]=past?'OFF':t.type;
    const issues=[];
    if(!EASYISH.includes(t.type)&&past)issues.push(`replaces ${TYPES[t.type].label}`);
    [k,e.key].forEach(c=>{
      const ct=typeAt(c,sim);if(!HARD.includes(ct))return;
      [-1,1].forEach(o=>{const nk=fmtKey(addDays(pk(c),o));const nt=locate(nk)?typeAt(nk,sim):'OFF';
        if(HARD.includes(nt)){const pair=o<0?[nt,ct]:[ct,nt];const txt=`hard days back to back (${TYPES[pair[0]].abbr} then ${TYPES[pair[1]].abbr})`;if(!issues.includes(txt))issues.push(txt)}});
    });
    out.push({key:k,date:pk(k),from:t.type,swap:!past,issues});
  }
  return out.sort((a,b)=>a.issues.length-b.issues.length||(a.from==='OFF'?-1:0)-(b.from==='OFF'?-1:0)||(a.key<b.key?-1:1));
}
