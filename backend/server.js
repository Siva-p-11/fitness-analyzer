const express = require("express");
const cors = require("cors");
require("dotenv").config();

const usersRoutes = require("./routes/users");
const workoutsRoutes = require("./routes/workouts");
const dietRoutes = require("./routes/diet");
const goalsRoutes = require("./routes/goals");
const bmiRoutes = require("./routes/bmi");
const trainersRoutes = require("./routes/trainers");
const feedbackRoutes = require("./routes/feedback");
const medicalRoutes = require("./routes/medical");
const statsRoutes = require("./routes/stats");
const data = require("./dataAccess");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ app: "FitTrack Pro — Physical Fitness Analyzer", status: "ok" });
});

app.get("/api/health", async (req, res) => {
  const usingMySql = await data.canUseDb();
  res.json({
    status: "ok",
    storage: usingMySql ? "mysql" : "local-json-fallback",
  });
});

app.use("/api/users", usersRoutes);
app.use("/api/workouts", workoutsRoutes);
app.use("/api/diet", dietRoutes);
app.use("/api/goals", goalsRoutes);
app.use("/api/bmi", bmiRoutes);
app.use("/api/trainers", trainersRoutes);
app.use("/api/feedback", feedbackRoutes);
app.use("/api/medical", medicalRoutes);
app.use("/api/stats", statsRoutes);
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
process.on('unhandledRejection', (err) => {
  console.error('❌ Unhandled Promise Rejection:', err);
});

process.on('uncaughtException', (err) => {
  console.error('❌ Uncaught Exception:', err);
});