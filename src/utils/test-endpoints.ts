/**
 * Test file to verify update and delete endpoints
 * Run this in the terminal to test the endpoints
 */

import { API_CONFIG } from "../config/api.config";

// Test endpoint generation
const testId = "123e4567-e89b-12d3-a456-426614174000";

console.log("Testing API Endpoints:");
console.log("======================");
console.log("Base URL:", API_CONFIG.BASE_URL);
console.log("");
console.log("News Analysis List:");
console.log("  Endpoint:", API_CONFIG.ENDPOINTS.NEWS_ANALYSIS);
console.log(
  "  Full URL:",
  API_CONFIG.BASE_URL + API_CONFIG.ENDPOINTS.NEWS_ANALYSIS
);
console.log("");
console.log("Analyze News:");
console.log("  Endpoint:", API_CONFIG.ENDPOINTS.ANALYZE_NEWS);
console.log(
  "  Full URL:",
  API_CONFIG.BASE_URL + API_CONFIG.ENDPOINTS.ANALYZE_NEWS
);
console.log("");
console.log("Delete News (with test ID):");
console.log("  Endpoint:", API_CONFIG.ENDPOINTS.DELETE_NEWS(testId));
console.log(
  "  Full URL:",
  API_CONFIG.BASE_URL + API_CONFIG.ENDPOINTS.DELETE_NEWS(testId)
);
console.log("");
console.log("Update News (with test ID):");
console.log("  Endpoint:", API_CONFIG.ENDPOINTS.UPDATE_NEWS(testId));
console.log(
  "  Full URL:",
  API_CONFIG.BASE_URL + API_CONFIG.ENDPOINTS.UPDATE_NEWS(testId)
);
console.log("");
console.log("Expected format: http://localhost:3000/news-analysis/:id");
console.log("======================");
