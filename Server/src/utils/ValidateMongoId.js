const mongoose = require("mongoose");

// Custom error class that carries an HTTP status code
class ValidationError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.name = "ValidationError";
    this.statusCode = statusCode;
  }
}

// Validate MongoDB ObjectId and throw an error if invalid
function validateObjectId(id, label = "location ID") {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ValidationError(`Invalid ${label}`, 400);
  }
}

module.exports = {
  ValidationError,
  validateObjectId,
};