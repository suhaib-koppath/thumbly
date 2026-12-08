import { trackVisit } from "../features/visitors/visitorsApis";

// Collect browser network and system metadata and send it via POST API
export async function sendClientEnvironmentInfo({ activeLocation }) {
  console.log(activeLocation);

  const ua = navigator.userAgent || "";
  const lowerUa = ua.toLowerCase();
  // Detect deviceType on the client
  let deviceType = "desktop";
  if (/bot|crawler|spider/i.test(ua)) deviceType = "bot";
  else if (/ipad|tablet/i.test(lowerUa)) deviceType = "tablet";
  else if (/mobile|android|iphone/i.test(lowerUa)) deviceType = "mobile";

  // Detect OS on the client (with modern userAgentData fallback if available)
  const uaPlatform = navigator.userAgentData?.platform || "";
  let os = "Unknown";
  if (/windows/i.test(ua) || /windows/i.test(uaPlatform)) os = "Windows";
  else if (/mac os x|macintosh/i.test(ua) || /mac/i.test(uaPlatform))
    os = "macOS";
  else if (/android/i.test(ua)) os = "Android";
  else if (/iphone|ipad|ipod/i.test(ua)) os = "iOS";
  else if (/linux/i.test(ua)) os = "Linux";

  // Detect browser on the client
  let browser = "Unknown";
  if (/edg/i.test(ua)) browser = "Edge";
  else if (/opr|opera/i.test(ua)) browser = "Opera";
  else if (/chrome|crios/i.test(ua)) browser = "Chrome";
  else if (/firefox|fxios/i.test(ua)) browser = "Firefox";
  else if (/safari/i.test(ua)) browser = "Safari";

  // Network Information API (supported in Chromium browsers; fallback safely elsewhere)
  const conn =
    navigator.connection ||
    navigator.mozConnection ||
    navigator.webkitConnection;

  const payload = {
    networkInfo: {
      online: navigator.onLine,
      effectiveType: conn?.effectiveType || "unknown", // e.g., '4g', '3g'
      downlink: conn?.downlink ?? null, // Estimated Mbps
      rtt: conn?.rtt ?? null, // Estimated round-trip time (ms)
      saveData: conn?.saveData ?? false,
      language: navigator.language || "",
      languages: navigator.languages || [],
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "",
      country: activeLocation?.country ?? "Unknown",
      region: activeLocation?.region ?? "",
      district: activeLocation?.district ?? "",
      place: activeLocation?.place ?? "",
      fullAddress: activeLocation?.fullAddress ?? "",
      city: activeLocation?.city ?? "Unknown",
      coordinates: {
        lat: activeLocation?.latitude ?? null,
        lng: activeLocation?.longitude ?? null,
      },
    },
    systemInfo: {
      deviceType,
      os,
      browser,
      platform: uaPlatform || navigator.platform || "",
      userAgent: ua,
      screenWidth: window.screen?.width ?? null,
      screenHeight: window.screen?.height ?? null,
      viewportWidth: window.innerWidth ?? null,
      viewportHeight: window.innerHeight ?? null,
      pixelRatio: window.devicePixelRatio ?? 1,
      hardwareConcurrency: navigator.hardwareConcurrency ?? null,
      deviceMemory: navigator.deviceMemory ?? null,
    },
  };
  console.log(payload);

  const response = await trackVisit(payload);
  console.log("Visitor tracking response:", response);
  
  return response;
}
