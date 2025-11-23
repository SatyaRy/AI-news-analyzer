import React, { useState } from "react";
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { AnalysisResult } from "~/src/services/news-service";
import { colors } from "~/src/theme";

type AnalysisCardProps = {
  data: AnalysisResult;
  onPress?: (item: AnalysisResult) => void;
  onDelete?: (id: string) => Promise<void>;
  onUpdate?: (item: AnalysisResult) => void;
  onShare?: (item: AnalysisResult) => void;
};

const sentimentColorMap: Record<AnalysisResult["sentiment"], string> = {
  positive: colors.success,
  neutral: colors.warning,
  negative: colors.danger,
};

export const AnalysisCard: React.FC<AnalysisCardProps> = ({
  data,
  onPress,
  onDelete,
  onUpdate,
  onShare,
}) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const [isConfirmVisible, setIsConfirmVisible] = useState(false);

  const performDelete = async () => {
    if (!onDelete) {
      return;
    }
    setIsDeleting(true);
    try {
      await onDelete(data.id);
    } catch (error) {
      console.error("Delete failed:", error);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDelete = () => {
    setIsConfirmVisible(true);
  };

  return (
    <View style={styles.card}>
      {isDeleting && (
        <View style={styles.deletingOverlay}>
          <ActivityIndicator size="large" color={colors.accentPrimary} />
          <Text style={styles.deletingText}>Deleting...</Text>
        </View>
      )}

      {/* Make the card content pressable, not the whole card */}
      <Pressable onPress={() => onPress?.(data)} style={styles.cardContent}>
        <Image source={{ uri: data.imageUrl }} style={styles.image} />

        <View style={styles.header}>
          <View>
            <Text style={styles.domain}>{data.domain}</Text>
            <Text style={styles.date}>
              {new Date(data.createdAt).toLocaleString()}
            </Text>
          </View>
          <View
            style={[
              styles.pill,
              { backgroundColor: sentimentColorMap[data.sentiment] },
            ]}
          >
            <Text style={styles.pillText}>{data.sentiment}</Text>
          </View>
        </View>

        <Text style={styles.title}>{data.title}</Text>
        <Text style={styles.summary} numberOfLines={3}>
          {data.summary}
        </Text>

        <View style={styles.metaRow}>
          <Text style={styles.metaText}>
            Confidence {(data.confidence * 100).toFixed(0)}%
          </Text>
          <Text style={styles.metaText}>Risk {data.riskScore}/100</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.highlightList}>
          {data.highlights.slice(0, 2).map((item, index) => (
            <View key={index} style={styles.highlightRow}>
              <View style={styles.bullet} />
              <Text style={styles.highlightText} numberOfLines={1}>
                {item}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.tagRow}>
          {data.tags.map((tag) => (
            <Text key={tag} style={styles.tag}>
              #{tag}
            </Text>
          ))}
        </View>
      </Pressable>

      {/* Action Buttons - Outside the card content pressable */}
      <View style={styles.actionButtons}>
        {onShare && (
          <Pressable
            style={[styles.actionButton, styles.shareButton]}
            onPress={(e) => {
              e.stopPropagation();
              onShare(data);
            }}
            hitSlop={10}
          >
            <Text style={styles.actionButtonText}>📤</Text>
          </Pressable>
        )}
        {onUpdate && (
          <Pressable
            style={styles.actionButton}
            onPress={(e) => {
              e.stopPropagation();
              console.log("Edit button pressed");
              onUpdate(data);
            }}
            hitSlop={10}
          >
            <Text style={styles.actionButtonText}>✏️</Text>
          </Pressable>
        )}
        {onDelete && (
          <Pressable
            style={[styles.actionButton, styles.deleteButton]}
            onPress={(e) => {
              e.stopPropagation();
              handleDelete();
            }}
            disabled={isDeleting}
            hitSlop={10}
          >
            <Text style={styles.actionButtonText}>🗑️</Text>
          </Pressable>
        )}
      </View>

      {onDelete && (
        <Modal
          visible={isConfirmVisible}
          animationType="fade"
          transparent
          onRequestClose={() => {
            if (!isDeleting) {
              setIsConfirmVisible(false);
            }
          }}
        >
          <View style={styles.modalBackdrop}>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>Delete News</Text>
              <Text style={styles.modalMessage}>
                Are you sure you want to delete this article?
              </Text>
              <Text style={styles.modalId}>ID: {data.id}</Text>

              <View style={styles.modalActions}>
                <Pressable
                  style={[styles.modalButton, styles.modalCancel]}
                  onPress={() => setIsConfirmVisible(false)}
                  disabled={isDeleting}
                >
                  <Text style={styles.modalCancelText}>Cancel</Text>
                </Pressable>
                <Pressable
                  style={[styles.modalButton, styles.modalDelete]}
                  onPress={async () => {
                    setIsConfirmVisible(false);
                    await performDelete();
                  }}
                  disabled={isDeleting}
                >
                  <Text style={styles.modalDeleteText}>Delete</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: 12,
    shadowColor: "#CBD5F5",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 3,
  },
  cardContent: {
    gap: 12,
  },
  image: {
    width: "100%",
    height: 160,
    borderRadius: 12,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  domain: {
    color: colors.textPrimary,
    fontWeight: "700",
    textTransform: "lowercase",
  },
  date: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 4,
  },
  pill: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  pillText: {
    color: colors.background,
    textTransform: "capitalize",
    fontWeight: "700",
    fontSize: 12,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: "700",
    lineHeight: 22,
  },
  summary: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  metaText: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: "600",
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  highlightList: {
    gap: 8,
  },
  highlightRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  bullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.accentPrimary,
    marginTop: 6,
  },
  highlightText: {
    color: colors.textSecondary,
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
  },
  tagRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  tag: {
    color: colors.accentSecondary,
    fontWeight: "600",
    fontSize: 12,
    textTransform: "lowercase",
  },
  deletingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
    gap: 12,
  },
  deletingText: {
    color: colors.textPrimary,
    fontWeight: "600",
    fontSize: 16,
  },
  actionButtons: {
    position: "absolute",
    top: 8,
    right: 8,
    flexDirection: "row",
    gap: 8,
    zIndex: 100,
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.98)",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.1)",
  },
  deleteButton: {
    backgroundColor: colors.danger + "20",
    borderColor: colors.danger + "40",
  },
  actionButtonText: {
    fontSize: 18,
  },
  shareButton: {
    backgroundColor: colors.card,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  modalCard: {
    width: "100%",
    borderRadius: 18,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 20,
    gap: 10,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  modalMessage: {
    color: colors.textSecondary,
    fontSize: 14,
  },
  modalId: {
    color: colors.textMuted,
    fontSize: 12,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
    marginTop: 8,
  },
  modalButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  modalCancel: {
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalDelete: {
    backgroundColor: colors.danger,
  },
  modalCancelText: {
    color: colors.textPrimary,
    fontWeight: "600",
  },
  modalDeleteText: {
    color: colors.card,
    fontWeight: "700",
  },
});
