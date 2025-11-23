/**
 * User Service
 * Fetches authenticated user profile + session data.
 */

import { apiClient } from "~/src/config/axios.config";
import type { AuthResponse } from "~/src/types/auth.types";

const USER_ENDPOINTS = {
  CURRENT_USER: "/api/user/me",
};

export const userService = {
  /**
   * Retrieve the currently authenticated user and session metadata.
   */
  getCurrentUser: async (): Promise<AuthResponse> => {
    const response = await apiClient.get<AuthResponse>(
      USER_ENDPOINTS.CURRENT_USER
    );
    return response.data;
  },
};
