/**
 * Auth Debug Screen
 * Test and debug authentication functionality
 */

import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from "react-native";
import { useAuth } from "~/src/context/AuthContext";
import { cookieManager } from "~/src/utils/cookie-manager";
import { API_CONFIG } from "~/src/config/api.config";
import { colors } from "~/src/theme/colors";

export const AuthDebugScreen: React.FC = () => {
  const { user, session, isAuthenticated, isLoading, signIn, signUp, signOut } =
    useAuth();
  const [cookieInfo, setCookieInfo] = useState<string>("");

  const testSignUp = async () => {
    try {
      await signUp({
        name: "Test User",
        email: "test@example.com",
        password: "TestPass123!",
      });
      Alert.alert("Success", "Sign up successful!");
    } catch (error: any) {
      Alert.alert("Error", error.response?.data?.message || error.message);
    }
  };

  const testSignIn = async () => {
    try {
      await signIn({
        email: "test@example.com",
        password: "TestPass123!",
      });
      Alert.alert("Success", "Sign in successful!");
    } catch (error: any) {
      Alert.alert("Error", error.response?.data?.message || error.message);
    }
  };

  const testSignOut = async () => {
    try {
      await signOut();
      Alert.alert("Success", "Sign out successful!");
    } catch (error: any) {
      Alert.alert("Error", error.message);
    }
  };

  const checkCookies = async () => {
    try {
      const cookies = await cookieManager.getCookies(API_CONFIG.BASE_URL);
      setCookieInfo(JSON.stringify(cookies, null, 2));
    } catch (error: any) {
      setCookieInfo(`Error: ${error.message}`);
    }
  };

  const clearAllCookies = async () => {
    try {
      await cookieManager.clearAll();
      Alert.alert("Success", "All cookies cleared!");
      checkCookies();
    } catch (error: any) {
      Alert.alert("Error", error.message);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Auth Debug Panel</Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Auth State</Text>
        <Text style={styles.info}>Loading: {isLoading ? "Yes" : "No"}</Text>
        <Text style={styles.info}>
          Authenticated: {isAuthenticated ? "Yes" : "No"}
        </Text>
        {user && (
          <>
            <Text style={styles.info}>User ID: {user.id}</Text>
            <Text style={styles.info}>Name: {user.name}</Text>
            <Text style={styles.info}>Email: {user.email}</Text>
          </>
        )}
        {session && (
          <>
            <Text style={styles.info}>Session ID: {session.id}</Text>
            <Text style={styles.info}>
              Expires: {new Date(session.expiresAt).toLocaleString()}
            </Text>
          </>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>API Config</Text>
        <Text style={styles.info}>Base URL: {API_CONFIG.BASE_URL}</Text>
        <Text style={styles.info}>Timeout: {API_CONFIG.TIMEOUT}ms</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Test Actions</Text>

        <TouchableOpacity style={styles.button} onPress={testSignUp}>
          <Text style={styles.buttonText}>Test Sign Up</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.button} onPress={testSignIn}>
          <Text style={styles.buttonText}>Test Sign In</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.dangerButton]}
          onPress={testSignOut}
        >
          <Text style={styles.buttonText}>Test Sign Out</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Cookie Management</Text>

        <TouchableOpacity style={styles.button} onPress={checkCookies}>
          <Text style={styles.buttonText}>Check Cookies</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.dangerButton]}
          onPress={clearAllCookies}
        >
          <Text style={styles.buttonText}>Clear All Cookies</Text>
        </TouchableOpacity>

        {cookieInfo && (
          <View style={styles.cookieBox}>
            <Text style={styles.cookieText}>{cookieInfo}</Text>
          </View>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Instructions</Text>
        <Text style={styles.instruction}>
          1. Make sure your backend API is running on {API_CONFIG.BASE_URL}
        </Text>
        <Text style={styles.instruction}>
          2. Use the Test Sign Up button to create a test account
        </Text>
        <Text style={styles.instruction}>
          3. Use the Test Sign In button to log in with the same credentials
        </Text>
        <Text style={styles.instruction}>
          4. Check cookies to verify session token is saved
        </Text>
        <Text style={styles.instruction}>
          5. Use the Test Sign Out button to clear the session
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: colors.textPrimary,
    marginBottom: 24,
    textAlign: "center",
  },
  section: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.textPrimary,
    marginBottom: 12,
  },
  info: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 4,
    fontFamily: "monospace",
  },
  button: {
    backgroundColor: colors.accentPrimary,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    alignItems: "center",
  },
  dangerButton: {
    backgroundColor: colors.danger,
  },
  buttonText: {
    color: colors.card,
    fontSize: 14,
    fontWeight: "600",
  },
  cookieBox: {
    backgroundColor: colors.background,
    borderRadius: 8,
    padding: 12,
    marginTop: 8,
  },
  cookieText: {
    fontSize: 12,
    color: colors.textPrimary,
    fontFamily: "monospace",
  },
  instruction: {
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: 8,
    lineHeight: 18,
  },
});
