import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";

import { KeyboardPreview } from "@/components/keyboard-preview";
import { KEYBOARD_THEMES } from "@/constants/keyboard";
import { useKeyboardStudio } from "@/lib/keyboard-context";

export default function ThemesScreen() {
  const { selectedTheme, selectedThemeId, selectedFont, motion, setTheme, isFavorite, toggleFavorite } = useKeyboardStudio();

  const applyTheme = (themeId: string) => {
    setTheme(themeId);
    if (process.env.NODE_ENV === "production") void Haptics.selectionAsync();
  };

  return (
    <View style={[styles.root, { backgroundColor: selectedTheme.screen }]}>
      <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.content}>
            <Text style={[styles.eyebrow, { color: selectedTheme.accent }]}>THEME LIBRARY</Text>
            <Text style={[styles.title, { color: selectedTheme.keyText }]}>Find your signal.</Text>
            <Text style={[styles.subtitle, { color: selectedTheme.lightLabel }]}>Quick-switch the look of your keys without losing the rhythm of your setup.</Text>

            <View style={[styles.currentCard, { backgroundColor: selectedTheme.panel, borderColor: selectedTheme.outline }]}>
              <View style={styles.currentHeader}>
                <View>
                  <Text style={[styles.cardEyebrow, { color: selectedTheme.accent }]}>NOW PLAYING</Text>
                  <Text style={[styles.currentName, { color: selectedTheme.keyText }]}>{selectedTheme.name}</Text>
                  <Text style={[styles.currentCaption, { color: selectedTheme.lightLabel }]}>{selectedTheme.descriptor}</Text>
                </View>
                <View style={[styles.activeChip, { backgroundColor: `${selectedTheme.accent}22`, borderColor: selectedTheme.accent }]}>
                  <Text style={[styles.activeChipText, { color: selectedTheme.accent }]}>ACTIVE</Text>
                </View>
              </View>
              <KeyboardPreview theme={selectedTheme} font={selectedFont} motion={motion} compact />
            </View>

            <View style={styles.libraryHeader}>
              <Text style={[styles.sectionTitle, { color: selectedTheme.keyText }]}>All themes</Text>
              <Text style={[styles.libraryCount, { color: selectedTheme.lightLabel }]}>{KEYBOARD_THEMES.length} styles</Text>
            </View>

            {KEYBOARD_THEMES.map((theme) => {
              const active = theme.id === selectedThemeId;
              const favorite = isFavorite(theme.id);
              return (
                <View key={theme.id} style={[styles.themeCard, { backgroundColor: theme.panel, borderColor: active ? theme.accent : theme.outline }]}>
                  <View style={styles.themeCardTop}>
                    <View style={styles.swatchRow}>
                      <View style={[styles.swatch, { backgroundColor: theme.accent }]} />
                      <View style={[styles.swatch, { backgroundColor: theme.accentSecondary }]} />
                      <View style={[styles.swatch, { backgroundColor: theme.keyBackground }]} />
                    </View>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={favorite ? `Remove ${theme.name} from favorites` : `Save ${theme.name} to favorites`}
                      onPress={() => toggleFavorite(theme.id)}
                      style={({ pressed }) => [styles.starButton, pressed && styles.pressed]}
                    >
                      <Text style={[styles.star, { color: favorite ? theme.accent : theme.lightLabel }]}>{favorite ? "★" : "☆"}</Text>
                    </Pressable>
                  </View>
                  <Text style={[styles.themeName, { color: theme.keyText }]}>{theme.name}</Text>
                  <Text style={[styles.themeCaption, { color: theme.lightLabel }]}>{theme.descriptor}</Text>
                  <Pressable
                    onPress={() => applyTheme(theme.id)}
                    style={({ pressed }) => [
                      styles.applyButton,
                      { backgroundColor: active ? theme.accent : "transparent", borderColor: active ? theme.accent : theme.outline },
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={[styles.applyText, { color: active ? theme.screen : theme.lightLabel }]}>{active ? "Applied" : "Use this theme"}</Text>
                    <Text style={[styles.applyArrow, { color: active ? theme.screen : theme.accent }]}>→</Text>
                  </Pressable>
                </View>
              );
            })}
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  safeArea: { flex: 1 },
  scrollContent: { paddingBottom: 36 },
  content: { width: "100%", maxWidth: 680, alignSelf: "center", paddingHorizontal: 20, paddingTop: 18 },
  eyebrow: { fontSize: 10, fontWeight: "900", letterSpacing: 1.6 },
  title: { fontSize: 34, lineHeight: 39, fontWeight: "900", letterSpacing: -1.1, marginTop: 6 },
  subtitle: { fontSize: 14, lineHeight: 21, marginTop: 9, maxWidth: 520, marginBottom: 22 },
  currentCard: { borderWidth: 1, borderRadius: 24, padding: 15 },
  currentHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 },
  cardEyebrow: { fontSize: 9, fontWeight: "900", letterSpacing: 1.4 },
  currentName: { fontSize: 19, fontWeight: "900", marginTop: 5 },
  currentCaption: { fontSize: 11, marginTop: 3 },
  activeChip: { borderWidth: 1, borderRadius: 99, paddingHorizontal: 9, paddingVertical: 6 },
  activeChipText: { fontSize: 9, fontWeight: "900", letterSpacing: 0.7 },
  libraryHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 27, marginBottom: 12 },
  sectionTitle: { fontSize: 18, fontWeight: "900" },
  libraryCount: { fontSize: 10, fontWeight: "800" },
  themeCard: { borderWidth: 1, borderRadius: 20, padding: 15, marginBottom: 11 },
  themeCardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  swatchRow: { flexDirection: "row", gap: 5 },
  swatch: { width: 24, height: 8, borderRadius: 5 },
  starButton: { padding: 3 },
  star: { fontSize: 22 },
  themeName: { fontSize: 16, fontWeight: "900", marginTop: 15 },
  themeCaption: { fontSize: 11, marginTop: 3 },
  applyButton: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, marginTop: 15 },
  applyText: { fontSize: 11, fontWeight: "900" },
  applyArrow: { fontSize: 17, marginTop: -2 },
  pressed: { opacity: 0.72, transform: [{ scale: 0.985 }] },
});
