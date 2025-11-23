/**
 * API Type Definitions for News Analysis Service
 */

// Backend NewsAnalysis model structure
export interface StoredNewsItem {
  id: string;
  sourceUrl: string;

  // Article metadata
  title: string;
  excerpt: string | null;
  byline: string | null;
  siteName: string | null;
  locale: string;
  wordCount: number | null;

  // Analysis data
  analysisTitle: string;
  analysisDate: string;
  imageURL: string;
  summaryKH: string;

  // Status tracking
  status?: "pending" | "success" | "failed";
  analyzedBy?: string;
  errorMessage?: string;

  // Timestamps
  analyzedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface GetAllNewsResponse {
  success: boolean;
  count: number;
  data: StoredNewsItem[];
}

export interface DeleteNewsResponse {
  success?: boolean;
  status?: boolean;
  message?: string;
}

export interface UpdateNewsResponse {
  success: boolean;
  data: StoredNewsItem;
}

export interface SendTelegramRequest {
  telegramId: string;
}

export interface SendTelegramResponse {
  success: boolean;
  message?: string;
}

export interface APIError {
  message: string;
  status?: number;
  code?: string;
}

// Legacy types for backward compatibility during analysis
export interface NewsAnalysisAPIResponse {
  status: boolean;
  analyzedAt: string;
  sourceUrl: string;
  article: {
    title: string;
    excerpt: string;
    byline: string;
    siteName: string;
    locale: string;
    wordCount: number;
  };
  analysis: {
    title: string;
    date: string;
    imageURL: string;
    summary: string;
    summaryKH: string;
  };
}

// Simplified response when backend only returns status + message
export interface AnalyzeNewsStatusResponse {
  status: boolean;
  message: string;
}
