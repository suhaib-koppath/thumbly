import api from "../../lib/axios";


/**
 * 1. Register a new user account and trigger an email OTP verification code.
 */
export const registerUser = async (
  userData
) => {
  const response = await api.post("/auth/register", {
    fullName: userData.fullName,
    email: userData.email,
    password: userData.password,
  });

  return response.data;
};

/**
 * 2. Verify a one-time password (OTP) for account registration or password recovery.
 */
export const verifyOtp = async ({
  email,
  otp,
  type = "register",
}) => {
  const response = await api.post("/auth/verify-otp", {
    email,
    otp,
    type,
  });

  return response.data;
};

/**
 * 3. Authenticate a standard user with email and password and receive a JWT token.
 */
export const loginUser = async (
  userData
) => {
  const response = await api.post("/auth/login", {
    email: userData.email,
    password: userData.password,
  });

  return response.data;
};

/**
 * 4. Authenticate an administrator account and receive a JWT token.
 */
export const adminLogin = async (
  credentials
) => {
  const response = await api.post("/auth/admin/login", {
    email: credentials.email,
    password: credentials.password,
  });

  return response.data;
};

/**
 * 5. Request a password reset OTP to be sent to the user's registered email address.
 */
export const forgotPassword = async (email) => {
  const response = await api.post("/auth/forgot-password", {
    email,
  });

  return response.data;
};

/**
 * 6. Reset the user's password using the reset token issued after OTP verification.
 */
export const resetPassword = async ({
  resetToken,
  newPassword,
})=> {
  const response = await api.post("/auth/reset-password", {
    resetToken,
    newPassword,
  });

  return response.data;
};

/**
 * 7. Fetch the currently authenticated user's profile (relies on Axios auth interceptor).
 */
export const getUserProfile = async () => {
  const response = await api.get("/auth/profile");
  return response.data;
};

/**
 * 8. Fetch the currently authenticated administrator's profile.
 */
export const getAdminProfile = async () => {
  const response = await api.get("/auth/admin/profile");
  return response.data;
};