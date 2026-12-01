const express = require("express");
const visitorController = require("../controllers/visitorController");
const { requireAuth, requireAdmin } = require("../middleware/authMiddleware");

const router = express.Router();

// Track visit (no login required)
router.post("/visit", visitorController.trackVisit);

// Track login event
router.post("/login", visitorController.trackLogin);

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
