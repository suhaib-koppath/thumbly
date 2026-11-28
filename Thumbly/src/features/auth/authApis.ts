import api from "../../lib/axios";

// Request & response type definitions for authentication endpoints
export interface RegisterUserPayload {
  fullName: string;
  email: string;
  password: string;
}

export interface VerifyOtpPayload {
  email: string;
  otp: string;
  type?: "register" | "forgot";
}

export interface LoginCredentialsPayload {
  email: string;
  password: string;
}

export interface ResetPasswordPayload {
  resetToken: string;
  newPassword: string;
}

export interface AuthUser {
  _id: string;
  fullName: string;
  email: string;
  phone?: string;
  role?: string;
  status?: string;
  isVerified?: boolean;
}

export interface AuthResponse {
  message?: string;
  token?: string;
  resetToken?: string;
  user?: AuthUser;
}

export interface ProfileResponse {
  message?: string;
  user: AuthUser;
}

/**
 * 1. Register a new user account and trigger an email OTP verification code.
 */
export const registerUser = async (
  userData: RegisterUserPayload
): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>("/auth/register", {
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
}: VerifyOtpPayload): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>("/auth/verify-otp", {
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
  userData: LoginCredentialsPayload
): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>("/auth/login", {
    email: userData.email,
    password: userData.password,
  });

  return response.data;
};

/**
 * 4. Authenticate an administrator account and receive a JWT token.
 */
export const adminLogin = async (
  credentials: LoginCredentialsPayload
): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>("/auth/admin/login", {
    email: credentials.email,
    password: credentials.password,
  });

  return response.data;
};

/**
 * 5. Request a password reset OTP to be sent to the user's registered email address.
 */
export const forgotPassword = async (email: string): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>("/auth/forgot-password", {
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
}: ResetPasswordPayload): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>("/auth/reset-password", {
    resetToken,
    newPassword,
  });

  return response.data;
};

/**
 * 7. Fetch the currently authenticated user's profile (relies on Axios auth interceptor).
 */
export const getUserProfile = async (): Promise<ProfileResponse> => {
  const response = await api.get<ProfileResponse>("/auth/profile");
  return response.data;
};

/**
 * 8. Fetch the currently authenticated administrator's profile.
 */
export const getAdminProfile = async (): Promise<ProfileResponse> => {
  const response = await api.get<ProfileResponse>("/auth/admin/profile");
  return response.data;
};