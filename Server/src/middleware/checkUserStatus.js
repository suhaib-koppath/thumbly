const jwt = require('jsonwebtoken');
const readToken = require('../utils/readToken');

/**
 * Middleware to check if the user is logged in or not without blocking the request.
 * Sets `req.authStatus` with `isLoggedIn` (boolean) and `userId` (if authenticated).
 */

  /**
   * Verifies the authorization header and attaches login status to the request object.
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware function
   */
 function checkUserStatus(req, res, next) {
    try {
      const authHeader = req.headers.authorization;

      // Check if Authorization header exists and starts with 'Bearer '
      if (authHeader && authHeader.startsWith('Bearer ')) {
        const token =readToken(request);

        // Verify the JWT token using the secret key
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // User is logged in: set key to true and attach user details
        req.authStatus = {
          isLoggedIn: true,
          userId: decoded.id || decoded._id || null,
        };
      } else {
        // No token provided: user is not logged in
        req.authStatus = {
          isLoggedIn: false,
          userId: null,
        };
      }
    } catch (error) {
      // Invalid or expired token: treat user as not logged in
      req.authStatus = {
        isLoggedIn: false,
        userId: null,
      };
    }

    // Proceed to the next middleware or controller regardless of login status
    next();
  }

module.exports = checkUserStatus;