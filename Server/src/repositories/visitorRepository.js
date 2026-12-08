const VisitorLog = require("../models/VisitorLog");

class VisitorRepository {
  // Save a new visit or login record (works without authentication)
  async createLog(payload) {
    return await VisitorLog.create(payload);
  }

  // Get paginated visitor/login logs with optional filters
  async getLogs({
    page = 1,
    limit = 20,
    eventType = "",
    deviceType = "",
    country = "",
    startDate = "",
    endDate = "",
  } = {}) {
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    const filter = {};

    if (eventType === "visit" || eventType === "login") {
      filter.eventType = eventType;
    }

    if (deviceType) {
      filter["systemInfo.deviceType"] = deviceType;
    }

    if (country) {
      filter["networkInfo.country"] = new RegExp(`^${country.trim()}$`, "i");
    }

    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    const [logs, totalCount] = await Promise.all([
      VisitorLog.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      VisitorLog.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(totalCount / limitNum) || 0;

    return {
      logs,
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

  // Get single log by ID
  async getLogById(id) {
    return await VisitorLog.findById(id).lean();
  }

  // Get graphical representation data in coordinate format
  // groupBy: "day" | "hour" | "month" | "device" | "country"
  async getGraphCoordinates({
    groupBy = "day",
    eventType = "login",
    startDate = "",
    endDate = "",
  } = {}) {
    const matchStage = {};

    if (eventType === "visit" || eventType === "login") {
      matchStage.eventType = eventType;
    }

    if (startDate || endDate) {
      matchStage.createdAt = {};
      if (startDate) matchStage.createdAt.$gte = new Date(startDate);
      if (endDate) matchStage.createdAt.$lte = new Date(endDate);
    }

    // Time-based series coordinates: x = label/date, y = count
    if (["hour", "day", "month"].includes(groupBy)) {
      const dateFormatMap = {
        hour: "%Y-%m-%d %H:00",
        day: "%Y-%m-%d",
        month: "%Y-%m",
      };

      const rows = await VisitorLog.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: {
              $dateToString: {
                format: dateFormatMap[groupBy],
                date: "$createdAt",
              },
            },
            visits: {
              $sum: { $cond: [{ $eq: ["$eventType", "visit"] }, 1, 0] },
            },
            logins: {
              $sum: { $cond: [{ $eq: ["$eventType", "login"] }, 1, 0] },
            },
            total: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]);

      // Return both indexed coordinates (x: index, y: total) and labeled points
      const coordinates = rows.map((row, index) => ({
        x: index,
        y: row.total,
        label: row._id,
        visits: row.visits,
        logins: row.logins,
      }));

      return {
        chartType: "time-series",
        groupBy,
        coordinates,
      };
    }

    // Category-based coordinates: x = index/category, y = count
    const fieldMap = {
      device: "$systemInfo.deviceType",
      country: "$networkInfo.country",
      os: "$systemInfo.os",
      browser: "$systemInfo.browser",
    };

    const targetField = fieldMap[groupBy] || "$systemInfo.deviceType";

    const rows = await VisitorLog.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: targetField,
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
    ]);

    const coordinates = rows.map((row, index) => ({
      x: index,
      y: row.count,
      label: row._id || "Unknown",
    }));

    return {
      chartType: "category",
      groupBy,
      coordinates,
    };
  }

  // Get geo map coordinates (lat/lng points with count) for map visualization
  async getGeoCoordinates({
    eventType = "",
    startDate = null,
    endDate = null,
  } = {}) {
    // Base filter: ensure valid latitude and longitude exist
    const matchStage = {
      "networkInfo.coordinates.lat": { $ne: null },
      "networkInfo.coordinates.lng": { $ne: null },
    };

    // Filter by event type ("visit" or "login") if specified
    if (eventType === "visit" || eventType === "login") {
      matchStage.eventType = eventType;
    }

    // Filter by createdAt date range if startDate and/or endDate is provided
    if (startDate || endDate) {
      matchStage.createdAt = {};

      if (startDate) {
        const start = new Date(startDate);
        // Set start of the day (00:00:00.000) if a date string like "2026-12-01" is passed
        if (typeof startDate === "string" && startDate.length <= 10) {
          start.setHours(0, 0, 0, 0);
        }
        if (!Number.isNaN(start.getTime())) {
          matchStage.createdAt.$gte = start;
        }
      }

      if (endDate) {
        const end = new Date(endDate);
        // Include the entire end day (23:59:59.999) if a date string like "2026-12-08" is passed
        if (typeof endDate === "string" && endDate.length <= 10) {
          end.setHours(23, 59, 59, 999);
        }
        if (!Number.isNaN(end.getTime())) {
          matchStage.createdAt.$lte = end;
        }
      }

      // Remove empty createdAt object if neither date was valid
      if (Object.keys(matchStage.createdAt).length === 0) {
        delete matchStage.createdAt;
      }
    }

    const points = await VisitorLog.aggregate([
      // 1. Filter visitor logs by coordinates, eventType, and date range
      { $match: matchStage },

      // 2. Group logs by coordinates, location details, userId, and event type
      {
        $group: {
          _id: {
            lat: "$networkInfo.coordinates.lat",
            lng: "$networkInfo.coordinates.lng",
            place: "$networkInfo.place",
            country: "$networkInfo.country",
            userId: "$userId",
            visiterType: "$eventType",
          },
          // Count total visits per grouped entry
          count: { $sum: 1 },
        },
      },

      // 3. Populate user details from the "users" collection if userId exists
      {
        $lookup: {
          from: "users",
          let: { uid: "$_id.userId" },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    // Skip lookup when userId is null or empty
                    { $ne: ["$$uid", null] },
                    { $ne: ["$$uid", ""] },
                    {
                      // Safely match whether userId is stored as ObjectId or String
                      $eq: [
                        "$_id",
                        {
                          $cond: [
                            { $eq: [{ $type: "$$uid" }, "string"] },
                            { $toObjectId: "$$uid" },
                            "$$uid",
                          ],
                        },
                      ],
                    },
                  ],
                },
              },
            },
            // Select only the required fields (1 = include)
            {
              $project: {
                _id: 1,
                fullName: 1,
                email: 1,
                imageUrl: 1,
              },
            },
          ],
          as: "userDetails",
        },
      },

      // 4. Convert userDetails array into a single object (keep null for anonymous visitors)
      {
        $unwind: {
          path: "$userDetails",
          preserveNullAndEmptyArrays: true,
        },
      },

      // 5. Shape the final output structure
      {
        $project: {
          _id: 0,
          x: "$_id.lng",
          y: "$_id.lat",
          place: "$_id.place",
          country: "$_id.country",
          userId: "$_id.userId",
          // Return full populated user details if available, otherwise null
          userDetails: { $ifNull: ["$userDetails", null] },
          visiterType: "$_id.visiterType",
          count: 1,
        },
      },
    ]);

    return points;
  }
}

module.exports = new VisitorRepository();
