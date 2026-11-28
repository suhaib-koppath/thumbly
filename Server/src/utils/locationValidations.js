// Validate required fields for a location payload using switch (true)
function locationValidation(payload = {}) {
  const safePayload = payload && typeof payload === "object" ? payload : {};

  // Safely convert fields to trimmed strings
  const place =
    typeof safePayload.place === "string" ? safePayload.place.trim() : "";
  const district =
    typeof safePayload.district === "string" ? safePayload.district.trim() : "";
  const state =
    typeof safePayload.state === "string" ? safePayload.state.trim() : "";
  const country =
    typeof safePayload.country === "string" ? safePayload.country.trim() : "";
  const pincode =
    safePayload.pincode !== undefined && safePayload.pincode !== null
      ? String(safePayload.pincode).trim()
      : "";

  let error = null;

  // Evaluate boolean conditions inside switch (true)
  switch (true) {
    case !place:
      error = "place required";
      break;
    case !district:
      error = "district required";
      break;
    case !state:
      error = "state required";
      break;
    case !country:
      error = "country required";
      break;
    case !pincode:
      error = "pincode required";
      break;
    default:
      error = null;
      break;
  }

  return error;
}

module.exports = { locationValidation };
