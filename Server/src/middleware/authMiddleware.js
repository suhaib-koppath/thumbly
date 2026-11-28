// Authentication middleware validates signed sessions before any protected controller runs.
const jwt = require("jsonwebtoken");
const { findUserByEmail } = require("../repositories/userRepository");
// Accept only the standard bearer-token header used by the frontend API client.
function readToken(request) {
  const header = request.headers.authorization || "";
  return header.startsWith("Bearer ") ? header.slice(7) : null;
}
async function requireAuth(request, response, next) {
  let payload;
  try {
    const token = readToken(request);
    if (!token)
      return response.status(401).json({ error: "Authentication required." });
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    // Invalid and expired tokens are authentication failures, not server errors.
    return response.status(401).json({ error: "Invalid or expired session." });
  }

  try {
    // Reload the account so suspended users lose access even if their token is still valid.
    request.user = await findUserByEmail({email:payload.sub})
    if (!request.user || request.user.status !== "Active")
      return response.status(401).json({ error: "Account is unavailable." });
    next();
  } catch (error) {
    // Database outages should reach the shared error handler instead of looking like a bad token.
    next(error);
  }
}
// Role checking is separate from token validation to make access rules reusable.
function requireAdmin(request, response, next) {
  if (!request.user || !["Admin", "Super Admin"].includes(request.user.role))
    return response
      .status(403)
      .json({ error: "Administrator access required." });
  next();
}
module.exports = { requireAuth, requireAdmin };
