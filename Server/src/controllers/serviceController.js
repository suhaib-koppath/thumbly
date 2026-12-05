const { removeUploadedFile } = require("../middleware/uploadMiddleware");
const ServiceProvider = require("../models/ServiceProvider");
const { findlocationByfilter } = require("../repositories/locationRepository");
const serviceRepository = require("../repositories/serviceRepository");
const { slugify } = require("../utils/slugify");

class ServiceController {
  constructor() {
    this.createService = this.createService.bind(this);
    this.getServices = this.getServices.bind(this);
    this.getSingleServiceById = this.getSingleServiceById.bind(this);
    this.getSingleServiceBySlug = this.getSingleServiceBySlug.bind(this);
    this.updateService = this.updateService.bind(this);
    this.deleteService = this.deleteService.bind(this);
  }

  async seedServices(req, res) {
    try {
      const { locationName } = req.params;

      const location = await findlocationByfilter({place:locationName});
      if(!location){
        return res.status(404).json({
          success: false,
          message: `Location with name "${locationName}" not found.`,
        });
      }
      let services = req.body.services;

      if (!Array.isArray(services) || services.length === 0) {
        return res.status(400).json({
          success: false,
          message: "A non-empty services array is required.",
        });
      }
      
      services = services.map((service) => {
        return {
          slug:slugify(service.title),
          imageUrl:service?.image_network_url,
          ...service,
          locations: [location._id], // Associate with the found location
        }
      })

      const savedServices =
        await serviceRepository.createbulkServices(services,location._id);

      return res.status(201).json({
        success: true,
        message: `All ${savedServices.length} services saved successfully.`,
        savedCount: savedServices.length,
        failedCount: 0,
        failedItems: [],
        data: savedServices,
      });
    } catch (error) {
      // Handle duplicate key errors and other write errors
      if (error.name === "MongoBulkWriteError" || error.writeErrors) {
        const writeErrors = Array.isArray(error.writeErrors)
          ? error.writeErrors
          : error.writeErrors
            ? [error.writeErrors]
            : [];

        const failedItems = writeErrors.map((err) => {
          const idx = err.index;
          const item = req.body.services[idx] || {};
          return {
            index: idx,
            title: item.title || null,
            id: item.slug || null,
            reason: err.errmsg || err.message,
          };
        });

        const savedDocs =
          error.insertedDocs ||
          (error.result && error.result.insertedDocs) ||
          [];

        return res.status(207).json({
          success: false,
          message: `${savedDocs.length} saved, ${failedItems.length} failed.`,
          savedCount: savedDocs.length,
          failedCount: failedItems.length,
          failedItems,
          data: savedDocs,
        });
      }

      return res.status(500).json({
        success: false,
        message: "Failed to save services to MongoDB.",
        error: error.message,
      });
    }
  }
  // Create Service
  async createService(req, res) {
    try {
      console.log(req.body);

      const service = await serviceRepository.createNewService({
        imageUrl: req.body.imageUrl || req.body.image_network_url,
        ...req.body
      });
      return res.status(201).json({
        success: true,
        message: "Service created successfully",
        data: service,
      });
    } catch (error) {
      removeUploadedFile(req.body.imageUrl);
      console.error(error.message);
      return res.status(500).json({
        success: false,
        message: "Server Error",
        error: error.message,
      });
    }
  }

  // Get All Services
  async getServices(req, res) {
    try {
      const {
        page = 1,
        limit = 8,
        search = "",
        locationId = "",
        status = "",
      } = req.query;
      const services = await serviceRepository.getAllServices({
        locationId,
        search,
        page,
        status,
        limit,
      });

      return res.status(200).json({
        success: true,
        data: services,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // Get Single Service
  async getSingleServiceById(req, res) {
    try {
      const { id } = req.params;
      const service = await serviceRepository.getServiceById(id);

      if (!service) {
        return res.status(404).json({
          success: false,
          message: "Service not found",
        });
      }

      return res.status(200).json({
        success: true,
        data: service,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // Get Single Service slug
  async getSingleServiceBySlug(req, res) {
    try {
      const { slug } = req.params;
      const service = await serviceRepository.getServiceBySlug(slug);

      if (!service) {
        return res.status(404).json({
          success: false,
          message: "Service not found",
        });
      }

      return res.status(200).json({
        success: true,
        data: service,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // Update Service
  async updateService(req, res) {
    try {
      const { id } = req.params;

      const prevService = await serviceRepository.getServiceById(id);
      if (req.body.imageUrl) {
        removeUploadedFile(prevService.imageUrl);
      }
      const updatedservice = await serviceRepository.updateServiceById(
        id,
        {
          imageUrl: req.body.imageUrl || req.body.image_network_url || prevService.imageUrl,
          ...req.body
        },
      );

      if (!updatedservice) {
        return res.status(404).json({
          success: false,
          message: "Service not found",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Service updated successfully",
        data: updatedservice,
      });
    } catch (error) {
      console.error(error.message);
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // Delete Service
  async deleteService(req, res) {
    try {
      const { id } = req.params;
      const prevService = await serviceRepository.getServiceById(id);
      if (!prevService) {
        return res.status(404).json({
          success: false,
          message: "Service not found",
        });
      }
      const serviceProviders = await ServiceProvider.find({ services: id });
      if (serviceProviders.length > 0) {
        return res.status(400).json({
          success: false,
          message: `Cannot delete ${prevService?.title} because it is associated with ${serviceProviders.length} service providers.`,
        });
      }
      let imageRef = prevService.imageUrl;

      await serviceRepository.deleteServiceById(id);

      removeUploadedFile(imageRef);

      return res.status(200).json({
        success: true,
        message: "Service deleted successfully",
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
}

module.exports = new ServiceController();
