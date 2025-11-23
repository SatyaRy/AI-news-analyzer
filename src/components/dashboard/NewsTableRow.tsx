import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { AnalysisResult } from "~/src/services/news-service";
import { colors } from "~/src/theme";

type NewsTableRowProps = {
  data: AnalysisResult;
  onViewDetails: (item: AnalysisResult) => void;
  onDelete?: (id: string) => Promise<void>;
};

const statusColorMap = {
  success: colors.success,
  pending: colors.warning,
  failed: colors.danger,
};

const statusBgMap = {
  success: colors.success + "20",
  pending: colors.warning + "20",
  failed: colors.danger + "20",
};

export const NewsTableRow: React.FC<NewsTableRowProps> = ({
  data,
  onViewDetails,
  onDelete,
}) => {
  const status = data.status || "success";
  const analyzedDate = new Date(data.createdAt);
  const today = new Date();
  const isToday = analyzedDate.toDateString() === today.toDateString();

  return (
    <Pressable style={styles.row} onPress={() => onViewDetails(data)}>
      {/* Date */}
      <View style={styles.dateColumn}>
        <Text style={styles.dateText}>
          {analyzedDate.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          })}
        </Text>
        <Text style={styles.timeText}>
          {analyzedDate.toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </Text>
        {isToday && <View style={styles.todayBadge} />}
      </View>

      {/* Title & Source */}
      <View style={styles.titleColumn}>
        <Text style={styles.title} numberOfLines={2}>
          {data.title}
        </Text>
        <View style={styles.metaRow}>
          <Text style={styles.domain}>{data.domain}</Text>
          {data.article?.wordCount && (
            <Text style={styles.wordCount}>
              • {data.article.wordCount} words
            </Text>
          )}
        </View>
      </View>

      {/* Status */}
      <View style={styles.statusColumn}>
        <View
          style={[styles.statusBadge, { backgroundColor: statusBgMap[status] }]}
        >
          <Text style={[styles.statusText, { color: statusColorMap[status] }]}>
            {status}
          </Text>
        </View>
      </View>

      {/* Analyzed By */}
      <View style={styles.userColumn}>
        <View style={styles.userAvatar}>
          <Text style={styles.userInitials}>
            {data.analyzedBy?.[0]?.toUpperCase() || "AI"}
          </Text>
        </View>
        <Text style={styles.userName} numberOfLines={1}>
          {data.analyzedBy || "AI Agent"}
        </Text>
      </View>

      {/* Actions */}
      <View style={styles.actionsColumn}>
        <Pressable
          style={styles.actionButton}
          onPress={() => onViewDetails(data)}
        >
          <Text style={styles.actionIcon}>👁️</Text>
        </Pressable>
        {onDelete && (
          <Pressable
            style={[styles.actionButton, styles.deleteButton]}
            onPress={() => onDelete(data.id)}
          >
            <Text style={styles.actionIcon}>🗑️</Text>
          </Pressable>
        )}
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  dateColumn: {
    width: 70,
    marginRight: 16,
    position: "relative",
  },
  dateText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  timeText: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
  },
  todayBadge: {
    position: "absolute",
    top: 0,
    right: 0,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.accentPrimary,
  },
  titleColumn: {
    flex: 1,
    marginRight: 12,
  },
  title: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.textPrimary,
    marginBottom: 4,
    lineHeight: 18,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  domain: {
    fontSize: 12,
    color: colors.accentPrimary,
    fontWeight: "500",
  },
  wordCount: {
    fontSize: 11,
    color: colors.textMuted,
  },
  statusColumn: {
    marginRight: 12,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  userColumn: {
    alignItems: "center",
    marginRight: 12,
    width: 60,
  },
  userAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.accentPrimary + "20",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  userInitials: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.accentPrimary,
  },
  userName: {
    fontSize: 10,
    color: colors.textMuted,
    textAlign: "center",
  },
  actionsColumn: {
    flexDirection: "row",
    gap: 6,
  },
  actionButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },
  deleteButton: {
    backgroundColor: colors.danger + "10",
    borderColor: colors.danger + "30",
  },
  actionIcon: {
    fontSize: 14,
  },
});
