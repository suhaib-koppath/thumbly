/**
 * Extract only the required profile fields from a user object.
 * @param {Object} user - Full user document or plain object
 * @returns {Object|null}
 */
function pickUserFields(user) {
  if (!user) return null;

  // Convert Mongoose document to plain object if .toObject() exists
  const source = typeof user.toObject === "function" ? user.toObject() : user;

  return {
    _id: source._id,
    fullName: source.fullName,
    imageUrl: source.imageUrl,
    email: source.email,
    phone: source.phone,
    role: source.role,
    status: source.status,
    isVerified: source.isVerified,
  };
}

module.exports = { pickUserFields };