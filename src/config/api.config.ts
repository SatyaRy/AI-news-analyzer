/**
 * API Configuration
 */
import { Platform } from "react-native";

// Get the correct base URL based on platform
const getBaseUrl = (): string => {
  // For Android Emulator, use 10.0.2.2 to access host machine's localhost
  if (Platform.OS === "android") {
    return "http://10.0.2.2:3000";
  }

  // For iOS Simulator and web, localhost works
  // For physical devices, you'll need to use your computer's IP address
  // Example: 'http://192.168.1.100:3000'
  if (Platform.OS === "ios" || Platform.OS === "web") {
    return "http://localhost:3000";
  }

  // Fallback
  return "http://localhost:3000";
};

// Environment-based API URL
// For physical devices, replace with your computer's IP address:
// export const API_BASE_URL = 'http://192.168.1.100:3000';
export const API_CONFIG = {
  BASE_URL: getBaseUrl(),
  ENDPOINTS: {
    NEWS_ANALYSIS: "/news-analysis",
    ANALYZE_NEWS: "/news-analysis/analyze",
    DELETE_NEWS: (id: string) => `/news-analysis/${id}`,
    UPDATE_NEWS: (id: string) => `/news-analysis/${id}`,
    SHARE_TELEGRAM: (id: string) => `/news-analysis/${id}/send-telegram`,
    // Auth endpoints
    AUTH_SIGN_UP: "/api/auth/sign-up/email",
    AUTH_SIGN_IN: "/api/auth/sign-in/email",
    AUTH_SIGN_OUT: "/api/auth/sign-out",
    AUTH_GET_SESSION: "/api/auth/get-session",
  },
  TIMEOUT: 30000, // 30 seconds
};

// Helper to build full API URL
export const buildApiUrl = (
  endpoint: string,
  params?: Record<string, string>
): string => {
  const url = new URL(endpoint, API_CONFIG.BASE_URL);

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.append(key, value);
    });
  }

  return url.toString();
};
