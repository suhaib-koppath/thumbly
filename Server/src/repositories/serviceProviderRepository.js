const Service = require("../models/Service");
const ServiceProvider = require("../models/ServiceProvider");
const { validateObjectId } = require("../utils/ValidateMongoId");
class ServiceProviderRepository {
  // Create a new service provider
  async create(data) {
    console.log({
      ...data,
    });

    return await ServiceProvider.create({
      ...data,
    });
  }

  // Retrieve all service providers with pagination
  async findAll({ page = 1, limit = 10 } = {}) {
    const skip = (page - 1) * limit;

    const [providers, total] = await Promise.all([
      ServiceProvider.find()
        .populate("services")
        .populate("locations")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      ServiceProvider.countDocuments(),
    ]);

    return {
      providers,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  // Retrieve a service provider by ID
  async findById(id) {
    return await ServiceProvider.findById(id)
      .populate("services")
      .populate("locations");
  }

  // Retrieve providers who offer a specific service
  async findByService(serviceId, { page = 1, limit = 10 } = {}) {
    const skip = (page - 1) * limit;
    let filter = {};
    if (serviceId) {
      validateObjectId(serviceId, "location id");
      filter.services = { $in: serviceId };
      filter.status = "active";
    }

    const [providers, total] = await Promise.all([
      ServiceProvider.find(filter)
        .populate("services")
        .populate("locations")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      ServiceProvider.countDocuments(filter),
    ]);

    return {
      providers,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }
  async findByServiceSlug(slug, { page = 1, limit = 10 } = {}) {
    const skip = (page - 1) * limit;
    let filter = {};

    const service = await Service.findOne({ slug });
    if (slug) {
      filter.services =  { $in: service._id } ;
      filter.status = "active";
    }

    const [providers, total] = await Promise.all([
      ServiceProvider.find(filter)
        .populate("services")
        .populate("locations")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      ServiceProvider.countDocuments(filter),
    ]);

    return {
      providers,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  // Retrieve providers available in a specific location
  async findByLocation(locationId, { page = 1, limit = 10 } = {}) {
    const skip = (page - 1) * limit;

    if (locationId) {
      validateObjectId(locationId, "location id");
      filter.locations = { $in: locationId };
      filter.status = "active";
    }

    const [providers, total] = await Promise.all([
      ServiceProvider.find(filter)
        .populate("services")
        .populate("locations")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      ServiceProvider.countDocuments(filter),
    ]);

    return {
      providers,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  // Retrieve the top 4 providers based on experience
  async findTopProviders({ locationId }) {
    let filter = {};
    if (locationId) {
      validateObjectId(locationId, "location id");
      filter.locations = { $in: locationId };
      filter.status = "active";
    }
    return await ServiceProvider.find(filter)
      .populate("services")
      .populate("locations")
      .sort({ experience: -1, createdAt: -1 })
      .limit(4);
  }

  // Retrieve the ten most recently created providers
  async findLatestProviders({ locationId }) {
    return await ServiceProvider.find({ status: "active" })
      .populate("services")
      .populate("locations")
      .sort({ createdAt: -1 })
      .limit(10);
  }

  // Retrieve a limited number of providers
  async findByLimit(limit) {
    return await ServiceProvider.find({ status: "active" })
      .populate("services")
      .populate("locations")
      .sort({ createdAt: -1 })
      .limit(limit);
  }

  // Update a service provider by ID
  async updateById(id, data) {
    return await ServiceProvider.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
    })
      .populate("services")
      .populate("locations");
  }

  // Delete a service provider by ID
  async deleteById(id) {
    return await ServiceProvider.findByIdAndDelete(id);
  }
}

module.exports = new ServiceProviderRepository();
