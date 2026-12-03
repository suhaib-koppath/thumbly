const Service = require("../models/Service");
const { slugify } = require("../utils/slugify");
const { validateObjectId } = require("../utils/ValidateMongoId");

class ServiceRepository {
  escapeRegex(value = "") {
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  async createbulkServices(services,locationId) {
    return await Service.insertMany(services, {
      ordered: false,
    });
  }

  async createNewService(payload) {
    return await Service.create({
      slug: slugify(payload.title),
      imageUrl: payload.imageUrl,
      ...payload,
    });
  }

  async getAllServices({
    locationId,
    search = "",
    page = 1,
    status = "",
    limit = 10,
  } = {}) {
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    // Build search filter if a search query is provided
    const filter = {};
    const trimmedSearch = typeof search === "string" ? search.trim() : "";
    // Filter by status (active / inactive) if provided
    const normalizedStatus =
      typeof status === "string" ? status.trim().toLowerCase() : "";

    if (normalizedStatus === "active" || normalizedStatus === "inactive") {
      filter.status = normalizedStatus;
    }

    if (locationId) {
      validateObjectId(locationId, "location id");
      filter.locations = { $in: locationId };
    }

    if (trimmedSearch) {
      const regex = new RegExp(this.escapeRegex(trimmedSearch), "i");
      filter.$or = [
        { title: regex },
        { description: regex },
        // Add additional searchable fields here if needed, e.g.:
        // { category: regex },
      ];
    }

    // Build Mongoose query with filter, sort, skip, and limit
    const query = Service.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .populate("locations");
    // .populate("providers");

    // Execute the services query and total matching count in parallel
    const [services, totalCount] = await Promise.all([
      query.exec(),
      Service.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(totalCount / limitNum) || 0;

    return {
      services,
      pagination: {
        totalCount,
        totalPages,
        currentPage: pageNum,
        limit: limitNum,
        hasNextPage: pageNum < totalPages,
        hasPrevPage: pageNum > 1,
      },
    };
  }

  async getServiceById(id, locations = true, providerIds = false) {
    // Validate MongoDB ObjectId before querying the database
    validateObjectId(id, "Service ID");
    // Build base query by ID
    const query = Service.findById(id);
    // Conditionally populate referenced fields
    if (locations) {
      query.populate("locations");
    }
    if (providerIds) {
      query.populate("providerIds");
    }
    // Execute and return the service document (or null if not found)
    return await query;
  }

  async getServiceBySlug(slug, locations = true, providers = true) {
    // Build base query by slug
    const query = Service.findOne({ slug });
    // Conditionally populate referenced fields
    if (locations) {
      query.populate("locations");
    }
    // if (providers) {
    //   query.populate("providers");
    // }
    // Execute and return the service document (or null if not found)
    return await query;
  }

  async updateServiceById(id, payload = {}, { populateRelations = true } = {}) {
    // Validate MongoDB ObjectId before executing the update query
    validateObjectId(id, "Service ID");

    // Build update query with schema validation and return the updated document
    const query = Service.findByIdAndUpdate(
      id,
      {
        $set: {
          slug: slugify(payload.title),
          ...payload,
        },
      },
      {
        new: true,
        runValidators: true,
      },
    );

    // Optionally populate referenced locations and providers on the returned document
    if (populateRelations) {
      query.populate("locations");
      // .populate("providerIds");
    }

    // Execute and return updated service (or null if ID does not exist)
    return await query;
  }

  async deleteServiceById(id) {
    // Validate MongoDB ObjectId before querying the database
    validateObjectId(id, "service ID");

    // Delete matching service document and return it (or null if not found)
    return await Service.findByIdAndDelete(id);
  }
}

module.exports = new ServiceRepository();
