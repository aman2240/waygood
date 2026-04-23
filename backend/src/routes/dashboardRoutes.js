const express = require("express");

const { getOverview, getUserDashboard } = require("../controllers/dashboardController");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.get("/overview", getOverview);
router.get("/user", requireAuth, getUserDashboard);

module.exports = router;
