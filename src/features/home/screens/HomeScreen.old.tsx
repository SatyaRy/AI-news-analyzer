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
} from "react-native";
import { AnalysisCard } from "~/src/features/home/components/AnalysisCard";
import {
  analyzeSourceLink,
  AnalysisResult,
  getRecentAnalyses,
  subscribeToAnalyses,
} from "~/src/services/news-service";
import { colors } from "~/src/theme";
import { ScreenContainer } from "~/src/components/layout/ScreenContainer";
import { AnalysisDetailModal } from "~/src/features/home/components/AnalysisDetailModal";

export const HomeScreen: React.FC = () => {
  const [link, setLink] = useState("");
  const [results, setResults] = useState<AnalysisResult[]>(() =>
    getRecentAnalyses()
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<AnalysisResult | null>(null);

  const isSubmitDisabled = useMemo(
    () => !link.trim() || isLoading,
    [isLoading, link]
  );

  useEffect(() => {
    const unsubscribe = subscribeToAnalyses(setResults);
    return unsubscribe;
  }, []);

  const handleAnalyze = useCallback(async () => {
    if (isSubmitDisabled) {
      return;
    }

    try {
      setError(null);
      setIsLoading(true);
      await analyzeSourceLink(link.trim());
      setLink("");
    } catch (err: any) {
      console.error(err);

      // Provide helpful error messages based on error type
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
        setError(
          "Unable to analyze that source. Using fallback data. Check console for details."
        );
      }
    } finally {
      setIsLoading(false);
    }
  }, [isSubmitDisabled, link]);

  return (
    <ScreenContainer>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.select({ ios: "padding", android: undefined })}
        keyboardVerticalOffset={80}
      >
        <Text style={styles.eyebrow}>Smart News Analysis</Text>
        <Text style={styles.title}>
          Drop a source link to get an instant briefing
        </Text>
        <Text style={styles.subtitle}>
          Paste any newsroom post, policy update, or threat intel link. We will
          mock the AI response while the real API gets wired up.
        </Text>

        <View style={styles.formCard}>
          <Text style={styles.inputLabel}>Source link</Text>
          <TextInput
            style={styles.input}
            placeholder="https://newsroom.practice.ai/announcement"
            placeholderTextColor={colors.textMuted}
            value={link}
            onChangeText={setLink}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
          />
          {error && <Text style={styles.error}>{error}</Text>}
          <Pressable
            onPress={handleAnalyze}
            style={[styles.button, isSubmitDisabled && styles.buttonDisabled]}
            disabled={isSubmitDisabled}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Analyze</Text>
            )}
          </Pressable>
        </View>

        <Text style={styles.listHeader}>Recent analyses</Text>
        <View style={styles.listContent}>
          {results.map((item) => (
            <View key={item.id} style={styles.listItem}>
              <AnalysisCard data={item} onPress={setSelected} />
            </View>
          ))}
        </View>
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
  listHeader: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 12,
  },
  listContent: {
    gap: 16,
    paddingBottom: 80,
  },
  listItem: {
    marginBottom: 0,
  },
});
