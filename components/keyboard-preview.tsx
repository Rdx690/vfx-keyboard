import { useEffect, useState } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";

import { KEY_ROWS, type KeyboardTheme, type MotionPreset, type getFontById } from "@/constants/keyboard";

type KeyboardPreviewProps = {
  theme: KeyboardTheme;
  font: ReturnType<typeof getFontById>;
  motion: MotionPreset;
  compact?: boolean;
};

export function KeyboardPreview({ theme, font, motion, compact = false }: KeyboardPreviewProps) {
  const [pulse] = useState(() => new Animated.Value(0));

  useEffect(() => {
    pulse.stopAnimation();
    if (motion === "off") {
      pulse.setValue(0);
      return;
    }

    const duration = motion === "pulse" ? 900 : 1600;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration, useNativeDriver: false }),
        Animated.timing(pulse, { toValue: 0, duration, useNativeDriver: false }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [motion, pulse]);

  const activeGlow = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.12, motion === "pulse" ? 0.34 : 0.23] });
  const accentScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, motion === "pulse" ? 1.08 : 1.03] });

  return (
    <View style={[styles.preview, { backgroundColor: theme.panel, borderColor: theme.outline }, compact && styles.compactPreview]}>
      <Animated.View
        pointerEvents="none"
        style={[styles.glowOrb, { backgroundColor: theme.glow, opacity: activeGlow, transform: [{ scale: accentScale }] }]}
      />
      <View style={styles.previewTopline}>
        <View>
          <Text style={[styles.previewLabel, { color: theme.lightLabel }]}>LIVE PREVIEW</Text>
          <Text style={[styles.previewTitle, { color: theme.keyText }]}>Make every key feel like yours.</Text>
        </View>
        <View style={[styles.liveBadge, { borderColor: theme.outline }]}>
          <View style={[styles.liveDot, { backgroundColor: theme.accent }]} />
          <Text style={[styles.liveBadgeText, { color: theme.lightLabel }]}>ON</Text>
        </View>
      </View>

      {!compact && (
        <View style={styles.phraseRow}>
          <Text style={[styles.phrase, { color: theme.keyText, fontFamily: font.family }]}>Create without limits.</Text>
          <Text style={[styles.cursor, { color: theme.accent }]}>|</Text>
        </View>
      )}

      <View style={styles.keyboard}>
        {KEY_ROWS.map((row, rowIndex) => (
          <View key={`row-${rowIndex}`} style={[styles.keyRow, rowIndex === 1 && styles.rowIndented, rowIndex === 2 && styles.rowSlightlyIndented]}>
            {row.map((key) => {
              const isSpecial = key.length > 1 || ["⇧", "☺", "⌫", "↵"].includes(key);
              const isSpace = key === "space";
              return (
                <View
                  key={key}
                  style={[
                    styles.key,
                    { backgroundColor: isSpecial ? theme.specialKey : theme.keyBackground, borderColor: theme.outline },
                    isSpace && styles.spaceKey,
                    key === "M" && { borderColor: theme.accent },
                  ]}
                >
                  <Text
                    style={[
                      styles.keyText,
                      { color: isSpecial ? theme.lightLabel : theme.keyText, fontFamily: font.family },
                      isSpace && styles.spaceLabel,
                    ]}
                  >
                    {isSpace ? "space" : key}
                  </Text>
                </View>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  preview: { borderRadius: 26, borderWidth: 1, overflow: "hidden", padding: 16, minHeight: 312 },
  compactPreview: { minHeight: 160, padding: 12 },
  glowOrb: { position: "absolute", width: 190, height: 190, borderRadius: 95, top: -86, right: -36 },
  previewTopline: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", zIndex: 1 },
  previewLabel: { fontSize: 10, fontWeight: "800", letterSpacing: 1.4 },
  previewTitle: { fontSize: 13, fontWeight: "700", marginTop: 5, maxWidth: 230 },
  liveBadge: { flexDirection: "row", alignItems: "center", gap: 5, borderWidth: 1, borderRadius: 99, paddingHorizontal: 9, paddingVertical: 5 },
  liveDot: { width: 6, height: 6, borderRadius: 3 },
  liveBadgeText: { fontSize: 9, fontWeight: "800", letterSpacing: 0.8 },
  phraseRow: { flexDirection: "row", alignItems: "center", marginTop: 22, marginBottom: 18 },
  phrase: { fontSize: 21, fontWeight: "800", letterSpacing: -0.4 },
  cursor: { fontSize: 22, fontWeight: "700", marginLeft: 4 },
  keyboard: { gap: 7, marginTop: "auto" },
  keyRow: { flexDirection: "row", gap: 6, justifyContent: "center" },
  rowIndented: { paddingHorizontal: 11 },
  rowSlightlyIndented: { paddingHorizontal: 4 },
  key: { flex: 1, minHeight: 36, borderRadius: 9, borderWidth: 1, alignItems: "center", justifyContent: "center", shadowColor: "#000", shadowOpacity: 0.18, shadowRadius: 4, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  spaceKey: { flex: 3.2 },
  keyText: { fontSize: 11, fontWeight: "800" },
  spaceLabel: { fontSize: 9, letterSpacing: 0.8, textTransform: "uppercase" },
});
