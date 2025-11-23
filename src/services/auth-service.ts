/**
 * Authentication Service
 * Handles all authentication-related API calls
 */

import { apiClient } from "~/src/config/axios.config";
import type {
  SignUpRequest,
  SignInRequest,
  AuthResponse,
} from "~/src/types/auth.types";

const AUTH_ENDPOINTS = {
  SIGN_UP: "/api/auth/sign-up/email",
  SIGN_IN: "/api/auth/sign-in/email",
  SIGN_OUT: "/api/auth/sign-out",
  GET_SESSION: "/api/auth/get-session",
};

export const authService = {
  /**
   * Sign up a new user
   */
  signUp: async (data: SignUpRequest): Promise<AuthResponse> => {
    try {
      console.log("📤 Sending sign up request...", {
        email: data.email,
        name: data.name,
      });
      const response = await apiClient.post<AuthResponse>(
        AUTH_ENDPOINTS.SIGN_UP,
        data
      );
      console.log("📥 Sign up response received:", response.data);
      return response.data;
    } catch (error: any) {
      console.error("❌ Sign up API error:", {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
      });
      throw error;
    }
  },

  /**
   * Sign in an existing user
   */
  signIn: async (data: SignInRequest): Promise<AuthResponse> => {
    try {
      console.log("📤 Sending sign in request...", { email: data.email });
      const response = await apiClient.post<AuthResponse>(
        AUTH_ENDPOINTS.SIGN_IN,
        data
      );
      console.log("📥 Sign in response received:", response.data);
      return response.data;
    } catch (error: any) {
      console.error("❌ Sign in API error:", {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
      });
      throw error;
    }
  },

  /**
   * Sign out the current user
   */
  signOut: async (): Promise<void> => {
    try {
      console.log("📤 Sending sign out request...");
      await apiClient.post(AUTH_ENDPOINTS.SIGN_OUT);
      console.log("📥 Sign out successful");
    } catch (error: any) {
      console.error("❌ Sign out API error:", {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
      });
      throw error;
    }
  },

  /**
   * Get current session
   */
  getSession: async (): Promise<AuthResponse> => {
    try {
      console.log("📤 Fetching current session...");
      const response = await apiClient.get<AuthResponse>(
        AUTH_ENDPOINTS.GET_SESSION
      );
      console.log("📥 Session data received:", response.data);
      return response.data;
    } catch (error: any) {
      console.error("❌ Get session API error:", {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
      });
      throw error;
    }
  },
};
