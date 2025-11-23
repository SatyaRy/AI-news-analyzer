/**
 * API Connection Test Utility
 * Use this to verify API connectivity during development
 */
import { apiClient } from "../config/axios.config";
import { API_CONFIG } from "../config/api.config";

export const testAPIConnection = async (): Promise<{
  success: boolean;
  message: string;
  details?: any;
}> => {
  try {
    console.log("Testing API connection to:", API_CONFIG.BASE_URL);

    // Test with a sample URL
    const testUrl = "https://finance.yahoo.com/news/test";

    const response = await apiClient.get(API_CONFIG.ENDPOINTS.NEWS_ANALYSIS, {
      params: { url: testUrl },
      timeout: 10000, // 10 second timeout for test
    });

    return {
      success: true,
      message: "API connection successful",
      details: {
        status: response.status,
        baseURL: API_CONFIG.BASE_URL,
        endpoint: API_CONFIG.ENDPOINTS.NEWS_ANALYSIS,
      },
    };
  } catch (error: any) {
    console.error("API connection test failed:", error);

    if (
      error.code === "ECONNREFUSED" ||
      error.message?.includes("Network Error")
    ) {
      return {
        success: false,
        message: `Cannot connect to API server at ${API_CONFIG.BASE_URL}. Make sure the server is running.`,
        details: {
          error: error.message,
          code: error.code,
        },
      };
    }

    if (error.code === "ETIMEDOUT") {
      return {
        success: false,
        message: "API request timed out. Server may be slow or unresponsive.",
        details: {
          error: error.message,
        },
      };
    }

    return {
      success: false,
      message: "API test failed with unknown error",
      details: {
        error: error.message,
        response: error.response?.data,
        status: error.response?.status,
      },
    };
  }
};
