
function buildQueryString(params = {}) {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value).trim() !== "") {
      searchParams.append(key, String(value).trim());
    }
  });

  const query = searchParams.toString();
  return query ? `?${query}` : "";
}

async function parseResponse(response) {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data?.message || `Request failed with status ${response.status}`);
  }

  return data;
}

// Automatically collect system, screen, and language information from the browser
function collectClientSystemInfo(overrideSystemInfo = {}) {
  if (typeof window === "undefined") {
    return overrideSystemInfo;
  }

  return {
    screenResolution: `${window.screen?.width || ""}x${window.screen?.height || ""}`,
    language: navigator.language || "",
    platform: navigator.platform || "",
    ...overrideSystemInfo,
  };
}

// 1. Record a website visit (login not required)
// Endpoint: POST /api/visitors/visit
// Body parameters:
// - visitorId (string): Unique visitor/session ID (e.g., stored in localStorage)
// - userId (string | null): User ID if logged in, otherwise null
// - path (string): Visited page path (e.g., "/", "/about", "/services")
// - referrer (string): Traffic source (e.g., document.referrer or "direct")
// - systemInfo (object): { deviceType, os, browser, platform, screenResolution, language, userAgent }
// - networkInfo (object): { ipAddress, isp, connectionType, country, region, city, coordinates: { lat, lng } }
export async function trackVisit(payload = {}) {
  const body = {
    visitorId: payload.visitorId || "",
    userId: payload.userId || null,
    path: payload.path || (typeof window !== "undefined" ? window.location.pathname : "/"),
    referrer:
      payload.referrer ||
      (typeof document !== "undefined" && document.referrer ? document.referrer : "direct"),
    systemInfo: collectClientSystemInfo(payload.systemInfo),
    networkInfo: {
      ipAddress: payload.networkInfo?.ipAddress || "",
      isp: payload.networkInfo?.isp || "",
      connectionType: payload.networkInfo?.connectionType || "",
      country: payload.networkInfo?.country || "Unknown",
      region: payload.networkInfo?.region || "",
      city: payload.networkInfo?.city || "Unknown",
      coordinates: {
        lat: payload.networkInfo?.coordinates?.lat ?? null,
        lng: payload.networkInfo?.coordinates?.lng ?? null,
      },
    },
  };

  const response = await fetch(`${VISITORS_ENDPOINT}/visit`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(body.visitorId ? { "x-visitor-id": body.visitorId } : {}),
    },
    body: JSON.stringify(body),
  });

  return parseResponse(response);
}

// 2. Store login session, system, and network information when a user logs in
// Endpoint: POST /api/visitors/login
// Body parameters:
// - userId (string - required): ID of the logged-in user
// - visitorId (string): Visitor/session ID
// - path (string): Login page path (e.g., "/login")
// - referrer (string): Referrer details
// - systemInfo (object): { deviceType, os, browser, platform, screenResolution, language, userAgent }
// - networkInfo (object): { ipAddress, isp, connectionType, country, region, city, coordinates: { lat, lng } }
export async function trackLogin(payload = {}) {
  const body = {
    userId: payload.userId || null,
    visitorId: payload.visitorId || "",
    path: payload.path || (typeof window !== "undefined" ? window.location.pathname : "/login"),
    referrer:
      payload.referrer ||
      (typeof document !== "undefined" && document.referrer ? document.referrer : "direct"),
    systemInfo: collectClientSystemInfo(payload.systemInfo),
    networkInfo: {
      ipAddress: payload.networkInfo?.ipAddress || "",
      isp: payload.networkInfo?.isp || "",
      connectionType: payload.networkInfo?.connectionType || "",
      country: payload.networkInfo?.country || "Unknown",
      region: payload.networkInfo?.region || "",
      city: payload.networkInfo?.city || "Unknown",
      coordinates: {
        lat: payload.networkInfo?.coordinates?.lat ?? null,
        lng: payload.networkInfo?.coordinates?.lng ?? null,
      },
    },
  };

  const response = await fetch(`${VISITORS_ENDPOINT}/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(body.visitorId ? { "x-visitor-id": body.visitorId } : {}),
    },
    body: JSON.stringify(body),
  });

  return parseResponse(response);
}

// 3. Retrieve all visitor / login records with optional filters
// Endpoint: GET /api/visitors
// Query parameters (all optional):
// - page (number): Page number (default: 1)
// - limit (number): Number of records per page (default: 20, max: 100)
// - eventType (string): "visit" or "login" (returns both if omitted)
// - deviceType (string): "desktop" | "mobile" | "tablet" | "bot" | "unknown"
// - country (string): Country name (e.g., "India")
// - startDate (string): Start date (ISO format, e.g., "2026-11-01")
// - endDate (string): End date (ISO format, e.g., "2026-11-30")
export async function getAllVisitorLogs(params = {}) {
  const queryString = buildQueryString({
    page: params.page ?? 1,
    limit: params.limit ?? 20,
    eventType: params.eventType ?? "",
    deviceType: params.deviceType ?? "",
    country: params.country ?? "",
    startDate: params.startDate ?? "",
    endDate: params.endDate ?? "",
  });

  const response = await fetch(`${VISITORS_ENDPOINT}${queryString}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  return parseResponse(response);
}

// 4. Retrieve full details of a specific record by ID
// Endpoint: GET /api/visitors/:id
// Parameter:
// - id (string - required): MongoDB _id of the VisitorLog document
export async function getVisitorLogById(id) {
  if (!id) {
    throw new Error("Visitor log ID ആവശ്യമാണ്.");
  }

  const response = await fetch(`${VISITORS_ENDPOINT}/${encodeURIComponent(id)}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  return parseResponse(response);
}

// 5. Retrieve coordinates ({ x, y, label }) for rendering graphs / charts
// Endpoint: GET /api/visitors/graph/coordinates
// Query parameters:
// - groupBy (string): "hour" | "day" | "month" | "device" | "country" | "os" | "browser" (default: "day")
// - eventType (string): "visit" or "login" (optional)
// - startDate (string): Start date (optional)
// - endDate (string): End date (optional)
export async function getVisitorGraphCoordinates(params = {}) {
  const queryString = buildQueryString({
    groupBy: params.groupBy ?? "day",
    eventType: params.eventType ?? "",
    startDate: params.startDate ?? "",
    endDate: params.endDate ?? "",
  });

  const response = await fetch(`${VISITORS_ENDPOINT}/graph/coordinates${queryString}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  return parseResponse(response);
}

// 6. Retrieve location coordinates (x: lng, y: lat) for plotting on maps / scatter plots
// Endpoint: GET /api/visitors/graph/map
// Query parameters:
// - eventType (string): "visit" or "login" (optional)
export async function getVisitorMapCoordinates(params = {}) {
  const queryString = buildQueryString({
    eventType: params.eventType ?? "",
  });

  const response = await fetch(`${VISITORS_ENDPOINT}/graph/map${queryString}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  return parseResponse(response);
}

const visitorsService = {
  trackVisit,
  trackLogin,
  getAllVisitorLogs,
  getVisitorLogById,
  getVisitorGraphCoordinates,
  getVisitorMapCoordinates,
};

export default visitorsService;