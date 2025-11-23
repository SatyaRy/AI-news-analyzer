import { AxiosError, isAxiosError } from "axios";
import type {
  NewsAnalysisAPIResponse,
  StoredNewsItem,
  GetAllNewsResponse,
  DeleteNewsResponse,
  UpdateNewsResponse,
  AnalyzeNewsStatusResponse,
  SendTelegramRequest,
  SendTelegramResponse,
} from "~/src/types/api.types";
import { API_CONFIG } from "~/src/config/api.config";
import { apiClient } from "~/src/config/axios.config";

export type AnalysisResult = {
  id: string;
  url: string;
  domain: string;
  title: string;
  summary: string;
  summaryKH?: string; // Khmer summary
  sentiment: "positive" | "neutral" | "negative";
  confidence: number; // 0-1
  riskScore: number; // 0-100
  highlights: string[];
  tags: string[];
  createdAt: string;
  imageUrl: string;
  status?: "pending" | "success" | "failed"; // Analysis status
  analyzedBy?: string; // User/system that analyzed this news
  // Original article metadata
  article?: {
    title: string;
    excerpt: string;
    byline: string;
    siteName: string;
    locale: string;
    wordCount: number;
  };
};

// API Response Types
export type { NewsAnalysisAPIResponse, StoredNewsItem };

export type ManualNewsInput = {
  url: string;
  title: string;
  summary: string;
  imageUrl: string;
  tags?: string[];
  sentiment?: AnalysisResult["sentiment"];
};

export type AnalyzeAndSaveNewsResult = {
  result: AnalysisResult | null;
  message?: string;
};

export type DeleteNewsResult = {
  success: boolean;
  message?: string;
};

export type ShareNewsResult = {
  success: boolean;
  message?: string;
};

type AnalysisTemplate = Omit<
  AnalysisResult,
  "id" | "url" | "domain" | "createdAt"
>;

const DEFAULT_ANALYSIS_LOCALE = "km-KH";

const mockLibrary: Record<string, AnalysisTemplate> = {
  "newsroom.practice.ai": {
    title: "Practice AI expands election guardrails pilot",
    summary:
      "Launch partners report a 34% drop in coordinated misinformation after adding provenance watermarks to campaign media.",
    sentiment: "positive",
    confidence: 0.82,
    riskScore: 28,
    highlights: [
      "Focus on verifiable metadata and auditor APIs",
      "Cross-border compliance team coordinating weekly rollouts",
      "No high-risk incidents detected during the pilot week",
    ],
    tags: ["policy", "compliance", "campaigns"],
    imageUrl:
      "https://images.unsplash.com/photo-1474631245212-32dc3c8310c6?auto=format&fit=crop&w=1000&q=80",
  },
  "infra.signal.watch": {
    title: "Thermal anomalies hint at strain on regional data centers",
    summary:
      "Sensor data suggests certain cooling systems are hitting capacity during overnight AI training cycles.",
    sentiment: "neutral",
    confidence: 0.66,
    riskScore: 57,
    highlights: [
      "Recommend throttling low-priority jobs by 12%",
      "Vendors propose firmware patch within 48 hours",
      "No customer-facing downtime recorded yet",
    ],
    tags: ["infrastructure", "operations"],
    imageUrl:
      "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1000&q=80",
  },
  "open.finance.brief": {
    title: "Macro desks brace for synthetic data volatility",
    summary:
      "Banks report conflicting signals from open synthetic datasets; hedging costs are creeping up for energy-linked portfolios.",
    sentiment: "negative",
    confidence: 0.74,
    riskScore: 71,
    highlights: [
      "Coordinate with research to verify carbon markets feed",
      "Short-term hedges recommended for LATAM exposure",
      "Data vendors shipping patched datasets by Monday",
    ],
    tags: ["markets", "energy", "risk"],
    imageUrl:
      "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1000&q=80",
  },
};

const fallbackTemplate: AnalysisTemplate = {
  title: "AI assistant queued your article for deeper analysis",
  summary:
    "We captured the metadata, extracted key entities, and queued a confidence check. Refresh soon for the enriched briefing.",
  sentiment: "neutral",
  confidence: 0.55,
  riskScore: 42,
  highlights: [
    "Source will be compared against trusted registries",
    "Narrative clustering happens every 10 minutes",
    "You will be notified if the risk score shifts materially",
  ],
  tags: ["queued", "monitoring"],
  imageUrl:
    "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=1000&q=80",
};

type Listener = (items: AnalysisResult[]) => void;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const normaliseUrl = (value: string) => {
  try {
    const url = new URL(value.startsWith("http") ? value : `https://${value}`);
    return {
      domain: url.hostname.replace(/^www\./, ""),
      href: url.toString(),
    };
  } catch {
    return {
      domain: "unknown-source",
      href: value,
    };
  }
};

const buildResult = (
  domain: string,
  url: string,
  template: AnalysisTemplate
): AnalysisResult => ({
  id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  domain,
  url,
  createdAt: new Date().toISOString(),
  ...template,
});

let analysisStore: AnalysisResult[] = Object.entries(mockLibrary).map(
  ([domain, template], index) =>
    buildResult(domain, `https://${domain}/article-${index + 1}`, template)
);

const listeners = new Set<Listener>();

const notifyListeners = () => {
  const snapshot = [...analysisStore];
  listeners.forEach((listener) => listener(snapshot));
};

const recordAnalysis = (analysis: AnalysisResult) => {
  analysisStore = [analysis, ...analysisStore].slice(0, 25);
  notifyListeners();
};

export const subscribeToAnalyses = (listener: Listener) => {
  listeners.add(listener);
  listener([...analysisStore]);

  return () => {
    listeners.delete(listener);
  };
};

export const getRecentAnalyses = (): AnalysisResult[] => [...analysisStore];

// Helper function to analyze sentiment from summary text
const analyzeSentiment = (summary: string): AnalysisResult["sentiment"] => {
  const lowerSummary = summary.toLowerCase();

  // Positive indicators
  const positiveWords = [
    "growth",
    "success",
    "profit",
    "gain",
    "increase",
    "improvement",
    "positive",
    "opportunity",
    "achievement",
    "surge",
    "rise",
  ];
  const negativeWords = [
    "loss",
    "decline",
    "failure",
    "risk",
    "concern",
    "negative",
    "challenge",
    "threat",
    "drop",
    "fall",
    "crisis",
  ];

  const positiveCount = positiveWords.filter((word) =>
    lowerSummary.includes(word)
  ).length;
  const negativeCount = negativeWords.filter((word) =>
    lowerSummary.includes(word)
  ).length;

  if (positiveCount > negativeCount) return "positive";
  if (negativeCount > positiveCount) return "negative";
  return "neutral";
};

// Helper function to calculate risk score based on content
const calculateRiskScore = (
  summary: string,
  sentiment: AnalysisResult["sentiment"]
): number => {
  const baseRisk =
    sentiment === "negative" ? 70 : sentiment === "positive" ? 30 : 50;
  const riskWords = [
    "risk",
    "concern",
    "challenge",
    "problem",
    "issue",
    "failure",
    "crisis",
    "threat",
  ];
  const riskCount = riskWords.filter((word) =>
    summary.toLowerCase().includes(word)
  ).length;

  return Math.min(100, baseRisk + riskCount * 5);
};

// Helper function to extract highlights from summary
const extractHighlights = (summary: string): string[] => {
  // Split by sentences and take the most meaningful ones
  const sentences = summary
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 30 && s.length < 200);

  // Return up to 3 highlights
  return sentences.slice(0, 3).length > 0
    ? sentences.slice(0, 3)
    : [
        "Analysis in progress",
        "Key insights being extracted",
        "Check back for updates",
      ];
};

// Helper function to extract tags from content
const extractTags = (
  article: NewsAnalysisAPIResponse["article"],
  analysis: NewsAnalysisAPIResponse["analysis"]
): string[] => {
  const tags: string[] = [];

  // Add siteName as tag
  if (article.siteName) {
    tags.push(article.siteName.toLowerCase().replace(/\s+/g, "-"));
  }

  // Extract keywords from title
  const title = (analysis.title + " " + article.title).toLowerCase();
  if (title.includes("market")) tags.push("markets");
  if (title.includes("tesla") || title.includes("stock")) tags.push("stocks");
  if (
    title.includes("earn") ||
    title.includes("compensation") ||
    title.includes("pay")
  )
    tags.push("earnings");
  if (title.includes("risk")) tags.push("risk");
  if (title.includes("elon") || title.includes("ceo") || title.includes("musk"))
    tags.push("leadership");
  if (title.includes("finance") || title.includes("financial"))
    tags.push("finance");

  // Always add analysis tag
  tags.push("analyzed");

  return [...new Set(tags)].slice(0, 5);
};

// Main API integration function
export const analyzeSourceLink = async (
  inputUrl: string,
  options?: { locale?: string }
): Promise<AnalysisResult> => {
  const { domain, href } = normaliseUrl(inputUrl);
  const locale = options?.locale ?? DEFAULT_ANALYSIS_LOCALE;

  try {
    // Call the real API endpoint using axios
    console.log("Calling API with URL:", href, "Locale:", locale);

    const response = await apiClient.get<NewsAnalysisAPIResponse>(
      API_CONFIG.ENDPOINTS.ANALYZE_NEWS,
      {
        params: {
          url: href,
          locale,
        },
      }
    );

    const data = response.data;

    if (!data.status) {
      throw new Error("API returned unsuccessful status");
    }

    console.log("API response received:", data);

    // Map API response to our AnalysisResult format
    const sentiment = analyzeSentiment(
      data.analysis.summaryKH || data.analysis.summary
    );
    const riskScore = calculateRiskScore(
      data.analysis.summaryKH || data.analysis.summary,
      sentiment
    );
    const highlights = extractHighlights(
      data.analysis.summaryKH || data.analysis.summary
    );
    const tags = extractTags(data.article, data.analysis);

    // Calculate confidence based on word count and content quality
    const confidence = Math.min(
      0.95,
      Math.max(0.55, data.article.wordCount / 1000)
    );

    const result: AnalysisResult = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      domain,
      url: href,
      createdAt: data.analyzedAt,
      title: data.analysis.title,
      summary: data.analysis.summary,
      summaryKH: data.analysis.summaryKH,
      sentiment,
      confidence,
      riskScore,
      highlights,
      tags,
      imageUrl:
        data.analysis.imageURL ||
        "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1000&q=80",
      article: data.article,
    };

    recordAnalysis(result);
    return result;
  } catch (error) {
    // Enhanced error logging
    if (isAxiosError(error)) {
      const axiosError = error as AxiosError;
      console.error("Axios error details:", {
        message: axiosError.message,
        code: axiosError.code,
        response: axiosError.response?.data,
        status: axiosError.response?.status,
      });
    } else {
      console.error("API call failed:", error);
    }

    // Fallback to mock data if API fails
    await wait(600);
    const template = mockLibrary[domain] ?? fallbackTemplate;
    const result = buildResult(domain, href, template);
    recordAnalysis(result);
    return result;
  }
};

export const publishManualAnalysis = async (
  input: ManualNewsInput
): Promise<AnalysisResult> => {
  const trimmedTitle = input.title.trim();
  const trimmedSummary = input.summary.trim();
  const trimmedUrl = input.url.trim();

  if (
    !trimmedTitle ||
    !trimmedSummary ||
    !trimmedUrl ||
    !input.imageUrl.trim()
  ) {
    throw new Error("Missing fields");
  }

  const { domain, href } = normaliseUrl(trimmedUrl);
  const template: AnalysisTemplate = {
    title: trimmedTitle,
    summary: trimmedSummary,
    sentiment: input.sentiment ?? "neutral",
    confidence: 0.7,
    riskScore: 45,
    highlights: [
      "Manually uploaded briefing",
      "Auto-classified by control tower pipeline",
      "Awaiting analyst verification",
    ],
    tags: input.tags?.length ? input.tags : ["manual"],
    imageUrl: input.imageUrl.trim(),
  };

  const result = buildResult(domain, href, template);
  recordAnalysis(result);
  return result;
};

// ============================================================================
// NEW API CRUD OPERATIONS
// ============================================================================

// Helper: Convert StoredNewsItem to AnalysisResult
const convertStoredNewsToAnalysisResult = (
  item: StoredNewsItem
): AnalysisResult => {
  const { domain, href } = normaliseUrl(item.sourceUrl);

  // Use summaryKH as the main summary text
  const summaryText = item.summaryKH || item.analysisTitle;

  const sentiment = analyzeSentiment(summaryText);
  const riskScore = calculateRiskScore(summaryText, sentiment);
  const highlights = extractHighlights(summaryText);

  // Create article object for tags extraction
  const articleForTags = {
    title: item.title,
    excerpt: item.excerpt || "",
    byline: item.byline || "",
    siteName: item.siteName || "",
    locale: item.locale,
    wordCount: item.wordCount || 0,
  };

  const analysisForTags = {
    title: item.analysisTitle,
    date: item.analysisDate,
    imageURL: item.imageURL,
    summary: item.summaryKH,
    summaryKH: item.summaryKH,
  };

  const tags = extractTags(articleForTags, analysisForTags);
  const confidence = Math.min(
    0.95,
    Math.max(0.55, (item.wordCount || 0) / 1000)
  );

  return {
    id: item.id,
    domain,
    url: href,
    createdAt: item.analyzedAt,
    title: item.analysisTitle,
    summary: item.summaryKH, // Use summaryKH as main summary
    summaryKH: item.summaryKH, // Keep for backward compatibility
    sentiment,
    confidence,
    riskScore,
    highlights,
    tags,
    imageUrl:
      item.imageURL ||
      "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1000&q=80",
    status: item.status, // Map status from backend
    analyzedBy: item.analyzedBy, // Map analyzedBy from backend
    article: {
      title: item.title,
      excerpt: item.excerpt || "",
      byline: item.byline || "",
      siteName: item.siteName || "",
      locale: item.locale,
      wordCount: item.wordCount || 0,
    },
  };
};

/**
 * Fetch all analyzed news from the database
 */
export const fetchAllNews = async (): Promise<AnalysisResult[]> => {
  try {
    console.log("Fetching all news from API...");
    console.log(
      "API URL:",
      API_CONFIG.BASE_URL + API_CONFIG.ENDPOINTS.NEWS_ANALYSIS
    );

    const response = await apiClient.get<GetAllNewsResponse>(
      API_CONFIG.ENDPOINTS.NEWS_ANALYSIS
    );

    console.log("API Response received:", {
      status: response.status,
      dataKeys: Object.keys(response.data),
      data: response.data,
    });

    // Handle different response formats
    let newsData: StoredNewsItem[] = [];

    // Check if response has the expected format
    if (response.data.success && Array.isArray(response.data.data)) {
      newsData = response.data.data;
      console.log(`Fetched ${response.data.count} news items`);
    }
    // Handle direct array response
    else if (Array.isArray(response.data)) {
      newsData = response.data as any;
      console.log(`Fetched ${newsData.length} news items (direct array)`);
    }
    // Handle case where data might be at root level
    else if (response.data && typeof response.data === "object") {
      console.log("Unexpected response format:", response.data);
      // Try to extract data if it exists
      if ("data" in response.data && Array.isArray(response.data.data)) {
        newsData = response.data.data;
      } else {
        console.warn("Could not parse response data format");
        return [];
      }
    } else {
      console.warn("Response data is not in expected format");
      return [];
    }

    if (newsData.length === 0) {
      console.log("No news items found in database");
      analysisStore = [];
      notifyListeners();
      return [];
    }

    console.log("Converting news items to AnalysisResult format...");
    // Convert to AnalysisResult format
    const results = newsData
      .map((item, index) => {
        try {
          return convertStoredNewsToAnalysisResult(item);
        } catch (err) {
          console.error(`Error converting item ${index}:`, err, item);
          return null;
        }
      })
      .filter((item): item is AnalysisResult => item !== null);

    console.log(`Successfully converted ${results.length} items`);

    // Update local store
    analysisStore = results;
    notifyListeners();

    return results;
  } catch (error) {
    if (isAxiosError(error)) {
      const axiosError = error as AxiosError;
      console.error("Error fetching news:", {
        message: axiosError.message,
        code: axiosError.code,
        response: axiosError.response?.data,
        status: axiosError.response?.status,
        url: axiosError.config?.url,
      });
    } else {
      console.error("Error fetching news:", error);
    }

    // Return empty array on error
    return [];
  }
};

/**
 * Analyze a new URL and save to database
 * Uses /news-analysis/analyze?url={url}
 */
export const analyzeAndSaveNews = async (
  inputUrl: string
): Promise<AnalyzeAndSaveNewsResult> => {
  const { domain, href } = normaliseUrl(inputUrl);

  try {
    console.log("Analyzing news with URL:", href);

    const response = await apiClient.get(API_CONFIG.ENDPOINTS.ANALYZE_NEWS, {
      params: {
        url: href,
      },
    });

    const data: any = response.data;
    console.log("Analysis response received:", data);

    // Check if response is in the new format (StoredNewsItem)
    if (data.id && data.analysisTitle) {
      console.log("Response is in new StoredNewsItem format");
      const result = convertStoredNewsToAnalysisResult(data);

      // Update local store
      analysisStore = [result, ...analysisStore];
      notifyListeners();

      return {
        result,
        message: typeof data.message === "string" ? data.message : undefined,
      };
    }

    // Handle legacy format if API still returns old structure
    if (data.status && data.article && data.analysis) {
      console.log("Response is in legacy format, converting...");

      const sentiment = analyzeSentiment(
        data.analysis.summaryKH || data.analysis.summary
      );
      const riskScore = calculateRiskScore(
        data.analysis.summaryKH || data.analysis.summary,
        sentiment
      );
      const highlights = extractHighlights(
        data.analysis.summaryKH || data.analysis.summary
      );
      const tags = extractTags(data.article, data.analysis);

      const confidence = Math.min(
        0.95,
        Math.max(0.55, data.article.wordCount / 1000)
      );

      const result: AnalysisResult = {
        id: `temp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        domain,
        url: href,
        createdAt: data.analyzedAt,
        title: data.analysis.title,
        summary: data.analysis.summary,
        summaryKH: data.analysis.summaryKH,
        sentiment,
        confidence,
        riskScore,
        highlights,
        tags,
        imageUrl:
          data.analysis.imageURL ||
          "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1000&q=80",
        article: data.article,
      };

      // Update local store
      analysisStore = [result, ...analysisStore];
      notifyListeners();

      return {
        result,
        message: typeof data.message === "string" ? data.message : undefined,
      };
    }

    // Handle success responses that only include status + message
    if (
      typeof data?.status === "boolean" &&
      typeof data?.message === "string" &&
      data?.article === undefined
    ) {
      const statusResponse = data as AnalyzeNewsStatusResponse;

      if (!statusResponse.status) {
        throw new Error(statusResponse.message || "Analysis failed");
      }

      console.log(
        "Analysis stored successfully; backend returned status-only payload"
      );

      return {
        result: null,
        message:
          statusResponse.message || "News article analyzed successfully.",
      };
    }

    throw new Error("Unexpected response format from API");
  } catch (error) {
    // Enhanced error logging
    if (isAxiosError(error)) {
      const axiosError = error as AxiosError;
      console.error("Axios error details:", {
        message: axiosError.message,
        code: axiosError.code,
        response: axiosError.response?.data,
        status: axiosError.response?.status,
      });
    } else {
      console.error("API call failed:", error);
    }

    throw error; // Re-throw to handle in UI
  }
};

/**
 * Delete a news item by ID
 */
export const deleteNews = async (id: string): Promise<DeleteNewsResult> => {
  try {
    console.log("=== DELETE NEWS START ===");
    console.log("Deleting news with ID:", id);

    const endpoint = API_CONFIG.ENDPOINTS.DELETE_NEWS(id);
    console.log("Delete endpoint:", endpoint);
    console.log("Full URL:", API_CONFIG.BASE_URL + endpoint);
    console.log("HTTP Method: DELETE");

    const response = await apiClient.delete<DeleteNewsResponse | void>(
      endpoint
    );

    const data = response.data as DeleteNewsResponse | undefined;

    console.log("Delete response:", response.data);
    console.log("Response status:", response.status);

    const httpSuccess = response.status >= 200 && response.status < 300;
    const explicitFailure =
      data?.success === false || data?.status === false;
    const explicitSuccess =
      data?.success === true || data?.status === true;

    const wasSuccessful =
      !explicitFailure && (explicitSuccess || httpSuccess);

    if (!wasSuccessful) {
      throw new Error(data?.message || "Failed to delete news");
    }

    const successMessage =
      data?.message || "News article deleted successfully!";

    console.log("✓ News deleted successfully from database");

    // Remove from local store
    analysisStore = analysisStore.filter((item) => item.id !== id);
    notifyListeners();

    console.log(
      "✓ Local store updated, remaining items:",
      analysisStore.length
    );
    console.log("=== DELETE NEWS END ===");

    return { success: true, message: successMessage };
  } catch (error) {
    console.log("=== DELETE NEWS ERROR ===");
    if (isAxiosError(error)) {
      const axiosError = error as AxiosError;
      console.error("Error deleting news:", {
        message: axiosError.message,
        code: axiosError.code,
        response: axiosError.response?.data,
        status: axiosError.response?.status,
        url: axiosError.config?.url,
        method: axiosError.config?.method,
      });
    } else {
      console.error("Error deleting news:", error);
    }
    console.log("=== DELETE NEWS ERROR END ===");
    throw error;
  }
};

export const shareNewsToTelegram = async (
  id: string,
  payload: SendTelegramRequest
): Promise<ShareNewsResult> => {
  try {
    console.log("=== SHARE NEWS START ===");
    console.log("Sharing news with ID:", id, "to Telegram ID:", payload.telegramId);

    const endpoint = API_CONFIG.ENDPOINTS.SHARE_TELEGRAM(id);
    console.log("Share endpoint:", endpoint);

    const response = await apiClient.post<SendTelegramResponse>(
      endpoint,
      payload
    );

    console.log("Share response:", response.data);

    if (!response.data.success) {
      throw new Error(response.data.message || "Failed to send Telegram message");
    }

    console.log("✓ Telegram notification queued successfully");

    return {
      success: true,
      message: response.data.message || "News shared to Telegram successfully.",
    };
  } catch (error) {
    if (isAxiosError(error)) {
      const axiosError = error as AxiosError;
      console.error("Error sharing news:", {
        message: axiosError.message,
        code: axiosError.code,
        response: axiosError.response?.data,
        status: axiosError.response?.status,
        url: axiosError.config?.url,
        method: axiosError.config?.method,
      });
    } else {
      console.error("Error sharing news:", error);
    }
    throw error;
  }
};

/**
 * Update a news item by ID
 */
export const updateNews = async (
  id: string,
  updates: Partial<StoredNewsItem>
): Promise<AnalysisResult> => {
  try {
    console.log("=== UPDATE NEWS START ===");
    console.log("Updating news with ID:", id);
    console.log("Updates to apply:", updates);

    const endpoint = API_CONFIG.ENDPOINTS.UPDATE_NEWS(id);
    console.log("Update endpoint:", endpoint);
    console.log("Full URL:", API_CONFIG.BASE_URL + endpoint);
    console.log("HTTP Method: PUT");

    const response = await apiClient.put<UpdateNewsResponse>(endpoint, updates);

    console.log("Update response:", response.data);
    console.log("Response status:", response.status);

    if (!response.data.success) {
      throw new Error("Failed to update news");
    }

    console.log("✓ News updated successfully");

    // Convert and update local store
    const updatedResult = convertStoredNewsToAnalysisResult(response.data.data);

    analysisStore = analysisStore.map((item) =>
      item.id === id ? updatedResult : item
    );
    notifyListeners();

    console.log("✓ Local store updated");
    console.log("=== UPDATE NEWS END ===");

    return updatedResult;
  } catch (error) {
    console.log("=== UPDATE NEWS ERROR ===");
    if (isAxiosError(error)) {
      const axiosError = error as AxiosError;
      console.error("Error updating news:", {
        message: axiosError.message,
        code: axiosError.code,
        response: axiosError.response?.data,
        status: axiosError.response?.status,
        url: axiosError.config?.url,
        method: axiosError.config?.method,
      });
    } else {
      console.error("Error updating news:", error);
    }
    console.log("=== UPDATE NEWS ERROR END ===");
    throw error;
  }
};
