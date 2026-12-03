const googlePassport = require("passport");
const { Strategy } = require("passport-google-oauth20");
const User = require("../models/User");
const crypto = require("crypto");

// Configure Google OAuth 2.0 strategy
googlePassport.use(
  new Strategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_CALLBACK_URL,
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails?.[0]?.value;
        // Generate cryptographically random bytes and convert to hex string
        const randomHex = crypto.randomBytes(Math.ceil(64 / 2)).toString("hex");
        // Check if user already exists in database
        let user = await User.findOne({ email });

        if (!user) {
          // Create a new user record if not found
          user = await User.create({
            fullName: profile.displayName,
            email,
            isVerified: true,
            imageUrl: profile.photos?.[0]?.value,
            passwordHash: randomHex, // No password for-authenticated users
          });
        } else {
          // Update existing user record
          user.fullName = profile.displayName;
          user.isVerified = true;
          user.imageUrl = profile.photos?.[0]?.value;
          await user.save();
        }

        return done(null, user);
      } catch (error) {
        return done(error, null);
      }
    },
  ),
);

module.exports = googlePassport;
