import axios from "axios";
import { Platform } from "react-native";
import { API_CONFIG } from "./api.config";
import {
  SESSION_COOKIE_NAME,
  SESSION_COOKIE_PATH,
} from "~/src/constants/auth";
import { cookieManager } from "~/src/utils/cookie-manager";

const escapeForRegex = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const SESSION_COOKIE_REGEX = new RegExp(
  `${escapeForRegex(SESSION_COOKIE_NAME)}=([^;]+)`
);

// Create axios instance with default configuration
export const apiClient = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: {
    "Content-Type": "application/json",
  },
  // Enable credentials to send and receive cookies
  withCredentials: true,
});

// Request interceptor for debugging and cookie handling
apiClient.interceptors.request.use(
  async (config) => {
    console.log("API Request:", {
      url: config.url,
      method: config.method,
      params: config.params,
    });

    // Get session cookie and add to request headers
    try {
      const baseURL = config.baseURL || API_CONFIG.BASE_URL;
      const cookies = await cookieManager.getCookies(baseURL);
      const sessionCookie = cookies?.[SESSION_COOKIE_NAME];

      if (sessionCookie?.value) {
        const sessionToken = sessionCookie.value;
        // Add cookie to request headers
        config.headers.Cookie = `${SESSION_COOKIE_NAME}=${sessionToken}`;
        console.log("🍪 Sending request with session cookie");
      }
    } catch (error) {
      console.error("Failed to attach cookies to request:", error);
    }

    return config;
  },
  (error) => {
    console.error("Request Error:", error);
    return Promise.reject(error);
  }
);

// Response interceptor for debugging and error handling
apiClient.interceptors.response.use(
  async (response) => {
    console.log("API Response:", {
      url: response.config.url,
      status: response.status,
      data: response.data,
    });

    // Extract and save cookies from Set-Cookie header
    try {
      const setCookieHeader = response.headers["set-cookie"];
      if (setCookieHeader) {
        const baseURL = response.config.baseURL || API_CONFIG.BASE_URL;
        console.log("🍪 Received Set-Cookie header:", setCookieHeader);

        // Parse and save session cookie
        const sessionCookieMatch = setCookieHeader
          .toString()
          .match(SESSION_COOKIE_REGEX);
        if (sessionCookieMatch) {
          const sessionToken = sessionCookieMatch[1];
          await cookieManager.setCookie(baseURL, {
            name: SESSION_COOKIE_NAME,
            value: sessionToken,
            domain: new URL(baseURL).hostname,
            path: SESSION_COOKIE_PATH,
          });
          console.log("✅ Session cookie saved successfully");
        }
      }
    } catch (error) {
      console.error("Failed to save cookies from response:", error);
    }

    return response;
  },
  (error) => {
    if (error.response) {
      // Server responded with error status
      console.error("API Response Error:", {
        url: error.config?.url,
        status: error.response.status,
        data: error.response.data,
      });
    } else if (error.request) {
      // Request made but no response
      console.error("API No Response:", {
        url: error.config?.url,
        baseURL: error.config?.baseURL,
        message: error.message,
        code: error.code,
      });

      // Add helpful error message for network issues
      if (error.code === "ERR_NETWORK" || error.message === "Network Error") {
        const platform = Platform.OS;
        console.error(`
🔴 NETWORK ERROR - Cannot connect to API server
        
Current API URL: ${error.config?.baseURL}${error.config?.url}
Platform: ${platform}

Troubleshooting:
${
  platform === "android"
    ? "✓ Android Emulator: Using http://10.0.2.2:3000 (should work)"
    : platform === "ios"
    ? "✓ iOS Simulator: Using http://localhost:3000 (should work)"
    : "⚠ Physical Device: You need to use your computer's IP address"
}

1. Make sure your API server is running on port 3000
2. For physical devices, update src/config/api.config.ts with your computer's IP
3. Find your IP: 
   - macOS: Run 'ipconfig getifaddr en0' in Terminal
   - Windows: Run 'ipconfig' in Command Prompt
4. Update BASE_URL to 'http://[YOUR_IP]:3000'
5. Ensure both devices are on the same WiFi network
        `);
      }
    } else {
      // Error setting up request
      console.error("API Request Setup Error:", error.message);
    }
    return Promise.reject(error);
  }
);

export default apiClient;
