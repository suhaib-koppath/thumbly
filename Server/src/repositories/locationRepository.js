// Authentication queries are kept separate from general admin resource queries.

const Location = require("../models/Location");

const createLocation = async (pyload) => {
  return await Location.create(pyload);
};

const findlocationByfilter = async (filter) => {
  return await Location.findOne(filter);
};

const allLocation = async (filter) => {
  return await Location.find(filter).sort({ createdAt: -1 });
};

const locationById = async (id) => {
  return await Location.findById(id);
};

const findByIdAndUpdateLocation = async (id, pyload) => {
  return await Location.findByIdAndUpdate(id, pyload, {
    new: true,
    runValidators: true,
    overwrite: true,
  });
};
// Delete location document by ID
const findByIdAndDeleteLocation = async (id) => {
  return await Location.findByIdAndDelete(id);
};
module.exports = {
  createLocation,
  findlocationByfilter,
  allLocation,
  locationById,
  findByIdAndUpdateLocation,
  findByIdAndDeleteLocation,
};
