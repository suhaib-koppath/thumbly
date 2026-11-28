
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

const router = express.Router();

router.post("/", attachImageUrl, createService);
router.get("/", getServices);
router.get("/:id", getSingleServiceById);
router.get("/slug/:slug", getSingleServiceBySlug);
router.put("/:id", updateService);
router.delete("/:id", deleteService);

module.exports = router;
