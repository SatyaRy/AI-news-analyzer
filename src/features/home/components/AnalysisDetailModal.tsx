import React from "react";
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { AnalysisResult } from "~/src/services/news-service";
import { colors } from "~/src/theme";

type Props = {
  visible: boolean;
  data: AnalysisResult | null;
  onClose: () => void;
};

export const AnalysisDetailModal: React.FC<Props> = ({
  visible,
  data,
  onClose,
}) => {
  if (!data) {
    return null;
  }

  return (
    <Modal
      animationType="slide"
      visible={visible}
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.content}>
          <ScrollView contentContainerStyle={styles.scrollContent}>
            <Image source={{ uri: data.imageUrl }} style={styles.heroImage} />
            <Text style={styles.domain}>{data.domain}</Text>
            <Text style={styles.title}>{data.title}</Text>

            {/* Original Article Info */}
            {data.article && (
              <View style={styles.articleInfo}>
                {data.article.byline && (
                  <Text style={styles.byline}>By {data.article.byline}</Text>
                )}
                <View style={styles.metaInfo}>
                  {data.article.siteName && (
                    <Text style={styles.metaInfoText}>
                      {data.article.siteName}
                    </Text>
                  )}
                  {data.article.wordCount && (
                    <Text style={styles.metaInfoText}>
                      • {data.article.wordCount} words
                    </Text>
                  )}
                </View>
                {data.article.excerpt && (
                  <Text style={styles.excerpt}>{data.article.excerpt}</Text>
                )}
              </View>
            )}

            <View style={styles.divider} />

            {/* AI Analysis Summary */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>AI Analysis</Text>
              <Text style={styles.summary}>{data.summary}</Text>
            </View>

            {/* Khmer Summary - Only show if different from English */}
            {data.summaryKH && data.summaryKH !== data.summary && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>ការវិភាគជាភាសាខ្មែរ</Text>
                <Text style={styles.summaryKH}>{data.summaryKH}</Text>
              </View>
            )}

            <View style={styles.metaRow}>
              <Text style={styles.metaText}>
                Confidence {(data.confidence * 100).toFixed(0)}%
              </Text>
              <Text style={styles.metaText}>Risk {data.riskScore}/100</Text>
              <Text style={styles.metaText}>
                {data.sentiment.toUpperCase()}
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Key Highlights</Text>
              {data.highlights.map((highlight, index) => (
                <Text key={index} style={styles.highlight}>
                  • {highlight}
                </Text>
              ))}
            </View>

            <View style={styles.tagRow}>
              {data.tags.map((tag) => (
                <Text key={tag} style={styles.tag}>
                  #{tag}
                </Text>
              ))}
            </View>

            <Text style={styles.timestamp}>
              Analyzed: {new Date(data.createdAt).toLocaleString()}
            </Text>
          </ScrollView>
          <Pressable style={styles.closeButton} onPress={onClose}>
            <Text style={styles.closeText}>Close</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.55)",
    justifyContent: "center",
    padding: 16,
  },
  content: {
    backgroundColor: colors.card,
    borderRadius: 24,
    padding: 20,
    maxHeight: "90%",
  },
  scrollContent: {
    gap: 16,
    paddingBottom: 12,
  },
  heroImage: {
    width: "100%",
    height: 200,
    borderRadius: 16,
  },
  domain: {
    color: colors.textMuted,
    fontWeight: "600",
  },
  title: {
    color: colors.textPrimary,
    fontSize: 20,
    fontWeight: "700",
  },
  articleInfo: {
    backgroundColor: colors.background,
    padding: 12,
    borderRadius: 12,
    gap: 8,
  },
  articleTitle: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: "600",
  },
  byline: {
    color: colors.textMuted,
    fontSize: 13,
    fontStyle: "italic",
  },
  metaInfo: {
    flexDirection: "row",
    gap: 8,
  },
  metaInfoText: {
    color: colors.textMuted,
    fontSize: 12,
  },
  excerpt: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 8,
  },
  summary: {
    color: colors.textSecondary,
    fontSize: 15,
    lineHeight: 22,
  },
  summaryKH: {
    color: colors.textSecondary,
    fontSize: 15,
    lineHeight: 24,
    fontFamily: "System",
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  metaText: {
    color: colors.accentPrimary,
    fontWeight: "600",
  },
  section: {
    gap: 8,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontWeight: "700",
  },
  highlight: {
    color: colors.textSecondary,
    lineHeight: 20,
  },
  tagRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  tag: {
    color: colors.accentSecondary,
    fontWeight: "600",
  },
  timestamp: {
    color: colors.textMuted,
    fontSize: 12,
    textAlign: "center",
    fontStyle: "italic",
  },
  closeButton: {
    marginTop: 16,
    backgroundColor: colors.accentPrimary,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
  },
  closeText: {
    color: "#fff",
    fontWeight: "700",
  },
});
