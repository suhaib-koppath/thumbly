const { validateObjectId } = require("../utils/ValidateMongoId");
const serviceProviderRepository = require("../repositories/serviceProviderRepository");
const { removeUploadedFile } = require("../middleware/uploadMiddleware");
const ServiceProvider = require("../models/ServiceProvider");
const Service = require("../models/Service");
const Location = require("../models/Location");

class ServiceProviderController {
  // Validate pagination parameters from the request query
  getPagination(req) {
    const page = Number.parseInt(req.query.page, 10) || 1;
    const limit = Number.parseInt(req.query.limit, 10) || 10;

    return {
      page: Math.max(page, 1),
      limit: Math.min(Math.max(limit, 1), 100),
    };
  }
  // Create a new service provider
  async create(req, res) {
    try {
      const isExist = await ServiceProvider.findOne({ phone: req.body.phone });

      if (isExist) {
        return res.status(400).json({
          success: false,
          message: "Service provider already exists",
        });
      }

      const provider = await serviceProviderRepository.create(req.body);
      //  Add provider ID to the newly selected services
      await Service.updateMany(
        { _id: { $in: req.body?.services } },
        {
          $addToSet: {
            providers: provider._id,
          },
        },
      );

      return res.status(201).json({
        success: true,
        message: "Service provider created successfully",
        data: provider,
      });
    } catch (error) {
      removeUploadedFile(req.body.imageUrl);
      return res.status(400).json({
        success: false,
        message: "server error",
        error: error.message,
      });
    }
  }
  // Retrieve all service providers with pagination
  async getAll(req, res) {
    try {
      const pagination = this.getPagination(req);

      const result = await serviceProviderRepository.findAll(pagination);

      return res.status(200).json({
        success: true,
        message: "Service providers retrieved successfully",
        ...result,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
  // Retrieve a service provider by ID
  async getById(req, res) {
    try {
      const { id } = req.params;

      validateObjectId(id, "Invalid service provider ID");

      const provider = await serviceProviderRepository.findById(id);

      if (!provider) {
        return res.status(404).json({
          success: false,
          message: "Service provider not found",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Service provider retrieved successfully",
        data: provider,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
  // Retrieve providers who offer a specific service
  async getByService(req, res) {
    try {
      const { serviceId } = req.params;

      validateObjectId(id, "Invalid service provider ID");

      const pagination = this.getPagination(req);

      const result = await serviceProviderRepository.findByService(
        serviceId,
        pagination,
      );

      return res.status(200).json({
        success: true,
        message: "Service providers retrieved successfully",
        ...result,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
  // Retrieve providers who offer a specific service by slug
  async getByServiceSlug(req, res) {
    try {
      const { serviceSlug } = req.params;

      const pagination = this.getPagination(req);

      const result = await serviceProviderRepository.findByServiceSlug(
        serviceSlug,
        pagination,
      );

      return res.status(200).json({
        success: true,
        message: "Service providers retrieved successfully",
        ...result,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
  // Retrieve providers available in a specific location
  async getByLocation(req, res) {
    try {
      const { locationId } = req.params;

      validateObjectId(id, "Invalid service provider ID");

      const pagination = this.getPagination(req);

      const result = await serviceProviderRepository.findByLocation(
        locationId,
        pagination,
      );

      return res.status(200).json({
        success: true,
        message: "Service providers retrieved successfully",
        ...result,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
  // Retrieve the top three providers based on experience
  async getTopProviders(req, res) {
    try {
      const { locationId } = req.query;
      const providers = await serviceProviderRepository.findTopProviders({
        locationId,
      });

      return res.status(200).json({
        success: true,
        message: "Top service providers retrieved successfully",
        count: providers.length,
        data: providers,
      });
    } catch (error) {
      console.log(error.message);
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
  // Retrieve the ten latest service providers
  async getLatestProviders(req, res) {
    try {
      const { locationId } = req.query;

      const providers = await serviceProviderRepository.findLatestProviders({
        locationId,
      });

      return res.status(200).json({
        success: true,
        message: "Latest service providers retrieved successfully",
        count: providers.length,
        data: providers,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
  // Retrieve a custom number of service providers
  async getByLimit(req, res) {
    try {
      const limit = Number.parseInt(req.query.limit, 10);

      if (!Number.isInteger(limit) || limit < 1) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid limit",
        });
      }

      if (limit > 100) {
        return res.status(400).json({
          success: false,
          message: "Limit cannot exceed 100",
        });
      }

      const providers = await serviceProviderRepository.findByLimit(limit);

      return res.status(200).json({
        success: true,
        message: "Service providers retrieved successfully",
        count: providers.length,
        data: providers,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
  // Update a service provider by ID
  async update(req, res) {
    try {
      const { id } = req.params;
      console.log("req.body =", req.body);

      validateObjectId(id, "Invalid service provider ID");
      const prevService = await ServiceProvider.findById(id);

      // 1. Remove provider ID from all services
      await Service.updateMany(
        { _id: { $in: prevService?.services } },
        {
          $pull: {
            providers: prevService._id,
          },
        },
      );

      if (req.imageUrl) {
        console.log("prevService ImageUrl =", prevService.imageUrl);
        removeUploadedFile(prevService.imageUrl);
      }
      const provider = await serviceProviderRepository.updateById(id, req.body);

      // 2. Add provider ID to the newly selected services
      await Service.updateMany(
        { _id: { $in: req.body?.services } },
        {
          $addToSet: {
            providers: id,
          },
        },
      );
      if (!provider) {
        return res.status(404).json({
          success: false,
          message: "Service provider not found",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Service provider updated successfully",
        data: provider,
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }
  // Delete a service provider by ID
  async delete(req, res) {
    try {
      const { id } = req.params;

      validateObjectId(id, "Invalid service provider ID");

      const prevProvider = await ServiceProvider.findById(id);

      if (!prevProvider) {
        return res.status(404).json({
          success: false,
          message: "Service provider not found",
        });
      }

      await serviceProviderRepository.deleteById(id);
      // 1. Remove provider ID from all services
      await Service.updateMany(
        { _id: { $in: prevProvider?.services } },
        {
          $pull: {
            providers: prevProvider._id,
          },
        },
      );

      return res.status(200).json({
        success: true,
        message: "Service provider deleted successfully",
      });
    } catch (error) {
      console.error("Error deleting service provider:", error.message);
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
  // Get all providers b

  async getServiceProviders(req, res) {
    try {
      const {
        status,
        serviceId,
        locationId,
        search,
        page = 1,
        limit = 10,
      } = req.query;

      // Build dynamic filter object
      const filter = {};

      // 1. Filter by status (active / inactive)
      if (status) {
        if (status === "active") {
          filter.status = "active"; // Change to filter.isActive = true if using boolean
        } else if (status === "inactive") {
          filter.status = "inactive"; // Change to filter.isActive = false if using boolean
        }
      }

      // 2. Filter by service ID (supports single ID or comma-separated multiple IDs)
      if (serviceId) {
        validateObjectId(serviceId, "service id");

        filter.services = { $in: serviceId };
      }

      // 3. Filter by location ID (supports single ID or comma-separated multiple IDs)
      if (locationId) {
        validateObjectId(locationId, "location id");

        filter.locations = { $in: locationId };
      }

      // 4. Search filter (case-insensitive partial match)
      if (search && search.trim() !== "") {
        const searchRegex = new RegExp(search.trim(), "i");
        filter.$or = [
          { name: searchRegex },
          { phone: searchRegex },
          // { description: searchRegex },
        ];
      }

      // 5. Pagination calculation
      const pageNumber = Math.max(1, parseInt(page, 10) || 1);
      const limitNumber = Math.max(1, parseInt(limit, 10) || 10);
      const skip = (pageNumber - 1) * limitNumber;

      // Fetch paginated data and total document count in parallel
      const [serviceProviders, total] = await Promise.all([
        ServiceProvider.find(filter)
          .populate("services")
          .populate("locations")
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limitNumber),
        ServiceProvider.countDocuments(filter),
      ]);

      const totalPages = Math.ceil(total / limitNumber);

      // Fetch services and locations in parallel
      const [services, locations] = await Promise.all([
        Service.find({}).select("_id title").sort({ title: 1 }).lean(),
        Location.find({}).select("_id place").sort({ place: 1 }).lean(),
      ]);

      // Status options for filter dropdown
      const statuses = [
        { label: "All Status", value: null },
        { label: "Active", value: "active" },
        { label: "Inactive", value: "inactive" },
      ];
      res.status(200).json({
        success: true,
        count: serviceProviders.length,
        pagination: {
          total,
          page: pageNumber,
          limit: limitNumber,
          totalPages,
        },
        filters: {
          statuses,
          services,
          locations,
        },
        data: serviceProviders,
      });
    } catch (error) {
      console.error("Error fetching service providers:", error);
      res.status(500).json({
        success: false,
        message: "Server error",
        error: error.message,
      });
    }
  }
}

module.exports = new ServiceProviderController();
