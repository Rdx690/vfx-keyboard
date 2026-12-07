import { Tabs } from "expo-router";
import { Platform, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { HapticTab } from "@/components/haptic-tab";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useKeyboardStudio } from "@/lib/keyboard-context";

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const { selectedTheme } = useKeyboardStudio();
  const bottomPadding = Platform.OS === "web" ? 12 : Math.max(insets.bottom, 8);
  const tabBarHeight = 64 + bottomPadding;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: selectedTheme.accent,
        tabBarInactiveTintColor: "#7080A7",
        tabBarButton: HapticTab,
        tabBarStyle: {
          ...styles.tabBar,
          height: tabBarHeight,
          paddingBottom: bottomPadding,
          borderTopColor: selectedTheme.outline,
          backgroundColor: selectedTheme.screen,
        },
        tabBarLabelStyle: styles.tabLabel,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Studio",
          tabBarIcon: ({ color }) => <IconSymbol size={23} name="keyboard.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="themes"
        options={{
          title: "Themes",
          tabBarIcon: ({ color }) => <IconSymbol size={23} name="paintbrush.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="updates"
        options={{
          title: "Updates",
          tabBarBadge: "1",
          tabBarBadgeStyle: styles.badge,
          tabBarIcon: ({ color }) => <IconSymbol size={23} name="bell.fill" color={color} />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: { borderTopWidth: 1, paddingTop: 8 },
  tabLabel: { fontSize: 10, fontWeight: "700", letterSpacing: 0.2 },
  badge: { backgroundColor: "#8B5CF6", color: "#FFFFFF", fontSize: 9, minWidth: 16, height: 16, lineHeight: 16 },
});
