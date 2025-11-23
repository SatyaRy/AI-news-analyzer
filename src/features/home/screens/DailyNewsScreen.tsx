import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { AnalysisCard } from "~/src/features/home/components/AnalysisCard";
import { AnalysisDetailModal } from "~/src/features/home/components/AnalysisDetailModal";
import { ScreenContainer } from "~/src/components/layout/ScreenContainer";
import { EmptyState } from "~/src/components/layout/EmptyState";
import {
  AnalysisResult,
  fetchAllNews,
} from "~/src/services/news-service";
import { colors } from "~/src/theme";

type DailySection = {
  label: string;
  items: AnalysisResult[];
};

export const DailyNewsScreen: React.FC = () => {
  const [news, setNews] = useState<AnalysisResult[]>([]);
  const [selected, setSelected] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadNews = useCallback(async () => {
    try {
      setError(null);
      const data = await fetchAllNews();
      setNews(data);
    } catch (err) {
      console.error("DailyNewsScreen: Failed to load news", err);
      setError("Unable to load analyzed news right now.");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadNews();
  }, [loadNews]);

  const groupedNews = useMemo<DailySection[]>(() => {
    const groups: Record<string, AnalysisResult[]> = {};

    news.forEach((item) => {
      const dateKey = new Date(item.createdAt)
        .toISOString()
        .split("T")[0];
      if (!groups[dateKey]) {
        groups[dateKey] = [];
      }
      groups[dateKey].push(item);
    });

    return Object.entries(groups)
      .sort(
        ([a], [b]) =>
          new Date(b).getTime() - new Date(a).getTime()
      )
      .map(([dateKey, items]) => ({
        label: new Date(dateKey).toLocaleDateString("en-US", {
          weekday: "long",
          month: "short",
          day: "numeric",
        }),
        items: items.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime()
        ),
      }));
  }, [news]);

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>Daily Feed</Text>
          <Text style={styles.title}>Analyzed News</Text>
          <Text style={styles.subtitle}>
            Every article that has been processed and summarized.
          </Text>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{news.length}</Text>
        </View>
      </View>

      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.accentPrimary} />
          <Text style={styles.loadingText}>Fetching analyzed news...</Text>
        </View>
      ) : (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={() => {
                setIsRefreshing(true);
                loadNews();
              }}
              tintColor={colors.accentPrimary}
            />
          }
          showsVerticalScrollIndicator={false}
        >
          {groupedNews.length === 0 ? (
            <EmptyState
              icon="📰"
              message="No analyzed news yet"
              subtext="Articles you process will land here automatically."
            />
          ) : (
            groupedNews.map((section) => (
              <View key={section.label} style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>{section.label}</Text>
                  <Text style={styles.sectionCount}>
                    {section.items.length} item{section.items.length !== 1 ? "s" : ""}
                  </Text>
                </View>

                <View style={styles.sectionList}>
                  {section.items.map((item) => (
                    <View key={item.id} style={styles.cardWrapper}>
                      <AnalysisCard data={item} onPress={setSelected} />
                    </View>
                  ))}
                </View>
              </View>
            ))
          )}
        </ScrollView>
      )}

      <AnalysisDetailModal
        visible={!!selected}
        data={selected}
        onClose={() => setSelected(null)}
      />
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  eyebrow: {
    color: colors.textMuted,
    fontSize: 14,
    marginBottom: 4,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 24,
    fontWeight: "700",
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 14,
    marginTop: 4,
  },
  badge: {
    backgroundColor: colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  badgeText: {
    color: colors.textPrimary,
    fontWeight: "700",
    fontSize: 16,
  },
  errorBox: {
    backgroundColor: colors.danger + "22",
    borderColor: colors.danger,
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
  },
  errorText: {
    color: colors.danger,
    fontSize: 14,
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingTop: 30,
  },
  loadingText: {
    color: colors.textMuted,
    fontSize: 14,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 32,
    gap: 18,
  },
  section: {
    gap: 12,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: "700",
  },
  sectionCount: {
    color: colors.textSecondary,
    fontSize: 14,
  },
  sectionList: {
    gap: 14,
  },
  cardWrapper: {
    borderRadius: 12,
    overflow: "hidden",
  },
});
