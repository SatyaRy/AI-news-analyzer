import { Tabs } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { colors } from '~/src/theme';

const TAB_CONFIG = {
  "daily-news": { title: "Daily News", active: "newspaper", inactive: "newspaper-outline" },
  index: { title: 'Home', active: 'home', inactive: 'home-outline' },
  settings: { title: 'Settings', active: 'person', inactive: 'person-outline' },
} as const;

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={({ route }) => {
        const config = TAB_CONFIG[route.name as keyof typeof TAB_CONFIG] ?? TAB_CONFIG.index;
        return {
          headerShown: false,
          tabBarActiveTintColor: colors.accentPrimary,
          tabBarInactiveTintColor: colors.textMuted,
          tabBarStyle: {
            backgroundColor: colors.card,
            borderTopColor: colors.border,
            paddingTop: 10,
            paddingBottom: 12,
            height: 70,
          },
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: '600',
            marginBottom: 6,
          },
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? config.active : config.inactive} size={24} color={color} />
          ),
          tabBarLabel: config.title,
        };
      }}
    >
      <Tabs.Screen name="index" options={{ title: TAB_CONFIG.index.title }} />
      <Tabs.Screen name="daily-news" options={{ title: TAB_CONFIG["daily-news"].title }} />
      <Tabs.Screen name="settings" options={{ title: TAB_CONFIG.settings.title }} />
    </Tabs>
  );
}
