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
  { search = "", page = 1, limit = 10, lat, lng } = {},
  filter = {}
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
      { district: regex },
      { state: regex },
    ];
  }

  const parsedLat =
    lat !== undefined && lat !== null && lat !== "" ? Number(lat) : null;
  const parsedLng =
    lng !== undefined && lng !== null && lng !== "" ? Number(lng) : null;

  const hasValidCoords =
    parsedLat !== null &&
    parsedLng !== null &&
    !Number.isNaN(parsedLat) &&
    !Number.isNaN(parsedLng) &&
    parsedLat >= -90 &&
    parsedLat <= 90 &&
    parsedLng >= -180 &&
    parsedLng <= 180;

  // Nearest-first order when lat & lng are provided
  if (hasValidCoords) {
    const geoNearQuery = {
      ...queryFilter,
      "coordinates.coordinates.0": { $ne: null },
      "coordinates.coordinates.1": { $ne: null },
    };

    const pipeline = [
      {
        $geoNear: {
          near: {
            type: "Point",
            coordinates: [parsedLng, parsedLat], // GeoJSON order: [lng, lat]
          },
          distanceField: "distanceMeters",
          spherical: true,
          query: geoNearQuery,
        },
      },
      {
        $addFields: {
          distanceKm: {
            $round: [{ $divide: ["$distanceMeters", 1000] }, 2],
          },
        },
      },
      {
        $facet: {
          items: [{ $skip: skip }, { $limit: limitNum }],
          totalCount: [{ $count: "count" }],
        },
      },
    ];

    const [result] = await Location.aggregate(pipeline);
    const items = result?.items || [];
    const total = result?.totalCount?.[0]?.count || 0;

    return {
      locations:items,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    };
  }

  // Fallback when lat/lng is not sent
  const [items, total] = await Promise.all([
    Location.find(queryFilter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Location.countDocuments(queryFilter),
  ]);

  return {
    locations:items,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum),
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
