const { removeUploadedFile } = require("../middleware/uploadMiddleware");

const { createNewService, getServiceById, updateServiceById, deleteServiceById, getServiceBySlug, getAllServices } = require("../repositories/serviceRepository");


// Create Service
const createService = async (req, res) => {
  try {
    const service = await createNewService(req.body);
    return res.status(201).json({
      success: true,
      message: "Service created successfully",
      data: service,
    });
  } catch (error) {
    removeUploadedFile(req.body.imageUrl)
    return res.status(500).json({
      success: false,
      message: "Server Error",
      error:error.message
    });
  }
};

// Get All Services
const getServices = async (req, res) => {
  try {
    const services = await getAllServices({location:true})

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
};

// Get Single Service
const getSingleServiceById = async (req, res) => {
  try {
    const {id} = req.params
    const service = await getServiceById(id)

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
};
// Get Single Service slug
const getSingleServiceBySlug = async (req, res) => {
  try {
    const {slug} = req.params
    const service = await getServiceBySlug(slug)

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
};

// Update Service
const updateService = async (req, res) => {
  try {
    const {id} = req.params
    const service = await updateServiceById(id,req.body)

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Service updated successfully",
      data: service,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete Service
const deleteService = async (req, res) => {
  try { 
    const {id} = req.params
    const service = await deleteServiceById(id);

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found",
      });
    }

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
};

module.exports ={
    createService,getServices,getSingleServiceBySlug
    ,updateService,deleteService,getSingleServiceById
}