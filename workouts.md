# Workouts

This file is the whole workout: exercises, sets, reps, starting weights, muscle groups, the rotation and the training days. Change it here and nowhere else. `npm run build` turns it into the app (`src/plan.js`) and stops with a message naming the line if something is wrong. Agents: read the "Changing the workout" section of `AGENTS.md` first.

## Settings

| Setting | Value |
|---|---|
| Training days | Mon, Tue, Wed, Thu, Fri |
| Weekly sets per muscle (target) | 10 |
| High above (sets per week) | 16 |
| Reps counted when none given | 8 |

## Rotation

Today's split is the next one after the last workout you finished, then it starts over. Any split can still be opened and done out of order.

1. Push
2. Pull
3. Legs

## Muscle groups

The order the Volume view lists them in. Every exercise's Muscle must be one of these, or blank for cardio.

- Chest
- Back
- Biceps
- Quads
- Triceps
- Rear Delts
- Front/Side Delts
- Hamstrings
- Calves
- Forearms

## Routine: Gym PPL

| Field | Value |
|---|---|
| id | gym |
| Short name | Gym |
| Dates | default |

### Push

| id | Exercise | Type | Sets | Reps | Start lb | Muscle |
|---|---|---|---|---|---|---|
| bench-press | Bench Press | weight | 3 | 8 | 185 | Chest |
| incline-db-press | Incline DB Press | weight | 3 | 8 | 65 | Chest |
| flat-db-press | Flat DB Press | weight | 3 | 8 | 70 | Chest |
| chest-flies | Chest Flies | weight | 3 | 8 | 35 | Chest |
| incline-chest-flies | Incline Chest Flies | weight | 3 | 8 | 30 | Chest |
| pec-deck | Pec Deck Machine | weight | 3 | 8 | 115 | Chest |
| cable-tricep-ext | Cable Tricep Extensions | weight | 3 | 8 | 55 | Triceps |
| incline-walk | Incline Walk | timed | 1 | 20 min · 3.3 mph · 12.5% |  |  |

### Pull

| id | Exercise | Type | Sets | Reps | Start lb | Muscle |
|---|---|---|---|---|---|---|
| pull-up-warmup | Pull-Up Warm-Up | bodyweight | 3 | 10 goal / 6–8 |  | Back |
| barbell-rows | Heavy Barbell Rows | weight | 3 | 8 | 155 | Back |
| lat-pulldown | Seated Lat Pulldown | weight | 3 | 8 | 130 | Back |
| cable-rows | Seated Cable Rows | weight | 3 | 8 | 120 | Back |
| rear-delt-flies | Rear Delt Flies on Pec Deck | weight | 3 | 8 | 85 | Rear Delts |
| wide-bicep-curls | Wide Bicep Curls | weight | 3 |  | 25 | Biceps |
| forearm-curls | Forearm Curls | weight | 3 |  | 20 | Forearms |
| preacher-curls | Preacher Curls | weight | 3 |  | 55 | Biceps |
| hammer-curls | Hammer Curls | weight | 3 |  | 30 | Biceps |
| incline-walk | Incline Walk | timed | 1 | 20 min · 3.3 mph · 12.5% |  |  |

### Legs

| id | Exercise | Type | Sets | Reps | Start lb | Muscle |
|---|---|---|---|---|---|---|
| back-squats | Back Squats | weight | 5 | 5 | 225 | Quads |
| quad-extensions | Quad Extensions | weight | 3 |  | 130 | Quads |
| hamstring-curls | Hamstring Curls | weight | 3 |  | 115 | Hamstrings |
| calf-raises | Calf Raises | weight | 3 |  | 140 | Calves |
| incline-walk | Incline Walk | timed | 1 | 20 min · 3.3 mph · 12.5% |  |  |

## Routine: Home Pilot

Home gym in Charleston (equipment in `home-gym.md`). Built so every muscle gets 6 sets per Push/Pull/Legs rotation, which averages 10 sets a week over five training days. Weekend workouts are bonus volume.

While the pilot runs, Menu → Mode switches between Gym and Home, and the Calendar dots these dates in Home mode. After the end date the app hides all of that on its own. To remove the pilot for good, delete this whole section (from `## Routine: Home Pilot` to the end) and ship as usual. Workouts already logged stay on the Calendar, but exercises that only existed here stop counting toward Volume, so keep the section until you no longer care about those weeks' totals.

| Field | Value |
|---|---|
| id | home |
| Short name | Home |
| Dates | 2026-12-22 to 2026-12-31 |

### Push

| id | Exercise | Type | Sets | Reps | Start lb | Muscle |
|---|---|---|---|---|---|---|
| bench-press | Barbell Bench Press | weight | 3 | 8 | 185 | Chest |
| incline-db-press | Incline DB Press | weight | 3 | 8 | 65 | Chest |
| ceiling-cable-fly | Ceiling-Cable Fly | weight | 3 | 8 | 30 | Chest |
| ohp-wedged-incline | Barbell Overhead Press | weight | 3 | 8 | 105 | Front/Side Delts |
| db-lateral-raises | DB Lateral Raises | weight | 3 | 12 | 20 | Front/Side Delts |
| ceiling-cable-tricep-ext | Ceiling-Cable Tricep Pushdown | weight | 3 | 8 | 55 | Triceps |
| overhead-cable-tricep-ext | Overhead Cable Tricep Ext. | weight | 3 | 10 | 45 | Triceps |
| ceiling-cable-rear-delt | Ceiling-Cable Rear Delt Pulls | weight | 3 | 12 | 40 | Rear Delts |
| run-1-mile | Run | timed | 1 | 1 mile minimum |  |  |

### Pull

| id | Exercise | Type | Sets | Reps | Start lb | Muscle |
|---|---|---|---|---|---|---|
| pull-up-warmup | Pull-Up Warm-Up | bodyweight | 3 | 10 / 6–8 |  | Back |
| barbell-rows | Heavy Barbell Rows | weight | 3 | 8 | 155 | Back |
| lat-pulldown | Cable Lat Pulldown | weight | 3 | 8 | 130 | Back |
| cable-rows | Seated Cable Rows | weight | 3 | 8 | 120 | Back |
| db-rear-delt-flies | DB Rear Delt Flies | weight | 3 | 12 | 15 | Rear Delts |
| wide-db-bicep-curls | Wide DB Bicep Curls | weight | 3 |  | 25 | Biceps |
| db-hammer-curls | DB Hammer Curls | weight | 3 |  | 30 | Biceps |
| db-forearm-curls | DB Forearm Curls | weight | 3 |  | 20 | Forearms |
| run-1-mile | Run | timed | 1 | 1 mile minimum |  |  |

### Legs

| id | Exercise | Type | Sets | Reps | Start lb | Muscle |
|---|---|---|---|---|---|---|
| back-squats | Back Squats | weight | 5 | 5 | 225 | Quads |
| bulgarian-split-squats | DB Bulgarian Split Squats | weight | 3 | 8 | 45 | Quads |
| rdls | Barbell RDLs | weight | 3 | 8 | 185 | Hamstrings |
| floor-cable-leg-curl | Floor-Cable Lying Leg Curl | weight | 3 | 10 | 40 | Hamstrings |
| standing-calf-raises | Standing Calf Raises | weight | 3 | 12–15 | 135 | Calves |
| seated-db-calf-raises | Seated DB Calf Raises | weight | 3 | 15 | 50 | Calves |
| db-reverse-curls | DB Reverse Curls | weight | 3 | 10 | 20 | Forearms |
| run-1-mile | Run | timed | 1 | 1 mile minimum |  |  |
