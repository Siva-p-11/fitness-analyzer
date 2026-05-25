const fs = require("fs");
const path = require("path");
const pool = require("../db");
const data = require("../dataAccess");

const storePath = path.join(__dirname, "..", "dev-data.json");
const email = process.argv[2] || "sample.user@fittrack.local";

function readStore() {
  return JSON.parse(fs.readFileSync(storePath, "utf8"));
}

async function viewFromMySql() {
  const [users] = await pool.query(
    "SELECT user_id, name, email, age, gender, trainer_id FROM USERS WHERE email = ? LIMIT 1",
    [email]
  );
  const user = users[0];
  if (!user) {
    console.log(`No user found for ${email}`);
    return;
  }

  const userId = user.user_id;
  const [[trainer]] = await pool.query("SELECT * FROM TRAINER WHERE trainer_id = ? LIMIT 1", [user.trainer_id]);
  const [workouts] = await pool.query("SELECT * FROM WORKOUT WHERE user_id = ? ORDER BY workout_date DESC", [userId]);
  const [diet] = await pool.query("SELECT * FROM DIET_LOG WHERE user_id = ? ORDER BY date DESC", [userId]);
  const [goals] = await pool.query("SELECT * FROM GOAL WHERE user_id = ? ORDER BY goal_id DESC", [userId]);
  const [bmi] = await pool.query("SELECT * FROM BMI_RECORD WHERE user_id = ? ORDER BY date DESC", [userId]);
  const [feedback] = await pool.query(
    `SELECT f.*, t.name AS trainer_name
     FROM FEEDBACK f
     LEFT JOIN TRAINER t ON t.trainer_id = f.trainer_id
     WHERE f.user_id = ?
     ORDER BY feedback_date DESC`,
    [userId]
  );
  const [medical] = await pool.query(
    "SELECT * FROM MEDICAL_RECORD WHERE user_id = ? ORDER BY record_id DESC",
    [userId]
  );

  console.log(
    JSON.stringify(
      {
        storage: "mysql",
        user,
        trainer: trainer || null,
        workouts,
        diet,
        goals,
        bmi,
        feedback,
        medical,
      },
      null,
      2
    )
  );
}

function viewFromJson() {
  const store = readStore();
  const user = store.USERS.find((entry) => entry.email === email);
  if (!user) {
    console.log(`No user found for ${email}`);
    return;
  }

  const userId = Number(user.user_id);
  const { password, ...safeUser } = user;
  const trainer = store.TRAINER.find((row) => Number(row.trainer_id) === Number(user.trainer_id)) || null;

  console.log(
    JSON.stringify(
      {
        storage: "local-json-fallback",
        user: safeUser,
        trainer,
        workouts: store.WORKOUT.filter((row) => Number(row.user_id) === userId),
        diet: store.DIET_LOG.filter((row) => Number(row.user_id) === userId),
        goals: store.GOAL.filter((row) => Number(row.user_id) === userId),
        bmi: store.BMI_RECORD.filter((row) => Number(row.user_id) === userId),
        feedback: store.FEEDBACK.filter((row) => Number(row.user_id) === userId),
        medical: store.MEDICAL_RECORD.filter((row) => Number(row.user_id) === userId),
      },
      null,
      2
    )
  );
}

async function main() {
  if (await data.canUseDb()) {
    await viewFromMySql();
  } else {
    viewFromJson();
  }
}

main()
  .catch((error) => {
    console.error("Failed to view user data.");
    console.error(error.message);
    process.exit(1);
  })
  .finally(async () => {
    try {
      await pool.end();
    } catch {
      // Ignore shutdown errors so the useful output stays visible.
    }
  });
