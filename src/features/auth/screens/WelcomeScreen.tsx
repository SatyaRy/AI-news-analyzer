/**
 * Welcome Screen
 * Landing page for unauthenticated users
 */

import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { CustomButton } from "~/src/components/common/CustomButton";
import { colors } from "~/src/theme/colors";

export const WelcomeScreen: React.FC = () => {
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <Ionicons name="newspaper" size={80} color={colors.accentPrimary} />
        </View>

        <Text style={styles.title}>Financial News Analyzer</Text>
        <Text style={styles.subtitle}>
          Stay informed with AI-powered financial news analysis. Get real-time
          insights and make better decisions.
        </Text>

        <View style={styles.features}>
          <View style={styles.feature}>
            <Ionicons name="flash" size={24} color={colors.accentPrimary} />
            <Text style={styles.featureText}>Real-time Analysis</Text>
          </View>
          <View style={styles.feature}>
            <Ionicons
              name="shield-checkmark"
              size={24}
              color={colors.success}
            />
            <Text style={styles.featureText}>Secure & Private</Text>
          </View>
          <View style={styles.feature}>
            <Ionicons
              name="analytics"
              size={24}
              color={colors.accentSecondary}
            />
            <Text style={styles.featureText}>Smart Insights</Text>
          </View>
        </View>
      </View>

      <View style={styles.actions}>
        <CustomButton
          title="Get Started"
          onPress={() => router.push("/auth/signup" as any)}
          variant="primary"
          fullWidth
        />
        <CustomButton
          title="Sign In"
          onPress={() => router.push("/auth/signin" as any)}
          variant="outline"
          fullWidth
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: "space-between",
    padding: 24,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  iconContainer: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: colors.cardMuted,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 32,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: colors.textPrimary,
    textAlign: "center",
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: "center",
    lineHeight: 24,
    marginBottom: 48,
    paddingHorizontal: 20,
  },
  features: {
    gap: 20,
    width: "100%",
  },
  feature: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    backgroundColor: colors.card,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  featureText: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  actions: {
    gap: 12,
    paddingBottom: 20,
  },
});
