/**
 * API Error Handling Utilities
 */

export class APIError extends Error {
  constructor(message: string, public status?: number, public code?: string) {
    super(message);
    this.name = "APIError";
  }
}

export const handleAPIError = (error: unknown): string => {
  if (error instanceof APIError) {
    return `API Error: ${error.message}`;
  }

  if (error instanceof Error) {
    // Network errors
    if (error.message.includes("fetch")) {
      return "Network error. Please check your connection and API server.";
    }
    return error.message;
  }

  return "An unexpected error occurred";
};

export const isNetworkError = (error: unknown): boolean => {
  return (
    error instanceof Error &&
    (error.message.includes("fetch") ||
      error.message.includes("Network") ||
      error.message.includes("timeout"))
  );
};
