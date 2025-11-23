import React, { useCallback, useMemo, useState } from "react";
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { ScreenContainer } from "~/src/components/layout/ScreenContainer";
import { colors } from "~/src/theme";

type Profile = {
  name: string;
  role: string;
  organization: string;
  email: string;
  location: string;
  bio: string;
};

const defaultProfile: Profile = {
  name: "Alex Chan",
  role: "Intelligence Lead",
  organization: "Smart News Analysis",
  email: "alex.chan@example.com",
  location: "Singapore • GMT+8",
  bio: "Ship faster decisions for risk, compliance, and AI adoption programs.",
};

const fields: { key: keyof Profile; label: string; multiline?: boolean }[] = [
  { key: "name", label: "Full name" },
  { key: "role", label: "Role" },
  { key: "organization", label: "Organization" },
  { key: "email", label: "Email" },
  { key: "location", label: "Location" },
  { key: "bio", label: "Bio", multiline: true },
];

export const SettingsScreen: React.FC = () => {
  const [profile, setProfile] = useState<Profile>(defaultProfile);
  const [isSaving, setIsSaving] = useState(false);
  const isDirty = useMemo(
    () => JSON.stringify(profile) !== JSON.stringify(defaultProfile),
    [profile]
  );
  const [manualNews, setManualNews] = useState({
    url: "",
    title: "",
    summary: "",
    imageUrl: "",
    tags: "",
  });
  const [isPublishing, setIsPublishing] = useState(false);
  const [manualMessage, setManualMessage] = useState<string | null>(null);

  const updateField = useCallback((key: keyof Profile, value: string) => {
    setProfile((prev) => ({ ...prev, [key]: value }));
  }, []);

  const handleSave = useCallback(() => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      Alert.alert("Profile updated", "We will sync this with the API soon.");
    }, 500);
  }, []);

  const handleReset = useCallback(() => {
    setProfile(defaultProfile);
  }, []);

  const handleManualChange = useCallback(
    (field: keyof typeof manualNews, value: string) => {
      setManualNews((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  const handlePublishManual = useCallback(async () => {
    setManualMessage(null);
    setIsPublishing(true);
    try {
      await publishManualAnalysis({
        url: manualNews.url,
        title: manualNews.title,
        summary: manualNews.summary,
        imageUrl: manualNews.imageUrl,
        tags: manualNews.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
      });
      setManualNews({
        url: "",
        title: "",
        summary: "",
        imageUrl: "",
        tags: "",
      });
      setManualMessage("News uploaded successfully.");
    } catch (err) {
      console.error(err);
      setManualMessage(
        "Unable to upload news. Double-check the fields and try again."
      );
    } finally {
      setIsPublishing(false);
    }
  }, [
    manualNews.imageUrl,
    manualNews.summary,
    manualNews.tags,
    manualNews.title,
    manualNews.url,
  ]);

  return (
    <ScreenContainer>
      <View style={styles.hero}>
        <Text style={styles.title}>Your profile</Text>
        <Text style={styles.subtitle}>
          Basics that personalise analyses and routing.
        </Text>
      </View>

      <View style={styles.card}>
        {fields.map((field) => (
          <View key={field.key} style={styles.fieldGroup}>
            <Text style={styles.label}>{field.label}</Text>
            <TextInput
              style={[styles.input, field.multiline && styles.multiline]}
              value={profile[field.key]}
              onChangeText={(value) => updateField(field.key, value)}
              placeholder={field.label}
              placeholderTextColor={colors.textMuted}
              autoCapitalize={field.key === "email" ? "none" : "sentences"}
              keyboardType={field.key === "email" ? "email-address" : "default"}
              textAlignVertical={field.multiline ? "top" : "center"}
              multiline={field.multiline}
            />
          </View>
        ))}
      </View>

      <View style={styles.actions}>
        <Pressable
          style={[
            styles.primaryButton,
            (!isDirty || isSaving) && styles.buttonDisabled,
          ]}
          onPress={handleSave}
          disabled={!isDirty || isSaving}
        >
          <Text style={styles.primaryButtonText}>
            {isSaving ? "Saving…" : "Save profile"}
          </Text>
        </Pressable>
        <Pressable style={styles.secondaryButton} onPress={handleReset}>
          <Text style={styles.secondaryButtonText}>Reset</Text>
        </Pressable>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Admin • Manual news upload</Text>
        <Text style={styles.sectionSubtitle}>
          Publish verified briefings without waiting for the crawler.
        </Text>
      </View>

      <View style={styles.card}>
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>News URL</Text>
          <TextInput
            style={styles.input}
            value={manualNews.url}
            onChangeText={(value) => handleManualChange("url", value)}
            placeholder="https://signal.example.com/post"
            placeholderTextColor={colors.textMuted}
            autoCapitalize="none"
            keyboardType="url"
          />
        </View>
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Title</Text>
          <TextInput
            style={styles.input}
            value={manualNews.title}
            onChangeText={(value) => handleManualChange("title", value)}
            placeholder="Headline"
            placeholderTextColor={colors.textMuted}
          />
        </View>
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Summary</Text>
          <TextInput
            style={[styles.input, styles.multiline]}
            value={manualNews.summary}
            onChangeText={(value) => handleManualChange("summary", value)}
            placeholder="Key insights..."
            placeholderTextColor={colors.textMuted}
            multiline
            textAlignVertical="top"
          />
        </View>
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Image URL</Text>
          <TextInput
            style={styles.input}
            value={manualNews.imageUrl}
            onChangeText={(value) => handleManualChange("imageUrl", value)}
            placeholder="https://images.unsplash.com/..."
            placeholderTextColor={colors.textMuted}
            autoCapitalize="none"
            keyboardType="url"
          />
        </View>
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Tags (comma separated)</Text>
          <TextInput
            style={styles.input}
            value={manualNews.tags}
            onChangeText={(value) => handleManualChange("tags", value)}
            placeholder="risk, compliance"
            placeholderTextColor={colors.textMuted}
            autoCapitalize="none"
          />
        </View>
        {manualMessage && (
          <Text style={styles.helperText}>{manualMessage}</Text>
        )}
        <Pressable
          style={[styles.primaryButton, isPublishing && styles.buttonDisabled]}
          onPress={handlePublishManual}
          disabled={isPublishing}
        >
          <Text style={styles.primaryButtonText}>
            {isPublishing ? "Uploading…" : "Upload news"}
          </Text>
        </Pressable>
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  hero: {
    gap: 6,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 26,
    fontWeight: "700",
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: 16,
  },
  fieldGroup: {
    gap: 8,
  },
  label: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: "600",
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: colors.textPrimary,
    fontSize: 16,
  },
  multiline: {
    minHeight: 96,
    textAlignVertical: "top",
  },
  actions: {
    flexDirection: "row",
    gap: 12,
  },
  primaryButton: {
    flex: 1,
    backgroundColor: colors.accentPrimary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  primaryButtonText: {
    color: colors.background,
    fontSize: 16,
    fontWeight: "700",
  },
  secondaryButton: {
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  secondaryButtonText: {
    color: colors.textPrimary,
    fontWeight: "600",
  },
  sectionHeader: {
    gap: 4,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: "700",
  },
  sectionSubtitle: {
    color: colors.textSecondary,
    fontSize: 14,
  },
  helperText: {
    color: colors.textMuted,
    fontSize: 13,
  },
});
