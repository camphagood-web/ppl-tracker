// Routine data: exercises, sets x reps and starting weights, exactly as listed in the spec.
// type: 'weight' (has a -5/+5 weight control), 'bw' (bodyweight, no weight control),
//       'timed' (single done check, no weight control).

export const SPLITS = ['Push', 'Pull', 'Legs'];

const W = (id, name, sets, reps, weight) => ({ id, name, sets, reps, weight, type: 'weight' });
const BW = (id, name, sets, reps) => ({ id, name, sets, reps, weight: null, type: 'bw' });
const WALK = { id: 'incline-walk', name: 'Incline Walk', sets: 1, reps: null, weight: null, type: 'timed', detail: '20 min · 3.3 mph · 12.5%' };

export const ROUTINES = {
  gym: {
    id: 'gym',
    name: 'Gym PPL',
    short: 'Gym',
    splits: {
      Push: [
        W('bench-press', 'Bench Press', 3, '8', 185),
        W('incline-db-press', 'Incline DB Press', 3, '8', 65),
        W('flat-db-press', 'Flat DB Press', 3, '8', 70),
        W('chest-flies', 'Chest Flies', 3, '8', 35),
        W('incline-chest-flies', 'Incline Chest Flies', 3, '8', 30),
        W('pec-deck', 'Pec Deck Machine', 3, '8', 115),
        W('cable-tricep-ext', 'Cable Tricep Extensions', 3, '8', 55),
        WALK,
      ],
      Pull: [
        BW('pull-up-warmup', 'Pull-Up Warm-Up', 3, '10 goal / 6–8'),
        W('barbell-rows', 'Heavy Barbell Rows', 3, '8', 155),
        W('lat-pulldown', 'Seated Lat Pulldown', 3, '8', 130),
        W('cable-rows', 'Seated Cable Rows', 3, '8', 120),
        W('rear-delt-flies', 'Rear Delt Flies on Pec Deck', 3, '8', 85),
        W('wide-bicep-curls', 'Wide Bicep Curls', 3, null, 25),
        W('forearm-curls', 'Forearm Curls', 3, null, 20),
        W('preacher-curls', 'Preacher Curls', 3, null, 55),
        W('hammer-curls', 'Hammer Curls', 3, null, 30),
        WALK,
      ],
      Legs: [
        W('back-squats', 'Back Squats', 5, '5', 225),
        W('quad-extensions', 'Quad Extensions', 3, null, 130),
        W('hamstring-curls', 'Hamstring Curls', 3, null, 115),
        W('calf-raises', 'Calf Raises', 3, null, 140),
        WALK,
      ],
    },
  },
  home: {
    id: 'home',
    name: 'Home Pilot',
    short: 'Home',
    window: 'Dec 21 – Jan 3',
    splits: {
      Push: [
        W('bench-press', 'Barbell Bench Press', 3, '8', 185),
        W('flat-db-press', 'Flat DB Press', 3, '8', 70),
        W('ohp-wedged-incline', 'Barbell OHP / Wedged Incline', 3, '8', 105),
        W('ceiling-cable-fly', 'Ceiling-Cable Fly', 3, '8', 30),
        W('floor-cable-fly', 'Floor-Cable Low-to-High Fly', 3, '8', 25),
        W('db-lateral-raises', 'DB Lateral Raises', 3, '12', 20),
        W('ceiling-cable-tricep-ext', 'Ceiling-Cable Tricep Ext.', 3, '8', 55),
      ],
      Pull: [
        BW('pull-up-warmup', 'Pull-Up Warm-Up', 3, '10 / 6–8'),
        W('barbell-rows', 'Heavy Barbell Rows', 3, '8', 155),
        W('lat-pulldown', 'Seated Lat Pulldown', 3, '8', 130),
        W('cable-rows', 'Seated Cable Rows', 3, '8', 120),
        W('ceiling-cable-rear-delt', 'Ceiling-Cable Rear Delt Pulls', 3, '12', 40),
        W('wide-db-bicep-curls', 'Wide DB Bicep Curls', 3, null, 25),
        W('db-forearm-curls', 'DB Forearm Curls', 3, null, 20),
        W('db-hammer-curls', 'DB / Floor-Cable Hammer Curls', 3, null, 30),
      ],
      Legs: [
        W('back-squats', 'Back Squats', 5, '5', 225),
        W('rdls', 'Barbell or DB RDLs', 3, '8', 185),
        W('bulgarian-split-squats', 'DB Bulgarian Split Squats', 3, '8', 45),
        W('standing-calf-raises', 'Standing Calf Raises', 3, '12–15', 135),
      ],
    },
  },
};

// Apple Watch sessions, Nov 17 – Dec 14 2026. Read-only history.
export const WATCH_SESSIONS = [
  { date: '2026-12-14', split: 'Push', durationMin: 26, kcal: 224 },
  { date: '2026-12-10', split: 'Push', durationMin: 33, kcal: 317 },
  { date: '2026-12-08', split: 'Pull', durationMin: 25, kcal: 167 },
  { date: '2026-12-07', split: 'Push', durationMin: 21, kcal: 137 },
  { date: '2026-12-02', split: 'Legs', durationMin: 39, kcal: 329 },
  { date: '2026-11-18', split: 'Legs', durationMin: 28, kcal: 290 },
  { date: '2026-11-17', split: 'Pull', durationMin: 28, kcal: 229 },
];

export function exerciseList(routineId, split) {
  const r = ROUTINES[routineId];
  return (r && r.splits[split]) || [];
}

export function repsLabel(ex) {
  if (ex.type === 'timed') return ex.detail;
  return ex.reps ? `${ex.sets} × ${ex.reps}` : `${ex.sets} sets`;
}
