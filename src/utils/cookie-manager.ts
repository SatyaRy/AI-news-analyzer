/**
 * Cookie Manager for React Native
 * Handles session cookies for authentication
 * Platform-aware: Only uses native cookie manager on iOS/Android
 */

import { Platform } from "react-native";
import { SESSION_COOKIE_NAME } from "~/src/constants/auth";

// Conditional import based on platform
const isNativePlatform = Platform.OS === "ios" || Platform.OS === "android";

// Type-safe dynamic import
let CookieManager: any = null;
if (isNativePlatform) {
  // eslint-disable-next-line
  CookieManager = require("@react-native-cookies/cookies").default;
}

const isSupported = (): boolean => {
  return isNativePlatform && CookieManager !== null;
};

export const cookieManager = {
  /**
   * Get all cookies for a URL
   */
  getCookies: async (url: string): Promise<any> => {
    // On web, cookies are handled automatically by the browser
    if (!isSupported()) {
      console.log(
        "📦 Cookies (web/fallback mode): Browser handles cookies automatically"
      );
      return {};
    }

    try {
      const cookies = await CookieManager.get(url);
      console.log("📦 Cookies retrieved:", cookies);
      return cookies;
    } catch (error) {
      console.error("Failed to get cookies:", error);
      return {};
    }
  },

  /**
   * Get a specific cookie by name
   */
  getCookie: async (url: string, name: string): Promise<string | null> => {
    if (!isSupported()) {
      console.log(
        "📦 Cookie (web/fallback mode): Browser handles cookies automatically"
      );
      return null;
    }

    try {
      const cookies = await CookieManager.get(url);
      return cookies[name]?.value || null;
    } catch (error) {
      console.error("Failed to get cookie:", error);
      return null;
    }
  },

  /**
   * Set a cookie
   */
  setCookie: async (url: string, cookie: any): Promise<void> => {
    if (!isSupported()) {
      console.log(
        "🍪 Cookie (web/fallback mode): Browser handles cookies automatically"
      );
      return;
    }

    try {
      await CookieManager.set(url, cookie);
      console.log("🍪 Cookie set:", cookie);
    } catch (error) {
      console.error("Failed to set cookie:", error);
    }
  },

  /**
   * Clear all cookies for a URL
   */
  clearCookies: async (url: string): Promise<void> => {
    if (!isSupported()) {
      console.log(
        "🗑️ Cookies (web/fallback mode): Browser handles cookies automatically"
      );
      return;
    }

    try {
      if (Platform.OS === "ios" && CookieManager.clearByName) {
        await CookieManager.clearByName(url, SESSION_COOKIE_NAME);
      } else {
        // Android/WebKit: aggressively clear all and remove session cookies
        await CookieManager.clearAll();
        if (CookieManager.removeSessionCookies) {
          await CookieManager.removeSessionCookies();
        }
      }

      if (CookieManager.flush) {
        await CookieManager.flush();
      }

      console.log("🗑️ Session cookies cleared");
    } catch (error) {
      console.error("Failed to clear cookies:", error);
    }
  },

  /**
   * Clear all cookies
   */
  clearAll: async (): Promise<void> => {
    if (!isSupported()) {
      console.log(
        "🗑️ Cookies (web/fallback mode): Browser handles cookies automatically"
      );
      return;
    }

    try {
      await CookieManager.clearAll();
      console.log("🗑️ All cookies cleared");
    } catch (error) {
      console.error("Failed to clear all cookies:", error);
    }
  },
};
