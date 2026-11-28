const Service = require("../models/Service");
const { slugify } = require("../utils/slugify");
const { validateObjectId } = require("../utils/ValidateMongoId");

async function createNewService(payload) {
  return await Service.create({
    slug: slugify(payload.title),
    imageUrl:payload.imageUrl,
    ...payload,
  });
}

async function getAllServices({ locations = false, providerIds = false } = {}) {
  // Build base Mongoose query
  const query =  Service.find();
  // Conditionally populate location references when requested
  if (locations) {
    query.populate("locations");
  }
  // Conditionally populate provider references when requested
  if (providerIds) {
    query.populate("providerIds");
  }
  // Execute and return query results
  return await query;
}

async function getServiceById(id,locations = true, providerIds = false) {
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
async function getServiceBySlug(slug,locations = true, providerIds = false) {
  // Build base query by ID
  const query = Service.findOne({slug});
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
async function updateServiceById(id, payload = {}, { populateRelations = true } = {}) {
  // Validate MongoDB ObjectId before executing the update query
  validateObjectId(id, "Service ID");

  // Build update query with schema validation and return the updated document
  const query = Service.findByIdAndUpdate(
    id,
    { $set: payload },
    {
      new: true,
      runValidators: true,
    }
  );

  // Optionally populate referenced locations and providers on the returned document
  if (populateRelations) {
    query.populate("locations").populate("providerIds");
  }

  // Execute and return updated service (or null if ID does not exist)
  return await query;
}
async function deleteServiceById(id) {
  // Validate MongoDB ObjectId before querying the database
  validateObjectId(id, "service ID");

  // Delete matching service document and return it (or null if not found)
  return await Service.findByIdAndDelete(id);
}
module.exports = { createNewService, getAllServices,getServiceById,getServiceBySlug,updateServiceById,deleteServiceById };
