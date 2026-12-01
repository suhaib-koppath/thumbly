const visitorRepository = require("../repositories/visitorRepository");


class VisitorController {
  constructor() {
    this.trackVisit = this.trackVisit.bind(this);
    this.trackLogin = this.trackLogin.bind(this);
    this.getAllLogs = this.getAllLogs.bind(this);
    this.getLogById = this.getLogById.bind(this);
    this.getGraphData = this.getGraphData.bind(this);
    this.getMapCoordinates = this.getMapCoordinates.bind(this);
  }

  // Helper to extract client IP & system/network metadata
  extractMetadata(req) {
    const forwardedFor = req.headers["x-forwarded-for"];
    const ipFromHeader = Array.isArray(forwardedFor)
      ? forwardedFor[0]
      : typeof forwardedFor === "string"
      ? forwardedFor.split(",")[0].trim()
      : "";

    const ipAddress =
      ipFromHeader ||
      req.body?.networkInfo?.ipAddress ||
      req.socket?.remoteAddress ||
      "";

    const ua = String(req.headers["user-agent"] || "");
    const lowerUa = ua.toLowerCase();

    // Basic device, OS, and browser detection from User-Agent (can be overridden by client payload)
    let deviceType = req.body?.systemInfo?.deviceType;
    if (!deviceType) {
      if (/bot|crawler|spider/i.test(ua)) deviceType = "bot";
      else if (/ipad|tablet/i.test(lowerUa)) deviceType = "tablet";
      else if (/mobile|android|iphone/i.test(lowerUa)) deviceType = "mobile";
      else if (ua) deviceType = "desktop";
      else deviceType = "unknown";
    }

    let os = req.body?.systemInfo?.os;
    if (!os) {
      if (/windows/i.test(ua)) os = "Windows";
      else if (/mac os x|macintosh/i.test(ua)) os = "macOS";
      else if (/android/i.test(ua)) os = "Android";
      else if (/iphone|ipad|ipod/i.test(ua)) os = "iOS";
      else if (/linux/i.test(ua)) os = "Linux";
      else os = "Unknown";
    }

    let browser = req.body?.systemInfo?.browser;
    if (!browser) {
      if (/edg/i.test(ua)) browser = "Edge";
      else if (/opr|opera/i.test(ua)) browser = "Opera";
      else if (/chrome|crios/i.test(ua)) browser = "Chrome";
      else if (/firefox|fxios/i.test(ua)) browser = "Firefox";
      else if (/safari/i.test(ua)) browser = "Safari";
      else browser = "Unknown";
    }

    return {
      visitorId: req.body?.visitorId || req.headers["x-visitor-id"] || "",
      path: req.body?.path || "/",
      referrer: req.body?.referrer || req.headers["referer"] || "direct",
      systemInfo: {
        deviceType,
        os,
        browser,
        platform: req.body?.systemInfo?.platform || os,
        screenResolution: req.body?.systemInfo?.screenResolution || "",
        language:
          req.body?.systemInfo?.language ||
          String(req.headers["accept-language"] || "").split(",")[0] ||
          "",
        userAgent: ua,
      },
      networkInfo: {
        ipAddress,
        isp: req.body?.networkInfo?.isp || "",
        connectionType: req.body?.networkInfo?.connectionType || "",
        country: req.body?.networkInfo?.country || "Unknown",
        region: req.body?.networkInfo?.region || "",
        city: req.body?.networkInfo?.city || "Unknown",
        coordinates: {
          lat:
            typeof req.body?.networkInfo?.coordinates?.lat === "number"
              ? req.body.networkInfo.coordinates.lat
              : null,
          lng:
            typeof req.body?.networkInfo?.coordinates?.lng === "number"
              ? req.body.networkInfo.coordinates.lng
              : null,
        },
      },
    };
  }

  // POST /api/visitors/visit (No login required)
  async trackVisit(req, res) {
    try {
      const metadata = this.extractMetadata(req);
      const record = await visitorRepository.createLog({
        ...metadata,
        userId: req.user?._id || req.body?.userId || null,
        eventType: "visit",
      });

      return res.status(201).json({
        success: true,
        message: "Visit recorded successfully",
        data: record,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // POST /api/visitors/login (Call when user logs in)
  async trackLogin(req, res) {
    try {
      const metadata = this.extractMetadata(req);
      const record = await visitorRepository.createLog({
        ...metadata,
        userId: req.user?._id || req.body?.userId || null,
        eventType: "login",
      });

      return res.status(201).json({
        success: true,
        message: "Login session recorded successfully",
        data: record,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // GET /api/visitors
  async getAllLogs(req, res) {
    try {
      const {
        page = 1,
        limit = 20,
        eventType = "",
        deviceType = "",
        country = "",
        startDate = "",
        endDate = "",
      } = req.query;

      const result = await visitorRepository.getLogs({
        page,
        limit,
        eventType,
        deviceType,
        country,
        startDate,
        endDate,
      });

      return res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // GET /api/visitors/:id
  async getLogById(req, res) {
    try {
      const log = await visitorRepository.getLogById(req.params.id);
      if (!log) {
        return res.status(404).json({
          success: false,
          message: "Visitor record not found",
        });
      }

      return res.status(200).json({
        success: true,
        data: log,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // GET /api/visitors/graph/coordinates?groupBy=day&eventType=visit
  async getGraphData(req, res) {
    try {
      const {
        groupBy = "day",
        eventType = "",
        startDate = "",
        endDate = "",
      } = req.query;

      const graphData = await visitorRepository.getGraphCoordinates({
        groupBy,
        eventType,
        startDate,
        endDate,
      });

      return res.status(200).json({
        success: true,
        data: graphData,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // GET /api/visitors/graph/map
  async getMapCoordinates(req, res) {
    try {
      const { eventType = "" } = req.query;
      const points = await visitorRepository.getGeoCoordinates({ eventType });

      return res.status(200).json({
        success: true,
        count: points.length,
        data: points,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
}

module.exports = new VisitorController();