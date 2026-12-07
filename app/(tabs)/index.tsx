import { useMemo } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";

import { KeyboardPreview } from "@/components/keyboard-preview";
import { FONT_STYLES, PRESETS, type FontStyleId, type MotionPreset } from "@/constants/keyboard";
import { useKeyboardStudio } from "@/lib/keyboard-context";
import { CURRENT_APP_VERSION } from "@/lib/updates";

const MOTION_OPTIONS: { id: MotionPreset; label: string; caption: string }[] = [
  { id: "off", label: "Off", caption: "Still" },
  { id: "soft", label: "Soft", caption: "Calm" },
  { id: "pulse", label: "Pulse", caption: "Alive" },
];

async function tapFeedback() {
  if (process.env.NODE_ENV !== "production") return;
  await Haptics.selectionAsync();
}

export default function StudioScreen() {
  const router = useRouter();
  const {
    selectedTheme,
    selectedThemeId,
    selectedFontId,
    selectedFont,
    motion,
    setFont,
    setMotion,
    setTheme,
    isFavorite,
    toggleFavorite,
  } = useKeyboardStudio();
  const favorite = isFavorite(selectedThemeId);

  const activePreset = useMemo(
    () => PRESETS.find((preset) => preset.themeId === selectedThemeId && preset.fontStyle === selectedFontId),
    [selectedFontId, selectedThemeId],
  );

  const applyPreset = (themeId: string, fontStyle: FontStyleId, presetMotion: MotionPreset) => {
    setTheme(themeId);
    setFont(fontStyle);
    setMotion(presetMotion);
    void tapFeedback();
  };

  return (
    <View style={[styles.root, { backgroundColor: selectedTheme.screen }]}>
      <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.content}>
            <View style={styles.headerRow}>
              <View>
                <View style={styles.brandRow}>
                  <View style={[styles.brandMark, { backgroundColor: selectedTheme.accent }]}>
                    <Text style={styles.brandMarkText}>V</Text>
                  </View>
                  <Text style={[styles.brand, { color: selectedTheme.keyText }]}>VFX KEYS</Text>
                </View>
                <Text style={[styles.kicker, { color: selectedTheme.lightLabel }]}>KEYBOARD STUDIO / {CURRENT_APP_VERSION}</Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Open update notifications"
                onPress={() => router.push("/updates")}
                style={({ pressed }) => [
                  styles.updatePill,
                  { borderColor: selectedTheme.outline, backgroundColor: selectedTheme.panel },
                  pressed && styles.pressed,
                ]}
              >
                <View style={[styles.updateDot, { backgroundColor: selectedTheme.accent }]} />
                <Text style={[styles.updatePillText, { color: selectedTheme.lightLabel }]}>1 update</Text>
              </Pressable>
            </View>

            <View style={styles.titleBlock}>
              <Text style={[styles.title, { color: selectedTheme.keyText }]}>Make typing feel alive.</Text>
              <Text style={[styles.subtitle, { color: selectedTheme.lightLabel }]}>Tune your keys, preview the mood, and keep your everyday text unmistakably yours.</Text>
            </View>

            <View style={styles.previewHeader}>
              <View>
                <Text style={[styles.sectionEyebrow, { color: selectedTheme.accent }]}>ACTIVE STYLE</Text>
                <Text style={[styles.sectionTitle, { color: selectedTheme.keyText }]}>{selectedTheme.name}</Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={favorite ? "Remove active theme from favorites" : "Save active theme to favorites"}
                onPress={() => {
                  toggleFavorite(selectedThemeId);
                  void tapFeedback();
                }}
                style={({ pressed }) => [styles.favoriteButton, { borderColor: selectedTheme.outline }, pressed && styles.pressed]}
              >
                <Text style={[styles.favoriteIcon, { color: favorite ? selectedTheme.accent : selectedTheme.lightLabel }]}>{favorite ? "★" : "☆"}</Text>
                <Text style={[styles.favoriteText, { color: selectedTheme.lightLabel }]}>{favorite ? "Saved" : "Save"}</Text>
              </Pressable>
            </View>

            <KeyboardPreview theme={selectedTheme} font={selectedFont} motion={motion} />

            <View style={[styles.controlCard, { backgroundColor: selectedTheme.panel, borderColor: selectedTheme.outline }]}>
              <View style={styles.controlHeader}>
                <View>
                  <Text style={[styles.sectionEyebrow, { color: selectedTheme.accent }]}>TYPE STYLE</Text>
                  <Text style={[styles.controlTitle, { color: selectedTheme.keyText }]}>Choose your voice</Text>
                </View>
                <Text style={[styles.controlValue, { color: selectedTheme.lightLabel }]}>{selectedFont.label}</Text>
              </View>
              <View style={styles.fontGrid}>
                {FONT_STYLES.map((font) => {
                  const active = font.id === selectedFontId;
                  return (
                    <Pressable
                      key={font.id}
                      onPress={() => {
                        setFont(font.id);
                        void tapFeedback();
                      }}
                      style={({ pressed }) => [
                        styles.fontOption,
                        { borderColor: active ? selectedTheme.accent : selectedTheme.outline, backgroundColor: active ? `${selectedTheme.accent}22` : "transparent" },
                        pressed && styles.pressed,
                      ]}
                    >
                      <Text style={[styles.fontSample, { color: active ? selectedTheme.accent : selectedTheme.keyText, fontFamily: font.family }]}>{font.sample}</Text>
                      <View>
                        <Text style={[styles.fontLabel, { color: selectedTheme.keyText }]}>{font.label}</Text>
                        <Text style={[styles.fontCaption, { color: selectedTheme.lightLabel }]}>{font.caption}</Text>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={[styles.controlCard, { backgroundColor: selectedTheme.panel, borderColor: selectedTheme.outline }]}>
              <View style={styles.controlHeader}>
                <View>
                  <Text style={[styles.sectionEyebrow, { color: selectedTheme.accent }]}>MOTION</Text>
                  <Text style={[styles.controlTitle, { color: selectedTheme.keyText }]}>Set the energy</Text>
                </View>
                <Text style={[styles.controlValue, { color: selectedTheme.lightLabel }]}>{motion === "off" ? "Still" : motion === "soft" ? "Calm" : "Alive"}</Text>
              </View>
              <View style={[styles.motionRail, { backgroundColor: selectedTheme.screen }]}>
                {MOTION_OPTIONS.map((option) => {
                  const active = motion === option.id;
                  return (
                    <Pressable
                      key={option.id}
                      onPress={() => {
                        setMotion(option.id);
                        void tapFeedback();
                      }}
                      style={({ pressed }) => [
                        styles.motionOption,
                        active && { backgroundColor: selectedTheme.accent },
                        pressed && styles.pressed,
                      ]}
                    >
                      <Text style={[styles.motionLabel, { color: active ? selectedTheme.screen : selectedTheme.keyText }]}>{option.label}</Text>
                      <Text style={[styles.motionCaption, { color: active ? selectedTheme.screen : selectedTheme.lightLabel }]}>{option.caption}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={styles.presetHeading}>
              <View>
                <Text style={[styles.sectionEyebrow, { color: selectedTheme.accent }]}>QUICK MIXES</Text>
                <Text style={[styles.sectionTitle, { color: selectedTheme.keyText }]}>One tap, full mood.</Text>
              </View>
              {activePreset ? <Text style={[styles.activePreset, { color: selectedTheme.lightLabel }]}>{activePreset.label} active</Text> : null}
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.presetRail}>
              {PRESETS.map((preset) => (
                <Pressable
                  key={preset.id}
                  onPress={() => applyPreset(preset.themeId, preset.fontStyle, preset.motion)}
                  style={({ pressed }) => [styles.presetCard, { backgroundColor: selectedTheme.panel, borderColor: selectedTheme.outline }, pressed && styles.pressed]}
                >
                  <View style={[styles.presetSwatch, { backgroundColor: preset.themeId === selectedThemeId ? selectedTheme.accent : selectedTheme.outline }]} />
                  <Text style={[styles.presetLabel, { color: selectedTheme.keyText }]}>{preset.label}</Text>
                  <Text style={[styles.presetMeta, { color: selectedTheme.lightLabel }]}>{preset.fontStyle} / {preset.motion}</Text>
                </Pressable>
              ))}
            </ScrollView>

            <Pressable
              onPress={() => router.push("/themes")}
              style={({ pressed }) => [styles.browseButton, { borderColor: selectedTheme.accent }, pressed && styles.pressed]}
            >
              <Text style={[styles.browseButtonText, { color: selectedTheme.accent }]}>Browse all themes</Text>
              <Text style={[styles.browseArrow, { color: selectedTheme.accent }]}>→</Text>
            </Pressable>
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
  content: { width: "100%", maxWidth: 680, alignSelf: "center", paddingHorizontal: 20, paddingTop: 16 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  brandRow: { flexDirection: "row", alignItems: "center" },
  brandMark: { width: 25, height: 25, borderRadius: 8, justifyContent: "center", alignItems: "center", transform: [{ rotate: "-8deg" }] },
  brandMarkText: { color: "#0B1020", fontSize: 14, fontWeight: "900" },
  brand: { fontSize: 15, fontWeight: "900", letterSpacing: 2.4, marginLeft: 9 },
  kicker: { fontSize: 9, fontWeight: "800", letterSpacing: 1.25, marginTop: 9 },
  updatePill: { flexDirection: "row", alignItems: "center", borderWidth: 1, borderRadius: 99, paddingHorizontal: 11, paddingVertical: 8, marginTop: 2 },
  updateDot: { width: 7, height: 7, borderRadius: 4, marginRight: 6 },
  updatePillText: { fontSize: 10, fontWeight: "800" },
  titleBlock: { marginTop: 32, marginBottom: 23 },
  title: { fontSize: 35, lineHeight: 40, fontWeight: "900", letterSpacing: -1.1 },
  subtitle: { fontSize: 14, lineHeight: 21, marginTop: 9, maxWidth: 510 },
  previewHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 11 },
  sectionEyebrow: { fontSize: 10, fontWeight: "900", letterSpacing: 1.5 },
  sectionTitle: { fontSize: 18, fontWeight: "900", marginTop: 4, letterSpacing: -0.2 },
  favoriteButton: { flexDirection: "row", alignItems: "center", borderWidth: 1, borderRadius: 99, paddingHorizontal: 12, paddingVertical: 7 },
  favoriteIcon: { fontSize: 16, marginRight: 5 },
  favoriteText: { fontSize: 11, fontWeight: "800" },
  controlCard: { borderRadius: 22, borderWidth: 1, padding: 16, marginTop: 15 },
  controlHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 },
  controlTitle: { fontSize: 17, fontWeight: "800", marginTop: 4 },
  controlValue: { fontSize: 11, fontWeight: "800", marginTop: 3 },
  fontGrid: { flexDirection: "row", flexWrap: "wrap", marginHorizontal: -4 },
  fontOption: { width: "50%", flexDirection: "row", alignItems: "center", borderWidth: 1, borderRadius: 14, padding: 10, marginBottom: 8, paddingHorizontal: 10 },
  fontSample: { width: 29, fontSize: 22, fontWeight: "800", textAlign: "center", marginRight: 8 },
  fontLabel: { fontSize: 12, fontWeight: "800" },
  fontCaption: { fontSize: 9, marginTop: 2 },
  motionRail: { flexDirection: "row", borderRadius: 14, padding: 4 },
  motionOption: { flex: 1, alignItems: "center", borderRadius: 11, paddingVertical: 9 },
  motionLabel: { fontSize: 12, fontWeight: "900" },
  motionCaption: { fontSize: 9, marginTop: 2, fontWeight: "700" },
  presetHeading: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginTop: 28, marginBottom: 12 },
  activePreset: { fontSize: 10, fontWeight: "800" },
  presetRail: { paddingRight: 16 },
  presetCard: { width: 146, borderRadius: 17, borderWidth: 1, padding: 12, marginRight: 9 },
  presetSwatch: { width: 24, height: 5, borderRadius: 3, marginBottom: 17 },
  presetLabel: { fontSize: 12, fontWeight: "900" },
  presetMeta: { fontSize: 9, textTransform: "uppercase", letterSpacing: 0.6, marginTop: 5 },
  browseButton: { flexDirection: "row", alignItems: "center", justifyContent: "center", borderWidth: 1, borderRadius: 14, paddingVertical: 13, marginTop: 20 },
  browseButtonText: { fontSize: 12, fontWeight: "900" },
  browseArrow: { fontSize: 18, marginLeft: 8, marginTop: -2 },
  pressed: { opacity: 0.7, transform: [{ scale: 0.985 }] },
});
