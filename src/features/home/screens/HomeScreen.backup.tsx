import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  ScrollView,
  RefreshControl,
  Alert,
} from "react-native";
import { AnalysisCard } from "~/src/features/home/components/AnalysisCard";
import {
  analyzeAndSaveNews,
  AnalysisResult,
  fetchAllNews,
  deleteNews,
} from "~/src/services/news-service";
import { colors } from "~/src/theme";
import { ScreenContainer } from "~/src/components/layout/ScreenContainer";
import { AnalysisDetailModal } from "~/src/features/home/components/AnalysisDetailModal";
import { LoadingAnimation } from "~/src/components/layout/LoadingAnimation";
import { EmptyState } from "~/src/components/layout/EmptyState";

export const HomeScreen: React.FC = () => {
  const [link, setLink] = useState("");
  const [results, setResults] = useState<AnalysisResult[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<AnalysisResult | null>(null);

  const isSubmitDisabled = useMemo(
    () => !link.trim() || isAnalyzing,
    [isAnalyzing, link]
  );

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

      console.log("HomeScreen: Starting analysis for URL:", link.trim());
      const { message } = await analyzeAndSaveNews(link.trim());
      successMessage = message;

      console.log("HomeScreen: Analysis complete, clearing input");
      setLink("");

      // Refresh the list
      console.log("HomeScreen: Refreshing news list");
      await loadNews();

      Alert.alert(
        "Success",
        successMessage ?? "News article analyzed successfully!"
      );
    } catch (err: any) {
      console.error("HomeScreen: Analysis error:", err); // Provide helpful error messages based on error type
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
  }, [isSubmitDisabled, link]);

  const handleDelete = useCallback(async (id: string) => {
    try {
      const { message } = await deleteNews(id);
      await loadNews();
      Alert.alert("Success", message ?? "News deleted successfully!");
    } catch (err) {
      console.error("Failed to delete news:", err);
      Alert.alert("Error", "Failed to delete news item");
      throw err;
    }
  }, []);

  const handleUpdate = useCallback((item: AnalysisResult) => {
    // Open detail modal for now
    setSelected(item);
    // TODO: Implement edit functionality
  }, []);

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
        >
          <Text style={styles.eyebrow}>Smart News Analysis</Text>
          <Text style={styles.title}>
            Drop a source link to get an instant briefing
          </Text>
          <Text style={styles.subtitle}>
            Paste any newsroom post, policy update, or financial news link. AI
            will analyze and save it to your collection.
          </Text>

          <View style={styles.formCard}>
            <Text style={styles.inputLabel}>Source link</Text>
            <TextInput
              style={styles.input}
              placeholder="https://finance.yahoo.com/news/article"
              placeholderTextColor={colors.textMuted}
              value={link}
              onChangeText={setLink}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
              editable={!isAnalyzing}
            />
            {error && <Text style={styles.error}>{error}</Text>}
            <Pressable
              onPress={handleAnalyze}
              style={[styles.button, isSubmitDisabled && styles.buttonDisabled]}
              disabled={isSubmitDisabled}
            >
              {isAnalyzing ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>Analyze & Save</Text>
              )}
            </Pressable>
          </View>

          {/* Analyzing Animation */}
          {isAnalyzing && (
            <View style={styles.analyzingContainer}>
              <LoadingAnimation message="AI is analyzing the article..." />
            </View>
          )}

          {/* List Header */}
          {!initialLoading && (
            <Text style={styles.listHeader}>
              {results.length > 0
                ? `Recent analyses (${results.length})`
                : "Your analyzed news"}
            </Text>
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
            <EmptyState
              icon="📰"
              message="No news analyzed yet"
              subtext="Paste a news article URL above and click 'Analyze & Save' to get started"
            />
          )}

          {/* News List */}
          {!initialLoading && results.length > 0 && (
            <View style={styles.listContent}>
              {results.map((item) => (
                <View key={item.id} style={styles.listItem}>
                  <AnalysisCard
                    data={item}
                    onPress={setSelected}
                    onDelete={handleDelete}
                    onUpdate={handleUpdate}
                  />
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      <AnalysisDetailModal
        visible={!!selected}
        data={selected}
        onClose={() => setSelected(null)}
      />
    </ScreenContainer>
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
  eyebrow: {
    color: colors.accentPrimary,
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 1,
    fontWeight: "700",
  },
  title: {
    color: colors.textPrimary,
    fontSize: 26,
    fontWeight: "700",
    marginTop: 6,
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 6,
    marginBottom: 20,
  },
  formCard: {
    backgroundColor: colors.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: 12,
    marginBottom: 24,
    shadowColor: "#CBD5F5",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 2,
  },
  inputLabel: {
    color: colors.textPrimary,
    fontWeight: "600",
    fontSize: 14,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: colors.textPrimary,
    fontSize: 16,
  },
  error: {
    color: colors.danger,
    fontSize: 12,
    lineHeight: 16,
  },
  button: {
    backgroundColor: colors.accentPrimary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: colors.background,
    fontSize: 16,
    fontWeight: "700",
  },
  analyzingContainer: {
    marginBottom: 24,
  },
  listHeader: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 12,
  },
  listContent: {
    gap: 16,
  },
  listItem: {
    marginBottom: 0,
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
});
