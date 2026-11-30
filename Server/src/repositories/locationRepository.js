// Authentication queries are kept separate from general admin resource queries.

const Location = require("../models/Location");

const createLocation = async (pyload) => {
  return await Location.create(pyload);
};

const findlocationByfilter = async (filter) => {
  return await Location.findOne(filter);
};

function escapeRegex(value = "") {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const allLocation = async (
  { search = "", page = 1, limit = 10 } = {},
  filter = {},
) => {
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10) || 10));
  const skip = (pageNum - 1) * limitNum;

  const queryFilter = { ...(filter || {}) };
  const trimmedSearch = typeof search === "string" ? search.trim() : "";

  if (trimmedSearch) {
    const regex = new RegExp(escapeRegex(trimmedSearch), "i");
    queryFilter.$or = [
      { place: regex },
      // { address: regex },
      // { city: regex },
    ];
  }

  const [locations, totalCount] = await Promise.all([
    Location.find(queryFilter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .exec(),
    Location.countDocuments(queryFilter),
  ]);

  const totalPages = Math.ceil(totalCount / limitNum) || 0;

  return {
    locations,
    pagination: {
      totalCount,
      totalPages,
      currentPage: pageNum,
      limit: limitNum,
      hasNextPage: pageNum < totalPages,
      hasPrevPage: pageNum > 1,
    },
  };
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
