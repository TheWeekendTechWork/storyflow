/**
 * Centralized Error Handler for StoryFlow
 *
 * Provides consistent error handling, user-friendly messages,
 * and retry logic for API calls.
 */

export interface ApiError {
  message: string;
  code?: string;
  status?: number;
  details?: any;
}

import { showToast } from "@/utils/toast";

/**
 * Convert various error types to a consistent ApiError format
 */
export function normalizeError(error: any): ApiError {
  // If already an ApiError
  if (error && typeof error === "object" && "message" in error) {
    return {
      message: error.message || "An unknown error occurred",
      code: error.code,
      status: error.status,
      details: error.details,
    };
  }

  // If it's a Response object
  if (error instanceof Response) {
    return {
      message: `HTTP ${error.status}: ${error.statusText}`,
      status: error.status,
    };
  }

  // If it's an Error object
  if (error instanceof Error) {
    return {
      message: error.message,
    };
  }

  // If it's a string
  if (typeof error === "string") {
    return {
      message: error,
    };
  }

  // Default fallback
  return {
    message: "An unexpected error occurred",
  };
}

/**
 * Get user-friendly error message
 */
export function getUserFriendlyMessage(error: ApiError): string {
  // Map common errors to user-friendly messages
  const messageMappings: Record<string, string> = {
    "Network request failed":
      "Unable to connect to the server. Please check your internet connection.",
    "Failed to fetch":
      "Unable to connect to the server. Please check your internet connection.",
    Unauthorized: "You need to log in to perform this action.",
    Forbidden: "You do not have permission to perform this action.",
    "Not Found": "The requested resource was not found.",
    "Internal Server Error": "A server error occurred. Please try again later.",
  };

  // Check for status-based messages
  if (error.status) {
    switch (error.status) {
      case 401:
        return "You need to log in to perform this action.";
      case 403:
        return "You do not have permission to perform this action.";
      case 404:
        return "The requested resource was not found.";
      case 500:
        return "A server error occurred. Please try again later.";
      case 503:
        return "The service is temporarily unavailable. Please try again later.";
    }
  }

  // Check for known message patterns
  for (const [pattern, message] of Object.entries(messageMappings)) {
    if (error.message.includes(pattern)) {
      return message;
    }
  }

  // Return original message if no mapping found
  return error.message || "An error occurred. Please try again.";
}

/**
 * Retry an async function with exponential backoff
 */
export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  initialDelay: number = 1000
): Promise<T> {
  let lastError: any;

  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;

      // Don't retry on client errors (4xx)
      const apiError = normalizeError(error);
      if (apiError.status && apiError.status >= 400 && apiError.status < 500) {
        throw error;
      }

      // If not the last retry, wait before trying again
      if (i < maxRetries - 1) {
        const delay = initialDelay * Math.pow(2, i);
        console.log(`Retry attempt ${i + 1}/${maxRetries} after ${delay}ms`);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError;
}

/**
 * Show error notification to user
 */
export function showErrorNotification(error: any, title: string = "Error") {
  const apiError = normalizeError(error);
  const message = getUserFriendlyMessage(apiError);
  // Use the toast notification system
  try {
    showToast({ key: "toast.error.default", params: { message } }, "error");
  } catch (e) {
    // If toast can't be used, log to console
    // eslint-disable-next-line no-console
    console.error(title, message);
  }
  // Log to console for debugging
  console.error(`[${title}]`, apiError);
}

/**
 * Handle async operation with error handling
 */
export async function handleAsyncOperation<T>(
  operation: () => Promise<T>,
  options: {
    errorTitle?: string;
    retries?: number;
    showError?: boolean;
  } = {}
): Promise<{ data?: T; error?: ApiError }> {
  const {
    errorTitle = "Operation Failed",
    retries = 0,
    showError = true,
  } = options;

  try {
    const data =
      retries > 0
        ? await retryWithBackoff(operation, retries)
        : await operation();

    return { data };
  } catch (error) {
    const apiError = normalizeError(error);

    if (showError) {
      showErrorNotification(apiError, errorTitle);
    }

    return { error: apiError };
  }
}

/**
 * Check if error is a network error
 */
export function isNetworkError(error: any): boolean {
  const apiError = normalizeError(error);
  return (
    apiError.message.includes("Network request failed") ||
    apiError.message.includes("Failed to fetch") ||
    apiError.message.includes("ERR_CONNECTION") ||
    !apiError.status
  );
}

/**
 * Check if error is a server error (5xx)
 */
export function isServerError(error: any): boolean {
  const apiError = normalizeError(error);
  return apiError.status !== undefined && apiError.status >= 500;
}

/**
 * Check if error is a client error (4xx)
 */
export function isClientError(error: any): boolean {
  const apiError = normalizeError(error);
  return (
    apiError.status !== undefined &&
    apiError.status >= 400 &&
    apiError.status < 500
  );
}
