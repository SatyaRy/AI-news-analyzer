import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  Modal,
} from "react-native";
import { AnalysisCard } from "~/src/features/home/components/AnalysisCard";
import {
  analyzeAndSaveNews,
  AnalysisResult,
  fetchAllNews,
  deleteNews,
  updateNews,
  shareNewsToTelegram,
} from "~/src/services/news-service";
import { colors } from "~/src/theme";
import { ScreenContainer } from "~/src/components/layout/ScreenContainer";
import { AnalysisDetailModal } from "~/src/features/home/components/AnalysisDetailModal";
import { LoadingAnimation } from "~/src/components/layout/LoadingAnimation";
import { EmptyState } from "~/src/components/layout/EmptyState";

type InputSource = "url" | "text";
type CategoryKey = "all" | "tech" | "stock-market" | "commodities" | "crypto";

const CATEGORY_FILTERS: { key: CategoryKey; label: string; emoji: string }[] = [
  { key: "all", label: "All", emoji: "🌐" },
  { key: "tech", label: "Tech", emoji: "💻" },
  { key: "stock-market", label: "Stock Market", emoji: "📈" },
  { key: "commodities", label: "Commodities", emoji: "⛽️" },
  { key: "crypto", label: "Crypto", emoji: "🪙" },
];

const matchesCategory = (item: AnalysisResult, category: CategoryKey) => {
  if (category === "all") return true;

  const text = (
    item.title +
    " " +
    item.summary +
    " " +
    item.domain +
    " " +
    item.tags.join(" ")
  ).toLowerCase();

  switch (category) {
    case "tech":
      return /tech|ai|software|chip|semiconductor|cloud|saas|cyber|startup/.test(
        text
      );
    case "stock-market":
      return /stock|market|equity|ipo|shares|nasdaq|dow|index|earnings|portfolio|invest/.test(
        text
      );
    case "commodities":
      return /commodity|oil|gas|gold|copper|metal|wti|brent|corn|wheat/.test(
        text
      );
    case "crypto":
      return /crypto|bitcoin|btc|ethereum|eth|blockchain|token|defi|stablecoin/.test(
        text
      );
    default:
      return true;
  }
};

export const HomeScreen: React.FC = () => {
  const [inputSource, setInputSource] = useState<InputSource>("url");
  const [link, setLink] = useState("");
  const [textContent, setTextContent] = useState("");
  const [results, setResults] = useState<AnalysisResult[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<CategoryKey>("all");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<AnalysisResult | null>(null);
  const [editingItem, setEditingItem] = useState<AnalysisResult | null>(null);
  const [shareItem, setShareItem] = useState<AnalysisResult | null>(null);
  const [telegramId, setTelegramId] = useState("");
  const [isSharing, setIsSharing] = useState(false);
  const activeCategoryLabel =
    CATEGORY_FILTERS.find((item) => item.key === selectedCategory)?.label ??
    "All";
  const filteredResults = useMemo(
    () => results.filter((item) => matchesCategory(item, selectedCategory)),
    [results, selectedCategory]
  );

  const isSubmitDisabled =
    inputSource === "url"
      ? !link.trim() || isAnalyzing
      : !textContent.trim() || isAnalyzing;

  // Initial load of news from database
  useEffect(() => {
    loadNews();
  }, []);

  const loadNews = async () => {
    try {
      console.log("HomeScreen: Loading news from database...");
      const news = await fetchAllNews();
      console.log("HomeScreen: Received news items:", news.length);
      setResults(news);

      if (news.length === 0) {
        console.log("HomeScreen: No news found in database");
      }
    } catch (err) {
      console.error("HomeScreen: Failed to load news:", err);
      setError("Failed to load news from database");
    } finally {
      setInitialLoading(false);
    }
  };

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await loadNews();
    setIsRefreshing(false);
  }, []);

  const handleAnalyze = useCallback(async () => {
    if (isSubmitDisabled) {
      return;
    }

    try {
      setError(null);
      setIsAnalyzing(true);
      let successMessage: string | undefined;

      if (inputSource === "url") {
        console.log("HomeScreen: Starting analysis for URL:", link.trim());
        const { message } = await analyzeAndSaveNews(link.trim());
        successMessage = message;
        setLink("");
      } else {
        // For text input, we'll need to create a temporary URL or handle differently
        console.log("HomeScreen: Analyzing text content");
        Alert.alert(
          "Note",
          "Text analysis is not yet implemented. Please use URL for now."
        );
        setIsAnalyzing(false);
        return;
      }

      console.log("HomeScreen: Analysis complete, refreshing list");
      await loadNews();

      Alert.alert(
        "Success",
        successMessage ?? "News article analyzed successfully!"
      );
    } catch (err: any) {
      console.error("HomeScreen: Analysis error:", err);
      if (
        err?.code === "ERR_NETWORK" ||
        err?.message?.includes("Network Error")
      ) {
        setError(
          "Cannot connect to API server. Make sure:\n" +
            "1. Your API server is running on port 3000\n" +
            "2. Check console for detailed network instructions"
        );
      } else if (
        err?.code === "ETIMEDOUT" ||
        err?.message?.includes("timeout")
      ) {
        setError(
          "Request timed out. The API server may be slow or unresponsive."
        );
      } else if (err?.response?.status === 404) {
        setError(
          "API endpoint not found. Check your API server configuration."
        );
      } else if (err?.response?.status >= 500) {
        setError("API server error. Please try again later.");
      } else {
        setError("Unable to analyze that source. Check console for details.");
      }
    } finally {
      setIsAnalyzing(false);
    }
  }, [isSubmitDisabled, link, inputSource]);

  const handleDelete = useCallback(async (id: string) => {
    try {
      console.log("HomeScreen: Deleting news ID:", id);
      const { message } = await deleteNews(id);

      // Update local state immediately for better UX
      setResults((prev) => prev.filter((item) => item.id !== id));

      Alert.alert(
        "✅ Success",
        message ?? "News article has been deleted successfully!",
        [{ text: "OK", style: "default" }]
      );
    } catch (err) {
      console.error("HomeScreen: Failed to delete news:", err);
      Alert.alert("❌ Error", "Failed to delete news item. Please try again.", [
        { text: "OK", style: "default" },
      ]);
      // Reload to ensure consistency
      await loadNews();
    }
  }, []);
  const handleUpdate = useCallback((item: AnalysisResult) => {
    setEditingItem(item);
  }, []);

  const handleShare = useCallback((item: AnalysisResult) => {
    setShareItem(item);
    setTelegramId("");
  }, []);

  const handleSaveUpdate = useCallback(
    async (updatedData: Partial<AnalysisResult>) => {
      if (!editingItem) return;

      try {
        console.log("HomeScreen: Updating news ID:", editingItem.id);

        // Map AnalysisResult fields to StoredNewsItem fields
        const updates: any = {};
        if (updatedData.title) updates.analysisTitle = updatedData.title;
        if (updatedData.summary) updates.summaryKH = updatedData.summary;
        if (updatedData.imageUrl) updates.imageURL = updatedData.imageUrl;

        const updated = await updateNews(editingItem.id, updates);

        // Update local state
        setResults((prev) =>
          prev.map((item) => (item.id === editingItem.id ? updated : item))
        );

        setEditingItem(null);

        // Show success alert
        Alert.alert(
          "✅ Success",
          "News article has been updated successfully!",
          [{ text: "OK", style: "default" }]
        );
      } catch (err) {
        console.error("HomeScreen: Failed to update news:", err);
        Alert.alert(
          "❌ Error",
          "Failed to update news item. Please try again.",
          [{ text: "OK", style: "default" }]
        );
      }
    },
    [editingItem]
  );

  return (
    <ScreenContainer>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.select({ ios: "padding", android: undefined })}
        keyboardVerticalOffset={80}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor={colors.accentPrimary}
            />
          }
          showsVerticalScrollIndicator={false}
        >
          {/* Header Section */}
          <View style={styles.headerSection}>
            <Text style={styles.eyebrow}>📰 Smart News Analysis</Text>
            <Text style={styles.title}>Analyze Financial News Instantly</Text>
            <Text style={styles.subtitle}>
              Get AI-powered insights from news articles and policy updates
            </Text>
          </View>

          {/* Input Source Selection */}
          <View style={styles.sourceSelector}>
            <Text style={styles.sourceSelectorLabel}>Input Source</Text>
            <View style={styles.sourceTabs}>
              <Pressable
                style={[
                  styles.sourceTab,
                  inputSource === "url" && styles.sourceTabActive,
                ]}
                onPress={() => setInputSource("url")}
                disabled={isAnalyzing}
              >
                <Text
                  style={[
                    styles.sourceTabIcon,
                    inputSource === "url" && styles.sourceTabIconActive,
                  ]}
                >
                  🔗
                </Text>
                <Text
                  style={[
                    styles.sourceTabText,
                    inputSource === "url" && styles.sourceTabTextActive,
                  ]}
                >
                  URL
                </Text>
              </Pressable>

              <Pressable
                style={[
                  styles.sourceTab,
                  inputSource === "text" && styles.sourceTabActive,
                ]}
                onPress={() => setInputSource("text")}
                disabled={isAnalyzing}
              >
                <Text
                  style={[
                    styles.sourceTabIcon,
                    inputSource === "text" && styles.sourceTabIconActive,
                  ]}
                >
                  📝
                </Text>
                <Text
                  style={[
                    styles.sourceTabText,
                    inputSource === "text" && styles.sourceTabTextActive,
                  ]}
                >
                  Text
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Input Card */}
          <View style={styles.formCard}>
            {inputSource === "url" ? (
              <>
                <Text style={styles.inputLabel}>
                  Article URL <Text style={styles.required}>*</Text>
                </Text>
                <TextInput
                  style={styles.input}
                  placeholder="https://finance.yahoo.com/news/..."
                  placeholderTextColor={colors.textMuted}
                  value={link}
                  onChangeText={setLink}
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="url"
                  editable={!isAnalyzing}
                  returnKeyType="done"
                  onSubmitEditing={handleAnalyze}
                />
                <Text style={styles.inputHint}>
                  💡 Paste any news article link to analyze
                </Text>
              </>
            ) : (
              <>
                <Text style={styles.inputLabel}>
                  Article Text <Text style={styles.required}>*</Text>
                </Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Paste or type the news article content here..."
                  placeholderTextColor={colors.textMuted}
                  value={textContent}
                  onChangeText={setTextContent}
                  multiline
                  numberOfLines={6}
                  textAlignVertical="top"
                  editable={!isAnalyzing}
                />
                <Text style={styles.inputHint}>
                  💡 Coming soon: Direct text analysis
                </Text>
              </>
            )}

            {error && (
              <View style={styles.errorContainer}>
                <Text style={styles.errorIcon}>⚠️</Text>
                <Text style={styles.error}>{error}</Text>
              </View>
            )}

            <Pressable
              onPress={handleAnalyze}
              style={[styles.button, isSubmitDisabled && styles.buttonDisabled]}
              disabled={isSubmitDisabled}
            >
              {isAnalyzing ? (
                <View style={styles.buttonContent}>
                  <ActivityIndicator color="#fff" size="small" />
                  <Text style={styles.buttonText}>Analyzing...</Text>
                </View>
              ) : (
                <View style={styles.buttonContent}>
                  <Text style={styles.buttonIcon}>🤖</Text>
                  <Text style={styles.buttonText}>Analyze & Save</Text>
                </View>
              )}
            </Pressable>
          </View>

          {/* Analyzing Animation */}
          {isAnalyzing && (
            <View style={styles.analyzingContainer}>
              <LoadingAnimation message="AI is analyzing the article..." />
            </View>
          )}

          {/* Results Section */}
          <View style={styles.resultsSection}>
            {/* Section Header */}
            {!initialLoading && (
              <View style={styles.resultHeader}>
                <View>
                  <Text style={styles.resultHeaderTitle}>
                    {results.length > 0
                      ? "Recent Analyses"
                      : "Your Analyzed News"}
                  </Text>
                  {results.length > 0 && selectedCategory !== "all" && (
                    <Text style={styles.resultHeaderSubtitle}>
                      Showing {filteredResults.length} in {activeCategoryLabel}
                    </Text>
                  )}
                </View>
                {results.length > 0 && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>
                      {filteredResults.length}
                      {selectedCategory !== "all"
                        ? `/${results.length}`
                        : ""}
                    </Text>
                  </View>
                )}
              </View>
            )}

            {/* Category Filters */}
            {!initialLoading && results.length > 0 && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.categoryScroll}
                contentContainerStyle={styles.categoryContent}
              >
                {CATEGORY_FILTERS.map((category) => {
                  const isActive = selectedCategory === category.key;
                  return (
                    <Pressable
                      key={category.key}
                      style={[
                        styles.categoryChip,
                        isActive && styles.categoryChipActive,
                      ]}
                      onPress={() => setSelectedCategory(category.key)}
                    >
                      <Text
                        style={[
                          styles.categoryChipText,
                          isActive && styles.categoryChipTextActive,
                        ]}
                      >
                        {category.emoji} {category.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            )}

            {/* Loading State */}
            {initialLoading && (
              <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color={colors.accentPrimary} />
                <Text style={styles.loadingText}>Loading news...</Text>
              </View>
            )}

            {/* Empty State */}
            {!initialLoading && results.length === 0 && !isAnalyzing && (
              <View style={styles.emptyStateContainer}>
                <EmptyState
                  icon="📊"
                  message="No news analyzed yet"
                  subtext="Start by pasting a news article URL above"
                />
              </View>
            )}

            {/* Filtered Empty State */}
            {!initialLoading &&
              results.length > 0 &&
              filteredResults.length === 0 && (
                <View style={styles.emptyStateContainer}>
                  <EmptyState
                    icon="🗂️"
                    message="No matches in this category"
                    subtext={`Try a different category or switch back to All.`}
                  />
                </View>
              )}

            {/* News List */}
            {!initialLoading && filteredResults.length > 0 && (
              <View style={styles.listContent}>
                {filteredResults.map((item, index) => (
                  <View
                    key={item.id}
                    style={[
                      styles.listItem,
                      index === filteredResults.length - 1 &&
                        styles.listItemLast,
                    ]}
                  >
                    <AnalysisCard
                      data={item}
                      onPress={setSelected}
                      onDelete={handleDelete}
                      onUpdate={handleUpdate}
                      onShare={handleShare}
                    />
                  </View>
                ))}
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Detail Modal */}
      <AnalysisDetailModal
        visible={!!selected}
        data={selected}
        onClose={() => setSelected(null)}
      />

      {/* Edit Modal */}
      {editingItem && (
        <EditNewsModal
          visible={true}
          item={editingItem}
          onClose={() => setEditingItem(null)}
          onSave={handleSaveUpdate}
        />
      )}

      {shareItem && (
        <ShareNewsModal
          visible={true}
          item={shareItem}
          telegramId={telegramId}
          onChangeTelegramId={setTelegramId}
          onClose={() => {
            if (!isSharing) {
              setShareItem(null);
              setTelegramId("");
            }
          }}
          onShare={async () => {
            if (!shareItem) return;
            const trimmedId = telegramId.trim();
            if (!trimmedId) {
              Alert.alert("Telegram ID required", "Please enter a Telegram chat ID.");
              return;
            }
            try {
              setIsSharing(true);
              const { message } = await shareNewsToTelegram(shareItem.id, {
                telegramId: trimmedId,
              });
              Alert.alert(
                "✅ Shared",
                message || "News has been sent to Telegram successfully."
              );
              setShareItem(null);
              setTelegramId("");
            } catch (err) {
              console.error("HomeScreen: Failed to share news:", err);
              Alert.alert(
                "❌ Error",
                "Failed to send news to Telegram. Please try again."
              );
            } finally {
              setIsSharing(false);
            }
          }}
          isSharing={isSharing}
        />
      )}
    </ScreenContainer>
  );
};

// Edit Modal Component
const EditNewsModal: React.FC<{
  visible: boolean;
  item: AnalysisResult;
  onClose: () => void;
  onSave: (data: Partial<AnalysisResult>) => void;
}> = ({ visible, item, onClose, onSave }) => {
  const [title, setTitle] = useState(item.title);
  const [summary, setSummary] = useState(item.summary);
  const [imageUrl, setImageUrl] = useState(item.imageUrl);

  const handleSave = () => {
    onSave({ title, summary, imageUrl });
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Edit News</Text>
          <Pressable onPress={onClose} style={styles.modalCloseButton}>
            <Text style={styles.modalCloseText}>✕</Text>
          </Pressable>
        </View>

        <ScrollView style={styles.modalContent}>
          <View style={styles.modalField}>
            <Text style={styles.modalLabel}>Title</Text>
            <TextInput
              style={styles.modalInput}
              value={title}
              onChangeText={setTitle}
              placeholder="Article title"
              placeholderTextColor={colors.textMuted}
            />
          </View>

          <View style={styles.modalField}>
            <Text style={styles.modalLabel}>Summary</Text>
            <TextInput
              style={[styles.modalInput, styles.modalTextArea]}
              value={summary}
              onChangeText={setSummary}
              placeholder="Article summary"
              placeholderTextColor={colors.textMuted}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
            />
          </View>

          <View style={styles.modalField}>
            <Text style={styles.modalLabel}>Image URL</Text>
            <TextInput
              style={styles.modalInput}
              value={imageUrl}
              onChangeText={setImageUrl}
              placeholder="https://..."
              placeholderTextColor={colors.textMuted}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
            />
          </View>
        </ScrollView>

        <View style={styles.modalFooter}>
          <Pressable
            onPress={onClose}
            style={[styles.modalButton, styles.modalButtonSecondary]}
          >
            <Text style={styles.modalButtonTextSecondary}>Cancel</Text>
          </Pressable>
          <Pressable onPress={handleSave} style={styles.modalButton}>
            <Text style={styles.modalButtonText}>Save Changes</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
};

const ShareNewsModal: React.FC<{
  visible: boolean;
  item: AnalysisResult;
  telegramId: string;
  onChangeTelegramId: (value: string) => void;
  onClose: () => void;
  onShare: () => void;
  isSharing: boolean;
}> = ({
  visible,
  item,
  telegramId,
  onChangeTelegramId,
  onClose,
  onShare,
  isSharing,
}) => {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Share to Telegram</Text>
          <Pressable onPress={onClose} style={styles.modalCloseButton}>
            <Text style={styles.modalCloseText}>✕</Text>
          </Pressable>
        </View>

        <ScrollView style={styles.modalContent}>
          <Text style={styles.modalLabel}>Article</Text>
          <Text style={styles.shareItemTitle}>{item.title}</Text>

          <View style={styles.modalField}>
            <Text style={styles.modalLabel}>Telegram Chat ID</Text>
            <TextInput
              style={styles.modalInput}
              value={telegramId}
              onChangeText={onChangeTelegramId}
              placeholder="e.g. -5010047498"
              placeholderTextColor={colors.textMuted}
              autoCapitalize="none"
              keyboardType="default"
            />
          </View>
        </ScrollView>

        <View style={styles.modalFooter}>
          <Pressable
            style={[styles.saveButton, isSharing && styles.saveButtonDisabled]}
            onPress={onShare}
            disabled={isSharing}
          >
            <Text style={styles.saveButtonText}>
              {isSharing ? "Sending..." : "Send to Telegram"}
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    width: "100%",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  headerSection: {
    marginBottom: 24,
  },
  eyebrow: {
    color: colors.accentPrimary,
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 8,
    lineHeight: 34,
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 15,
    lineHeight: 22,
  },
  sourceSelector: {
    marginBottom: 16,
  },
  sourceSelectorLabel: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
  },
  sourceTabs: {
    flexDirection: "row",
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 4,
    gap: 4,
  },
  sourceTab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    gap: 8,
  },
  sourceTabActive: {
    backgroundColor: colors.card,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  sourceTabIcon: {
    fontSize: 18,
  },
  sourceTabIconActive: {
    fontSize: 18,
  },
  sourceTabText: {
    color: colors.textMuted,
    fontSize: 15,
    fontWeight: "600",
  },
  sourceTabTextActive: {
    color: colors.textPrimary,
  },
  formCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 20,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  inputLabel: {
    color: colors.textPrimary,
    fontWeight: "600",
    fontSize: 14,
    marginBottom: 8,
  },
  required: {
    color: colors.danger,
  },
  input: {
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: colors.textPrimary,
    fontSize: 15,
    backgroundColor: colors.background,
  },
  textArea: {
    minHeight: 120,
    paddingTop: 14,
  },
  inputHint: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 8,
  },
  errorContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: colors.danger + "10",
    borderRadius: 8,
    padding: 12,
    gap: 8,
    marginTop: 12,
  },
  errorIcon: {
    fontSize: 16,
  },
  error: {
    flex: 1,
    color: colors.danger,
    fontSize: 13,
    lineHeight: 18,
  },
  button: {
    backgroundColor: colors.accentPrimary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 16,
    shadowColor: colors.accentPrimary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonDisabled: {
    opacity: 0.5,
    shadowOpacity: 0.1,
  },
  buttonContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  buttonIcon: {
    fontSize: 18,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  analyzingContainer: {
    marginBottom: 32,
  },
  resultsSection: {
    flex: 1,
  },
  resultHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    gap: 10,
  },
  resultHeaderTitle: {
    color: colors.textPrimary,
    fontSize: 20,
    fontWeight: "700",
  },
  resultHeaderSubtitle: {
    color: colors.textSecondary,
    fontSize: 13,
    marginTop: 4,
  },
  categoryScroll: {
    marginTop: -4,
    marginBottom: 12,
  },
  categoryContent: {
    gap: 8,
    paddingVertical: 4,
  },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  categoryChipActive: {
    backgroundColor: colors.accentPrimary + "15",
    borderColor: colors.accentPrimary,
  },
  categoryChipText: {
    color: colors.textSecondary,
    fontWeight: "600",
  },
  categoryChipTextActive: {
    color: colors.accentPrimary,
  },
  badge: {
    backgroundColor: colors.accentPrimary,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
  centerContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    gap: 12,
  },
  loadingText: {
    color: colors.textMuted,
    fontSize: 14,
  },
  emptyStateContainer: {
    marginTop: 20,
  },
  listContent: {
    gap: 16,
  },
  listItem: {
    marginBottom: 0,
  },
  listItemLast: {
    marginBottom: 0,
  },
  // Modal Styles
  modalContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.card,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  modalCloseButton: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    backgroundColor: colors.surface,
  },
  modalCloseText: {
    fontSize: 20,
    color: colors.textSecondary,
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  modalField: {
    marginBottom: 20,
  },
  modalLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.textPrimary,
    marginBottom: 8,
  },
  modalInput: {
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: colors.textPrimary,
    backgroundColor: colors.card,
  },
  modalTextArea: {
    minHeight: 120,
    paddingTop: 14,
    textAlignVertical: "top",
  },
  modalFooter: {
    flexDirection: "row",
    padding: 20,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.card,
  },
  modalButton: {
    flex: 1,
    backgroundColor: colors.accentPrimary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  modalButtonSecondary: {
    backgroundColor: colors.surface,
  },
  modalButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  modalButtonTextSecondary: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: "700",
  },
  shareItemTitle: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 16,
  },
  saveButton: {
    flex: 1,
    backgroundColor: colors.accentPrimary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: colors.card,
    fontWeight: "700",
    fontSize: 16,
  },
});
