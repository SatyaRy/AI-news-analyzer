import { useCallback } from "react";
import { Alert } from "react-native";
import { useRouter } from "expo-router";

interface UseAuthFeedbackOptions {
  redirectTo?: string;
  successTitle?: string;
  errorTitle?: string;
  continueLabel?: string;
}

type ApiError = {
  response?: {
    data?: {
      message?: string;
    };
  };
  message?: string;
};

export const useAuthFeedback = ({
  redirectTo = "/(tabs)",
  successTitle = "Success",
  errorTitle = "Something went wrong",
  continueLabel = "Continue",
}: UseAuthFeedbackOptions = {}) => {
  const router = useRouter();

  const handleSuccess = useCallback(
    (message: string) => {
      Alert.alert(successTitle, message, [
        {
          text: continueLabel,
          onPress: () => router.replace(redirectTo),
        },
      ]);
    },
    [continueLabel, redirectTo, router, successTitle]
  );

  const handleError = useCallback(
    (error: unknown, fallbackMessage: string) => {
      let message = fallbackMessage;

      if (typeof error === "string") {
        message = error;
      } else if (
        typeof error === "object" &&
        error !== null &&
        "response" in error
      ) {
        const apiError = error as ApiError;
        message = apiError.response?.data?.message ?? fallbackMessage;
      } else if (error instanceof Error && error.message) {
        message = error.message;
      }

      Alert.alert(errorTitle, message);
    },
    [errorTitle]
  );

  return { handleSuccess, handleError };
};
