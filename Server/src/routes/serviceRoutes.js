const express = require("express");
const { attachImageUrl } = require("../middleware/uploadMiddleware");
const { requireAuth, requireAdmin } = require("../middleware/authMiddleware");
const serviceController = require("../controllers/serviceController");

const router = express.Router();

router.post(
  "/",
  requireAuth,
  requireAdmin,
  attachImageUrl,
  serviceController.createService,
);
router.get("/", serviceController.getServices);
router.post("/seed/:locationName", serviceController.seedServices);
router.get("/:id", serviceController.getSingleServiceById);
router.get("/slug/:slug", serviceController.getSingleServiceBySlug);
router.put(
  "/:id",
  requireAuth,
  requireAdmin,
  attachImageUrl,
  serviceController.updateService,
);
router.delete(
  "/:id",
  requireAuth,
  requireAdmin,
  serviceController.deleteService,
);

module.exports = router;
