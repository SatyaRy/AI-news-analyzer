import { Redirect } from "expo-router";
import { useAuth } from "~/src/context/AuthContext";
import { WelcomeScreen } from "~/src/features/auth/screens/WelcomeScreen";
import { View, ActivityIndicator, StyleSheet } from "react-native";
import { colors } from "~/src/theme/colors";

export default function Index() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={colors.accentPrimary} />
      </View>
    );
  }

  if (isAuthenticated) {
    return <Redirect href="/(tabs)" />;
  }

  return <WelcomeScreen />;
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.background,
  },
});
