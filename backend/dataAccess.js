const fs = require("fs");
const path = require("path");
const pool = require("./db");

const storePath = path.join(__dirname, "dev-data.json");
let dbAvailable = null;

function readStore() {
  return JSON.parse(fs.readFileSync(storePath, "utf8"));
}

function writeStore(data) {
  fs.writeFileSync(storePath, JSON.stringify(data, null, 2));
}

function nextId(rows, key) {
  return rows.length ? Math.max(...rows.map((row) => Number(row[key] || 0))) + 1 : 1;
}

async function canUseDb() {
  if (dbAvailable !== null) return dbAvailable;
  try {
    await pool.query("SELECT 1");
    dbAvailable = true;
  } catch {
    dbAvailable = false;
  }
  return dbAvailable;
}

function sortDescByDate(rows, key) {
  return [...rows].sort((a, b) => String(b[key] || "").localeCompare(String(a[key] || "")));
}

async function getUsers() {
  if (await canUseDb()) {
    const [rows] = await pool.query(
      "SELECT user_id, name, email, age, gender, trainer_id FROM USERS ORDER BY user_id DESC"
    );
    return rows;
  }
  const store = readStore();
  return [...store.USERS]
    .map(({ password, ...user }) => user)
    .sort((a, b) => b.user_id - a.user_id);
}

async function getUserById(id) {
  if (await canUseDb()) {
    const [rows] = await pool.query(
      "SELECT user_id, name, email, age, gender, trainer_id FROM USERS WHERE user_id = ?",
      [id]
    );
    return rows[0] || null;
  }
  const store = readStore();
  const user = store.USERS.find((entry) => Number(entry.user_id) === Number(id));
  if (!user) return null;
  const { password, ...safeUser } = user;
  return safeUser;
}

async function getUserAuthByEmail(email) {
  if (await canUseDb()) {
    const [rows] = await pool.query(
      "SELECT user_id, name, email, password, age, gender, trainer_id FROM USERS WHERE email = ? LIMIT 1",
      [email]
    );
    return rows[0] || null;
  }
  const store = readStore();
  return store.USERS.find((entry) => entry.email === email) || null;
}

async function authenticateUser(email, password) {
  const user = await getUserAuthByEmail(email);
  if (!user || user.password !== password) return null;
  const { password: _password, ...safeUser } = user;
  return safeUser;
}

async function createUser(payload) {
  if (await canUseDb()) {
    const { name, email, password, age, gender, trainer_id } = payload;
    const [result] = await pool.query(
      "INSERT INTO USERS (name, email, password, age, gender, trainer_id) VALUES (?, ?, ?, ?, ?, ?)",
      [name, email, password, age, gender, trainer_id || null]
    );
    return { user_id: result.insertId };
  }
  const store = readStore();
  if (store.USERS.some((user) => user.email === payload.email)) {
    throw new Error("Duplicate email");
  }
  const user = {
    user_id: nextId(store.USERS, "user_id"),
    name: payload.name,
    email: payload.email,
    password: payload.password,
    age: payload.age || null,
    gender: payload.gender || null,
    trainer_id: payload.trainer_id || null,
  };
  store.USERS.push(user);
  writeStore(store);
  return { user_id: user.user_id };
}

async function getTrainers() {
  if (await canUseDb()) {
    const [rows] = await pool.query("SELECT * FROM TRAINER ORDER BY trainer_id");
    return rows;
  }
  return readStore().TRAINER;
}

async function getWorkouts(userId) {
  if (await canUseDb()) {
    const [rows] = await pool.query(
      "SELECT * FROM WORKOUT WHERE user_id = ? ORDER BY workout_date DESC",
      [userId]
    );
    return rows;
  }
  return sortDescByDate(
    readStore().WORKOUT.filter((row) => Number(row.user_id) === Number(userId)),
    "workout_date"
  );
}

async function createWorkout(payload) {
  if (await canUseDb()) {
    const [result] = await pool.query(
      "INSERT INTO WORKOUT (user_id, workout_date, workout_type, duration_minutes, calories_burned) VALUES (?, ?, ?, ?, ?)",
      [payload.user_id, payload.workout_date, payload.workout_type, payload.duration_minutes, payload.calories_burned]
    );
    return { workout_id: result.insertId };
  }
  const store = readStore();
  const workout = { workout_id: nextId(store.WORKOUT, "workout_id"), ...payload };
  store.WORKOUT.push(workout);
  writeStore(store);
  return { workout_id: workout.workout_id };
}

async function getDiet(userId) {
  if (await canUseDb()) {
    const [rows] = await pool.query("SELECT * FROM DIET_LOG WHERE user_id = ? ORDER BY date DESC", [userId]);
    return rows;
  }
  return sortDescByDate(readStore().DIET_LOG.filter((row) => Number(row.user_id) === Number(userId)), "date");
}

async function createDiet(payload) {
  if (await canUseDb()) {
    const [result] = await pool.query(
      "INSERT INTO DIET_LOG (user_id, date, meal_type, food_item, calories) VALUES (?, ?, ?, ?, ?)",
      [payload.user_id, payload.date, payload.meal_type, payload.food_item, payload.calories]
    );
    return { diet_id: result.insertId };
  }
  const store = readStore();
  const diet = { diet_id: nextId(store.DIET_LOG, "diet_id"), ...payload };
  store.DIET_LOG.push(diet);
  writeStore(store);
  return { diet_id: diet.diet_id };
}

async function getGoals(userId) {
  if (await canUseDb()) {
    const [rows] = await pool.query("SELECT * FROM GOAL WHERE user_id = ? ORDER BY goal_id DESC", [userId]);
    return rows;
  }
  return [...readStore().GOAL.filter((row) => Number(row.user_id) === Number(userId))].sort((a, b) => b.goal_id - a.goal_id);
}

async function createGoal(payload) {
  if (await canUseDb()) {
    const [result] = await pool.query(
      "INSERT INTO GOAL (user_id, goal_type, target_value, start_date, end_date, status) VALUES (?, ?, ?, ?, ?, ?)",
      [payload.user_id, payload.goal_type, payload.target_value, payload.start_date, payload.end_date, payload.status || "Ongoing"]
    );
    return { goal_id: result.insertId };
  }
  const store = readStore();
  const goal = { goal_id: nextId(store.GOAL, "goal_id"), status: payload.status || "Ongoing", ...payload };
  store.GOAL.push(goal);
  writeStore(store);
  return { goal_id: goal.goal_id };
}

async function updateGoalStatus(id, status) {
  if (await canUseDb()) {
    await pool.query("UPDATE GOAL SET status = ? WHERE goal_id = ?", [status, id]);
    return { updated: true };
  }
  const store = readStore();
  const goal = store.GOAL.find((row) => Number(row.goal_id) === Number(id));
  if (goal) goal.status = status;
  writeStore(store);
  return { updated: Boolean(goal) };
}

async function getBmi(userId) {
  if (await canUseDb()) {
    const [rows] = await pool.query("SELECT * FROM BMI_RECORD WHERE user_id = ? ORDER BY date DESC", [userId]);
    return rows;
  }
  return sortDescByDate(readStore().BMI_RECORD.filter((row) => Number(row.user_id) === Number(userId)), "date");
}

async function createBmi(payload) {
  const bmiValue = Number(payload.weight) / (Number(payload.height) * Number(payload.height));
  const bmiRow = { ...payload, bmi_value: Number(bmiValue.toFixed(2)) };
  if (await canUseDb()) {
    const [result] = await pool.query(
      "INSERT INTO BMI_RECORD (user_id, date, height, weight, bmi_value) VALUES (?, ?, ?, ?, ?)",
      [payload.user_id, payload.date, payload.height, payload.weight, bmiRow.bmi_value]
    );
    return { bmi_id: result.insertId, bmi_value: bmiRow.bmi_value };
  }
  const store = readStore();
  bmiRow.bmi_id = nextId(store.BMI_RECORD, "bmi_id");
  store.BMI_RECORD.push(bmiRow);
  writeStore(store);
  return { bmi_id: bmiRow.bmi_id, bmi_value: bmiRow.bmi_value };
}

async function getFeedback(userId) {
  if (await canUseDb()) {
    const [rows] = await pool.query(
      `SELECT f.*, t.name AS trainer_name
       FROM FEEDBACK f
       JOIN TRAINER t ON f.trainer_id = t.trainer_id
       WHERE f.user_id = ?
       ORDER BY feedback_date DESC`,
      [userId]
    );
    return rows;
  }
  const store = readStore();
  return sortDescByDate(
    store.FEEDBACK.filter((row) => Number(row.user_id) === Number(userId)).map((row) => ({
      ...row,
      trainer_name: store.TRAINER.find((trainer) => Number(trainer.trainer_id) === Number(row.trainer_id))?.name || "Trainer",
    })),
    "feedback_date"
  );
}

async function createFeedback(payload) {
  if (await canUseDb()) {
    const [result] = await pool.query(
      "INSERT INTO FEEDBACK (user_id, trainer_id, feedback_date, rating, feedback_text) VALUES (?, ?, ?, ?, ?)",
      [payload.user_id, payload.trainer_id, payload.feedback_date, payload.rating, payload.feedback_text]
    );
    return { feedback_id: result.insertId };
  }
  const store = readStore();
  const feedback = { feedback_id: nextId(store.FEEDBACK, "feedback_id"), ...payload };
  store.FEEDBACK.push(feedback);
  writeStore(store);
  return { feedback_id: feedback.feedback_id };
}

async function getMedical(userId) {
  if (await canUseDb()) {
    const [rows] = await pool.query(
      "SELECT * FROM MEDICAL_RECORD WHERE user_id = ? ORDER BY record_id DESC",
      [userId]
    );
    return rows;
  }
  return [...readStore().MEDICAL_RECORD.filter((row) => Number(row.user_id) === Number(userId))].sort(
    (a, b) => b.record_id - a.record_id
  );
}

async function createMedical(payload) {
  if (await canUseDb()) {
    const [result] = await pool.query(
      "INSERT INTO MEDICAL_RECORD (user_id, condition_name, diagnosis_date, doctor_name, treatment_details, contact_info) VALUES (?, ?, ?, ?, ?, ?)",
      [payload.user_id, payload.condition_name, payload.diagnosis_date, payload.doctor_name, payload.treatment_details, payload.contact_info]
    );
    return { record_id: result.insertId };
  }
  const store = readStore();
  const record = { record_id: nextId(store.MEDICAL_RECORD, "record_id"), ...payload };
  store.MEDICAL_RECORD.push(record);
  writeStore(store);
  return { record_id: record.record_id };
}

async function getStats(userId) {
  if (await canUseDb()) {
    const [[workoutStats]] = await pool.query(
      `SELECT COUNT(*) AS total_workouts,
              COALESCE(AVG(calories_burned), 0) AS avg_calories_burned,
              COALESCE(SUM(duration_minutes), 0) AS total_duration
       FROM WORKOUT
       WHERE user_id = ?`,
      [userId]
    );
    const [[latestBmi]] = await pool.query(
      "SELECT bmi_value FROM BMI_RECORD WHERE user_id = ? ORDER BY date DESC LIMIT 1",
      [userId]
    );
    return {
      total_workouts: Number(workoutStats.total_workouts || 0),
      avg_calories_burned: Number(workoutStats.avg_calories_burned || 0),
      total_duration: Number(workoutStats.total_duration || 0),
      latest_bmi: latestBmi ? Number(latestBmi.bmi_value) : null,
    };
  }
  const store = readStore();
  const workouts = store.WORKOUT.filter((row) => Number(row.user_id) === Number(userId));
  const bmiRows = sortDescByDate(
    store.BMI_RECORD.filter((row) => Number(row.user_id) === Number(userId)),
    "date"
  );
  const totalCalories = workouts.reduce((sum, row) => sum + Number(row.calories_burned || 0), 0);
  const totalDuration = workouts.reduce((sum, row) => sum + Number(row.duration_minutes || 0), 0);
  return {
    total_workouts: workouts.length,
    avg_calories_burned: workouts.length ? totalCalories / workouts.length : 0,
    total_duration: totalDuration,
    latest_bmi: bmiRows[0] ? Number(bmiRows[0].bmi_value) : null,
  };
}

module.exports = {
  canUseDb,
  getUsers,
  getUserById,
  authenticateUser,
  createUser,
  getTrainers,
  getWorkouts,
  createWorkout,
  getDiet,
  createDiet,
  getGoals,
  createGoal,
  updateGoalStatus,
  getBmi,
  createBmi,
  getFeedback,
  createFeedback,
  getMedical,
  createMedical,
  getStats,
};
