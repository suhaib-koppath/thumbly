const { Router } = require("express");
const serviceProviderController = require("../controllers/serviceProviderController");
const { requireAuth, requireAdmin } = require("../middleware/authMiddleware");
const { attachImageUrl } = require("../middleware/uploadMiddleware");

const router = Router();

// Create a new service provider
router.post("/", requireAuth, requireAdmin, attachImageUrl, (req, res) =>
  serviceProviderController.create(req, res),
);

router.get("/", (req, res) =>
  serviceProviderController.getServiceProviders(req, res),
);

// Retrieve all service providers with pagination
router.get("/", (req, res) => serviceProviderController.getAll(req, res));

// Retrieve the top three service providers
router.get("/top", (req, res) =>
  serviceProviderController.getTopProviders(req, res),
);

// Retrieve the ten latest service providers
router.get("/latest", (req, res) =>
  serviceProviderController.getLatestProviders(req, res),
);

// Retrieve a custom number of service providers
router.get("/limit", (req, res) =>
  serviceProviderController.getByLimit(req, res),
);

// Retrieve providers by service ID
router.get("/service/:serviceId", (req, res) =>
  serviceProviderController.getByService(req, res),
);

// Retrieve providers by service Slug
router.get("/service-slug/:serviceSlug", (req, res) =>
  serviceProviderController.getByServiceSlug(req, res),
);

// Retrieve providers by location ID
router.get("/location/:locationId", (req, res) =>
  serviceProviderController.getByLocation(req, res),
);

// Retrieve a service provider by ID
router.get("/:id", (req, res) => serviceProviderController.getById(req, res));

// Update a service provider by ID
router.put("/:id", requireAuth, requireAdmin, attachImageUrl, (req, res) =>
  serviceProviderController.update(req, res),
);

// Partially update a service provider by ID
router.patch("/:id", requireAuth, requireAdmin, attachImageUrl, (req, res) =>
  serviceProviderController.update(req, res),
);

// Delete a service provider by ID
router.delete("/:id", requireAuth, requireAdmin, (req, res) =>
  serviceProviderController.delete(req, res),
);

module.exports = router;
