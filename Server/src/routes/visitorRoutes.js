const express = require("express");
const visitorController = require("../controllers/visitorController");
const { requireAuth, requireAdmin } = require("../middleware/authMiddleware");
const checkUserStatus = require("../middleware/checkUserStatus");
const router = express.Router();

// Track visit (no login required)
router.post("/visit",checkUserStatus ,visitorController.trackVisit);

// Graphical representation coordinates (time-series or category)
router.get(
  "/graph/coordinates",
  requireAuth,
  requireAdmin,
  visitorController.getGraphData,
);

// Geo map coordinates (lat/lng points)
router.get(
  "/graph/map",
  requireAuth,
  requireAdmin,
  visitorController.getMapCoordinates,
);

// Get all visitor/login logs
router.get("/", requireAuth, requireAdmin, visitorController.getAllLogs);

// Get single log by ID
router.get("/:id", requireAuth, requireAdmin, visitorController.getLogById);

module.exports = router;
