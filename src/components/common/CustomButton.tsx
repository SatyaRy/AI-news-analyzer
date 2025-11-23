/**
 * Custom Button Component
 * Reusable button with loading state and variants
 */

import React from "react";
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacityProps,
} from "react-native";
import { colors } from "~/src/theme/colors";

interface CustomButtonProps extends TouchableOpacityProps {
  title: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "outline" | "danger";
  isLoading?: boolean;
  fullWidth?: boolean;
  size?: "small" | "medium" | "large";
}

export const CustomButton: React.FC<CustomButtonProps> = ({
  title,
  onPress,
  variant = "primary",
  isLoading = false,
  fullWidth = false,
  size = "large",
  disabled,
  style,
  ...props
}) => {
  return (
    <TouchableOpacity
      style={[
        styles.button,
        styles[`button_${size}`],
        fullWidth && styles.fullWidth,
        (disabled || isLoading) && styles.disabled,
        variant === "secondary" && styles.buttonSecondary,
        variant === "outline" && styles.buttonOutline,
        variant === "danger" && styles.buttonDanger,
        variant === "primary" && styles.buttonPrimary,
        style,
      ]}
      onPress={onPress}
      disabled={disabled || isLoading}
      activeOpacity={0.7}
      {...props}
    >
      {isLoading ? (
        <ActivityIndicator
          color={variant === "outline" ? colors.accentPrimary : colors.card}
          size="small"
        />
      ) : (
        <Text
          style={[
            styles.text,
            styles[`text_${size}`],
            variant === "outline" ? styles.textOutline : styles.textPrimary,
          ]}
        >
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
  },
  button_small: {
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  button_medium: {
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  button_large: {
    paddingVertical: 16,
    paddingHorizontal: 32,
  },
  buttonPrimary: {
    backgroundColor: colors.accentPrimary,
  },
  buttonSecondary: {
    backgroundColor: colors.accentSecondary,
  },
  buttonOutline: {
    backgroundColor: "transparent",
    borderWidth: 2,
    borderColor: colors.accentPrimary,
  },
  buttonDanger: {
    backgroundColor: colors.danger,
  },
  fullWidth: {
    width: "100%",
  },
  disabled: {
    opacity: 0.5,
  },
  text: {
    fontWeight: "600",
  },
  text_small: {
    fontSize: 14,
  },
  text_medium: {
    fontSize: 16,
  },
  text_large: {
    fontSize: 16,
  },
  textPrimary: {
    color: colors.card,
  },
  textOutline: {
    color: colors.accentPrimary,
  },
});
