const { removeUploadedFile } = require("../middleware/uploadMiddleware");

const {
  createNewService,
  getServiceById,
  updateServiceById,
  deleteServiceById,
  getServiceBySlug,
  getAllServices,
} = require("../repositories/serviceRepository");

// Create Service
const createService = async (req, res) => {
  try {
    console.log(req.body);

    const service = await createNewService(req.body);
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
};

// Get All Services
const getServices = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 1,
      search = "",
      providers = false,
      locations = true,
      status = "",
    } = req.query;
    const services = await getAllServices({
      locations,
      providers,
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
};

// Get Single Service
const getSingleServiceById = async (req, res) => {
  try {
    const { id } = req.params;
    const service = await getServiceById(id);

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
    const { slug } = req.params;
    const service = await getServiceBySlug(slug);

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
    const { id } = req.params;
    const prevService = await getServiceById(id);
    if (req.body.imageUrl) {
      removeUploadedFile(prevService.imageUrl);
    }
    const updatedservice = await updateServiceById(id, req.body);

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
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete Service
const deleteService = async (req, res) => {
  try {
    const { id } = req.params;
    const prevService = await getServiceById(id);
     if (!prevService) {
      return res.status(404).json({
        success: false,
        message: "Service not found",
      });
    }
    let imageRef = prevService.imageUrl
  
    await deleteServiceById(id);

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
};

module.exports = {
  createService,
  getServices,
  getSingleServiceBySlug,
  updateService,
  deleteService,
  getSingleServiceById,
};
