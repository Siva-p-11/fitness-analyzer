const express = require("express");
const data = require("../dataAccess");

const router = express.Router();

router.get("/:userId", async (req, res) => {
  try {
    res.json(await data.getGoals(req.params.userId));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/", async (req, res) => {
  try {
    res.status(201).json(await data.createGoal(req.body));
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    res.json(await data.updateGoalStatus(req.params.id, req.body.status));
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;
