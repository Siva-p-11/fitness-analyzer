const express = require("express");
const data = require("../dataAccess");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    res.json(await data.getTrainers());
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
