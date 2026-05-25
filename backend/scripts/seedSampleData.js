const fs = require("fs");
const path = require("path");
const pool = require("../db");
const data = require("../dataAccess");

const storePath = path.join(__dirname, "..", "dev-data.json");

const SAMPLE_USER = {
  name: "Sample Member",
  email: "sample.user@fittrack.local",
  password: "SamplePass123!",
  age: 27,
  gender: "Female",
  trainer_id: 2,
};

const SAMPLE_TRAINERS = [
  {
    trainer_id: 1,
    name: "Aarav Shah",
    specialization: "Strength & Conditioning",
    experience_years: 8,
    contact_info: "aarav@fittrackpro.com",
  },
  {
    trainer_id: 2,
    name: "Maya Singh",
    specialization: "Nutrition & Fat Loss",
    experience_years: 6,
    contact_info: "maya@fittrackpro.com",
  },
  {
    trainer_id: 3,
    name: "Riya Kapoor",
    specialization: "Yoga & Mobility",
    experience_years: 5,
    contact_info: "riya@fittrackpro.com",
  },
];

const SAMPLE_DATA = {
  WORKOUT: [
    {
      workout_date: "2026-05-01",
      workout_type: "Strength Training",
      duration_minutes: 55,
      calories_burned: 420,
    },
    {
      workout_date: "2026-05-02",
      workout_type: "Cycling",
      duration_minutes: 40,
      calories_burned: 315,
    },
    {
      workout_date: "2026-05-03",
      workout_type: "Yoga",
      duration_minutes: 35,
      calories_burned: 180,
    },
  ],
  DIET_LOG: [
    {
      date: "2026-05-01",
      meal_type: "Breakfast",
      food_item: "Oats with banana and almonds",
      calories: 360,
    },
    {
      date: "2026-05-01",
      meal_type: "Lunch",
      food_item: "Grilled paneer bowl",
      calories: 540,
    },
    {
      date: "2026-05-02",
      meal_type: "Dinner",
      food_item: "Chapati, dal, and salad",
      calories: 490,
    },
  ],
  GOAL: [
    {
      goal_type: "Weight Loss",
      target_value: 4,
      start_date: "2026-04-20",
      end_date: "2026-06-20",
      status: "Ongoing",
    },
    {
      goal_type: "Workout Consistency",
      target_value: 12,
      start_date: "2026-05-01",
      end_date: "2026-05-31",
      status: "Ongoing",
    },
  ],
  BMI_RECORD: [
    {
      date: "2026-04-25",
      height: 1.65,
      weight: 68,
      bmi_value: 24.98,
    },
    {
      date: "2026-05-03",
      height: 1.65,
      weight: 66.8,
      bmi_value: 24.54,
    },
  ],
  FEEDBACK: [
    {
      trainer_id: 2,
      feedback_date: "2026-05-03",
      rating: 5,
      feedback_text: "Meal plan suggestions were practical and easy to follow.",
    },
  ],
  MEDICAL_RECORD: [
    {
      condition_name: "Vitamin D deficiency",
      diagnosis_date: "2026-03-12",
      doctor_name: "Dr. Meera Nair",
      treatment_details: "Daily supplement and 20 minutes of morning sunlight.",
      contact_info: "+91-90000-11111",
    },
  ],
};

function readStore() {
  return JSON.parse(fs.readFileSync(storePath, "utf8"));
}

function writeStore(store) {
  fs.writeFileSync(storePath, JSON.stringify(store, null, 2));
}

function nextId(rows, key) {
  return rows.length ? Math.max(...rows.map((row) => Number(row[key] || 0))) + 1 : 1;
}

function upsertTrainers(store) {
  for (const trainer of SAMPLE_TRAINERS) {
    const index = store.TRAINER.findIndex((row) => Number(row.trainer_id) === Number(trainer.trainer_id));
    if (index >= 0) {
      store.TRAINER[index] = trainer;
    } else {
      store.TRAINER.push(trainer);
    }
  }
}

function removeSampleUserFromStore(store, email) {
  const existingUser = store.USERS.find((user) => user.email === email);
  if (!existingUser) return;
  const userId = Number(existingUser.user_id);
  store.WORKOUT = store.WORKOUT.filter((row) => Number(row.user_id) !== userId);
  store.DIET_LOG = store.DIET_LOG.filter((row) => Number(row.user_id) !== userId);
  store.GOAL = store.GOAL.filter((row) => Number(row.user_id) !== userId);
  store.BMI_RECORD = store.BMI_RECORD.filter((row) => Number(row.user_id) !== userId);
  store.FEEDBACK = store.FEEDBACK.filter((row) => Number(row.user_id) !== userId);
  store.MEDICAL_RECORD = store.MEDICAL_RECORD.filter((row) => Number(row.user_id) !== userId);
  store.USERS = store.USERS.filter((user) => Number(user.user_id) !== userId);
}

async function seedMySql() {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    for (const trainer of SAMPLE_TRAINERS) {
      await connection.query(
        `INSERT INTO TRAINER (trainer_id, name, specialization, experience_years, contact_info)
         VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           name = VALUES(name),
           specialization = VALUES(specialization),
           experience_years = VALUES(experience_years),
           contact_info = VALUES(contact_info)`,
        [
          trainer.trainer_id,
          trainer.name,
          trainer.specialization,
          trainer.experience_years,
          trainer.contact_info,
        ]
      );
    }

    const [users] = await connection.query("SELECT user_id FROM USERS WHERE email = ? LIMIT 1", [SAMPLE_USER.email]);
    if (users[0]) {
      const existingUserId = users[0].user_id;
      await connection.query("DELETE FROM WORKOUT WHERE user_id = ?", [existingUserId]);
      await connection.query("DELETE FROM DIET_LOG WHERE user_id = ?", [existingUserId]);
      await connection.query("DELETE FROM GOAL WHERE user_id = ?", [existingUserId]);
      await connection.query("DELETE FROM BMI_RECORD WHERE user_id = ?", [existingUserId]);
      await connection.query("DELETE FROM FEEDBACK WHERE user_id = ?", [existingUserId]);
      await connection.query("DELETE FROM MEDICAL_RECORD WHERE user_id = ?", [existingUserId]);
      await connection.query("DELETE FROM USERS WHERE user_id = ?", [existingUserId]);
    }

    const [userResult] = await connection.query(
      "INSERT INTO USERS (name, email, password, age, gender, trainer_id) VALUES (?, ?, ?, ?, ?, ?)",
      [
        SAMPLE_USER.name,
        SAMPLE_USER.email,
        SAMPLE_USER.password,
        SAMPLE_USER.age,
        SAMPLE_USER.gender,
        SAMPLE_USER.trainer_id,
      ]
    );

    const userId = userResult.insertId;

    for (const row of SAMPLE_DATA.WORKOUT) {
      await connection.query(
        "INSERT INTO WORKOUT (user_id, workout_date, workout_type, duration_minutes, calories_burned) VALUES (?, ?, ?, ?, ?)",
        [userId, row.workout_date, row.workout_type, row.duration_minutes, row.calories_burned]
      );
    }

    for (const row of SAMPLE_DATA.DIET_LOG) {
      await connection.query(
        "INSERT INTO DIET_LOG (user_id, date, meal_type, food_item, calories) VALUES (?, ?, ?, ?, ?)",
        [userId, row.date, row.meal_type, row.food_item, row.calories]
      );
    }

    for (const row of SAMPLE_DATA.GOAL) {
      await connection.query(
        "INSERT INTO GOAL (user_id, goal_type, target_value, start_date, end_date, status) VALUES (?, ?, ?, ?, ?, ?)",
        [userId, row.goal_type, row.target_value, row.start_date, row.end_date, row.status]
      );
    }

    for (const row of SAMPLE_DATA.BMI_RECORD) {
      await connection.query(
        "INSERT INTO BMI_RECORD (user_id, date, height, weight, bmi_value) VALUES (?, ?, ?, ?, ?)",
        [userId, row.date, row.height, row.weight, row.bmi_value]
      );
    }

    for (const row of SAMPLE_DATA.FEEDBACK) {
      await connection.query(
        "INSERT INTO FEEDBACK (user_id, trainer_id, feedback_date, rating, feedback_text) VALUES (?, ?, ?, ?, ?)",
        [userId, row.trainer_id, row.feedback_date, row.rating, row.feedback_text]
      );
    }

    for (const row of SAMPLE_DATA.MEDICAL_RECORD) {
      await connection.query(
        "INSERT INTO MEDICAL_RECORD (user_id, condition_name, diagnosis_date, doctor_name, treatment_details, contact_info) VALUES (?, ?, ?, ?, ?, ?)",
        [
          userId,
          row.condition_name,
          row.diagnosis_date,
          row.doctor_name,
          row.treatment_details,
          row.contact_info,
        ]
      );
    }

    await connection.commit();
    console.log(`Seeded MySQL sample account for ${SAMPLE_USER.email}`);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

function seedJsonStore() {
  const store = readStore();
  upsertTrainers(store);
  removeSampleUserFromStore(store, SAMPLE_USER.email);

  const userId = nextId(store.USERS, "user_id");
  store.USERS.push({ user_id: userId, ...SAMPLE_USER });

  for (const row of SAMPLE_DATA.WORKOUT) {
    store.WORKOUT.push({ workout_id: nextId(store.WORKOUT, "workout_id"), user_id: userId, ...row });
  }
  for (const row of SAMPLE_DATA.DIET_LOG) {
    store.DIET_LOG.push({ diet_id: nextId(store.DIET_LOG, "diet_id"), user_id: userId, ...row });
  }
  for (const row of SAMPLE_DATA.GOAL) {
    store.GOAL.push({ goal_id: nextId(store.GOAL, "goal_id"), user_id: userId, ...row });
  }
  for (const row of SAMPLE_DATA.BMI_RECORD) {
    store.BMI_RECORD.push({ bmi_id: nextId(store.BMI_RECORD, "bmi_id"), user_id: userId, ...row });
  }
  for (const row of SAMPLE_DATA.FEEDBACK) {
    store.FEEDBACK.push({ feedback_id: nextId(store.FEEDBACK, "feedback_id"), user_id: userId, ...row });
  }
  for (const row of SAMPLE_DATA.MEDICAL_RECORD) {
    store.MEDICAL_RECORD.push({ record_id: nextId(store.MEDICAL_RECORD, "record_id"), user_id: userId, ...row });
  }

  writeStore(store);
  console.log(`Seeded local JSON sample account for ${SAMPLE_USER.email}`);
}

async function main() {
  if (await data.canUseDb()) {
    await seedMySql();
  } else {
    seedJsonStore();
  }
}

main().catch((error) => {
  console.error("Failed to seed sample data.");
  console.error(error.message);
  process.exit(1);
}).finally(async () => {
  try {
    await pool.end();
  } catch {
    // Ignore shutdown errors so the seed result stays visible.
  }
});
