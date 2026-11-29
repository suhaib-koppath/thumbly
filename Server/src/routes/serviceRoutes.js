
const express = require('express');
const {
  createService,
  getServices,
  updateService,
  deleteService,
  getSingleServiceById,
  getSingleServiceBySlug,
} = require("../controllers/serviceController");
const { attachImageUrl } = require("../middleware/uploadMiddleware");
const { requireAuth, requireAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

router.post("/", requireAuth,requireAdmin,attachImageUrl, createService);
router.get("/", getServices);
router.get("/:id", getSingleServiceById);
router.get("/slug/:slug", getSingleServiceBySlug);
router.put("/:id",requireAuth,requireAdmin,attachImageUrl,updateService);
router.delete("/:id",requireAuth,requireAdmin,deleteService);

module.exports = router;
