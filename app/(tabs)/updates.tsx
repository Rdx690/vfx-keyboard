import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useKeyboardStudio } from "@/lib/keyboard-context";
import { notifyDeviceOfUpdate, requestUpdatePermission } from "@/lib/notifications";
import { compareVersions, CURRENT_APP_VERSION, FALLBACK_UPDATE, fetchLatestUpdate, type AppUpdate } from "@/lib/updates";

const ALERTS_KEY = "@vfxkeys/update-alerts-enabled";
const LAST_NOTIFIED_KEY = "@vfxkeys/last-notified-update";

export default function UpdatesScreen() {
  const { selectedTheme } = useKeyboardStudio();
  const [update, setUpdate] = useState<AppUpdate>(FALLBACK_UPDATE);
  const [checking, setChecking] = useState(false);
  const [alertsEnabled, setAlertsEnabled] = useState(false);
  const [lastChecked, setLastChecked] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState("Ready to check for the latest release.");

  const checkForUpdate = useCallback(async (silent = false) => {
    setChecking(true);
    if (!silent) setStatusMessage("Checking the VFX Keys release channel…");
    const nextUpdate = await fetchLatestUpdate();
    setUpdate(nextUpdate);
    setLastChecked(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    setChecking(false);
    setStatusMessage(compareVersions(nextUpdate.latestVersion, CURRENT_APP_VERSION) > 0 ? `Version ${nextUpdate.latestVersion} is ready.` : "You are on the latest version.");

    if (alertsEnabled && compareVersions(nextUpdate.latestVersion, CURRENT_APP_VERSION) > 0) {
      const lastNotified = await AsyncStorage.getItem(LAST_NOTIFIED_KEY);
      if (lastNotified !== nextUpdate.latestVersion) {
        const delivered = await notifyDeviceOfUpdate(nextUpdate);
        if (delivered) await AsyncStorage.setItem(LAST_NOTIFIED_KEY, nextUpdate.latestVersion);
      }
    }
  }, [alertsEnabled]);

  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(ALERTS_KEY)
      .then((value) => {
        if (!cancelled) setAlertsEnabled(value === "true");
      })
      .catch(() => undefined);
    const timer = setTimeout(() => {
      if (!cancelled) void checkForUpdate(true);
    }, 0);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [checkForUpdate]);

  const toggleAlerts = async () => {
    if (alertsEnabled) {
      setAlertsEnabled(false);
      await AsyncStorage.setItem(ALERTS_KEY, "false");
      setStatusMessage("Device update alerts are paused.");
      return;
    }

    const granted = await requestUpdatePermission();
    if (!granted && Platform.OS !== "web") {
      setStatusMessage("Notifications are off. You can enable them in device settings.");
      return;
    }

    setAlertsEnabled(true);
    await AsyncStorage.setItem(ALERTS_KEY, "true");
    setStatusMessage(Platform.OS === "web" ? "In-app update alerts are on for Preview." : "Device update alerts are on.");
  };

  const hasUpdate = compareVersions(update.latestVersion, CURRENT_APP_VERSION) > 0;

  return (
    <View style={[styles.root, { backgroundColor: selectedTheme.screen }]}>
      <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.content}>
            <Text style={[styles.eyebrow, { color: selectedTheme.accent }]}>UPDATE CENTER</Text>
            <Text style={[styles.title, { color: selectedTheme.keyText }]}>Stay in the loop.</Text>
            <Text style={[styles.subtitle, { color: selectedTheme.lightLabel }]}>New keyboard motion, fresh themes, and important app updates live here first.</Text>

            <View style={[styles.statusCard, { backgroundColor: selectedTheme.panel, borderColor: selectedTheme.outline }]}>
              <View style={styles.statusIcon}><Text style={[styles.statusIconText, { color: selectedTheme.screen }]}>↻</Text></View>
              <View style={styles.statusCopy}>
                <Text style={[styles.statusTitle, { color: selectedTheme.keyText }]}>{checking ? "Checking release channel" : statusMessage}</Text>
                <Text style={[styles.statusMeta, { color: selectedTheme.lightLabel }]}>Current version {CURRENT_APP_VERSION}{lastChecked ? ` · Last checked ${lastChecked}` : ""}</Text>
              </View>
              <Pressable onPress={() => void checkForUpdate()} style={({ pressed }) => [styles.checkButton, { borderColor: selectedTheme.accent }, pressed && styles.pressed]}>
                <Text style={[styles.checkButtonText, { color: selectedTheme.accent }]}>{checking ? "…" : "Check"}</Text>
              </Pressable>
            </View>

            {hasUpdate ? (
              <View style={[styles.updateCard, { backgroundColor: selectedTheme.accent, borderColor: selectedTheme.accent }]}>
                <View style={styles.updateCardTop}>
                  <View style={styles.newChip}><Text style={styles.newChipText}>NEW</Text></View>
                  <Text style={[styles.releaseDate, { color: selectedTheme.screen }]}>{update.releasedAt}</Text>
                </View>
                <Text style={[styles.updateTitle, { color: selectedTheme.screen }]}>{update.title}</Text>
                <Text style={[styles.updateSummary, { color: selectedTheme.screen }]}>{update.summary}</Text>
                <View style={styles.notesList}>
                  {update.notes.map((note) => <Text key={note} style={[styles.note, { color: selectedTheme.screen }]}>• {note}</Text>)}
                </View>
              </View>
            ) : (
              <View style={[styles.upToDate, { backgroundColor: selectedTheme.panel, borderColor: selectedTheme.outline }]}>
                <Text style={[styles.upToDateTitle, { color: selectedTheme.keyText }]}>You are up to date.</Text>
                <Text style={[styles.upToDateText, { color: selectedTheme.lightLabel }]}>We’ll keep the studio quiet until there is something worth trying.</Text>
              </View>
            )}

            <View style={[styles.preferenceCard, { backgroundColor: selectedTheme.panel, borderColor: selectedTheme.outline }]}>
              <View style={styles.preferenceCopy}>
                <Text style={[styles.preferenceTitle, { color: selectedTheme.keyText }]}>Device update alerts</Text>
                <Text style={[styles.preferenceText, { color: selectedTheme.lightLabel }]}>{Platform.OS === "web" ? "In-app alerts stay available in Web Preview." : "Get a small device alert when a new release is detected."}</Text>
              </View>
              <Pressable accessibilityRole="switch" accessibilityState={{ checked: alertsEnabled }} onPress={() => void toggleAlerts()} style={[styles.switch, { backgroundColor: alertsEnabled ? selectedTheme.accent : selectedTheme.screen }]}>
                <View style={[styles.switchThumb, alertsEnabled && styles.switchThumbOn]} />
              </Pressable>
            </View>

            <Text style={[styles.footerNote, { color: selectedTheme.lightLabel }]}>Alerts are opt-in. Native notification permission is requested only when you turn this setting on.</Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  safeArea: { flex: 1 },
  scrollContent: { paddingBottom: 38 },
  content: { width: "100%", maxWidth: 680, alignSelf: "center", paddingHorizontal: 20, paddingTop: 18 },
  eyebrow: { fontSize: 10, fontWeight: "900", letterSpacing: 1.6 },
  title: { fontSize: 34, lineHeight: 39, fontWeight: "900", letterSpacing: -1.1, marginTop: 6 },
  subtitle: { fontSize: 14, lineHeight: 21, marginTop: 9, marginBottom: 23, maxWidth: 520 },
  statusCard: { flexDirection: "row", alignItems: "center", borderWidth: 1, borderRadius: 19, padding: 13 },
  statusIcon: { width: 34, height: 34, borderRadius: 12, backgroundColor: "#8B5CF6", justifyContent: "center", alignItems: "center" },
  statusIconText: { fontSize: 20, fontWeight: "900" },
  statusCopy: { flex: 1, marginHorizontal: 10 },
  statusTitle: { fontSize: 11, fontWeight: "800", lineHeight: 16 },
  statusMeta: { fontSize: 9, marginTop: 2 },
  checkButton: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 8 },
  checkButtonText: { fontSize: 10, fontWeight: "900" },
  updateCard: { borderWidth: 1, borderRadius: 22, padding: 18, marginTop: 13 },
  updateCardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  newChip: { backgroundColor: "#0B1020", borderRadius: 99, paddingHorizontal: 8, paddingVertical: 5 },
  newChipText: { color: "#FFFFFF", fontSize: 9, fontWeight: "900", letterSpacing: 1 },
  releaseDate: { fontSize: 10, fontWeight: "800" },
  updateTitle: { fontSize: 24, fontWeight: "900", marginTop: 22, letterSpacing: -0.4 },
  updateSummary: { fontSize: 13, lineHeight: 19, marginTop: 7, maxWidth: 490 },
  notesList: { marginTop: 17 },
  note: { fontSize: 11, fontWeight: "800", lineHeight: 21 },
  upToDate: { borderWidth: 1, borderRadius: 20, padding: 18, marginTop: 13 },
  upToDateTitle: { fontSize: 17, fontWeight: "900" },
  upToDateText: { fontSize: 12, lineHeight: 18, marginTop: 5 },
  preferenceCard: { flexDirection: "row", alignItems: "center", borderWidth: 1, borderRadius: 20, padding: 16, marginTop: 13 },
  preferenceCopy: { flex: 1, paddingRight: 15 },
  preferenceTitle: { fontSize: 14, fontWeight: "900" },
  preferenceText: { fontSize: 11, lineHeight: 17, marginTop: 4 },
  switch: { width: 46, height: 28, borderRadius: 99, padding: 4, justifyContent: "center" },
  switchThumb: { width: 20, height: 20, borderRadius: 10, backgroundColor: "#8290B0", transform: [{ translateX: 0 }] },
  switchThumbOn: { backgroundColor: "#0B1020", transform: [{ translateX: 18 }] },
  footerNote: { fontSize: 10, lineHeight: 15, textAlign: "center", marginTop: 18, paddingHorizontal: 18 },
  pressed: { opacity: 0.7, transform: [{ scale: 0.985 }] },
});
