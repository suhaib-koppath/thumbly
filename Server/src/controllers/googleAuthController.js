// controllers/googleAuthController.js
const googlePassport = require("../config/passport");
const jwt = require("jsonwebtoken");

class GoogleAuthController {
  // Redirect user to Google consent screen when the frontend hits the API
  initiateGoogleAuth(req, res, next) {
    googlePassport.authenticate("google", {
      scope: ["profile", "email"],
      session: false,
    })(req, res, next);
  }

  // Handle Google callback, issue JWT, and redirect back to frontend
  handleGoogleCallback(req, res, next) {
    console.log("GOOGLE CALLBACK");
    const BASEURL = process.env.FRONTEND_URL;
    googlePassport.authenticate(
      "google",
      { session: false, failureRedirect: `${BASEURL}/error/auth_failed` },
      (err, user) => {
        console.log(err);

        if (err || !user) {
          return res.redirect(`${BASEURL}/error/auth_failed`);
        }

        // Generate signed JWT token for the authenticated user
        const token = jwt.sign(
          { id: user._id, sub: user.email },
          process.env.JWT_SECRET,
          { expiresIn: "7d" },
        );

        // Redirect back to frontend callback route with token
        return res.redirect(`${BASEURL}/auth/success?token=${token}`);
      },
    )(req, res, next);
  }
}

module.exports = new GoogleAuthController();
