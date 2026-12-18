// GENERATED from workouts.md by scripts/plan.mjs (run by npm run build). Do not edit: change workouts.md.
export const PLAN = {
  "settings": {
    "trainingDays": [
      1,
      2,
      3,
      4,
      5
    ],
    "target": 10,
    "high": 16,
    "defaultReps": 8
  },
  "rotation": [
    "Push",
    "Pull",
    "Legs"
  ],
  "muscles": [
    "Chest",
    "Back",
    "Biceps",
    "Quads",
    "Triceps",
    "Rear Delts",
    "Front/Side Delts",
    "Hamstrings",
    "Calves",
    "Forearms"
  ],
  "routines": [
    {
      "id": "gym",
      "name": "Gym PPL",
      "short": "Gym",
      "dates": null,
      "splits": {
        "Push": [
          {
            "id": "bench-press",
            "name": "Bench Press",
            "type": "weight",
            "sets": 3,
            "reps": "8",
            "weight": 185,
            "muscle": "Chest"
          },
          {
            "id": "incline-db-press",
            "name": "Incline DB Press",
            "type": "weight",
            "sets": 3,
            "reps": "8",
            "weight": 65,
            "muscle": "Chest"
          },
          {
            "id": "flat-db-press",
            "name": "Flat DB Press",
            "type": "weight",
            "sets": 3,
            "reps": "8",
            "weight": 70,
            "muscle": "Chest"
          },
          {
            "id": "chest-flies",
            "name": "Chest Flies",
            "type": "weight",
            "sets": 3,
            "reps": "8",
            "weight": 35,
            "muscle": "Chest"
          },
          {
            "id": "incline-chest-flies",
            "name": "Incline Chest Flies",
            "type": "weight",
            "sets": 3,
            "reps": "8",
            "weight": 30,
            "muscle": "Chest"
          },
          {
            "id": "pec-deck",
            "name": "Pec Deck Machine",
            "type": "weight",
            "sets": 3,
            "reps": "8",
            "weight": 115,
            "muscle": "Chest"
          },
          {
            "id": "cable-tricep-ext",
            "name": "Cable Tricep Extensions",
            "type": "weight",
            "sets": 3,
            "reps": "8",
            "weight": 55,
            "muscle": "Triceps"
          },
          {
            "id": "incline-walk",
            "name": "Incline Walk",
            "type": "timed",
            "sets": 1,
            "reps": null,
            "weight": null,
            "muscle": null,
            "detail": "20 min · 3.3 mph · 12.5%"
          }
        ],
        "Pull": [
          {
            "id": "pull-up-warmup",
            "name": "Pull-Up Warm-Up",
            "type": "bw",
            "sets": 3,
            "reps": "10 goal / 6–8",
            "weight": null,
            "muscle": "Back"
          },
          {
            "id": "barbell-rows",
            "name": "Heavy Barbell Rows",
            "type": "weight",
            "sets": 3,
            "reps": "8",
            "weight": 155,
            "muscle": "Back"
          },
          {
            "id": "lat-pulldown",
            "name": "Seated Lat Pulldown",
            "type": "weight",
            "sets": 3,
            "reps": "8",
            "weight": 130,
            "muscle": "Back"
          },
          {
            "id": "cable-rows",
            "name": "Seated Cable Rows",
            "type": "weight",
            "sets": 3,
            "reps": "8",
            "weight": 120,
            "muscle": "Back"
          },
          {
            "id": "rear-delt-flies",
            "name": "Rear Delt Flies on Pec Deck",
            "type": "weight",
            "sets": 3,
            "reps": "8",
            "weight": 85,
            "muscle": "Rear Delts"
          },
          {
            "id": "wide-bicep-curls",
            "name": "Wide Bicep Curls",
            "type": "weight",
            "sets": 3,
            "reps": null,
            "weight": 25,
            "muscle": "Biceps"
          },
          {
            "id": "forearm-curls",
            "name": "Forearm Curls",
            "type": "weight",
            "sets": 3,
            "reps": null,
            "weight": 20,
            "muscle": "Forearms"
          },
          {
            "id": "preacher-curls",
            "name": "Preacher Curls",
            "type": "weight",
            "sets": 3,
            "reps": null,
            "weight": 55,
            "muscle": "Biceps"
          },
          {
            "id": "hammer-curls",
            "name": "Hammer Curls",
            "type": "weight",
            "sets": 3,
            "reps": null,
            "weight": 30,
            "muscle": "Biceps"
          },
          {
            "id": "incline-walk",
            "name": "Incline Walk",
            "type": "timed",
            "sets": 1,
            "reps": null,
            "weight": null,
            "muscle": null,
            "detail": "20 min · 3.3 mph · 12.5%"
          }
        ],
        "Legs": [
          {
            "id": "back-squats",
            "name": "Back Squats",
            "type": "weight",
            "sets": 5,
            "reps": "5",
            "weight": 225,
            "muscle": "Quads"
          },
          {
            "id": "quad-extensions",
            "name": "Quad Extensions",
            "type": "weight",
            "sets": 3,
            "reps": null,
            "weight": 130,
            "muscle": "Quads"
          },
          {
            "id": "hamstring-curls",
            "name": "Hamstring Curls",
            "type": "weight",
            "sets": 3,
            "reps": null,
            "weight": 115,
            "muscle": "Hamstrings"
          },
          {
            "id": "calf-raises",
            "name": "Calf Raises",
            "type": "weight",
            "sets": 3,
            "reps": null,
            "weight": 140,
            "muscle": "Calves"
          },
          {
            "id": "incline-walk",
            "name": "Incline Walk",
            "type": "timed",
            "sets": 1,
            "reps": null,
            "weight": null,
            "muscle": null,
            "detail": "20 min · 3.3 mph · 12.5%"
          }
        ]
      }
    },
    {
      "id": "home",
      "name": "Home Pilot",
      "short": "Home",
      "dates": {
        "start": "2026-12-22",
        "end": "2026-12-31"
      },
      "splits": {
        "Push": [
          {
            "id": "bench-press",
            "name": "Barbell Bench Press",
            "type": "weight",
            "sets": 3,
            "reps": "8",
            "weight": 185,
            "muscle": "Chest"
          },
          {
            "id": "incline-db-press",
            "name": "Incline DB Press",
            "type": "weight",
            "sets": 3,
            "reps": "8",
            "weight": 65,
            "muscle": "Chest"
          },
          {
            "id": "ceiling-cable-fly",
            "name": "Ceiling-Cable Fly",
            "type": "weight",
            "sets": 3,
            "reps": "8",
            "weight": 30,
            "muscle": "Chest"
          },
          {
            "id": "ohp-wedged-incline",
            "name": "Barbell Overhead Press",
            "type": "weight",
            "sets": 3,
            "reps": "8",
            "weight": 105,
            "muscle": "Front/Side Delts"
          },
          {
            "id": "db-lateral-raises",
            "name": "DB Lateral Raises",
            "type": "weight",
            "sets": 3,
            "reps": "12",
            "weight": 20,
            "muscle": "Front/Side Delts"
          },
          {
            "id": "ceiling-cable-tricep-ext",
            "name": "Ceiling-Cable Tricep Pushdown",
            "type": "weight",
            "sets": 3,
            "reps": "8",
            "weight": 55,
            "muscle": "Triceps"
          },
          {
            "id": "overhead-cable-tricep-ext",
            "name": "Overhead Cable Tricep Ext.",
            "type": "weight",
            "sets": 3,
            "reps": "10",
            "weight": 45,
            "muscle": "Triceps"
          },
          {
            "id": "ceiling-cable-rear-delt",
            "name": "Ceiling-Cable Rear Delt Pulls",
            "type": "weight",
            "sets": 3,
            "reps": "12",
            "weight": 40,
            "muscle": "Rear Delts"
          },
          {
            "id": "run-1-mile",
            "name": "Run",
            "type": "timed",
            "sets": 1,
            "reps": null,
            "weight": null,
            "muscle": null,
            "detail": "1 mile minimum"
          }
        ],
        "Pull": [
          {
            "id": "pull-up-warmup",
            "name": "Pull-Up Warm-Up",
            "type": "bw",
            "sets": 3,
            "reps": "10 / 6–8",
            "weight": null,
            "muscle": "Back"
          },
          {
            "id": "barbell-rows",
            "name": "Heavy Barbell Rows",
            "type": "weight",
            "sets": 3,
            "reps": "8",
            "weight": 155,
            "muscle": "Back"
          },
          {
            "id": "lat-pulldown",
            "name": "Cable Lat Pulldown",
            "type": "weight",
            "sets": 3,
            "reps": "8",
            "weight": 130,
            "muscle": "Back"
          },
          {
            "id": "cable-rows",
            "name": "Seated Cable Rows",
            "type": "weight",
            "sets": 3,
            "reps": "8",
            "weight": 120,
            "muscle": "Back"
          },
          {
            "id": "db-rear-delt-flies",
            "name": "DB Rear Delt Flies",
            "type": "weight",
            "sets": 3,
            "reps": "12",
            "weight": 15,
            "muscle": "Rear Delts"
          },
          {
            "id": "wide-db-bicep-curls",
            "name": "Wide DB Bicep Curls",
            "type": "weight",
            "sets": 3,
            "reps": null,
            "weight": 25,
            "muscle": "Biceps"
          },
          {
            "id": "db-hammer-curls",
            "name": "DB Hammer Curls",
            "type": "weight",
            "sets": 3,
            "reps": null,
            "weight": 30,
            "muscle": "Biceps"
          },
          {
            "id": "db-forearm-curls",
            "name": "DB Forearm Curls",
            "type": "weight",
            "sets": 3,
            "reps": null,
            "weight": 20,
            "muscle": "Forearms"
          },
          {
            "id": "run-1-mile",
            "name": "Run",
            "type": "timed",
            "sets": 1,
            "reps": null,
            "weight": null,
            "muscle": null,
            "detail": "1 mile minimum"
          }
        ],
        "Legs": [
          {
            "id": "back-squats",
            "name": "Back Squats",
            "type": "weight",
            "sets": 5,
            "reps": "5",
            "weight": 225,
            "muscle": "Quads"
          },
          {
            "id": "bulgarian-split-squats",
            "name": "DB Bulgarian Split Squats",
            "type": "weight",
            "sets": 3,
            "reps": "8",
            "weight": 45,
            "muscle": "Quads"
          },
          {
            "id": "rdls",
            "name": "Barbell RDLs",
            "type": "weight",
            "sets": 3,
            "reps": "8",
            "weight": 185,
            "muscle": "Hamstrings"
          },
          {
            "id": "floor-cable-leg-curl",
            "name": "Floor-Cable Lying Leg Curl",
            "type": "weight",
            "sets": 3,
            "reps": "10",
            "weight": 40,
            "muscle": "Hamstrings"
          },
          {
            "id": "standing-calf-raises",
            "name": "Standing Calf Raises",
            "type": "weight",
            "sets": 3,
            "reps": "12–15",
            "weight": 135,
            "muscle": "Calves"
          },
          {
            "id": "seated-db-calf-raises",
            "name": "Seated DB Calf Raises",
            "type": "weight",
            "sets": 3,
            "reps": "15",
            "weight": 50,
            "muscle": "Calves"
          },
          {
            "id": "db-reverse-curls",
            "name": "DB Reverse Curls",
            "type": "weight",
            "sets": 3,
            "reps": "10",
            "weight": 20,
            "muscle": "Forearms"
          },
          {
            "id": "run-1-mile",
            "name": "Run",
            "type": "timed",
            "sets": 1,
            "reps": null,
            "weight": null,
            "muscle": null,
            "detail": "1 mile minimum"
          }
        ]
      }
    }
  ]
};
