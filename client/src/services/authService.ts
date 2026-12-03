import apiClient from './api';
import { errorMessage, toHttpError } from './errors';

/**
 * Authentication is carried by an HttpOnly, SameSite session cookie.
 * No JWT is stored in localStorage/sessionStorage.
 */

/** Authenticated user as returned by the server. */
export interface AuthUser {
  id?: string | number;
  name: string;
  email?: string;
  role: 'student' | 'teacher' | 'parent' | 'school' | 'admin' | string;
  [key: string]: unknown;
}

/** Uniform auth result envelope. */
export type AuthResult<T = { user: AuthUser }> =
  | { success: true; data: T; error?: never }
  | { success: false; error: string; retryAfter?: string; status?: number; data?: never };

const userFrom = (data: unknown): AuthUser => {
  const body = (data ?? {}) as { data?: { user?: AuthUser } };
  return body.data?.user ?? (body as { user?: AuthUser }).user ?? ({} as AuthUser);
};

export interface RegisterUserInput {
  name: string;
  email: string;
  password: string;
  role?: string;
  phone?: string;
  [key: string]: unknown;
}

/** Register a new user (development-only legacy endpoint; production requires OTP). */
export const registerUser = async (userData: RegisterUserInput): Promise<AuthResult> => {
  try {
    const response = await apiClient.post('/auth/register', userData);
    return { success: true, data: { user: userFrom(response.data) } };
  } catch (error) {
    return { success: false, error: errorMessage(error, 'Registration failed') };
  }
};

export interface SendRegistrationOtpInput extends RegisterUserInput {
  acceptedTerms?: boolean;
  acceptedPrivacy?: boolean;
}

/** Send Email Verification OTP for registration */
export const sendRegistrationOtp = async (
  userData: SendRegistrationOtpInput
): Promise<AuthResult<unknown>> => {
  try {
    const response = await apiClient.post('/auth/send-otp', userData);
    return { success: true, data: response.data };
  } catch (error) {
    const http = toHttpError(error);
    const retryAfterHeader = http.response?.headers?.['retry-after'];
    return {
      success: false,
      error: http.response?.data?.message || http.message || 'Failed to send verification OTP',
      retryAfter: typeof retryAfterHeader === 'string' ? retryAfterHeader : undefined
    };
  }
};

export interface VerifyOtpInput {
  email: string;
  otp: string;
  [key: string]: unknown;
}

/** Verify OTP and complete registration */
export const verifyAndRegisterOtp = async (verificationData: VerifyOtpInput): Promise<AuthResult> => {
  try {
    const response = await apiClient.post('/auth/verify-otp', verificationData);
    return { success: true, data: { user: userFrom(response.data) } };
  } catch (error) {
    return { success: false, error: errorMessage(error, 'OTP verification failed') };
  }
};

export interface LoginCredentials {
  email: string;
  password: string;
}

/** Login user with email & password */
export const loginUser = async (credentials: LoginCredentials): Promise<AuthResult> => {
  try {
    const response = await apiClient.post('/auth/login', credentials);
    return { success: true, data: { user: userFrom(response.data) } };
  } catch (error) {
    return { success: false, error: errorMessage(error, 'Login failed') };
  }
};

/** Fetch currently authenticated user profile */
export const getCurrentUserProfile = async (): Promise<AuthResult<AuthUser>> => {
  try {
    const response = await apiClient.get('/auth/me');
    return { success: true, data: response.data?.data ?? response.data };
  } catch (error) {
    const http = toHttpError(error);
    return {
      success: false,
      error: http.response?.data?.message || http.message || 'Failed to fetch user',
      status: http.response?.status
    };
  }
};

/** Test Role Authorization endpoint */
export const testRoleEndpoint = async (
  role: 'admin' | 'teacher' | string
): Promise<(AuthResult<unknown> & { message?: string }) | { success: false; status?: number; message?: string; error: string }> => {
  try {
    const response = await apiClient.get(`/auth/test-role/${role}`);
    return { success: true, data: response.data };
  } catch (error) {
    const http = toHttpError(error);
    return {
      success: false,
      status: http.response?.status,
      message: http.response?.data?.message || 'Access denied',
      error: http.response?.data?.message || 'Access denied'
    };
  }
};

/** Verify Admin Verification Password for protected Administrator portal access */
export const verifyAdminSecretPassword = async (verificationPassword: string): Promise<AuthResult<unknown>> => {
  try {
    const response = await apiClient.post('/auth/admin/verify', { verificationPassword });
    return { success: true, data: response.data.data };
  } catch (error) {
    return { success: false, error: errorMessage(error, 'Invalid admin verification.') };
  }
};

export interface AdminLoginCredentials extends LoginCredentials {
  adminVerificationToken?: string;
}

/** Authenticate Administrator with Credentials and Verification Token */
export const adminLoginUser = async (credentials: AdminLoginCredentials): Promise<AuthResult> => {
  try {
    const response = await apiClient.post('/auth/admin/login', credentials);
    return { success: true, data: { user: userFrom(response.data) } };
  } catch (error) {
    return { success: false, error: errorMessage(error, 'Admin login failed') };
  }
};

/** Log in / register with Firebase Google Auth */
export const firebaseLoginUser = async (idToken: string, role = 'student'): Promise<AuthResult> => {
  try {
    const response = await apiClient.post('/auth/firebase-login', { idToken, role });
    return { success: true, data: { user: userFrom(response.data) } };
  } catch (error) {
    return { success: false, error: errorMessage(error, 'Google sign-in failed') };
  }
};

/** Log out user: revokes the browser session cookie server-side. */
export const logoutUser = async (): Promise<void> => {
  try {
    await apiClient.post('/auth/logout');
  } catch {
    // Even if the network call fails, local state is cleared by AuthContext.
  }
};
