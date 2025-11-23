/**
 * Sign In Screen
 * Refactored layout with contextual highlights and security card
 */

import React, { useState } from "react";
import {
  Alert,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import { router } from "expo-router";
import { useAuth } from "~/src/context/AuthContext";
import { CustomInput } from "~/src/components/common/CustomInput";
import { CustomButton } from "~/src/components/common/CustomButton";
import { colors } from "~/src/theme/colors";
import { AuthScreenLayout } from "~/src/features/auth/components/AuthScreenLayout";
import { useAuthFeedback } from "~/src/hooks/useAuthFeedback";
import { LoadingAnimation } from "~/src/components/layout/LoadingAnimation";

export const SignInScreen: React.FC = () => {
  const { signIn, isLoading } = useAuth();
  const { handleError } = useAuthFeedback({
    errorTitle: "Sign in failed",
  });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberDevice, setRememberDevice] = useState(true);
  const [errors, setErrors] = useState({ email: "", password: "" });

  const validateForm = () => {
    const newErrors = { email: "", password: "" };
    let isValid = true;

    if (!email) {
      newErrors.email = "Email is required";
      isValid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Please enter a valid email";
      isValid = false;
    }

    if (!password) {
      newErrors.password = "Password is required";
      isValid = false;
    } else if (password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSignIn = async () => {
    if (!validateForm()) return;

    try {
      await signIn({ email, password });
      router.replace("/(tabs)");
    } catch (error: unknown) {
      handleError(
        error,
        "Failed to sign in. Please check your credentials."
      );
    }
  };

  const handleForgotPassword = () => {
    Alert.alert(
      "Need a reset?",
      "Password resets follow the BetterAuth flow. Use the desktop console or contact an admin to trigger the reset email."
    );
  };

  const animationPanel = (
    <View style={styles.animationWrapper}>
      <LoadingAnimation message="Your AI workspace is spinning up..." />
    </View>
  );

  return (
    <AuthScreenLayout
      heroBadge="Welcome back"
      heroTitle="Sign in to continue"
      heroSubtitle="Authenticate to jump straight into your personalized briefing workspace."
      formTitle="Access your account"
      formSubtitle="Use your work email and password."
      infoPanel={animationPanel}
      footer={
        <View style={styles.footer}>
          <Text style={styles.footerText}>Need an account?</Text>
          <Pressable onPress={() => router.push("/auth/signup" as any)}>
            <Text style={styles.footerLink}>Create one</Text>
          </Pressable>
        </View>
      }
    >
      <CustomInput
        label="Work email"
        placeholder="you@company.com"
        value={email}
        onChangeText={(text) => {
          setEmail(text);
          setErrors({ ...errors, email: "" });
        }}
        error={errors.email}
        icon="mail-outline"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
      />

      <CustomInput
        label="Password"
        placeholder="Enter your password"
        value={password}
        onChangeText={(text) => {
          setPassword(text);
          setErrors({ ...errors, password: "" });
        }}
        error={errors.password}
        icon="lock-closed-outline"
        rightIcon={showPassword ? "eye-off-outline" : "eye-outline"}
        onRightIconPress={() => setShowPassword(!showPassword)}
        secureTextEntry={!showPassword}
        autoCapitalize="none"
      />

      <View style={styles.inlineActions}>
        <Pressable onPress={handleForgotPassword}>
          <Text style={styles.linkText}>Forgot password?</Text>
        </Pressable>

        <View style={styles.rememberRow}>
          <Switch
            value={rememberDevice}
            onValueChange={setRememberDevice}
            thumbColor={rememberDevice ? colors.card : colors.background}
            trackColor={{
              false: colors.border,
              true: colors.accentPrimary,
            }}
          />
          <Text style={styles.rememberLabel}>Remember this device</Text>
        </View>
      </View>

      <CustomButton
        title="Sign In"
        onPress={handleSignIn}
        isLoading={isLoading}
        fullWidth
      />

    </AuthScreenLayout>
  );
};

const styles = StyleSheet.create({
  animationWrapper: {
    borderRadius: 16,
    backgroundColor: colors.cardMuted,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 8,
  },
  inlineActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  linkText: {
    color: colors.accentPrimary,
    fontWeight: "600",
  },
  rememberRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  rememberLabel: {
    color: colors.textSecondary,
    fontSize: 13,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    marginTop: 8,
  },
  footerText: {
    color: colors.textSecondary,
  },
  footerLink: {
    color: colors.accentPrimary,
    fontWeight: "600",
  },
});
