
const {
  createLocation,
  findlocationByfilter,
  allLocation,
  locationById,
  findByIdAndUpdateLocation,
  findByIdAndDeleteLocation,
} = require("../repositories/locationRepository");
const { locationValidation } = require("../utils/locationValidations");
const { validateObjectId } = require("../utils/ValidateMongoId");

async function createNewLocation(req, res) {
  try {
    const isValid = locationValidation(req.body);
    if (isValid)
      return res.status(400).json({
        success: false,
        message: isValid,
      });
    const isExist = await findlocationByfilter({
      place: req.body.place,
      district: req.body.district,
    });
    if (isExist)
      return res.status(403).json({
        success: false,
        message: "Location Already Existing",
        data: isExist,
      });
    const location = await createLocation(req.body);
    
    return res.status(200).json({
      success: true,
      message: "Location Create",
      data: location,
    });
  } catch (error) {
    console.error("Error creating new location:", error);
    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  }
}
async function getAllLocations(req, res) {
  try {
    const { page, limit, search = "", status = "", lat, lng } = req.query;

    const filter = {};
    if (status && typeof status === "string" && status.trim()) {
      filter.status = status.trim();
    }

    const locations = await allLocation(
      { page, limit, search, lat, lng },
      filter
    );

    return res.status(200).json({
      success: true,
      message: "Fetch All Location",
      data: locations,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  }
}
async function getSingleLocationById(req, res) {
  try {
    const { id } = req.params;

    // Validate MongoDB ObjectId format
    validateObjectId(id, "Location Id");

    // Fetch location from database
    const location = await locationById(id);

    // Handle case when location is not found
    if (!location) {
      return res.status(404).json({
        success: false,
        message: "Location not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Fetch Location By ID",
      data: location,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  }
}
async function updateLocationById(req, res) {
  try {
    // Extract location ID and updated payload
    const { id } = req.params;
    // Validate MongoDB ObjectId before querying the database
    validateObjectId(id, "Location Id");

    // Validate required fields for a full PUT replacement
    const isValid = locationValidation(req.body);
    if (isValid)
      return res.status(400).json({
        success: false,
        message: isValid,
      });

    // Replace existing location and return the updated document
    const updatedLocation = await findByIdAndUpdateLocation(id, req.body);
    // Return 404 if no location matches the provided ID
    if (!updatedLocation) {
      return res.status(404).json({
        success: false,
        message: "Location not found",
      });
    }

    // Return full updated location data as JSON
    return res.status(200).json({
      success: true,
      message: `Location ${id} replaced successfully`,
      data: updatedLocation,
    });
  } catch (error) {
    // Handle unexpected server or database errors
    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  }
}
async function partiallyUpdateByid(req, res) {
  try {
    // Extract location ID and partial fields
    const { id } = req.params;
    const updates = req.body;
    // Validate MongoDB ObjectId before querying the database
    validateObjectId(id, "location ID");
    const isExist = await findlocationByfilter({
      place: req.body.place,
      district: req.body.district,
    });
    if (isExist)
      return res.status(201).json({
        success: false,
        message: "Location Already Existing",
        data: isExist,
      });
    // Build partial update object only for provided fields
    // Apply partial update and return the updated document
    const updatedLocation = await findByIdAndUpdateLocation(
      id,
      { $set: updates },
      {
        new: true,
        runValidators: true,
      },
    );

    // Return 404 if no location matches the provided ID
    if (!updatedLocation) {
      return res.status(404).json({
        success: false,
        message: "Location not found",
      });
    }

    // Return partially updated location data as JSON
    return res.status(200).json({
      success: true,
      message: `Location ${id} updated successfully`,
      data: updatedLocation,
    });
  } catch (error) {
    // Handle unexpected server or validation errors
    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  }
}
// Delete an existing location by ID
async function deleteLocationById(req, res) {
  try {
    // Extract location ID from route parameters
    const { id } = req.params;
    // Validate MongoDB ObjectId before querying the database
    validateObjectId(id, "location ID");
    // Delete location document by ID
    const deletedLocation = await findByIdAndDeleteLocation(id);
    // Return 404 if no location matches the provided ID
    if (!deletedLocation) {
      return res.status(404).json({
        success: false,
        message: "Location not found",
      });
    }
    // Return deleted location confirmation as JSON
    return res.status(200).json({
      success: true,
      message: `Location deleted successfully`,
      data: deletedLocation,
    });
  } catch (error) {
    // Use custom statusCode if thrown by validation/error helper, otherwise default to 500
    const statusCode = error.statusCode || 500;
    // Handle unexpected server or validation errors
    return res.status(statusCode).json({
      success: false,
      message:  "Server Error",
      error: error.message,
    });
  }
}
module.exports = {
  createNewLocation,
  updateLocationById,
  getAllLocations,
  getSingleLocationById,
  partiallyUpdateByid,
  deleteLocationById
};
