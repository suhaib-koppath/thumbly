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
    eventType = "",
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
  async getGeoCoordinates({ eventType = "" } = {}) {
    const matchStage = {
      "networkInfo.coordinates.lat": { $ne: null },
      "networkInfo.coordinates.lng": { $ne: null },
    };

    if (eventType === "visit" || eventType === "login") {
      matchStage.eventType = eventType;
    }

    const points = await VisitorLog.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: {
            lat: "$networkInfo.coordinates.lat",
            lng: "$networkInfo.coordinates.lng",
            city: "$networkInfo.city",
            country: "$networkInfo.country",
          },
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          x: "$_id.lng",
          y: "$_id.lat",
          city: "$_id.city",
          country: "$_id.country",
          count: 1,
        },
      },
    ]);

    return points;
  }
}

module.exports = new VisitorRepository();