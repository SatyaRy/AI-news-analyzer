import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { ScreenContainer } from "~/src/components/layout/ScreenContainer";
import { useAuth } from "~/src/context/AuthContext";
import { colors } from "~/src/theme";

const formatDateTime = (value?: string) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString();
};

const getInitials = (name?: string | null) => {
  if (!name) return "FN";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

export const SettingsScreen: React.FC = () => {
  const {
    user,
    session,
    isAuthenticated,
    isLoading,
    signOut,
    refreshSession,
  } = useAuth();
  const [showSignOutConfirm, setShowSignOutConfirm] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSignOut = useCallback(() => {
    setShowSignOutConfirm(true);
  }, []);

  const confirmSignOut = useCallback(async () => {
    try {
      setIsSigningOut(true);
      await signOut();
    } catch {
      Alert.alert("Error", "Failed to sign out. Please try again.");
    } finally {
      setIsSigningOut(false);
      setShowSignOutConfirm(false);
    }
  }, [signOut]);

  const handleSignIn = useCallback(() => {
    router.push("/auth/signin" as any);
  }, []);

  const handleSignUp = useCallback(() => {
    router.push("/auth/signup" as any);
  }, []);

  useEffect(() => {
    if (isAuthenticated && !user && !isLoading) {
      (async () => {
        try {
          await refreshSession();
        } catch (error) {
          console.error("Failed to refresh profile", error);
        }
      })();
    }
  }, [isAuthenticated, isLoading, refreshSession, user]);

  const accountFields = useMemo(
    () => [
      { label: "Full name", value: user?.name || "—" },
      { label: "Email", value: user?.email || "—" },
      {
        label: "Email verified",
        value: user?.emailVerified ? "Yes" : "No",
      },
      { label: "User ID", value: user?.id || "—" },
      { label: "Created", value: formatDateTime(user?.createdAt) },
      { label: "Last updated", value: formatDateTime(user?.updatedAt) },
    ],
    [user]
  );

  return (
    <ScreenContainer>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Profile</Text>
          <Text style={styles.subtitle}>
            {isAuthenticated
              ? "Personal details linked to this account."
              : "Sign in to view your saved profile."}
          </Text>
        </View>

        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{getInitials(user?.name)}</Text>
          </View>

          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>
              {user?.name || "Guest user"}
            </Text>
            <Text style={styles.profileEmail}>
              {user?.email || "Sign in to view your work email"}
            </Text>
            {isAuthenticated && session && (
              <Text style={styles.badgeText}>
                Session expires {formatDateTime(session.expiresAt)}
              </Text>
            )}
          </View>
        </View>

        <View style={styles.actionRow}>
          {isAuthenticated ? (
            <Pressable
              style={[styles.actionButton, styles.dangerButton]}
              onPress={handleSignOut}
              disabled={isLoading}
            >
              <Ionicons name="log-out-outline" size={18} color={colors.card} />
              <Text style={styles.actionButtonText}>Sign out</Text>
            </Pressable>
          ) : (
            <>
              <Pressable
                style={[styles.actionButton, styles.primaryButton]}
                onPress={handleSignIn}
              >
                <Ionicons name="log-in-outline" size={18} color={colors.card} />
                <Text style={styles.actionButtonText}>Sign in</Text>
              </Pressable>
              <Pressable
                style={[styles.actionButton, styles.secondaryButton]}
                onPress={handleSignUp}
              >
                <Ionicons
                  name="person-add-outline"
                  size={18}
                  color={colors.accentPrimary}
                />
                <Text style={styles.secondaryButtonText}>Create account</Text>
              </Pressable>
            </>
          )}
        </View>

        {isAuthenticated && user && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Account details</Text>
            {accountFields.map((field) => (
              <View key={field.label} style={styles.infoRow}>
                <Text style={styles.infoLabel}>{field.label}</Text>
                <Text style={styles.infoValue}>{field.value}</Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      <Modal
        visible={showSignOutConfirm}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!isSigningOut) {
            setShowSignOutConfirm(false);
          }
        }}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Sign out?</Text>
            <Text style={styles.modalMessage}>
              You’ll need to sign in again to access your analyses.
            </Text>
            <View style={styles.modalActions}>
              <Pressable
                style={[styles.modalButton, styles.modalCancel]}
                onPress={() => setShowSignOutConfirm(false)}
                disabled={isSigningOut}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[styles.modalButton, styles.modalDanger]}
                onPress={confirmSignOut}
                disabled={isSigningOut}
              >
                <Text style={styles.modalDangerText}>
                  {isSigningOut ? "Signing out..." : "Sign out"}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  header: {
    gap: 4,
    marginBottom: 24,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 26,
    fontWeight: "700",
    lineHeight: 32,
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 20,
  },
  profileCard: {
    flexDirection: "row",
    gap: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    padding: 20,
    marginBottom: 16,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.cardMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: colors.accentPrimary,
    fontSize: 20,
    fontWeight: "700",
  },
  profileInfo: {
    flex: 1,
    gap: 4,
  },
  profileName: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: "700",
  },
  profileEmail: {
    color: colors.textSecondary,
    fontSize: 14,
  },
  badgeText: {
    color: colors.textSecondary,
    fontSize: 13,
  },
  actionRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 24,
  },
  actionButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 14,
    paddingVertical: 14,
  },
  primaryButton: {
    backgroundColor: colors.accentPrimary,
  },
  dangerButton: {
    backgroundColor: colors.danger,
  },
  secondaryButton: {
    borderWidth: 2,
    borderColor: colors.accentPrimary,
    backgroundColor: colors.card,
  },
  actionButtonText: {
    color: colors.card,
    fontWeight: "700",
  },
  secondaryButtonText: {
    color: colors.accentPrimary,
    fontWeight: "700",
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.textPrimary,
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  infoLabel: {
    color: colors.textMuted,
    fontSize: 14,
  },
  infoValue: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: "600",
    maxWidth: "60%",
    textAlign: "right",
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
  modalDanger: {
    backgroundColor: colors.danger,
  },
  modalCancelText: {
    color: colors.textPrimary,
    fontWeight: "600",
  },
  modalDangerText: {
    color: colors.card,
    fontWeight: "700",
  },
});
