import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Alert,
} from "react-native";
import { colors } from "~/src/theme/colors";
import { spacing } from "~/src/theme/spacing";
import type { AnalysisResult } from "~/src/services/news-service";
import { fetchAllNews, deleteNews } from "~/src/services/news-service";
import { StatisticsCard } from "~/src/components/dashboard/StatisticsCard";
import { DailyNewsChart } from "~/src/components/dashboard/DailyNewsChart";
import { NewsTableRow } from "~/src/components/dashboard/NewsTableRow";
import { EmptyState } from "~/src/components/layout/EmptyState";
import { AnalysisDetailModal } from "~/src/features/home/components/AnalysisDetailModal";

export const AdminDashboard = () => {
  const [newsData, setNewsData] = useState<AnalysisResult[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedNews, setSelectedNews] = useState<AnalysisResult | null>(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      console.log("AdminDashboard: Loading news data...");
      const news = await fetchAllNews();
      console.log("AdminDashboard: Loaded", news.length, "news items");
      setNewsData(news);
    } catch (error) {
      console.error("AdminDashboard: Error loading data:", error);
      Alert.alert("Error", "Failed to load dashboard data");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const handleRefresh = useCallback(() => {
    setIsRefreshing(true);
    loadDashboardData();
  }, []);

  const handleDelete = useCallback(async (id: string) => {
    Alert.alert(
      "Delete News",
      "Are you sure you want to delete this news item?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              console.log("AdminDashboard: Deleting news ID:", id);
              const { message } = await deleteNews(id);
              setNewsData((prev) => prev.filter((item) => item.id !== id));
              Alert.alert("Success", message ?? "News deleted successfully");
            } catch (error) {
              console.error("AdminDashboard: Delete error:", error);
              Alert.alert("Error", "Failed to delete news");
            }
          },
        },
      ]
    );
  }, []);

  const handleView = useCallback((news: AnalysisResult) => {
    setSelectedNews(news);
  }, []);

  // Calculate statistics
  const statistics = {
    total: newsData.length,
    success: newsData.filter((item) => item.status === "success").length,
    pending: newsData.filter((item) => item.status === "pending").length,
    failed: newsData.filter((item) => item.status === "failed").length,
    today: newsData.filter((item) => {
      const today = new Date();
      const itemDate = new Date(item.createdAt);
      return itemDate.toDateString() === today.toDateString();
    }).length,
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading dashboard...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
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
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>📰 News Analytics Dashboard</Text>
          <Text style={styles.headerSubtitle}>
            Monitor and manage analyzed news
          </Text>
        </View>

        {/* Statistics Cards */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.statsContainer}
          contentContainerStyle={styles.statsContent}
        >
          <StatisticsCard
            title="Total News"
            value={statistics.total}
            icon="📊"
            color={colors.accentPrimary}
            subtitle="All time"
          />
          <StatisticsCard
            title="Success"
            value={statistics.success}
            icon="✅"
            color={colors.success}
            subtitle="Analyzed successfully"
          />
          <StatisticsCard
            title="Pending"
            value={statistics.pending}
            icon="⏳"
            color={colors.warning}
            subtitle="In progress"
          />
          <StatisticsCard
            title="Failed"
            value={statistics.failed}
            icon="❌"
            color={colors.danger}
            subtitle="Analysis failed"
          />
          <StatisticsCard
            title="Today"
            value={statistics.today}
            icon="📅"
            color={colors.accentSecondary}
            subtitle="Analyzed today"
          />
        </ScrollView>

        {/* Daily Chart */}
        {newsData.length > 0 && <DailyNewsChart data={newsData} />}

        {/* News Table */}
        <View style={styles.tableContainer}>
          <View style={styles.tableHeader}>
            <Text style={styles.tableTitle}>Recent News Analysis</Text>
            <Text style={styles.tableCount}>{newsData.length} items</Text>
          </View>

          {newsData.length === 0 ? (
            <EmptyState
              icon="📰"
              message="No News Yet"
              subtext="Analyzed news will appear here"
            />
          ) : (
            <View style={styles.table}>
              {/* Table Header Row */}
              <View style={styles.tableHeaderRow}>
                <Text style={[styles.tableHeaderCell, { width: 70 }]}>
                  Date
                </Text>
                <Text style={[styles.tableHeaderCell, { flex: 1 }]}>Title</Text>
                <Text style={[styles.tableHeaderCell, { width: 80 }]}>
                  Status
                </Text>
                <Text style={[styles.tableHeaderCell, { width: 60 }]}>
                  User
                </Text>
                <Text style={[styles.tableHeaderCell, { width: 80 }]}>
                  Actions
                </Text>
              </View>

              {/* Table Rows */}
              {newsData.map((news) => (
                <NewsTableRow
                  key={news.id}
                  data={news}
                  onViewDetails={handleView}
                  onDelete={handleDelete}
                />
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Detail Modal */}
      {selectedNews && (
        <AnalysisDetailModal
          visible={true}
          data={selectedNews}
          onClose={() => setSelectedNews(null)}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.background,
  },
  loadingText: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.md,
  },
  header: {
    marginBottom: spacing.lg,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  headerSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  statsContainer: {
    marginBottom: spacing.lg,
  },
  statsContent: {
    paddingRight: spacing.md,
  },
  tableContainer: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: spacing.md,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  tableHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  tableTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  tableCount: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  table: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  tableHeaderRow: {
    flexDirection: "row",
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
    backgroundColor: colors.surface,
    borderBottomWidth: 2,
    borderBottomColor: colors.border,
  },
  tableHeaderCell: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
});
