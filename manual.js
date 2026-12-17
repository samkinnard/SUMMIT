"use strict";
/* ============================================================
   manual.js: the SUMMIT user manual, plus TXT and PDF export.
   Loaded by index.html after engine.js. No DOM access except in download helpers.
   Text: '**Lead:** rest' makes "Lead:" bold in the PDF.
   ============================================================ */
const MANUAL=[
['Getting Started',[
 'SUMMIT is a training app with four plans: Hybrid, Lift Heavy, Run Fast and HYROX. It shows each day\'s session, gives you a target for every set, logs what you do, and tracks progress toward your goals. Everything is stored on this device only.',
 '**First launch:** tap Start to pick a plan and a start date, or Import Backup to continue from SUMMIT, Trainer or HYROX Trainer.',
 '**Coming from Trainer:** import your Trainer backup. It continues in the Hybrid plan on Trainer\'s original calendar (Week 1 = Oct 26, 2026), so every logged workout stays in the same week and day, and your next targets pick up exactly where you left off. Settings, goals, equipment, alternates and calendar changes all carry over.',
 '**Coming from HYROX Trainer:** import your HYROX Trainer 1.0 or 2.0 backup. It continues in the HYROX plan with the same start date, start week, race date, race weights and settings. 1.0 backups keep 1.0\'s start (Nov 9, 2026).',
 '**Same phone, same web address:** if SUMMIT runs on the same site as Trainer or HYROX Trainer, the welcome screen offers to copy their data directly. The original app is never changed.',
 '**Install on iPhone:** open SUMMIT in Safari, tap Share, then Add to Home Screen. It opens full screen like any other app.',
 '**Offline use:** after the first load with a signal, the app\'s files are saved on the phone, so it opens in the gym with no signal.',
 '**Updates:** when a new version is uploaded, the app downloads it in the background and shows "Update ready." Export a backup, then tap Reload.',
 '**Safari vs Home Screen:** on iPhone they keep separate data. Use one of them, and move data between them with Export and Import.',
 '**Protect your data:** clearing Safari website data can erase your logs. Export a backup every week and keep a copy off the phone.'
]],
['The Plans',[
 '**Hybrid:** Mon Legs, Tue Zone 2, Wed Push, Thu quality run (intervals, tempo or long run), Fri Pull, Sat Lift 2, Sun Mobility. Main lifts 4 × 5, then 4 × 4, then 4 × 5. Running builds through the blocks: intervals 4 × 3 min → 5 × 3 → 4 × 4 → 5 × 4, tempo 15 → 20 → 25 min → 3 × 8 min, long run 50 → 60 → up to 75 min, Zone 2 45 → 55 min (up to 60 in extra cycles).',
 '**Lift Heavy:** strength first. Mon Lower A (squat), Tue Upper A (bench), Wed Zone 2 cardio, Thu Lower B (deadlift), Fri Upper B (overhead press), Sat Zone 2 cardio, Sun Mobility. Main lifts 5 × 5, then 5 × 3, then 4 × 3. Cardio stays at the minimum that supports recovery: two Zone 2 sessions of 30 to 45 minutes (run, bike or rower) and one sled finisher.',
 '**Run Fast running level:** at start-up, choose Newer Runner, Regular Runner or Experienced Runner (change it any time in Settings → Plan). Newer runners run about 25% less, with the long run capped at 70 minutes, one fewer interval rep and Sunday as a rest day. Experienced runners run about 20% more, with the long run building to 105 minutes and one extra interval rep.',
 '**Run Fast:** running first. Mon easy run with strides, Tue intervals, Wed Strength A, Thu threshold run, Fri Strength B, Sat long run (50 building to 90 minutes), Sun optional easy run. Strength is short and supplemental: one heavy squat (3 × 6, then 3 × 4, then 3 × 5) plus calves, hamstrings and single-leg work. 5K test in Week 6, 10K tests in Weeks 12 and 15.',
 '**HYROX:** the HYROX 2.0 plan. Lower-body strength, an 800 m speed session, upper-body strength, an aerobic run, the race-order station circuit and a tempo run, with one rest day. Start on any date and weekday, at a later week if you like, and add a race date for an automatic taper.',
 '**Blocks:** every plan has the same 15-week shape. Block 1 is Weeks 1 to 6, Block 2 is Weeks 7 to 12, Block 3 is Weeks 13 to 15. Deload weeks are 5, 11 and 15; test weeks are 6 and 12 (and 15 in Run Fast and HYROX). Extra weeks run in 4-week cycles: 3 build weeks and a deload.',
 '**Changing plans:** Settings → Plan → Change Plan. The new plan starts after your last logged workout. Every workout you have logged is kept, and Previous Plans lets you switch back.',
 '**Starting points carry over:** when you switch, your latest working sets (deload weeks skipped) and 5K/10K results are saved. In the new plan, Week 1 targets come from them, converted when the exercise changes (for example back squat to box squat, or DB press to barbell press), at the new plan\'s Week 1 effort. After a break of 3 or more weeks, starting weights drop 5%; after 8 or more weeks, 10%. Race results set HYROX pace targets and run-goal estimates.',
 '**Session lengths:** strength sessions are kept to about 60 minutes. Runs (in every plan) and HYROX circuits are not capped: long runs, race tests and the longer circuits can take more than an hour.',
 '**Header words:** the words under SUMMIT show your plan\'s focus: Athleticism · Explosiveness (Hybrid), Strength · Power (Lift Heavy), Speed · Endurance (Run Fast), HYROX Training (HYROX). With Jump High on, the second word becomes Explosiveness.'
]],
['Jump High',[
 '**What it is:** an option for Hybrid, Lift Heavy and Run Fast that adds vertical-jump training. Turn it on when you start, or any time in Settings → Plan. Turned on mid-plan, it starts today (tomorrow if today is already logged); days you already logged keep showing exactly what you did. Turning it off works the same way.',
 '**Jump blocks:** two a week, done right after the warm-up while your legs are fresh (Hybrid: Legs and Lift 2; Lift Heavy: Lower A and Lower B; Run Fast: Strength A and B). One block is vertical and reactive (pogo hops, box and depth jumps, hurdle hops, max countermovement jumps); the other is approach and horizontal jumps and single-leg work.',
 '**Tendon block:** once a week, at the end of the session: a Spanish squat hold (or wall sit) and slow single-leg calf raises. These load the knee and Achilles tendons so they keep up with the jumping. Pain should stay under 3 out of 10.',
 '**Progression:** Block 1 builds landing mechanics with about 50 to 60 foot contacts per session. Block 2 adds depth jumps and approach jumps (about 60 contacts). Block 3 is max-intent power: fewer, harder contacts (about 35 to 45). Deload weeks halve the volume.',
 '**Vertical Jump Test:** in test weeks, log your best of 3 jumps in inches. Use the same method each time (wall or Vertec reach, or a jump mat or app). Progress → Stats charts it, and you can set a target in Settings → Goals.',
 '**Replaces, not adds:** on jump days the jump and tendon blocks take the place of some accessory work (for example calf raises and finishers), so sessions stay at about 60 minutes.',
 '**Rules:** every jump at max intent with full rest; stop the block when landings get loud or sloppy. Jump work is never done tired.'
]],
['The Today Screen',[
 '**Week strip:** tap any day to open it. Use ‹ Week and Week › to move between weeks, and Jump to Today to come back. A check mark means done; an ✕ means skipped; ⇄ means another workout replaced the plan; + means an extra workout.',
 '**Pills under the strip:** the block, the week\'s planned effort (RPE), the main-lift sets and reps, special weeks (Deload, Test, Repeat, Pause, Taper) and how much of the plan you\'ve completed.',
 '**Mark Complete and Skip:** record how the day went. Tap again to undo.',
 '**Modify Session:** one menu for everything that changes today\'s session. Its header shows what is changed (for example "35 min · Swapped").',
 '**Session Length:** the full plan length is estimated from the actual sets, reps and rest. The shorter options are always 10 and 20 minutes under it (for example 45, 35 and 25 minutes). Lift days drop finishers first, then trim rest, optional accessories and sets until it fits; main lifts are never dropped. Run days shorten the warm-up, then the number of reps, keeping the effort. Options shorter than 20 minutes (lifts) or 15 minutes (runs) are not offered.',
 '**Swap Today\'s Session:** do a different session type today.',
 '**Injured or can\'t run:** on run days, do the session on a bike, rower or incline walk at the same minutes and effort.',
 '**Move to Another Day:** lists this week\'s open days, best first, and warns about hard days back to back. A missed session moved to a later day leaves rest in its place. Undo Move puts it back.',
 '**Did Something Different and + Add Workout:** log a workout that replaced the plan, or one on top of it (see Logging Other Workouts).',
 '**Ill or Travelling?:** Shift Plan Forward 1 Week and Repeat This Week (see The Plan Screen).',
 '**Treadmill runs:** tick Ran on a treadmill in the run log. Older runs count as outdoor. The Zone 2 pace goal and chart use one surface, whichever most of your last 6 Zone 2 runs were on, because treadmill pace isn\'t comparable with outdoor pace. Treadmill 5K and 10K tests still count toward run-time goals and show as hollow dots, since they usually run a little fast.',
 '**Session Notes:** notes, sleep (if Track Sleep is on) and session RPE. On run days the session RPE fills in from the Run Feel you enter in the run log, so you only enter it once.',
 '**Banners:** a reminder when your last backup is more than 7 days old, what\'s new after an update (tap to expand), and a fatigue warning when the early-deload signs line up.'
]],
['Starting and Finishing a Workout',[
 '**Start Workout:** on lift, run and mobility days. A dialog reminds you to start the same workout on your watch. The session clock starts and focus mode opens.',
 '**Focus mode:** one step at a time with bigger buttons: warm-up, jump block, each exercise or superset pair, mobility and cooldown. On run days: the brief, intervals or strides, then your run log. On HYROX circuit days, one round at a time with every station.',
 '**Supersets:** focus mode switches to the other exercise each time you tap a set done.',
 '**Finish Workout:** confirm, and the clock stops and the day is marked complete. A summary shows time against the plan, sets done, volume, new PRs and goal progress, and asks for a session RPE (on run days, the Run Feel).',
 '**Automatic pause:** if the clock reaches 10 minutes past the planned length, it pauses itself. Resume Clock adds another 10 minutes.',
 '**Rest timer:** starts automatically when you tick a set (turn this off in Settings → Workout Preferences). It keeps the right time through screen locks and reloads. In focus mode a large countdown stays pinned at the top.'
]],
['Logging Lifts',[
 '**Week 1:** enter your own weight and reps for every set. Those numbers become your starting point.',
 '**Targets and ceilings:** from Week 2, each set shows "Target = XX lbs for X reps. Do Not Exceed XX lbs." Type what you actually lift. Leave a box blank and tap the set number to log the target as-is. Copy Set 1 fills the remaining sets.',
 '**Done sets:** tap the set number when a set is finished. Only done sets count toward progression, PRs and charts.',
 '**Set RPE:** optional effort rating for each set (10 = no more reps possible, 9 = one left, 8 = two left). It can speed up or hold your next target.',
 '**PR badge:** appears on a done set that beats your previous best estimated max or top weight for that exercise.',
 '**Plate calculator:** under barbell and Smith machine targets, a Load line shows the plates per side. Tap it to check a weight you typed.',
 '**Warm-up sets:** squat, bench and box squat ramp at about 40% × 8, 60% × 5 and 80% × 3 (plus a 90% single in the hardest weeks). Deadlift: 40% × 5, 60% × 3, 80% × 2. Overhead press: 50% × 5, 70% × 3, 85% × 2. RDL and barbell row: 50% × 8, 75% × 5.',
 '**Prescribed exercise:** every exercise (except the jump test) has approved alternates. Pick the one you want as your default in Settings → Equipment & Alternates → Prescribed Exercises, or tap Make This My Prescribed Exercise under the exercise menu. Days you already logged keep the version you did.',
 '**Alternates (busy gym):** every exercise has up to 2 alternates. The alternate\'s target is converted from the main lift\'s target at the same effort. If every alternate set is done at its target reps, the main lift progresses next week as if you\'d done it. After 2+ sessions with RPE logged, the app learns your own ratio.'
]],
['Logging Runs and Cardio',[
 '**Zone 2 and easy runs:** conversational pace, full sentences. Hybrid adds 4 to 6 strides from Week 2; Run Fast adds them on Monday.',
 '**Intervals:** 10 min easy, then the hard reps with easy jogging between, then a cooldown. Hard = RPE 8 to 9 (about 3 to 5K effort); Block 3 of Run Fast moves to 10K effort (RPE 7 to 8).',
 '**Tempo and threshold:** RPE 7, comfortably hard, about the pace you could hold for an hour. Run Fast uses cruise intervals (for example 3 × 8 min with 2 min easy) as well as continuous tempo runs.',
 '**Long run:** easy effort. Over 75 minutes, take water and about 30 to 60 g of carbohydrate per hour.',
 '**Pace targets (Hybrid and Run Fast):** each run shows a target pace from your latest 5K or 10K test or race (or the Best Recent 5K in Settings → Plan). Intervals ≈ 5K race pace, Block 3 Run Fast intervals = 10K pace, tempo and threshold ≈ 7 to 9.5% slower than 5K pace, easy runs a guide range "or slower". A new test resets them. Without one, they get about 1.5% faster at most once every 4 weeks, and only if your last 3 interval or tempo runs felt on target (Run Fast: RPE 9 or less for intervals, 8 or less for tempo) and your logged rep pace wasn\'t slower than the target.',
 '**Progress tag:** every run in Hybrid and Run Fast starts with a tag: ↑ Step Up (bigger than last time, because the last one was on target), = Hold or = Same (repeat the last size, for example after a run that felt too hard), ⚠ Capped (shortened by a safety check), or New (nothing to compare yet). Next to it: your last run of the same kind (minutes, pace, Run Feel), then a one-line reason.',
 '**Safety checks:** (1) no run is planned more than 10% longer than your longest run in the last 30 days (a 2025 study of 5,205 runners found injury risk rose past that point); (2) a week\'s running stays within 30% of your average for the 3 weeks before (from your logs; extra minutes come off the optional run, then the long run, then Zone 2, never below 20 min); (3) a session only gets bigger if the last one of the same kind was finished at or under its target Run Feel, and hard sessions grow one step at a time. Log time and Run Feel on every run so the checks use your real training.',
 '**HYROX runs:** 800 m repeats at 5K pace, an aerobic run and a tempo run, with pace targets from your latest 5K test (or the 5K time in Settings → Plan).',
 '**Run log:** time, distance, average heart rate and Run Feel. Pace is calculated for you. On interval and tempo days (Hybrid, Run Fast) an optional Avg Pace of Hard Reps box checks your pace targets.',
 '**Heart-rate zones:** with Max HR in Settings, Zone 2 is about 60 to 70%, tempo 80 to 87% and intervals 88 to 95% of max (heart-rate reserve when resting HR is set). The talk test and RPE win over the numbers.',
 '**Predicted 10K:** the Riegel formula (T2 = T1 × (D2 ÷ D1)^1.06) from your latest test, race or baseline. An estimate, less reliable far from the source distance.'
]],
['HYROX Circuit and Race',[
 '**Circuit:** stations run in race order: SkiErg, sled push, sled pull, burpee broad jumps, row, farmer\'s carry, sandbag lunges, wall balls. Each round is one "set" of every station. Running between stations eases in from Week 6.',
 '**Race clock:** tap Start, then Split as you finish each run, station and rest. You get a time for each piece and totals for stations, running and rest. Splitting into a round rest starts the rest timer.',
 '**Race pace:** set a goal finish time in Settings → Plan. Each station and run shows a goal pace for the training piece, and the race clock compares your splits with it. These come from typical shares of race time, a rough guide only.',
 '**Weak station:** Progress → Stats → Stations averages your last 3 timed circuits. The station furthest behind gets a short extra block on full-length circuit days. Pick a fixed focus or turn it off in Settings → Plan.',
 '**Station loads:** sled, sandbag and carry loads go up only after two clean weeks at the same load, and stop at the race weights you set in Settings → Equipment. Race standards vary by division and can change: check the current official HYROX rulebook.',
 '**Taper:** with a race date inside the plan, race week becomes a taper (short, sharp sessions, no heavy legs in the last 4 days, rest 2 days out, a shakeout the day before, then race day). The taper starts in the week before.'
]],
['Logging Other Workouts',[
 '**Did Something Different:** you trained, but not the way the plan said. It replaces the day\'s session and marks the day done (⇄ in the week strip).',
 '**+ Add Workout:** a workout on top of the plan, such as a class, a hike or a second session (+ in the week strip).',
 '**What to enter:** type, minutes, effort from 1 to 10, focus tags, and optionally distance, average heart rate and a note. For a replacement, say how much of the planned session it covered.',
 '**How it counts:** a replacement counts toward plan completion. Cardio-type workouts count toward weekly cardio minutes. A run marked All-out effort of 5K or more counts toward race-time goals.'
]],
['The Plan Screen',[
 '**Weeks:** every week with its dates, planned effort, main-lift scheme and progress. Tap a day to open it.',
 '**Shift Plan Forward 1 Week:** inserts a pause week (rest, mobility, optional easy cardio). Every later week moves one week later.',
 '**Repeat This Week:** inserts a copy of the week with the same loads (no increase).',
 '**Undo Last Change:** removes the most recent insert. Logs inside it are hidden, not deleted. Changes are blocked once you\'ve logged days after the insertion point.',
 '**Early deload:** when fatigue signs stack up you can make next week a deload: 90% loads, fewer sets, no finishers and easy runs. Cancel it from the Plan screen.',
 '**Add weeks:** add 4-week cycles (or single weeks) that pick up from your latest loads.'
]],
['Progress and Goals',[
 '**Goals tab:** each goal shows where you are, your target, how far along you are, your weekly trend and a chart with the target line.',
 '**Statuses:** Achieved, Predicted ✓, On Track or Behind (against your target date), Improving or Not Improving Yet (no target date), Need More Data (3+ results over 2+ weeks), Date Passed.',
 '**Lift goals:** Top Set (heaviest working weight in a week) or Est. 1RM (Epley). When a lift goal is behind, a done set at 1 RPE point under plan counts as "felt easy" and earns the bigger step. The ceiling never changes.',
 '**Run goals:** 5K, 10K, half and marathon targets use your races, time trials and tests, converted with the Riegel formula. Record any all-out effort of 5K or more on the Goals tab.',
 '**Vertical jump goal:** with Jump High, track your best Vertical Jump Test against a target.',
 '**Stats:** lift charts, vertical jump, PRs, weekly sets per muscle group, baselines vs latest, running charts (Zone 2, 5K, 10K, weekly running minutes, HYROX circuit times, weekly cardio minutes), running records (longest run and distance, fastest 5K and 10K, fastest interval and tempo reps), stations (HYROX), other workouts, and bodyweight and waist.'
]],
['Scores',[
 '**Where:** Progress → Score (Lift Heavy, Run Fast, HYROX) or Scores (Hybrid, with both scores side by side at the top). Tap Details or More on a card for the numbers behind it. Jump High doesn\'t change them. They need your date of birth, sex and bodyweight (Settings → Profile). Today reminds you when your bodyweight entry is over 30 days old.',
 '**Strength Score (Hybrid, Lift Heavy):** IPF GL points, the International Powerlifting Federation\'s bodyweight-adjusted score for raw (classic) powerlifting: total × 100 ÷ (A − B·e^(−C·bodyweight)), with separate constants for men and women. 100 is world-championship level. The total is your best estimated max for squat, bench and deadlift from the last 12 weeks (Epley formula with reps in reserve, sets of 10 reps or fewer), so it\'s an estimate, not a meet total.',
 '**Romanian deadlift (Hybrid):** counted as a deadlift equivalent. The RDL usually sits at 70–80% of a conventional deadlift (coaching estimates; there\'s no study of the ratio), so SUMMIT multiplies it by 1.35 (≈ 74%) and shows the score range for 70–80%. Enter a known deadlift max in Settings → Profile, or log both lifts, and your own ratio is used instead.',
 '**Run Score (Hybrid, Run Fast; also feeds HYROX):** the Daniels–Gilbert (1979) running fitness score from your latest race or test in the last 6 months: the oxygen cost of your race speed divided by the share of maximum you can hold for that long. A 25:00 5K is about 38; a 20:00 5K about 50. Race predictions (5K, 10K, half, marathon) are the times that match your score; the half and marathon assume you\'ve trained for the distance.',
 '**HYROX Score:** your predicted HYROX Open finish = 8 × 1 km runs + 8 stations + Roxzone. Runs use your own run splits between stations from the race clock (last 3 circuits), or else your Run Score\'s 10K pace plus 15% (coaching sources put HYROX runs 10–25% slower than 10K pace). Stations use your race-clock splits scaled to race distance, or the typical Open median until you have splits. Roxzone uses the typical Open median (6:45 men, 7:15 women).',
 '**Percentiles:** each score shows your percentile for your age and sex: 90th means better than 90% of the group. Strength compares you with lifters in general: Strength Level\'s powerlifting-total standards (793,825 totals logged by its users from 2015 to 2026, by sex and bodyweight), converted to IPF GL and adjusted for age with the OpenPowerlifting age curve; a second line shows where you\'d sit among competitive powerlifters (OpenPowerlifting raw, drug-tested meet results from 2015 to Dec 12, 2026). Running compares you with race finishers (RunRepeat percentile data, about 35 million results, by sex), adjusted for age with 2024 US 5K medians by age group (about 2.2 million finishers, Brian Rock for Outside). HYROX compares you with Open singles finishers by age group (RoxPace benchmarks, updated Dec 16, 2026). Between published points SUMMIT fills in with a smooth curve, so treat them as estimates. Logged lifts and race results come from people who train, so these groups are still fitter than the general public.',
 '**Data credit:** OpenPowerlifting data is public domain (openpowerlifting.org). Station and Roxzone medians: RoxUpdates (82,000+ Open results).'
]],
['Settings',[
 '**Plan:** your plan, Jump High, start date (logged workouts move with the plan), HYROX race date, goal time and 5K, calendar changes, plan length, Change Plan and Previous Plans.',
 '**Goals:** target date, lift targets, race-time targets, Zone 2 pace and vertical jump.',
 '**Workout Preferences:** auto-start rest timer, keep screen on, track sleep in session notes, vibrate (Android), distance units and manual rest timers.',
 '**Equipment & Alternates:** heaviest dumbbell, dumbbell and stack steps, barbell and Smith bar weights, plates, HYROX race weights, your prescribed version of each exercise, and which alternates appear (with learned ratios).',
 '**Heart Rate:** max HR, resting HR and age.',
 '**Appearance:** color theme, grouped into Light and Dark (Daylight by default; Trainer backups keep the theme you had), and text size from Smaller to Extra Large.',
 '**Backup & Data:** export (share sheet or download), import, undo last import or start-date change, copy from Trainer or HYROX Trainer on this device, and erase.',
 '**About & User Manual:** version, what\'s new, and this manual as PDF or TXT.'
]],
['Training Rules Reference',[
 '**Main lifts:** each set is judged on its own. A set done at the target reps goes up next time; a missed set holds. Barbell lifts go up by the smallest jump your plates allow, dumbbell lifts by your dumbbell step and cable lifts by your stack step. After a skipped week the weight holds.',
 '**Do Not Exceed:** last week\'s weight plus the smaller of 10% or a fixed cap (squat and RDL +15 lb, deadlift +20 lb; bench, presses, rows and carries +10 lb; dumbbells, split squat and weighted pull-ups +5 lb; sled +20 lb), and never less than one normal step.',
 '**Why these limits:** the ACSM position stand on progression (2009) suggests a 2 to 10% load increase once you can beat the target reps, and NSCA guidance puts typical jumps at about 5 to 10 lb for upper-body and 10 to 15 lb for lower-body lifts in trained lifters. Treat these as limits, not goals.',
 '**Isolation lifts:** add 1 rep per set each week until every set reaches the top of the range, then add one small weight step and drop back to the bottom of the range.',
 '**Special weeks:** Week 6 beats Week 3. Week 7 starts at Week 4 weights (with fewer reps). Week 12 beats Week 10. Week 13 starts about 6% under Week 9. Deload weeks use 90% of the prior build week.',
 '**Effort (RPE) rules:** a done set at RPE T − 1.5 or lower (T = the week\'s planned RPE) may take two steps; RPE T + 1 or 10 holds. A conservative rule of thumb, not a research formula.',
 '**Early deload triggers:** the last 2 main-lift sessions both had missed reps; or the last 2 lift sessions both had session RPE 9+ with under 6 h of sleep (only when Track Sleep is on); or main-lift set RPEs averaged 1.5+ above plan.',
 '**Missed days:** don\'t stack sessions. Use Move to Another Day, or skip it.',
 '**Pain:** sharp or joint pain means stop that movement and swap it. Ordinary soreness: carry on and watch the next session\'s RPE.',
 '**Fueling and sleep:** a small carb snack before early sessions. Protein about 0.7 to 1 g per lb of bodyweight per day. Short sleep means lower intensity, not skipping.'
]]
];

/* ---------- shared parsing: '**Lead:** rest' → runs ---------- */
function manualRuns(s){
  const m=s.match(/^\*\*(.+?)\*\*\s*(.*)$/);
  return m?[{t:m[1]+' ',b:true},{t:m[2],b:false}]:[{t:s,b:false}];
}
function manualIntro(){return `Version ${APP_VERSION} · Generated ${fmtShortY(new Date())}`}

/* ---------- TXT ---------- */
function manualTxt(){
  const out=['SUMMIT · USER MANUAL',manualIntro(),''];
  MANUAL.forEach(([h,items],i)=>{
    out.push('',`${i+1}. ${h.toUpperCase()}`,'-'.repeat(h.length+4));
    items.forEach(s=>out.push('- '+manualRuns(s).map(r=>r.t).join('').trim()));
  });
  return out.join('\n')+'\n';
}

/* ---------- PDF (text only, built-in Helvetica, US Letter) ---------- */
const HELV=[278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
const HELVB=[278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584];
/* Unicode → WinAnsi (cp1252) code; characters the built-in fonts lack are replaced */
const PDF_MAP={'–':0x96,'—':0x97,'‘':0x91,'’':0x92,'“':0x93,'”':0x94,'•':0x95,'…':0x85};
const PDF_SUB={'→':'->','≈':'~','≤':'<=','≥':'>=','−':'-','✓':'','✕':'x','⇄':'','⚡':'','‹':'<','›':'>'};
const PDF_W={0x96:556,0x97:1000,0x91:222,0x92:222,0x93:333,0x94:333,0x95:350,0x85:1000,0xd7:584,0xb7:278,0xb0:400};
const PDF_WB={0x96:556,0x97:1000,0x91:278,0x92:278,0x93:500,0x94:500,0x95:350,0x85:1000,0xd7:584,0xb7:278,0xb0:400};
function pdfCodes(str){
  const out=[];
  for(const ch of String(str)){
    if(PDF_SUB[ch]!=null){for(const c of PDF_SUB[ch])out.push(c.charCodeAt(0));continue}
    if(PDF_MAP[ch]!=null){out.push(PDF_MAP[ch]);continue}
    const c=ch.codePointAt(0);out.push(c<256?c:63);
  }
  return out;
}
function pdfWidth(codes,bold,size){
  const T=bold?HELVB:HELV,X=bold?PDF_WB:PDF_W;let w=0;
  codes.forEach(c=>{w+=(c>=32&&c<=126)?T[c-32]:(X[c]||556)});
  return w*size/1000;
}
const pdfStr=codes=>'('+codes.map(c=>c===40||c===41||c===92?'\\'+String.fromCharCode(c):String.fromCharCode(c)).join('')+')';
/* Word-wrap runs into lines of {codes,bold,x} segments */
function pdfWrap(runs,size,maxW){
  const words=[];
  runs.forEach(r=>String(r.t).split(/(\s+)/).forEach(w=>{if(w)words.push({w,b:r.b})}));
  const lines=[];let line=[],x=0;
  words.forEach(({w,b})=>{
    const isSp=/^\s+$/.test(w),codes=pdfCodes(isSp?' ':w),wd=pdfWidth(codes,b,size);
    if(isSp){if(line.length)line.push({codes,b,x,sp:true}),x+=wd;return}
    if(x+wd>maxW&&line.length){while(line.length&&line[line.length-1].sp)line.pop();lines.push(line);line=[];x=0}
    line.push({codes,b,x});x+=wd;
  });
  if(line.length)lines.push(line);
  return lines;
}
function manualPdf(){
  const PW=612,PH=792,M=56,MW=PW-2*M;
  const pages=[];let ops=[],y=PH-M;
  const newPage=()=>{pages.push(ops);ops=[];y=PH-M};
  const text=(segs,x0,yy,size)=>segs.forEach(s=>{if(!s.sp)ops.push(`BT /${s.b?'F2':'F1'} ${size} Tf ${(x0+s.x).toFixed(2)} ${yy.toFixed(2)} Td ${pdfStr(s.codes)} Tj ET`)});
  const block=(runs,size,indent,gapBefore,bullet)=>{
    const lh=size*1.38,lines=pdfWrap(runs,size,MW-indent);
    if(y-gapBefore-lh<M+20)newPage();else y-=gapBefore;
    lines.forEach((ln,i)=>{
      if(y-lh<M+20)newPage();
      y-=lh;
      if(bullet&&i===0)text([{codes:pdfCodes('•'),b:false,x:0}],M+indent-11,y,size);
      text(ln,M+indent,y,size);
    });
  };
  block([{t:'SUMMIT · User Manual',b:true}],22,0,0);
  block([{t:manualIntro(),b:false}],10,0,4);
  MANUAL.forEach(([h,items],i)=>{
    if(y<M+120)newPage();
    block([{t:`${i+1}. ${h}`,b:true}],15,0,i===0?18:22);
    items.forEach(s=>block(manualRuns(s),10.5,14,6,true));
  });
  pages.push(ops);
  /* assemble objects */
  const objs=[];const add=s=>{objs.push(s);return objs.length};
  const cat=add(''),pagesId=add(''),f1=add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'),f2=add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
  const kids=[];
  pages.forEach((p,i)=>{
    const foot=pdfCodes(`SUMMIT User Manual · Page ${i+1} of ${pages.length}`);
    const body=p.concat([`BT /F1 8.5 Tf ${(PW-M-pdfWidth(foot,false,8.5)).toFixed(2)} ${(M-24).toFixed(2)} Td ${pdfStr(foot)} Tj ET`]).join('\n');
    const c=add(`<< /Length ${body.length} >>\nstream\n${body}\nendstream`);
    kids.push(add(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R >> >> /Contents ${c} 0 R >>`));
  });
  objs[cat-1]=`<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
  objs[pagesId-1]=`<< /Type /Pages /Kids [${kids.map(k=>k+' 0 R').join(' ')}] /Count ${kids.length} >>`;
  let out='%PDF-1.4\n%\xE2\xE3\xCF\xD3\n';const off=[];
  objs.forEach((o,i)=>{off.push(out.length);out+=`${i+1} 0 obj\n${o}\nendobj\n`});
  const xref=out.length;
  out+=`xref\n0 ${objs.length+1}\n0000000000 65535 f \n`+off.map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('');
  out+=`trailer\n<< /Size ${objs.length+1} /Root ${cat} 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  const bytes=new Uint8Array(out.length);for(let i=0;i<out.length;i++)bytes[i]=out.charCodeAt(i)&255;
  return {bytes,pages:pages.length};
}
