"use strict";
/* ============================================================
   plan.js: PROGRAM AND EXERCISE DATA (no app logic, no DOM)
   Loaded before app.js by index.html and test.html.
   Keep exercise ids and alternate keys (k) unchanged: saved workouts are matched by them.
   Trainer (Hybrid) and HYROX 2.0 ids are kept exactly, so their backups import cleanly.
   ============================================================ */

/* ---------- programs ---------- */
const PROGRAMS={
  hybrid:{k:'hybrid',name:'Hybrid',jump:true,family:'tr',
    tag:'Lifting and running, built together',
    desc:'3 strength days (legs, push, pull), a lighter full-body lift, 2–3 runs from easy Zone 2 to intervals, tempo and a long run, and a mobility day each week. Strength and endurance progress side by side.',
    week:'Mon Legs · Tue Zone 2 · Wed Push · Thu Quality Run · Fri Pull · Sat Lift 2 · Sun Mobility',
    words:['Athleticism','Explosiveness'],jwords:['Athleticism','Explosiveness']},
  lift:{k:'lift',name:'Lift Heavy',jump:true,family:'tr',
    tag:'Strength first, cardio at the minimum',
    desc:'4 heavy lift days (upper/lower split) around squat, bench, deadlift and overhead press. Two Zone 2 sessions keep your aerobic base and recovery strong.',
    week:'Mon Lower A · Tue Upper A · Wed Zone 2 · Thu Lower B · Fri Upper B · Sat Zone 2 · Sun Mobility',
    words:['Strength','Power'],jwords:['Strength','Explosiveness']},
  run:{k:'run',name:'Run Fast',jump:true,family:'tr',
    tag:'More running, faster paces, supplemental lifting',
    desc:'4–5 runs a week: easy, intervals, threshold and a long run that builds to 70–105 minutes, depending on your running level. Two short strength sessions make you a stronger, more durable runner.',
    week:'Mon Easy + Strides · Tue Intervals · Wed Strength A · Thu Threshold · Fri Strength B · Sat Long Run · Sun Easy (Optional)',
    words:['Speed','Endurance'],jwords:['Speed','Explosiveness']},
  hyrox:{k:'hyrox',name:'HYROX',jump:false,family:'hx',
    tag:'Race prep: strength, running and the 8 stations',
    desc:'Lower- and upper-body strength, 800 m speed work, a tempo run, an aerobic run and a circuit of the 8 race stations in race order. Add a race date for an automatic taper.',
    week:'Lower · Speed Run · Upper · Aerobic Run · HYROX Circuit · Tempo Run · Rest',
    words:['HYROX Training'],jwords:['HYROX Training']}
};
const PROGRAM_ORDER=['hybrid','lift','run','hyrox'];

/* Trainer started on a fixed date. Trainer backups keep it, so every log lands on the same plan day. */
const TRAINER_START='2026-10-26';
const HYROX1_START='2026-11-09';
const DOWS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];          // JS getDay() order
const DOWL=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

const D=(t,o)=>Object.assign({t},o||{});
const MOB=D('MOB');

/* ============================================================
   SESSION TYPES
   TR_TYPES: Hybrid, Lift Heavy and Run Fast.  HX_TYPES: HYROX.
   mins = fallback only; real lengths are estimated from the session content.
   ============================================================ */
const TR_TYPES={
  LEGS:{label:'Legs',abbr:'LEG',kind:'lift',mins:55},
  LEGS_LIGHT:{label:'Legs (Light, General)',abbr:'LEG',kind:'lift',mins:35},
  PUSH:{label:'Push',abbr:'PSH',kind:'lift',mins:55},
  PULL:{label:'Pull',abbr:'PUL',kind:'lift',mins:50},
  LIFT2:{label:'Lift 2',abbr:'L2',kind:'lift',mins:30},
  LWR_A:{label:'Lower A · Squat',abbr:'LWA',kind:'lift',mins:60},
  UPR_A:{label:'Upper A · Bench',abbr:'UPA',kind:'lift',mins:60},
  LWR_B:{label:'Lower B · Deadlift',abbr:'LWB',kind:'lift',mins:60},
  UPR_B:{label:'Upper B · Press',abbr:'UPB',kind:'lift',mins:55},
  STR_A:{label:'Strength A · Lower',abbr:'STA',kind:'lift',mins:40},
  STR_B:{label:'Strength B · Full Body',abbr:'STB',kind:'lift',mins:35},
  Z2:{label:'Zone 2 Run',abbr:'Z2',kind:'run',mins:45},
  Z2C:{label:'Zone 2 Cardio',abbr:'Z2',kind:'run',mins:35},
  EASY:{label:'Easy Run',abbr:'EZ',kind:'run',mins:35},
  QA:{label:'Quality A · Intervals',abbr:'Q·A',kind:'run',mins:40},
  QB:{label:'Quality B · Tempo',abbr:'Q·B',kind:'run',mins:35},
  LONG:{label:'Long Run',abbr:'LR',kind:'run',mins:50},
  TEST5K:{label:'5K',abbr:'5K',kind:'run',mins:40},
  TEST10K:{label:'10K',abbr:'10K',kind:'run',mins:55},
  MOB:{label:'Mobility',abbr:'MOB',kind:'mob',mins:15},
  OFF:{label:'Off',abbr:'OFF',kind:'off',mins:0},
  SKIP:{label:'Skipped',abbr:'—',kind:'skip',mins:0}
};
/* Which types the Swap menu offers in each program */
const SWAP_TYPES={
  hybrid:['LEGS','LEGS_LIGHT','PUSH','PULL','LIFT2','Z2','EASY','QA','QB','LONG','TEST10K','MOB','OFF'],
  lift:['LWR_A','UPR_A','LWR_B','UPR_B','LIFT2','Z2C','EASY','MOB','OFF'],
  run:['EASY','Z2','QA','QB','LONG','TEST5K','TEST10K','STR_A','STR_B','MOB','OFF'],
  hyrox:['LOWER','UPPER','HYROX','QA','Z2','QB','EASY','TEST5K','MOB','OFF']
};
const DEFMIN={Z2:'45',Z2C:'35',EASY:'30-35',QB:'15',LONG:'50'};

/* ============================================================
   WEEK ROLES (shared by Hybrid, Lift Heavy and Run Fast)
   15-week core: Block 1 = Weeks 1–6, Block 2 = Weeks 7–12, Block 3 = Weeks 13–15.
   Deloads: 5, 11, 15. Tests: 6, 12. Extra weeks: 4-week cycles (3 build + 1 deload).
   ============================================================ */
const TR_BLOCKS={1:'Block 1 · Build',2:'Block 2 · Strength & Engine',3:'Block 3 · Repeat & Peak'};
const ROLE={1:{block:1,rpe:'7'},2:{block:1,rpe:'7.5–8'},3:{block:1,rpe:'8'},4:{block:1,rpe:'8–9'},5:{block:1,rpe:'Deload',deload:true},
  6:{block:1,rpe:'8',test:true},7:{block:2,rpe:'7.5'},8:{block:2,rpe:'8'},9:{block:2,rpe:'8'},10:{block:2,rpe:'8–9'},
  11:{block:2,rpe:'Deload',deload:true},12:{block:2,rpe:'8–9',test:true},13:{block:3,rpe:'7.5'},14:{block:3,rpe:'8.5–9'},15:{block:3,rpe:'Deload',deload:true}};
/* Extension week n (16+): pos 0 = new cycle (hold), 1 = add weight, 2 = hardest, 3 = deload */
function extInfo(n){const k=n-16,pos=k%4,cyc=Math.floor(k/4);return {pos,cyc,block:4+cyc,rpe:['7.5','8','8.5–9','Deload'][pos],deload:pos===3}}

/* ============================================================
   HYBRID = Trainer's plan. v1.2: same sessions, with running that builds through each block.
   hol:1 marks notes about specific 2026 holidays: shown only on the original Trainer calendar.
   ============================================================ */
const PAST=D('SKIP',{note:'Already past before the plan started.'});
const HYBRID_PLAN=[
/* ---------- BLOCK 1 ---------- */
{n:1,block:1,rpe:'7',lifts:'4x5',focus:'Learn the weights and log baselines',days:[
  PAST,PAST,
  D('PUSH',{note:'Start light, about 3 reps in the tank. Enter your own weights and reps.'}),
  D('EASY',{min:'30-35',note:'Zone 2. No intervals this week.'}),
  D('PULL',{note:'About 3 reps in the tank. Enter your own weights and reps.'}),
  D('LEGS_LIGHT',{note:'Weight finder (~35 min). Use any squat, hinge and lunge variation you have access to (barbell, dumbbell, kettlebell). Work up to a clean RPE 6–7.'}),
  MOB]},
{n:2,block:1,rpe:'7.5–8',lifts:'4x5',focus:'Add weight',days:[
  D('LEGS',{fin:'SLED'}),
  D('Z2',{min:'45',note:'Log pace and HR. This is your aerobic baseline.'}),
  D('PUSH'),
  D('QB',{min:'15',note:'Tempo 15 min. Easing into quality.'}),
  D('PULL'),D('LIFT2'),MOB]},
{n:3,block:1,rpe:'8',lifts:'4x5',focus:'Add weight',days:[
  D('LEGS',{fin:'FARMER'}),D('Z2',{min:'45'}),D('PUSH'),
  D('QA',{k:4,w:3,r:2,note:'First time: hold RPE 8 and do not chase pace.'}),
  D('PULL'),D('LIFT2',{note:'Start Nordic curls today.'}),MOB]},
{n:4,block:1,rpe:'8–9',lifts:'4x5',focus:'Hardest week of Block 1',days:[
  D('LEGS',{fin:'SLED'}),D('Z2',{min:'50'}),D('PUSH'),
  D('LONG',{min:'50'}),D('PULL'),D('LIFT2',{note:'Use 2 sets if tired.'}),MOB]},
{n:5,block:1,rpe:'Deload',lifts:'4x5',deload:true,focus:'Cut sets by a third, load −10%, no finishers, no Lift 2',days:[
  D('LEGS'),D('Z2',{min:'35'}),D('PUSH'),
  D('EASY',{min:'30',hol:1,note:'Thanksgiving. Easy run 30 min, or move it to Sat 11/28 if the gym is closed.'}),
  D('PULL'),D('OFF',{hol:1,note:'Off, or the moved Thursday run, or an easy walk.'}),MOB]},
{n:6,block:1,rpe:'8',lifts:'4x5',test:true,focus:'Return to Week 3 loads and beat them',days:[
  D('LEGS',{fin:'FARMER'}),D('Z2',{min:'50'}),D('PUSH'),
  D('EASY',{min:'35',note:'Keep legs fresh for Saturday.'}),D('PULL'),
  D('TEST10K',{note:'10K attempt if home, easy to steady effort. Otherwise swap to Lift 2 or the bodyweight circuit.'}),MOB]},
/* ---------- BLOCK 2 ---------- */
{n:7,block:2,rpe:'7.5',lifts:'4x4',focus:'Main lifts drop to 4x4. Start at your Week 4 4x5 weight.',days:[
  D('LEGS',{fin:'SLED'}),D('Z2',{min:'45'}),D('PUSH'),D('QA',{k:5,w:3,r:2}),D('PULL'),D('LIFT2'),MOB]},
{n:8,block:2,rpe:'8',lifts:'4x4',focus:'Add weight',days:[
  D('LEGS',{fin:'FARMER'}),D('Z2',{min:'50'}),D('PUSH'),D('QB',{min:'20',note:'Tempo 20 min.'}),D('PULL'),D('LIFT2'),MOB]},
{n:9,block:2,rpe:'8',lifts:'4x4',focus:'Add weight',days:[
  D('LEGS',{fin:'SLED'}),D('Z2',{min:'50'}),D('PUSH'),
  D('LONG',{min:'60',hol:1,note:'Christmas Eve: gym hours may be short. Shift to Sat if needed.'}),
  D('PULL',{hol:1,note:'Christmas. Pull if the gym is open, otherwise do it Sat 12/26.'}),
  D('LIFT2',{hol:1,note:'Do PULL here if you skipped Friday (use the swap menu), otherwise Lift 2.'}),MOB]},
{n:10,block:2,rpe:'8–9',lifts:'4x4',focus:'Hardest week of Block 2',days:[
  D('LEGS',{fin:'FARMER'}),D('Z2',{min:'55'}),D('PUSH'),D('QB',{min:'25',note:'Tempo 25 min.'}),
  D('PULL',{hol:1,note:"New Year's Day. Pull if the gym is open, otherwise do it Sat 1/2."}),
  D('LIFT2',{hol:1,note:'Do PULL here if you skipped Friday, otherwise Lift 2 (2 sets).',gen:'2 sets if tired.'}),MOB]},
{n:11,block:2,rpe:'Deload',lifts:'4x4',deload:true,focus:'Cut sets by a third, load −10%, no finishers, no Lift 2',days:[
  D('LEGS'),D('Z2',{min:'35'}),D('PUSH'),D('EASY',{min:'30'}),D('PULL'),D('OFF',{note:'Off, or an easy walk.'}),MOB]},
{n:12,block:2,rpe:'8–9',lifts:'4x4',test:true,focus:'Test week: beat Week 10 loads',days:[
  D('LEGS',{fin:'SLED'}),D('Z2',{min:'45'}),D('PUSH'),
  D('EASY',{min:'35',note:'Keep legs fresh for Saturday.'}),D('PULL'),
  D('TEST10K',{note:'10K time trial if home, strong steady effort. Otherwise Lift 2 or the bodyweight circuit.'}),MOB]},
/* ---------- BLOCK 3 ---------- */
{n:13,block:3,rpe:'7.5',lifts:'4x5',focus:'Start about 5–7% under your Week 9 4x4 weights (roughly Week 7–8 loads)',days:[
  D('LEGS',{fin:'SLED'}),D('Z2',{min:'50'}),D('PUSH'),D('QA',{k:4,w:4,r:3}),D('PULL'),D('LIFT2'),MOB]},
{n:14,block:3,rpe:'8.5–9',lifts:'4x5',focus:'Add weight only if clean. Hardest week of the program.',days:[
  D('LEGS',{fin:'FARMER'}),D('Z2',{min:'55'}),D('PUSH'),D('QB',{reps:3,min:8,rec:2,note:'Cruise intervals: 3 × 8 min at threshold.'}),D('PULL'),
  D('LIFT2',{note:'2 sets only, or off.'}),MOB]},
{n:15,block:3,rpe:'Deload',lifts:'4x5',deload:true,focus:'Deload and finish. Cut sets by a third, load −10%, no finishers, no Lift 2',days:[
  D('LEGS'),D('Z2',{min:'35'}),D('PUSH'),D('EASY',{min:'30'}),D('PULL'),
  D('TEST10K',{hol:1,gen:'Optional 10K, easy to steady effort. Compare to your Week 12 time.',note:'Optional 10K, easy to steady effort. Compare to your 1/16 time.'}),
  D('MOB',{note:'Off day with mobility. Re-test baselines and plan the next block from your Week 14 loads.'})]}
];
/* Week 1 for a new Hybrid start (no "already past" days) */
const HYBRID_W1_NEW=[
  D('LEGS_LIGHT',{note:'Weight finder (~35 min). Use any squat, hinge and lunge variation you have access to (barbell, dumbbell, kettlebell). Work up to a clean RPE 6–7.'}),
  D('EASY',{min:'30',note:'Zone 2, conversational. Log pace and HR.'}),
  D('PUSH',{note:'Start light, about 3 reps in the tank. Enter your own weights and reps.'}),
  D('EASY',{min:'30-35',note:'Zone 2. No intervals this week.'}),
  D('PULL',{note:'About 3 reps in the tank. Enter your own weights and reps.'}),
  D('OFF',{note:'Rest, or an easy walk. Lift 2 starts next week.'}),
  MOB];
function hybridExt(n){
  const x=extInfo(n),lifts=x.cyc%2===0?'4x4':'4x5',prevBuild=n===16?14:n-2;
  const W=(o,days)=>Object.assign({n,block:x.block,ext:true,rpe:x.rpe,lifts},o,{days});
  /* Running keeps building a little each cycle, up to a ceiling: Zone 2 60 min, tempo 30 min, long run 75 min, intervals 5 × 4 min.
     Every step is still checked against your logged runs (see RUN PROGRESSION in runs.js). */
  const c=x.cyc,z=m=>String(Math.min(60,m+5*c));
  if(x.pos===0)return W({focus:`New cycle. Start from your Week ${prevBuild} weights.`},[
    D('LEGS',{fin:'SLED'}),D('Z2',{min:z(50)}),D('PUSH'),D('QA',{k:5,w:4,r:3}),D('PULL'),D('LIFT2'),MOB]);
  if(x.pos===1){const t=Math.min(30,25+5*c);return W({focus:'Add weight'},[
    D('LEGS',{fin:'FARMER'}),D('Z2',{min:z(50)}),D('PUSH'),D('QB',{min:String(t),note:`Tempo ${t} min.`}),D('PULL'),D('LIFT2'),MOB])}
  if(x.pos===2)return W({focus:'Hardest week of the cycle. Add weight only if clean.'},[
    D('LEGS',{fin:'SLED'}),D('Z2',{min:z(55)}),D('PUSH'),D('LONG',{min:String(Math.min(75,65+5*c))}),D('PULL'),D('LIFT2',{note:'2 sets only, or off.'}),MOB]);
  return W({deload:true,focus:'Deload. Cut sets by a third, load −10%, no finishers, no Lift 2'},[
    D('LEGS'),D('Z2',{min:'35'}),D('PUSH'),D('EASY',{min:'30'}),D('PULL'),D('OFF',{note:'Off, or an easy walk.'}),D('MOB',{note:'Cycle complete. Re-test, then add another cycle if you want to continue.'})]);
}

/* ============================================================
   LIFT HEAVY
   Main lifts: Block 1 5×5, Block 2 5×3, Block 3 4×3 (heavier, fewer reps). Same week-to-week rules as Hybrid.
   Cardio: two Zone 2 sessions (run, bike or rower) plus one sled finisher. Daily walking encouraged.
   ============================================================ */
const LH_FOCUS={1:'Learn the weights and log baselines. Main lifts 5×5, about 3 reps in the tank.',2:'Add weight where last week was clean',3:'Add weight where last week was clean',
  4:'Hardest week of Block 1',5:'Deload: sets cut by a third, load −10%, no finisher',6:'Test week: return to Week 3 loads and beat them',
  7:'Main lifts drop to 5×3. Start at your Week 4 5×5 weight.',8:'Add weight',9:'Add weight',10:'Hardest week of Block 2',
  11:'Deload: sets cut by a third, load −10%, no finisher',12:'Test week: beat Week 10 loads',
  13:'Peak block: 4×3. Start about 6% under your Week 9 weights.',14:'Heaviest week of the program. Add weight only if clean.',
  15:'Deload and finish. Plan your next cycle from your Week 14 loads.'};
function lhWeek(n){
  const ext=n>15,x=ext?extInfo(n):null,R=ext?{block:x.block,rpe:x.rpe,deload:x.deload}:ROLE[n];
  const lifts=ext?(x.cyc%2===0?'5x3':'5x5'):(R.block===1?'5x5':(R.block===2?'5x3':'4x3'));
  const dl=!!R.deload,b=ext?3:R.block;
  const wed=n===1?'30':(dl?'30':(b===1?'30':'35')),sat=n===1?'30':(dl?'30':(b===1?'40':'45'));
  const focus=ext?(x.pos===0?`New cycle (${lifts.replace('x','×')}). Start from your Week ${n===16?14:n-2} weights.`:(x.pos===1?'Add weight':(x.pos===2?'Hardest week of the cycle. Add weight only if clean.':'Deload. Cut sets by a third, load −10%.'))):LH_FOCUS[n];
  const days=[
    D('LWR_A',n===1?{note:'Start light, about 3 reps in the tank. Enter your own weights and reps.'}:{}),
    D('UPR_A',n===1?{note:'About 3 reps in the tank. Enter your own weights and reps.'}:{}),
    D('Z2C',{min:wed,note:n===1?'Zone 2: run, bike or rower. Conversational. This is the minimum that keeps your aerobic base and recovery between sets strong.':''}),
    D('LWR_B',Object.assign({fin:dl?null:'SLED'},n===1?{note:'Deadlift: start light and own the setup. Enter your own weights and reps.'}:{})),
    D('UPR_B'),
    D('Z2C',{min:sat,note:R.test?'Easy only. Test week: save your legs for Monday.':''}),
    n===15?D('MOB',{note:'Program complete. Re-test, then add another cycle if you want to continue.'}):MOB];
  return {n,block:R.block||b,ext,rpe:R.rpe,lifts,deload:dl,test:!!R.test,focus,days};
}

/* ============================================================
   RUN FAST
   Runs: easy + strides, intervals (3–5K effort), threshold (tempo or cruise intervals), long run 50 → 90 min.
   Strength: 2 short sessions (lower-body strength, calves, hamstrings, single-leg work). Main lift 3×6 → 3×4 → 3×5.
   qa: {k reps, w work min, r recovery min, eff 'I' = 3–5K effort | 'R' = 10K effort}
   qb: {min} = continuous tempo, or {reps, min, rec} = cruise intervals at threshold
   ============================================================ */
const RF=[null,
  {mon:30,qa:{k:6,w:1,r:2,eff:'I'},qb:{min:15},long:50,sun:25,focus:'Easy start. Log baselines: pace, HR and lift weights.'},
  {mon:35,qa:{k:5,w:2,r:2,eff:'I'},qb:{min:20},long:55,sun:25,focus:'Add a little volume. Keep easy days truly easy.'},
  {mon:35,qa:{k:5,w:3,r:2,eff:'I'},qb:{reps:3,min:6,rec:1.5},long:60,sun:30,focus:'Longer intervals. First cruise intervals at threshold.'},
  {mon:40,qa:{k:6,w:3,r:2,eff:'I'},qb:{reps:3,min:8,rec:2},long:65,sun:30,focus:'Hardest week of Block 1'},
  {mon:30,qa:{k:4,w:2,r:2,eff:'I'},qb:null,long:45,sun:0,focus:'Deload: about 30% less running, strength −10% with fewer sets, no Strength B'},
  {mon:35,qa:{k:4,w:2,r:2,eff:'I',note:'Sharpener: crisp, not hard. 5K test on Saturday.'},qb:null,long:0,sun:25,test:'5K',focus:'Test week: 5K time trial on Saturday. Lifts: beat Week 3 loads.'},
  {mon:40,qa:{k:5,w:4,r:2.5,eff:'I'},qb:{reps:3,min:8,rec:2},long:70,sun:30,focus:'Block 2: longer intervals. Main lift drops to 3×4 at your Week 4 weight.'},
  {mon:40,qa:{k:6,w:3,r:2,eff:'I'},qb:{reps:3,min:10,rec:2},long:75,sun:30,focus:'Add volume'},
  {mon:45,qa:{k:5,w:4,r:2.5,eff:'I'},qb:{reps:2,min:15,rec:3},long:80,sun:30,focus:'Add volume'},
  {mon:45,qa:{k:6,w:4,r:2.5,eff:'I'},qb:{min:25},long:85,sun:35,focus:'Hardest week of Block 2'},
  {mon:35,qa:{k:4,w:3,r:2.5,eff:'I'},qb:null,long:55,sun:0,focus:'Deload: about 30% less running, strength −10% with fewer sets, no Strength B'},
  {mon:40,qa:{k:4,w:3,r:2,eff:'I',note:'Sharpener: crisp, not hard. 10K test on Saturday.'},qb:null,long:0,sun:25,test:'10K',focus:'Test week: 10K time trial on Saturday. Lifts: beat Week 10 loads.'},
  {mon:45,qa:{k:5,w:5,r:2.5,eff:'R'},qb:{reps:2,min:15,rec:3},long:85,sun:30,focus:'Block 3: race-specific. Intervals at 10K effort. Main lift 3×5.'},
  {mon:45,qa:{k:4,w:6,r:2,eff:'R'},qb:{min:30},long:90,sun:35,focus:'Hardest week of the program'},
  {mon:30,qa:{k:4,w:2,r:2,eff:'I',note:'Sharpener: 4 × 2 min, full recoveries.'},qb:null,long:0,sun:0,test:'10K',focus:'Taper and test: volume drops, intensity stays. 10K (or your race) on Saturday.'}
];
/* Run Fast running level (asked at start-up). vol scales easy, threshold and long-run minutes; qa adds or removes interval reps. */
const RUN_LEVELS={
  new:{name:'Newer Runner',desc:'You can run 20–30 min without stopping, and run under about 10 mi (15 km) a week.',vol:.75,longCap:70,qa:-1,sun:false},
  reg:{name:'Regular Runner',desc:'You run 30+ min comfortably, about 10–20 mi (15–30 km) a week.',vol:1,longCap:90,qa:0,sun:true},
  exp:{name:'Experienced Runner',desc:'You run 20+ mi (30+ km) a week and have raced 10K or longer.',vol:1.2,longCap:105,qa:1,sun:true}};
function rfLevel(P,lv){
  const L=RUN_LEVELS[lv]||RUN_LEVELS.reg;if(L.vol===1&&L.qa===0)return P;
  const r5=m=>Math.max(20,Math.round(m*L.vol/5)*5);
  const q=Object.assign({},P);
  q.mon=r5(P.mon);q.sun=L.sun&&P.sun?r5(P.sun):0;q.long=P.long?Math.min(L.longCap,r5(P.long)):0;
  q.qa=Object.assign({},P.qa,{k:Math.max(3,Math.min(8,P.qa.k+L.qa))});
  if(P.qb)q.qb=P.qb.reps?Object.assign({},P.qb,{min:Math.max(5,Math.round(P.qb.min*L.vol))}):{min:Math.max(10,Math.round(P.qb.min*L.vol/5)*5)};
  return q;
}
function rfWeek(n,lv){
  const ext=n>15,x=ext?extInfo(n):null;
  const P=rfLevel(ext?RF[[13,13,14,11][x.pos]]:RF[n],lv);
  const R=ext?{block:x.block,rpe:x.rpe,deload:x.deload}:ROLE[n];
  const lifts=ext?(x.cyc%2===0?'3x4':'3x6'):(R.block===1?'3x6':(R.block===2?'3x4':'3x5'));
  const dl=!!R.deload;
  const days=[
    D('Z2',{min:String(P.mon),strides:true,note:n===1?'Easy, conversational. Log pace and HR: this is your aerobic baseline.':''}),
    D('QA',{k:P.qa.k,w:P.qa.w,r:P.qa.r,eff:P.qa.eff,note:P.qa.note||(n===1?'Fartlek-style: 1 min brisk, 2 min easy. Controlled, not all-out.':'')}),
    D('STR_A',n===1?{note:'About 3 reps in the tank. Enter your own weights and reps.'}:{}),
    P.qb?D('QB',Object.assign({},P.qb)):D('EASY',{min:R.test?'30':'30',note:R.test?'Easy. Keep legs fresh for Saturday.':'Deload: easy run instead of threshold.'}),
    dl?D('MOB',{note:'Deload: no Strength B this week. Mobility, or an easy walk.'}):D('STR_B'),
    P.test?D(P.test==='5K'?'TEST5K':'TEST10K',{note:P.test==='5K'?'5K time trial: strong, even effort. Same course or treadmill setting each time.':(n===15?'Final 10K (or your goal race). Compare to Week 12.':'10K time trial: strong, even effort.')})
      :D('LONG',{min:String(P.long),note:n===1?'Easy effort the whole way. The long run builds about 5 min a week to 90 min.':''}),
    P.sun?D('EASY',{min:String(P.sun),opt:true,note:'Optional recovery run, very easy. Skip it if your legs are heavy: mobility or a walk is fine.'}):D('MOB',{note:n===15?'Program complete. Plan your next cycle, or add 4 more weeks.':'Rest day: mobility or an easy walk.'})];
  const focus=ext?(x.pos===3?'Deload: about 30% less running, strength −10%':(x.pos===2?'Hardest week of the cycle':'New cycle: build volume again')):P.focus;
  return {n,block:R.block,ext,rpe:R.rpe,lifts,deload:dl,test:!!R.test||!!P.test,focus,days};
}

/* ============================================================
   JUMP HIGH (sub-option for Hybrid, Lift Heavy, Run Fast)
   Two jump sessions a week, done fresh after the warm-up and before heavy lifting:
     J1 = vertical / reactive (pogo, box and depth jumps, hurdle hops, max countermovement jumps)
     J2 = approach and horizontal jumps, single-leg work, plus tendon loading (isometric + slow heavy calf work)
   Phase A (Block 1): landing mechanics and elastic base, ~50–60 foot contacts per session
   Phase B (Block 2): reactive and approach jumps, ~60 contacts
   Phase C (Block 3+): max-intent power, fewer and harder contacts (~35–45)
   Deloads halve the volume. Test weeks include a vertical jump test (best of 3).
   ============================================================ */
const JUMP_DAYS={hybrid:{J1:'LEGS',J2:'LIFT2'},lift:{J1:'LWR_A',J2:'LWR_B'},run:{J1:'STR_A',J2:'STR_B'}};
/* Exercises a jump block replaces on that day (the jumps and tendon work cover them), so sessions stay at about 60 min.
   J1T = also removed when the tendon block lands on the J1 day (weeks without a J2 day). */
const JUMP_REPLACE={hybrid:{J1:['calf','farmer','sled'],J1T:['split'],J2:[]},
  lift:{J1:['calf','knee','farmer'],J1T:[],J2:['psquat','lcurl','sled']},
  run:{J1:['copen'],J1T:[],J2:['dbpress','pallof']}};
const JX=(id,name,sets,reps,o)=>Object.assign({id,name,sets,reps,c:0},o||{});
const JUMP={
  A:{J1:[JX('j_pogo','Pogo Hops',3,'10',{c:10,note:'Stiff ankles, quick ground contacts, tall posture.'}),
         JX('j_box','Box Jump (Step Down)',4,'3',{c:3,note:'Land softly in a quarter squat. Step down; never jump down.'}),
         JX('j_snap','Snap-Down to Stick',2,'5',{c:5,note:'Fast drop into an athletic landing. Hold 2 s.'}),
         JX('j_cmj','Max Countermovement Jump',3,'2',{c:2,rest:60,note:'Full rest between jumps. Every rep max effort.'})],
     J2:[JX('j_broad','Broad Jump to Stick',4,'3',{c:3,note:'Stick every landing for 2 s.'}),
         JX('j_latb','Lateral Bound to Stick',2,'4/side',{c:8}),
         JX('j_slhop','Single-Leg Hop to Stick',2,'4/side',{c:8,note:'Small hops. Knee over toes, hips level.'}),
         JX('j_appr','2-Step Approach Jump',3,'2',{c:2,rest:60,note:'Reach as high as you can. Full rest.'})],
     T:[JX('t_spanish','Spanish Squat Hold (or Wall Sit)',3,'30 s',{tendon:true,note:'Band behind the knees, shins vertical. Hard but pain-free (pain under 3/10).'}),
        JX('t_calf','Single-Leg Calf Raise, Slow',3,'8/side',{tendon:true,note:'3 s up, 3 s down. Add a dumbbell when easy.'})]},
  B:{J1:[JX('j_pogo','Pogo Hops',2,'15',{c:15}),
         JX('j_depth','Depth Jump (12–18 in Box)',4,'3',{c:3,note:'Step off, land and jump straight up as fast as possible. Short ground contact.'}),
         JX('j_hurdle','Hurdle Hops',3,'4',{c:4,note:'Low hurdles or lines. Bounce, don\'t pause.'}),
         JX('j_cmj','Max Countermovement Jump',3,'2',{c:2,rest:60,note:'Full rest. Every rep max effort.'})],
     J2:[JX('j_appr3','3-Step Approach Jump',5,'2',{c:2,rest:75,note:'Fast last two steps, big arm swing. Full rest.'}),
         JX('j_broad3','Triple Broad Jump',3,'3',{c:3}),
         JX('j_bound','Single-Leg Bounds',3,'4/side',{c:8}),
         JX('j_latb','Lateral Bound',2,'5/side',{c:10})],
     T:[JX('t_spanish','Spanish Squat Hold',4,'45 s',{tendon:true,note:'Heavier band or hold a plate. Pain under 3/10.'}),
        JX('t_calf','Single-Leg Calf Raise, Slow (Loaded)',3,'8/side',{tendon:true,note:'Hold a dumbbell. 3 s up, 3 s down.'})]},
  C:{J1:[JX('j_depth','Depth Jump (18–24 in Box)',4,'3',{c:3,note:'Only if landings are clean. Otherwise use the 12–18 in box.'}),
         JX('j_jsq','Loaded Jump Squat',3,'3',{c:3,loaded:true,note:'Trap bar or dumbbells at about 20–30% of your squat. Max intent, land softly.'}),
         JX('j_hurdle','Hurdle Hops',3,'5',{c:5}),
         JX('j_cmj','Max Countermovement Jump',3,'2',{c:2,rest:60})],
     J2:[JX('j_apprmax','Max Approach Jump',6,'1',{c:1,rest:90,note:'Full approach, max reach. Rest 90 s or more.'}),
         JX('j_slappr','Single-Leg Approach Jump',3,'2/side',{c:4,rest:60}),
         JX('j_bound','Bounding',3,'5',{c:5})],
     T:[JX('t_spanish','Spanish Squat Hold',3,'45 s',{tendon:true}),
        JX('t_calf','Single-Leg Calf Raise, Slow (Loaded)',2,'8/side',{tendon:true})]}
};
const VJ_TEST={id:'vj_test',name:'Vertical Jump Test',sets:3,reps:'Best of 3',wl:'in',noR:true,note:'Standing reach-and-jump (wall or Vertec) or a jump app/mat. Same method every test. Full rest between attempts; log each jump in inches.'};
function jumpPhase(w){if(w.n<=6)return 'A';if(w.n<=12)return 'B';if(w.n<=15)return 'C';return extInfo(w.n).cyc%2===0?'B':'C'}

/* ============================================================
   EXERCISES (Hybrid, Lift Heavy, Run Fast). Display names; ids must not change.
   ============================================================ */
const EX_NAMES={
  squat:'Back Squat',rdl:'Romanian Deadlift',split:'Split Squat',calf:'Calf Raise',farmer:'Farmer Carries',sled:'Sled Push',
  bench:'Bench Press',ohp:'Seated DB Overhead Press',incline:'Incline DB Press',lat:'Lateral Raise',tri:'Triceps Pushdown',face:'Face Pull',
  pullups:'Pull-Ups (Weighted When You Can)',row:'Barbell Row',cable:'Cable or Chest-Supported Row',rdelt:'Rear Delt Fly',curl:'Curls',
  knee:'Hanging Knee Raise or Dead Bug',pallof:'Pallof Press',
  l2_squat:'Squat Variation @ ~70%',l2_bench:'Bench Press @ ~70%',l2_pull:'Pull-Ups (Bodyweight or Light)',
  l2_ham:'Leg Curl or Hip-Bridge Walkout',l2_nordic:'Nordic Curls',
  light_squat:'Squat Variation',light_rdl:'Hip-Hinge Variation',light_split:'Split Squat or Lunge Variation',
  /* Lift Heavy */
  dl:'Deadlift (Conventional or Trap Bar)',press:'Standing Overhead Press',psquat:'Paused Back Squat',thrust:'Barbell Hip Thrust',
  lcurl:'Leg Curl',cgbench:'Close-Grip Bench Press',dip:'Dips (Weighted When You Can)',
  /* Run Fast */
  scalf:'Seated Calf Raise (Soleus)',copen:'Copenhagen Plank',stepup:'DB Step-Up',dbpress:'DB Bench Press',
  /* HYROX */
  boxsq:'Box Squat',lunge:'Walking Lunges (DB)',legcurl:'Leg Curl',plank:'Plank',cablerow:'Seated Cable Row',
  hx_ski:'SkiErg',hx_push:'Sled Push',hx_pull:'Sled Pull',hx_bbj:'Burpee Broad Jumps',hx_row:'Row',hx_farm:"Farmer's Carry",
  hx_lunge:'Sandbag Walking Lunges',hx_wb:'Wall Balls',
  vj_test:'Vertical Jump Test'
};
/* Equipment class (targets round to what your gym can load): bb, smith, db, stack, added, other */
const EX_EQ={squat:'bb',rdl:'bb',bench:'bb',row:'bb',l2_squat:'bb',l2_bench:'bb',
  split:'db',farmer:'db',ohp:'db',incline:'db',lat:'db',rdelt:'db',curl:'db',
  calf:'stack',tri:'stack',face:'stack',cable:'stack',pallof:'stack',
  pullups:'added',l2_pull:'added',sled:'other',
  dl:'bb',press:'bb',psquat:'bb',thrust:'bb',cgbench:'bb',lcurl:'stack',dip:'added',
  scalf:'stack',stepup:'db',dbpress:'db',
  boxsq:'bb',lunge:'db',legcurl:'stack',cablerow:'stack',hx_farm:'db',hx_push:'other',hx_pull:'other',hx_lunge:'other',j_jsq:'other'};

/* Warm-up ramps. bar:'bb' = your barbell weight from the Equipment Profile; step:'db' = your dumbbell step. */
const RAMPS={
  squat:{bar:'bb',step:5,top:true,ramp:[[.4,8],[.6,5],[.8,3]]},
  bench:{bar:'bb',step:5,top:true,ramp:[[.4,8],[.6,5],[.8,3]]},
  boxsq:{bar:'bb',step:5,top:true,ramp:[[.4,8],[.6,5],[.8,3]]},
  dl:{bar:'bb',step:5,top:true,ramp:[[.4,5],[.6,3],[.8,2]]},
  press:{bar:'bb',step:5,top:true,ramp:[[.5,5],[.7,3],[.85,2]]},
  rdl:{bar:'bb',step:5,ramp:[[.5,8],[.75,5]]},
  row:{bar:'bb',step:5,ramp:[[.5,8],[.75,5]]},
  ohp:{bar:5,step:'db',ramp:[[.5,8],[.75,4]]},
  pull:{}
};

/* Lifts shown in Progress charts and Goals, per program */
const LIFTS_BY={
  hybrid:[{id:'squat',name:'Back Squat'},{id:'rdl',name:'Romanian Deadlift'},{id:'bench',name:'Bench Press'},
    {id:'ohp',name:'DB Overhead Press (Per Hand)'},{id:'pullups',name:'Pull-Ups (Added lb)'},{id:'row',name:'Barbell Row'}],
  lift:[{id:'squat',name:'Back Squat'},{id:'dl',name:'Deadlift'},{id:'bench',name:'Bench Press'},
    {id:'press',name:'Standing Overhead Press'},{id:'pullups',name:'Pull-Ups (Added lb)'},{id:'row',name:'Barbell Row'}],
  run:[{id:'squat',name:'Back Squat'},{id:'rdl',name:'Romanian Deadlift'},{id:'stepup',name:'DB Step-Up (Per Hand)'},
    {id:'pullups',name:'Pull-Ups (Added lb)'},{id:'scalf',name:'Seated Calf Raise'}],
  hyrox:[{id:'boxsq',name:'Box Squat'},{id:'rdl',name:'Romanian Deadlift'},{id:'bench',name:'Bench Press'},
    {id:'ohp',name:'DB Shoulder Press (Per Hand)'},{id:'pullups',name:'Pull-Ups (Added lb)'},{id:'hx_push',name:'Sled Push (Added lb)'}]
};
/* Main lifts watched by the early-deload check */
const MAIN_BY={hybrid:['squat','bench','pullups'],lift:['squat','bench','dl','press'],run:['squat'],hyrox:['boxsq','bench']};

/* ============================================================
   EXERCISE ALTERNATES (busy gym / equipment taken)
   ratio = alternate load ÷ main-lift load for the same reps at the same effort (default; may be personalized).
   ============================================================ */
const A=(k,name,o)=>Object.assign({k,name},o||{});
const SMITH_NOTE='Target is the total load, including the Smith bar weight set in Settings → Equipment.';
const ALTS={
  squat:[A('hack','Hack Squat (Machine)',{ratio:.9,wl:'lb',inc:5,eq:'other',note:'Machines differ. First time: use the target as a starting point and adjust to the RPE.'}),
         A('goblet','Goblet Squat (DB or KB)',{ratio:.5,wl:'lb',inc:5,eq:'db',note:'One dumbbell at the chest. Front-loaded, so the core works harder and the same load feels heavier than on your back. If your heaviest dumbbell is too light, reps go up to keep the effort equal.'})],
  rdl:[A('smithrdl','Smith Machine RDL',{ratio:.95,wl:'lb',inc:5,eq:'smith',note:SMITH_NOTE}),
       A('dbrdl','Dumbbell RDL',{ratio:.42,wl:'lb each',inc:5,eq:'db'})],
  split:[A('lunge','DB Reverse Lunge',{ratio:1,wl:'lb each',inc:5,eq:'db'}),
         A('stepup','DB Step-Up (Knee-Height Box)',{ratio:.85,wl:'lb each',inc:5,eq:'db'})],
  calf:[A('lpcalf','Leg-Press Calf Press',{ratio:1,wl:'lb',inc:5,eq:'other',note:'Machines differ; adjust to the RPE.'}),
        A('smithcalf','Smith Machine Calf Raise',{ratio:1,wl:'lb',inc:5,eq:'smith',note:SMITH_NOTE})],
  farmer:[A('trapcarry','Trap-Bar Carry',{ratio:2,wl:'lb total',inc:5,eq:'other',note:'Total load, both hands combined.'}),
          A('suitcase','Suitcase Carry (One Hand)',{ratio:1,wl:'lb',inc:5,eq:'db',repsLabel:'30 m/side',note:'Same dumbbell, one side at a time. Stay tall.'})],
  sled:[A('bikespr','Air Bike Sprints',{rpeOnly:true,noW:true,repsLabel:'15 s hard',note:'Same 6 rounds, 40 s easy between. RPE 8–9 by the last round.'}),
        A('wlunge','DB Walking Lunge',{rpeOnly:true,wl:'lb each',repsLabel:'20 m',note:'Pick dumbbells that make the last round RPE 8–9.'})],
  bench:[A('dbbench','Dumbbell Bench Press',{ratio:.4,wl:'lb each',inc:5,eq:'db'}),
         A('chestpress','Machine Chest Press',{ratio:.9,wl:'lb',inc:5,eq:'stack',note:'Machines differ; adjust to the RPE.'})],
  ohp:[A('machineohp','Machine Shoulder Press',{ratio:1.7,wl:'lb',inc:5,eq:'stack',note:'Machine total vs. one dumbbell. Machines differ; adjust to the RPE.'}),
       A('arnold','Seated Arnold Press',{ratio:.85,wl:'lb each',inc:2.5,eq:'db'})],
  incline:[A('smithincline','Incline Smith Press',{ratio:2.1,wl:'lb',inc:5,eq:'smith',note:SMITH_NOTE}),
           A('inclinemachine','Incline Machine Press',{ratio:1.7,wl:'lb',inc:5,eq:'stack',note:'Machines differ; adjust to the RPE.'})],
  lat:[A('cablelat','Cable Lateral Raise (One Arm)',{ratio:.6,wl:'lb',inc:2.5,eq:'stack'}),
       A('leanlat','Lean-Away DB Lateral Raise (One Arm)',{ratio:.9,wl:'lb',inc:2.5,eq:'db'})],
  tri:[A('ohext','Overhead Cable Triceps Extension',{ratio:.75,wl:'lb',inc:2.5,eq:'stack'}),
       A('skull','EZ-Bar Skull Crusher',{ratio:.8,wl:'lb',inc:5,eq:'other'})],
  face:[A('rpd','Reverse Pec Deck',{ratio:1,wl:'lb',inc:5,eq:'stack',note:'Machines differ; adjust to the RPE.'}),
        A('yraise','Chest-Supported DB Y-Raise',{ratio:.2,wl:'lb each',inc:2.5,eq:'db'})],
  pullups:[A('pulldown','Lat Pulldown',{ratio:.8,bw:true,wl:'lb',inc:5,eq:'stack',note:'Target uses your latest bodyweight from Progress → Body.'}),
           A('sapulldown','Half-Kneeling 1-Arm Cable Pulldown',{ratio:.42,bw:true,wl:'lb',inc:2.5,eq:'stack',note:'Reps per arm. Uses your latest bodyweight from Progress → Body.'})],
  row:[A('dbrow','One-Arm DB Row',{ratio:.5,wl:'lb each',inc:5,eq:'db',note:'Reps per arm.'}),
       A('tbar','Chest-Supported T-Bar or Machine Row',{ratio:.85,wl:'lb',inc:5,eq:'other',note:'Machines differ; adjust to the RPE.'})],
  cable:[A('csdb','Chest-Supported DB Row',{ratio:.4,wl:'lb each',inc:5,eq:'db'}),
         A('machinerow','Seated Machine Row',{ratio:1,wl:'lb',inc:5,eq:'stack'})],
  rdelt:[A('rpd2','Reverse Pec Deck',{ratio:2,wl:'lb',inc:5,eq:'stack',note:'Assumes you log the rear delt fly as one dumbbell. Machines differ; adjust to the RPE.'}),
         A('cablerd','Cable Rear Delt Fly (Cross-Over)',{ratio:.6,wl:'lb',inc:2.5,eq:'stack'})],
  curl:[A('ezcurl','EZ-Bar Curl',{ratio:1.8,wl:'lb',inc:5,eq:'other'}),
        A('cablecurl','Cable Curl (Straight Bar)',{ratio:1.6,wl:'lb',inc:2.5,eq:'stack'})],
  knee:[A('revcrunch','Reverse Crunch',{rpeOnly:true}),
        A('captain',"Captain's Chair Knee Raise",{rpeOnly:true})],
  pallof:[A('bandpallof','Band Pallof Press',{rpeOnly:true,noW:true,note:'Pick a band that makes the last rep about RPE 8.'}),
          A('sideplank','Side Plank',{rpeOnly:true,noW:true,noR:true,repsLabel:'30–45 s/side'})],
  l2_nordic:[A('legcurl','Seated or Lying Leg Curl',{rpeOnly:true,wl:'lb',repsLabel:'8–10',note:'Heavy enough for RPE 8 with a slow 3 s lowering.'}),
             A('slcurl','Slider or Stability-Ball Leg Curl',{rpeOnly:true,noW:true,repsLabel:'8–12'})],
  /* Lift Heavy */
  dl:[A('trapdl','Trap-Bar Deadlift',{ratio:1.05,wl:'lb',inc:5,eq:'bb',note:'Trap bars weigh 45–70 lb; count the bar in the total.'}),
      A('blockpull','Block Pull (Below Knee)',{ratio:1.05,wl:'lb',inc:5,eq:'bb'})],
  press:[A('dbpressst','Standing DB Press',{ratio:.4,wl:'lb each',inc:5,eq:'db'}),
         A('landmine','Landmine Press (One Arm)',{ratio:.55,wl:'lb',inc:5,eq:'other',note:'Load on the bar end only. Reps per arm.'})],
  thrust:[A('glutebridge','Barbell Glute Bridge',{ratio:.9,wl:'lb',inc:5,eq:'bb'}),
          A('thrustmachine','Hip Thrust Machine',{ratio:1,wl:'lb',inc:5,eq:'other',note:'Machines differ; adjust to the RPE.'})],
  dip:[A('benchdip','Close-Grip DB Press',{rpeOnly:true,wl:'lb each'}),
       A('assistdip','Assisted Dip Machine',{rpeOnly:true,wl:'lb assist'})],
  /* Run Fast */
  scalf:[A('bentcalf','Bent-Knee Smith Calf Raise',{ratio:1,wl:'lb',inc:5,eq:'smith',note:SMITH_NOTE}),
         A('slcalfdb','Single-Leg DB Calf Raise',{ratio:.3,wl:'lb',inc:5,eq:'db'})],
  stepup:[A('rlunge2','DB Reverse Lunge',{ratio:1.1,wl:'lb each',inc:5,eq:'db'}),
          A('bss','Bulgarian Split Squat (DB)',{ratio:.9,wl:'lb each',inc:5,eq:'db'})],
  /* HYROX */
  boxsq:[A('hack2','Hack Squat (Machine)',{ratio:.9,wl:'lb',inc:5,eq:'other',note:'Machines differ; adjust to the RPE.'}),
         A('goblet2','Goblet Squat (DB or KB)',{ratio:.5,wl:'lb',inc:5,eq:'db'})]
};
/* Added in SUMMIT so every exercise has alternates where one makes sense */
const RO=(k,name,o)=>A(k,name,Object.assign({rpeOnly:true},o||{}));
const JUMP_ALT=o=>Object.assign({rpeOnly:true,noW:true,noR:true},o||{});
Object.assign(ALTS,{
  cgbench:[A('cgdb','Close-Grip DB Press (Neutral Grip)',{ratio:.38,wl:'lb each',inc:5,eq:'db'}),
           A('cgsmith','Close-Grip Smith Bench',{ratio:.95,wl:'lb',inc:5,eq:'smith',note:SMITH_NOTE})],
  lcurl:[A('lcurl2','Seated or Lying Leg Curl (Other Machine)',{ratio:1,wl:'lb',inc:5,eq:'stack',note:'Machines differ; adjust to the RPE.'}),
         RO('slcurl2','Slider or Stability-Ball Leg Curl',{noW:true,repsLabel:'8–12'})],
  copen:[RO('sideplank2','Side Plank',{noW:true,noR:true,repsLabel:'30–45 s/side'}),
         RO('addmach','Adductor Machine',{wl:'lb',repsLabel:'12–15',note:'Pick a weight that makes the last rep about RPE 8.'})],
  dbpress:[A('mchest','Machine Chest Press',{ratio:2.2,wl:'lb',inc:5,eq:'stack',note:'Machines differ; adjust to the RPE.'}),
           RO('pushup','Push-Ups (Feet Raised When Easy)',{noW:true,repsLabel:'10–20'})],
  lunge:[A('rlunge3','DB Reverse Lunge',{ratio:1,wl:'lb each',inc:5,eq:'db'}),
         A('splitdb','DB Split Squat',{ratio:1.05,wl:'lb each',inc:5,eq:'db'})],
  plank:[RO('deadbug','Dead Bug',{noW:true,noR:true,repsLabel:'10/side'}),
         RO('abwheel','Ab Wheel Rollout (Kneeling)',{noW:true,repsLabel:'8–12'})],
  cablerow:[A('csdb2','Chest-Supported DB Row',{ratio:.4,wl:'lb each',inc:5,eq:'db'}),
            A('machinerow2','Seated Machine Row',{ratio:1,wl:'lb',inc:5,eq:'stack'})],
  l2_ham:[RO('slcurl3','Slider or Stability-Ball Leg Curl',{noW:true,repsLabel:'8–12'}),
          RO('legcurl3','Seated or Lying Leg Curl',{wl:'lb',repsLabel:'10',note:'Moderate weight, RPE 7.'})],
  /* HYROX stations (no conversion: pick the effort, log it like the station) */
  hx_ski:[RO('ski_row','Row 500 m (No SkiErg)',{noW:true,noR:true,repsLabel:'500 m'}),RO('ski_bike','Air Bike 1 min Hard',{noW:true,noR:true,repsLabel:'1 min'})],
  hx_push:[RO('push_mill','Unpowered Treadmill Push',{noW:true,noR:true,repsLabel:'30 s',note:'Treadmill off, hands on the rails, drive hard. Use when there\'s no sled.'}),
           RO('push_lunge','Heavy DB Walking Lunge',{wl:'lb each',noR:true,repsLabel:'20 m'})],
  hx_pull:[RO('pull_rope','Rope Pull or Heavy Cable Row',{wl:'lb',noR:true,repsLabel:'20 m or 12 reps'}),
           RO('pull_tbar','Bent-Over DB Row (Heavy)',{wl:'lb each',repsLabel:'12'})],
  hx_bbj:[RO('bbj_burpee','Burpees (No Jump)',{noW:true,repsLabel:'10'}),RO('bbj_broad','Standing Broad Jumps',{noW:true,repsLabel:'10'})],
  hx_row:[RO('row_ski','SkiErg 500 m (No Rower)',{noW:true,noR:true,repsLabel:'500 m'}),RO('row_bike','Bike 1 min Hard',{noW:true,noR:true,repsLabel:'1 min'})],
  hx_lunge:[A('lunge_db','DB Walking Lunges',{ratio:.5,wl:'lb each',inc:5,eq:'db'}),A('lunge_bb','Barbell Walking Lunges (Back Rack)',{ratio:1.1,wl:'lb',inc:5,eq:'bb'})],
  hx_wb:[RO('wb_thr','DB Thrusters',{wl:'lb each',repsLabel:'15'}),RO('wb_slam','Med-Ball Squat-to-Throw (Against Floor)',{noW:true,repsLabel:'20'})],
  hx_run1:[RO('run_mill','Treadmill Run (Same Distance)',{noW:true,noR:true}),RO('run_bike','Bike or Rower (Same Time)',{noW:true,noR:true,note:'Same effort as the run would take.'})],
  /* Jump High (choose what your space and joints allow; keep max intent) */
  j_pogo:[RO('pogo_rope','Jump Rope (Fast)',JUMP_ALT({repsLabel:'20 s'})),RO('pogo_line','Line Hops (Front-Back)',JUMP_ALT())],
  j_box:[RO('box_sq','Squat Jump (No Box)',JUMP_ALT({note:'Land softly and reset each rep.'})),RO('box_tuck','Tuck Jump',JUMP_ALT())],
  j_snap:[RO('snap_drop','Drop Landing From Low Box',JUMP_ALT()),RO('snap_lat','Lateral Snap-Down',JUMP_ALT())],
  j_cmj:[RO('cmj_reach','Standing Reach Jump',JUMP_ALT()),RO('cmj_ball','Med-Ball Overhead Toss',JUMP_ALT({note:'Squat and throw the ball straight up as high as you can.'}))],
  j_broad:[RO('broad_box','Broad Jump onto Low Box',JUMP_ALT()),RO('broad_sl','Single-Leg Broad Jump to Stick',JUMP_ALT())],
  j_latb:[RO('latb_hop','Lateral Line Hops',JUMP_ALT()),RO('latb_skate','Skater Jumps',JUMP_ALT())],
  j_slhop:[RO('slhop_box','Single-Leg Box Jump (Low)',JUMP_ALT()),RO('slhop_line','Single-Leg Line Hops',JUMP_ALT())],
  j_appr:[RO('appr_1','1-Step Approach Jump',JUMP_ALT()),RO('appr_reach','Standing Reach Jump',JUMP_ALT())],
  j_appr3:[RO('appr3_2','2-Step Approach Jump',JUMP_ALT()),RO('appr3_box','Approach Jump onto Box',JUMP_ALT())],
  j_apprmax:[RO('apprmax_box','Max Approach Jump onto Box',JUMP_ALT()),RO('apprmax_st','Max Standing Reach Jump',JUMP_ALT())],
  j_slappr:[RO('slappr_st','Single-Leg Standing Jump',JUMP_ALT()),RO('slappr_box','Single-Leg Step-Up Jump',JUMP_ALT())],
  j_depth:[RO('depth_low','Depth Jump From Lower Box',JUMP_ALT()),RO('depth_hurdle','Continuous Hurdle Hops',JUMP_ALT())],
  j_hurdle:[RO('hurdle_line','Line Hops (Fast)',JUMP_ALT()),RO('hurdle_tuck','Repeated Tuck Jumps',JUMP_ALT())],
  j_broad3:[RO('broad3_1','Broad Jumps (Reset Each Rep)',JUMP_ALT()),RO('broad3_bound','Alternate-Leg Bounds',JUMP_ALT())],
  j_bound:[RO('bound_skip','Power Skips for Height',JUMP_ALT()),RO('bound_alt','Alternate-Leg Bounds (Short)',JUMP_ALT())],
  j_jsq:[RO('jsq_db','DB Jump Squat',{wl:'lb each',noR:true,note:'Light dumbbells, max intent.'}),RO('jsq_bw','Bodyweight Jump Squat',JUMP_ALT())],
  t_spanish:[RO('span_wall','Wall Sit',JUMP_ALT()),RO('span_legext','Leg Extension Hold (Isometric)',{wl:'lb',noR:true,repsLabel:'45 s',note:'Hold at about 60° knee bend. Pain under 3/10.'})],
  t_calf:[RO('calf_seat','Seated Calf Raise, Slow',{wl:'lb',repsLabel:'10',note:'3 s up, 3 s down.'}),RO('calf_smith','Smith Calf Raise, Slow',{wl:'lb',repsLabel:'10'})]
});
ALTS.l2_bench=ALTS.bench;ALTS.l2_pull=ALTS.pullups;ALTS.psquat=ALTS.squat;ALTS.l2_squat=ALTS.squat;ALTS.legcurl=ALTS.lcurl;
ALTS.hx_farm=ALTS.farmer;ALTS.hx_run2=ALTS.hx_run1;
const ALT_GROUPS=[['squat','Back Squat (Also Paused Squat)'],['rdl','Romanian Deadlift'],['split','Split Squat'],['calf','Calf Raise'],['farmer','Farmer Carries'],['sled','Sled Push'],
  ['bench','Bench Press (Also Lift 2, Close-Grip)'],['ohp','Seated DB Overhead Press'],['incline','Incline DB Press'],['lat','Lateral Raise'],['tri','Triceps Pushdown'],['face','Face Pull'],
  ['pullups','Pull-Ups (Also Lift 2)'],['row','Barbell Row'],['cable','Cable or Chest-Supported Row'],['rdelt','Rear Delt Fly'],['curl','Curls'],['knee','Hanging Knee Raise'],['pallof','Pallof Press'],['l2_nordic','Nordic Curls'],
  ['dl','Deadlift (Lift Heavy)'],['press','Overhead Press (Lift Heavy)'],['thrust','Hip Thrust (Lift Heavy)'],['dip','Dips (Lift Heavy)'],
  ['scalf','Seated Calf Raise (Run Fast)'],['stepup','DB Step-Up (Run Fast)'],['boxsq','Box Squat (HYROX)']];

/* ============================================================
   CARDIO ALTERNATES (injury such as a rolled ankle, or no safe place to run)
   ============================================================ */
const CARDIO=[
  {k:'bike',name:'Stationary or Air Bike',ankle:'Very low ankle load. Pedal with the arch or heel if the ankle is sore.',
   hr:'Expect HR about 5–15 bpm lower than running at the same effort.',stride:'15 s fast spin-up (high cadence), 45 s easy',hard:'High resistance, cadence 80–95'},
  {k:'row',name:'Rowing Machine',ankle:'Moderate ankle bend at the catch. Skip it if that position hurts.',
   hr:'Expect HR about 5–10 bpm lower than running.',stride:'10 strong strokes, then 45 s easy paddling',hard:'Damper 4–6, about 24–30 strokes/min, drive with the legs'},
  {k:'walk',name:'Incline Treadmill Walk',z2only:true,ankle:'Still loads the ankle on every step. Only for a mild tweak with pain-free walking.',
   hr:'Use HR and the talk test as usual.',stride:'',hard:''}
];

/* ============================================================
   MUSCLE GROUPS (Weekly Sets per Muscle Group chart)
   ============================================================ */
const MUSCLES=[['quads','Quads'],['hams','Hams/Glutes'],['chest','Chest'],['back','Back'],['shoulders','Shoulders'],['arms','Arms'],['calves','Calves'],['core','Core']];
const EX_MUSCLE={squat:['quads','hams'],rdl:['hams'],split:['quads','hams'],calf:['calves'],farmer:['core'],sled:['quads'],
  bench:['chest'],ohp:['shoulders'],incline:['chest'],lat:['shoulders'],tri:['arms'],face:['shoulders'],
  pullups:['back'],row:['back'],cable:['back'],rdelt:['shoulders'],curl:['arms'],knee:['core'],pallof:['core'],
  l2_squat:['quads','hams'],l2_bench:['chest'],l2_pull:['back'],l2_ham:['hams'],l2_nordic:['hams'],
  dl:['hams','back'],press:['shoulders'],psquat:['quads','hams'],thrust:['hams'],lcurl:['hams'],cgbench:['chest','arms'],dip:['chest','arms'],
  scalf:['calves'],copen:['core'],stepup:['quads','hams'],dbpress:['chest'],
  boxsq:['quads','hams'],lunge:['quads','hams'],legcurl:['hams'],plank:['core'],cablerow:['back'],
  t_calf:['calves'],t_spanish:['quads']};
const ALT_MUSCLE={bikespr:[],sideplank:['core'],dbrdl:['hams'],smithrdl:['hams']};

/* ============================================================
   HYROX (HYROX 2.0 plan, unchanged). Start date, start week and race date come from Settings.
   ============================================================ */
const HX_BASE_LEN=15;
const HX_BLOCKS={1:'Base',2:'Strength & Speed',3:'Peak & Test'};
const HX_TYPES={
  LOWER:{label:'Lower-Body Strength',abbr:'LWR',kind:'lift',mins:50},
  UPPER:{label:'Upper-Body Strength',abbr:'UPR',kind:'lift',mins:50},
  HYROX:{label:'HYROX Conditioning',abbr:'HYX',kind:'lift',mins:55},
  QA:{label:'Speed Run · 800 m Repeats',abbr:'SPD',kind:'run',mins:48},
  Z2:{label:'Aerobic Run',abbr:'AER',kind:'run',mins:45},
  QB:{label:'Tempo Run',abbr:'TMP',kind:'run',mins:36},
  EASY:{label:'Easy Run',abbr:'EZ',kind:'run',mins:30},
  TEST5K:{label:'5K Time Trial',abbr:'5K',kind:'run',mins:40},
  MOB:{label:'Mobility',abbr:'MOB',kind:'mob',mins:15},
  RACE:{label:'Race Day',abbr:'RACE',kind:'race',mins:0},
  OFF:{label:'Rest',abbr:'OFF',kind:'off',mins:0},
  SKIP:{label:'Skipped',abbr:'—',kind:'skip',mins:0}
};
const HX_DEFMIN={Z2:'45',EASY:'30',QA:'5',QB:'2'};
const HX_REST=D('OFF',{note:'Rest. Light walking or the Mobility routine (Modify Session → Swap) if you want.'});
const HX_PLAN=[
{n:1,block:1,rpe:'7',lifts:'4x6',focus:'Find your working weights and log baselines. Running and circuit volume start low.',days:[
  D('LOWER',{note:'Start light, about 3 reps in the tank. Enter your own weights and reps.'}),
  D('QA',{reps:3,note:'First time: 3 × 800 m. Controlled, not all-out.'}),
  D('UPPER',{note:'About 3 reps in the tank. Enter your own weights and reps.'}),
  D('Z2',{min:'30',mi:'3',note:'Log pace and HR. This is your aerobic baseline.'}),
  D('HYROX',{rd:2,rest:180,note:'First time: 2 rounds to learn each station. Smooth, not fast. Log the sled and sandbag weights you use.'}),
  D('QB',{tmi:1,note:'1 mi tempo this week. Comfortably hard, not a race.'}),
  HX_REST]},
{n:2,block:1,rpe:'7.5–8',lifts:'4x6',focus:'Add weight where last week was clean. Circuit goes to 3 rounds.',days:[
  D('LOWER'),D('QA',{reps:4}),D('UPPER'),D('Z2',{min:'35',mi:'3.5'}),
  D('HYROX',{rd:3,rest:180,note:'First time at 3 rounds. Keep 3 min between rounds.'}),
  D('QB',{tmi:1.5}),HX_REST]},
{n:3,block:1,rpe:'8',lifts:'4x6',focus:'Add weight where last week was clean.',days:[
  D('LOWER'),D('QA',{reps:4}),D('UPPER'),D('Z2',{min:'40',mi:'4'}),D('HYROX',{rd:3,rest:180}),D('QB',{tmi:1.5}),HX_REST]},
{n:4,block:1,rpe:'8–9',lifts:'4x6',focus:'Hardest week of Block 1',days:[
  D('LOWER'),D('QA',{reps:5,note:'First week at the full 5 × 800 m.'}),D('UPPER'),D('Z2',{min:'45',mi:'4–4.5'}),
  D('HYROX',{rd:3,rest:150}),D('QB',{tmi:2,note:'First full 2 mi tempo.'}),HX_REST]},
{n:5,block:1,rpe:'Deload',lifts:'4x6',deload:true,focus:'Deload: sets cut by a third, load −10%, no finishers, 2-round circuit, no tempo',days:[
  D('LOWER'),D('QA',{reps:3,note:'Deload: 3 × 800 m at last week\'s pace, full recoveries.'}),D('UPPER'),
  D('Z2',{min:'30',mi:'3'}),D('HYROX',{rd:2,rest:180,note:'Deload: 2 rounds at an easy, steady pace.'}),
  D('EASY',{min:'30'}),HX_REST]},
{n:6,block:1,rpe:'8',lifts:'4x6',test:true,focus:'Test week: beat Week 3 loads. Timed circuit {d3}, 5K {d5} ({d3}/{d4} sessions swap this week).',days:[
  D('LOWER'),D('QA',{reps:4,note:'Keep it controlled. 5K on {D5}.'}),D('UPPER'),
  D('HYROX',{rd:3,rest:180,timed:true,note:'Test: timed circuit. 3 rounds, 3 min rest. Use the race clock below.'}),
  D('EASY',{min:'30',note:'Easy. Keep legs fresh for {D5}.'}),
  D('TEST5K',{note:'First 5K test. Strong, even effort.'}),HX_REST]},
{n:7,block:2,rpe:'7.5',lifts:'4x5',focus:'Main lifts drop to 4x5. Start at your Week 4 4x6 weight.',days:[
  D('LOWER'),D('QA',{reps:5}),D('UPPER'),D('Z2',{min:'45',mi:'4.5'}),D('HYROX',{rd:3,rest:150}),D('QB',{tmi:2}),HX_REST]},
{n:8,block:2,rpe:'8',lifts:'4x5',focus:'Add weight where last week was clean.',days:[
  D('LOWER'),D('QA',{reps:5}),D('UPPER'),D('Z2',{min:'45',mi:'4.5'}),D('HYROX',{rd:3,rest:120}),D('QB',{tmi:2}),HX_REST]},
{n:9,block:2,rpe:'8',lifts:'4x5',focus:'Add weight where last week was clean.',days:[
  D('LOWER'),D('QA',{reps:5}),D('UPPER'),D('Z2',{min:'50',mi:'5'}),D('HYROX',{rd:3,rest:120}),D('QB',{tmi:2}),HX_REST]},
{n:10,block:2,rpe:'8–9',lifts:'4x5',focus:'Hardest week of Block 2',days:[
  D('LOWER'),D('QA',{reps:5,note:'Aim for every rep a touch faster than Week 7.'}),D('UPPER'),D('Z2',{min:'50',mi:'5'}),
  D('HYROX',{rd:3,rest:120}),D('QB',{tmi:2,note:'Aim for the faster end of your tempo range.'}),HX_REST]},
{n:11,block:2,rpe:'Deload',lifts:'4x5',deload:true,focus:'Deload: sets cut by a third, load −10%, no finishers, 2-round circuit, no tempo',days:[
  D('LOWER'),D('QA',{reps:3,note:'Deload: 3 × 800 m, full recoveries.'}),D('UPPER'),
  D('Z2',{min:'35',mi:'3.5'}),D('HYROX',{rd:2,rest:180,note:'Deload: 2 rounds at an easy, steady pace.'}),
  D('EASY',{min:'30'}),HX_REST]},
{n:12,block:2,rpe:'8–9',lifts:'4x5',test:true,focus:'Test week: beat Week 10 loads. Timed circuit {d3}, 5K {d5} ({d3}/{d4} sessions swap this week).',days:[
  D('LOWER'),D('QA',{reps:4,note:'Keep it controlled. 5K on {D5}.'}),D('UPPER'),
  D('HYROX',{rd:3,rest:180,timed:true,note:'Test: timed circuit (3 rounds, 3 min rest). Week 15 repeats this exact format, so note your station loads.'}),
  D('EASY',{min:'30',note:'Easy. Keep legs fresh for {D5}.'}),
  D('TEST5K',{note:'5K time trial. Compare to Week 6.'}),HX_REST]},
{n:13,block:3,rpe:'7.5',lifts:'4x6',focus:'Back to 4x6. Start about 6% under your Week 9 4x5 weights.',days:[
  D('LOWER'),D('QA',{reps:5}),D('UPPER'),D('Z2',{min:'50',mi:'5'}),D('HYROX',{rd:3,rest:120}),D('QB',{tmi:2}),HX_REST]},
{n:14,block:3,rpe:'8.5–9',lifts:'4x6',focus:'Hardest week of the program. Add weight only if clean.',days:[
  D('LOWER'),D('QA',{reps:5}),D('UPPER'),D('Z2',{min:'55',mi:'5'}),
  D('HYROX',{rd:3,rest:90,note:'Shortest round rest of the program: 90 s.'}),
  D('QB',{tmi:2,note:'Hold the faster end of your tempo range.'}),HX_REST]},
{n:15,block:3,rpe:'Deload',lifts:'4x6',deload:true,test:true,focus:'Deload and finish: lifts −10% with fewer sets, then re-test the timed circuit ({d3}) and 5K ({d5})',days:[
  D('LOWER'),D('EASY',{min:'30',note:'Easy run. No intervals this week.'}),D('UPPER'),
  D('HYROX',{rd:3,rest:180,timed:true,note:'Final timed circuit (3 rounds, 3 min rest), same format as Week 12. For a direct comparison, type in your Week 12 sled and sandbag weights.'}),
  D('EASY',{min:'25',note:'Short and easy. {D5} is the final 5K.'}),
  D('TEST5K',{note:'Final 5K. Compare to Weeks 6 and 12.'}),
  D('OFF',{note:'Program complete. Re-test baselines and plan the next block from your Week 14 loads.'})]}
];
function hxGenWeek(n){
  const k=n-16,pos=k%4,cyc=Math.floor(k/4),block=4+cyc,lifts=cyc%2===0?'4x5':'4x6';
  const prevBuild=n===16?14:n-2;
  if(pos===0)return {n,block,ext:true,rpe:'7.5',lifts,focus:`New cycle. Start from your Week ${prevBuild} weights.`,days:[
    D('LOWER'),D('QA',{reps:5}),D('UPPER'),D('Z2',{min:'45',mi:'4.5'}),D('HYROX',{rd:3,rest:150}),D('QB',{tmi:2}),HX_REST]};
  if(pos===1)return {n,block,ext:true,rpe:'8',lifts,focus:'Add weight where last week was clean.',days:[
    D('LOWER'),D('QA',{reps:5}),D('UPPER'),D('Z2',{min:'50',mi:'5'}),D('HYROX',{rd:3,rest:120}),D('QB',{tmi:2}),HX_REST]};
  if(pos===2)return {n,block,ext:true,rpe:'8.5–9',lifts,focus:'Hardest week of the cycle. Add weight only if clean.',days:[
    D('LOWER'),D('QA',{reps:5}),D('UPPER'),D('Z2',{min:'50',mi:'5'}),D('HYROX',{rd:3,rest:90}),D('QB',{tmi:2}),HX_REST]};
  return {n,block,ext:true,rpe:'Deload',lifts,deload:true,focus:'Deload: sets cut by a third, load −10%, no finishers, 2-round circuit, no tempo',days:[
    D('LOWER'),D('QA',{reps:3}),D('UPPER'),D('Z2',{min:'35',mi:'3.5'}),D('HYROX',{rd:2,rest:180}),D('EASY',{min:'30'}),
    D('OFF',{note:'Cycle complete. Re-test, then add another cycle if you want to continue.'})]};
}
/* Running between stations: eases in slowly from Week 6 */
function hxRuns(w){
  const n=w.n;
  if(w.taper)return [200];
  if(n<=5)return [];
  if(w.ext){if(w.deload)return [400];const cyc=Math.floor((n-16)/4),d=Math.min(1000,500+100*cyc);return [d,d]}
  if(n===15)return [400,400];
  if(w.deload)return [200];
  const T={6:[200],7:[200],8:[400],9:[400],10:[400,200],12:[400,400],13:[400,400],14:[500,500]};
  return T[n]||[];
}
function hxBBJ(w){if(w.n<7)return 0;if(w.taper)return 6;if(w.n===15)return 10;return w.deload?6:10}
/* Race-pace shares (rules of thumb, not official numbers) */
const RACE_SHARE={run:.50,rox:.08,st:.42};
const STATIONS=[
  {id:'hx_ski',name:'SkiErg',share:.125,race:'1000 m',scale:()=>.5,est:2.2},
  {id:'hx_push',name:'Sled Push',share:.10,race:'50 m',scale:()=>.4,est:.7},
  {id:'hx_pull',name:'Sled Pull',share:.125,race:'50 m',scale:()=>.4,est:.9},
  {id:'hx_bbj',name:'Burpee Broad Jumps',share:.13,race:'80 m',scale:it=>(parseFloat(it&&it.reps)||10)/45,est:.9},
  {id:'hx_row',name:'Row',share:.13,race:'1000 m',scale:()=>.5,est:2.1},
  {id:'hx_farm',name:"Farmer's Carry",share:.06,race:'200 m',scale:()=>.2,est:.5},
  {id:'hx_lunge',name:'Sandbag Lunges',share:.13,race:'100 m',scale:()=>.2,est:1},
  {id:'hx_wb',name:'Wall Balls',share:.20,race:'100 reps',scale:()=>.2,est:1.2}
];
const WEAK_RX={
  hx_ski:'3 × 250 m SkiErg at goal pace, 60 s rest',hx_push:'3 × 15 m sled push, 60 s rest',
  hx_pull:'3 × 15 m sled pull, 60 s rest',hx_bbj:'3 × 8 burpee broad jumps, 45 s rest',
  hx_row:'3 × 250 m row at goal pace, 60 s rest',hx_farm:"3 × 40 m farmer's carry, 45 s rest",
  hx_lunge:'3 × 10 sandbag lunge steps, 60 s rest',hx_wb:'3 × 15 wall balls unbroken, 45 s rest'
};

/* Holidays (computed for any year, so notes only show when a holiday really falls in the plan) */
const HOLI_CACHE={};
function nthDow(y,m,dow,n){const d=new Date(y,m,1);const off=(dow-d.getDay()+7)%7;return new Date(y,m,1+off+7*(n-1))}
function lastDow(y,m,dow){const d=new Date(y,m+1,0);return new Date(y,m,d.getDate()-((d.getDay()-dow+7)%7))}
function easter(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),
  h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=((h+l-7*m+114)%31)+1;return new Date(y,mo-1,da)}
function holidays(y){
  if(HOLI_CACHE[y])return HOLI_CACHE[y];
  const k=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  const tg=nthDow(y,10,4,4),H={};
  H[k(new Date(y,0,1))]="New Year's Day";H[k(easter(y))]='Easter Sunday';H[k(lastDow(y,4,1))]='Memorial Day';
  H[k(new Date(y,6,4))]='Independence Day';H[k(nthDow(y,8,1,1))]='Labor Day';H[k(tg)]='Thanksgiving';
  H[k(new Date(y,10,tg.getDate()+1))]='Day after Thanksgiving';H[k(new Date(y,11,24))]='Christmas Eve';
  H[k(new Date(y,11,25))]='Christmas Day';H[k(new Date(y,11,31))]="New Year's Eve";
  return HOLI_CACHE[y]=H;
}
function holidayOf(key){return holidays(Number(key.slice(0,4)))[key]||null}

/* Progression rule for each PLAN week number (identical in Trainer and HYROX 2.0) */
const BASE_RULES={2:{from:1,mode:'inc'},3:{from:2,mode:'inc'},4:{from:3,mode:'inc'},5:{from:4,mode:'pct',pct:.9},
  6:{from:3,mode:'inc'},7:{from:4,mode:'hold'},8:{from:7,mode:'inc'},9:{from:8,mode:'inc'},10:{from:9,mode:'inc'},
  11:{from:10,mode:'pct',pct:.9},12:{from:10,mode:'inc'},13:{from:9,mode:'pct',pct:.94},14:{from:13,mode:'inc'},15:{from:14,mode:'pct',pct:.9}};
function baseRule(n){
  if(n<=15)return BASE_RULES[n]||null;
  const pos=(n-16)%4;
  if(pos===0)return {from:n===16?14:n-2,mode:'hold'};
  if(pos===3)return {from:n-1,mode:'pct',pct:.9};
  return {from:n-1,mode:'inc'};
}

/* ============================================================
   CARRY-OVER: when you switch plans, your logged lifts set the new plan's starting weights.
   target id: [[source id, ratio]] used when the exact exercise wasn't in your previous plan.
   Ratios are rough conversions of estimated max; the app tells you to adjust if a weight feels off.
   ============================================================ */
const CARRY_MAP={squat:[['boxsq',1],['psquat',1.25],['l2_squat',1.4]],boxsq:[['squat',1],['psquat',1.25]],psquat:[['squat',.8],['boxsq',.8]],
  dl:[['rdl',1.35]],rdl:[['dl',.7]],thrust:[['dl',.8]],press:[['ohp',1.6]],ohp:[['press',.6],['dbpress',.7]],
  bench:[['cgbench',1.1],['dbpress',2.3],['l2_bench',1.4]],cgbench:[['bench',.85]],dbpress:[['bench',.4]],incline:[['dbpress',.85],['ohp',1.1]],
  row:[['cable',1],['cablerow',1]],cable:[['cablerow',1],['row',1]],cablerow:[['cable',1],['row',1]],lcurl:[['legcurl',1]],legcurl:[['lcurl',1]],
  lunge:[['split',1],['stepup',1]],split:[['lunge',1],['stepup',1.1]],stepup:[['split',.9],['lunge',.9]],
  scalf:[['calf',.8]],calf:[['scalf',1.2]],farmer:[['hx_farm',1]],hx_farm:[['farmer',1]],pullups:[['l2_pull',1]],tri:[['tri',1]]};
