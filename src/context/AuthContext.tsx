/**
 * Authentication Context
 * Manages authentication state across the app
 */

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { authService } from "~/src/services/auth-service";
import { userService } from "~/src/services/user-service";
import { cookieManager } from "~/src/utils/cookie-manager";
import { API_CONFIG } from "~/src/config/api.config";
import type {
  AuthContextType,
  User,
  Session,
  SignUpRequest,
  SignInRequest,
} from "~/src/types/auth.types";

const AUTH_STORAGE_KEY = "@auth_data";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const saveAuthData = useCallback(
    async (userData: User, sessionData: Session) => {
      try {
        await AsyncStorage.setItem(
          AUTH_STORAGE_KEY,
          JSON.stringify({ user: userData, session: sessionData })
        );
        setUser(userData);
        setSession(sessionData);
      } catch (error) {
        console.error("Failed to save auth data:", error);
        throw error;
      }
    },
    []
  );

  const clearAuthData = useCallback(async () => {
    try {
      await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
      // Clear session cookies
      await cookieManager.clearCookies(API_CONFIG.BASE_URL);
      setUser(null);
      setSession(null);
    } catch (error) {
      console.error("Failed to clear auth data:", error);
    }
  }, []);

  const syncSessionFromServer = useCallback(async () => {
    const response = await userService.getCurrentUser();
    await saveAuthData(response.user, response.session);
    return response;
  }, [saveAuthData]);

  // Load auth data from storage on mount
  useEffect(() => {
    const loadAuthData = async () => {
      try {
        const storedData = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
        if (storedData) {
          const { user: storedUser, session: storedSession } =
            JSON.parse(storedData);
          setUser(storedUser);
          setSession(storedSession);

          // Verify session is still valid & refresh with server copy
          try {
            await syncSessionFromServer();
          } catch {
            await clearAuthData();
          }
        } else {
          // No stored data, but try to hydrate from server cookies if available
          try {
            await syncSessionFromServer();
          } catch {
            await clearAuthData();
          }
        }
      } catch (error) {
        console.error("Failed to load auth data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadAuthData();
  }, [clearAuthData, syncSessionFromServer]);
  const signUp = async (data: SignUpRequest) => {
    try {
      setIsLoading(true);
      console.log("🔐 Attempting sign up...", {
        email: data.email,
        name: data.name,
      });
      const response = await authService.signUp(data);
      console.log("✅ Sign up successful:", response.user);
      await saveAuthData(response.user, response.session);
    } catch (error) {
      console.error("❌ Sign up failed:", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const signIn = async (data: SignInRequest) => {
    try {
      setIsLoading(true);
      console.log("🔐 Attempting sign in...", { email: data.email });
      const response = await authService.signIn(data);
      console.log("✅ Sign in successful:", response.user);
      if (response?.session) {
        await saveAuthData(response.user, response.session);
      } else {
        console.warn(
          "Sign in response missing session. Syncing session from server..."
        );
        await syncSessionFromServer();
      }
    } catch (error) {
      console.error("❌ Sign in failed:", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const signOut = async () => {
    try {
      setIsLoading(true);
      console.log("🔐 Attempting sign out...");
      await authService.signOut();
      await clearAuthData();
      console.log("✅ Sign out successful");
    } catch (error) {
      console.error("❌ Sign out failed, clearing local data anyway");
      // Clear local data even if API call fails
      await clearAuthData();
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const refreshSession = async () => {
    try {
      console.log("🔄 Refreshing session...");
      await syncSessionFromServer();
      console.log("✅ Session refreshed successfully");
    } catch (error) {
      console.error("❌ Session refresh failed, clearing auth data");
      // Session invalid, clear auth data
      await clearAuthData();
      throw error;
    }
  };

  const value: AuthContextType = {
    user,
    session,
    isLoading,
    isAuthenticated: !!user && !!session,
    signUp,
    signIn,
    signOut,
    refreshSession,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
