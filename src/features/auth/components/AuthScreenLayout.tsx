import React from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "~/src/theme/colors";

type Highlight = {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
};

type AuthScreenLayoutProps = {
  heroBadge?: string;
  heroTitle: string;
  heroSubtitle: string;
  formTitle: string;
  formSubtitle?: string;
  highlights?: Highlight[];
  infoPanel?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
};

export const AuthScreenLayout: React.FC<AuthScreenLayoutProps> = ({
  heroBadge,
  heroTitle,
  heroSubtitle,
  formTitle,
  formSubtitle,
  highlights,
  infoPanel,
  footer,
  children,
}) => {
  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroCard}>
          {heroBadge ? <Text style={styles.badge}>{heroBadge}</Text> : null}
          <Text style={styles.heroTitle}>{heroTitle}</Text>
          <Text style={styles.heroSubtitle}>{heroSubtitle}</Text>

          {highlights?.length ? (
            <View style={styles.highlightList}>
              {highlights.map((item) => (
                <View key={item.title} style={styles.highlightItem}>
                  <View style={styles.highlightIcon}>
                    <Ionicons
                      name={item.icon}
                      size={18}
                      color={colors.accentPrimary}
                    />
                  </View>
                  <View style={styles.highlightCopy}>
                    <Text style={styles.highlightTitle}>{item.title}</Text>
                    <Text style={styles.highlightDescription}>
                      {item.description}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          ) : null}
        </View>

        <View style={styles.formCard}>
          <Text style={styles.formTitle}>{formTitle}</Text>
          {formSubtitle ? (
            <Text style={styles.formSubtitle}>{formSubtitle}</Text>
          ) : null}

          {infoPanel ? (
            <View style={styles.infoPanelWrapper}>{infoPanel}</View>
          ) : null}

          {children}
        </View>

        {footer}
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flexGrow: 1,
    padding: 24,
    gap: 20,
  },
  heroCard: {
    backgroundColor: colors.cardMuted,
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  badge: {
    alignSelf: "flex-start",
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: colors.card,
    color: colors.accentPrimary,
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 12,
  },
  heroTitle: {
    fontSize: 26,
    fontWeight: "700",
    color: colors.textPrimary,
    marginBottom: 8,
  },
  heroSubtitle: {
    fontSize: 15,
    color: colors.textSecondary,
    marginBottom: 16,
    lineHeight: 22,
  },
  highlightList: {
    gap: 12,
  },
  highlightItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  highlightIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.card,
    alignItems: "center",
    justifyContent: "center",
  },
  highlightCopy: {
    flex: 1,
    gap: 2,
  },
  highlightTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  highlightDescription: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  formCard: {
    backgroundColor: colors.card,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: "#050A30",
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.07,
    shadowRadius: 30,
    elevation: 4,
    gap: 16,
  },
  formTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  formSubtitle: {
    fontSize: 15,
    color: colors.textSecondary,
  },
  infoPanelWrapper: {
    backgroundColor: colors.cardMuted,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
