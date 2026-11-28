// Forward rejected async route handlers to Express 5's shared error middleware.
const asyncHandler = (handler) => (request, response, next) =>
  Promise.resolve(handler(request, response, next)).catch(next);
module.exports = { asyncHandler };
