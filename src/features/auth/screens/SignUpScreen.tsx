/**
 * Sign Up Screen
 * Refactored layout with highlight deck and friendly checklist
 */

import React, { useEffect, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useAuth } from "~/src/context/AuthContext";
import { CustomInput } from "~/src/components/common/CustomInput";
import { CustomButton } from "~/src/components/common/CustomButton";
import { colors } from "~/src/theme/colors";
import { AuthScreenLayout } from "~/src/features/auth/components/AuthScreenLayout";
import { useAuthFeedback } from "~/src/hooks/useAuthFeedback";

export const SignUpScreen: React.FC = () => {
  const { signUp, isLoading, isAuthenticated } = useAuth();
  const { handleSuccess, handleError } = useAuthFeedback({
    successTitle: "Account created",
    redirectTo: "/(tabs)",
  });
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [hasAuthSuccess, setHasAuthSuccess] = useState(false);

  useEffect(() => {
    if (isAuthenticated && !hasAuthSuccess) {
      router.replace("/(tabs)");
    }
  }, [hasAuthSuccess, isAuthenticated]);

  const validateForm = () => {
    const newErrors = {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    };
    let isValid = true;

    if (!name.trim()) {
      newErrors.name = "Name is required";
      isValid = false;
    } else if (name.trim().length < 2) {
      newErrors.name = "Name must be at least 2 characters";
      isValid = false;
    }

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
    } else if (password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
      isValid = false;
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)) {
      newErrors.password =
        "Password must contain uppercase, lowercase, and number";
      isValid = false;
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
      isValid = false;
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSignUp = async () => {
    if (!validateForm()) return;

    try {
      await signUp({ name: name.trim(), email, password });
      setHasAuthSuccess(true);
      handleSuccess("You are all set. Redirecting to your workspace.");
    } catch (error: unknown) {
      handleError(error, "Failed to create account. Please try again.");
    }
  };

  const infoPanel = (
    <View style={styles.infoPanel}>
      <View style={styles.infoIcon}>
        <Ionicons
          name="mail-outline"
          size={18}
          color={colors.accentPrimary}
        />
      </View>
      <View style={styles.infoCopy}>
        <Text style={styles.infoTitle}>Use a work email</Text>
        <Text style={styles.infoSubtitle}>
          We&apos;ll send a verification link to activate your workspace.
        </Text>
      </View>
    </View>
  );

  return (
    <AuthScreenLayout
      heroBadge="New workspace"
      heroTitle="Spin up an AI briefing desk in minutes."
      heroSubtitle="Pick a name, drop a URL, and our Gemini-powered stack will summarize the article and flag risks for you."
      highlights={[
        {
          icon: "sparkles",
          title: "AI summaries",
          description: "Bilingual recaps plus key highlights per link.",
        },
        {
          icon: "stats-chart",
          title: "Risk monitoring",
          description: "Track sentiment, risk scores, and tags over time.",
        },
        {
          icon: "people",
          title: "Team ready",
          description: "Invite analysts and share curated watchlists.",
        },
      ]}
      formTitle="Create your account"
      formSubtitle="Start with the basics—we’ll help you onboard the rest of the team later."
      infoPanel={infoPanel}
      footer={
        <View style={styles.footer}>
          <Text style={styles.footerText}>Already have an account?</Text>
          <Pressable onPress={() => router.push("/auth/signin" as any)}>
            <Text style={styles.footerLink}>Sign in</Text>
          </Pressable>
        </View>
      }
    >
      <CustomInput
        label="Full name"
        placeholder="Enter your full name"
        value={name}
        onChangeText={(text) => {
          setName(text);
          setErrors({ ...errors, name: "" });
        }}
        error={errors.name}
        icon="person-outline"
        autoCapitalize="words"
      />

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
        placeholder="Create a strong password"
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

      <CustomInput
        label="Confirm password"
        placeholder="Re-enter your password"
        value={confirmPassword}
        onChangeText={(text) => {
          setConfirmPassword(text);
          setErrors({ ...errors, confirmPassword: "" });
        }}
        error={errors.confirmPassword}
        icon="lock-closed-outline"
        rightIcon={showConfirmPassword ? "eye-off-outline" : "eye-outline"}
        onRightIconPress={() =>
          setShowConfirmPassword(!showConfirmPassword)
        }
        secureTextEntry={!showConfirmPassword}
        autoCapitalize="none"
      />

      <View style={styles.checklist}>
        {[
          "At least 8 characters",
          "Uppercase and lowercase letters",
          "At least one number",
        ].map((hint) => (
          <View key={hint} style={styles.checklistRow}>
            <Ionicons name="checkmark-circle" size={18} color={colors.success} />
            <Text style={styles.checklistText}>{hint}</Text>
          </View>
        ))}
      </View>

      <CustomButton
        title="Create account"
        onPress={handleSignUp}
        isLoading={isLoading}
        fullWidth
      />

      <View style={styles.secondaryCtas}>
        <Pressable
          onPress={() =>
            Alert.alert(
              "Need help?",
              "We can onboard your compliance or research team—email support@news-analyzer.ai."
            )
          }
        >
          <Text style={styles.secondaryText}>
            Talk to us about SSO or workspace limits
          </Text>
        </Pressable>
      </View>
    </AuthScreenLayout>
  );
};

const styles = StyleSheet.create({
  infoPanel: {
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
  },
  infoIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.card,
    alignItems: "center",
    justifyContent: "center",
  },
  infoCopy: {
    flex: 1,
    gap: 2,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  infoSubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  checklist: {
    backgroundColor: colors.cardMuted,
    borderRadius: 12,
    padding: 12,
    gap: 8,
  },
  checklistRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  checklistText: {
    color: colors.textSecondary,
    fontSize: 13,
  },
  secondaryCtas: {
    marginTop: 4,
  },
  secondaryText: {
    textAlign: "center",
    color: colors.textSecondary,
    textDecorationLine: "underline",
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
