import { Platform } from "react-native";
import * as Notifications from "expo-notifications";

import type { AppUpdate } from "@/lib/updates";

export async function requestUpdatePermission() {
  if (Platform.OS === "web") return false;

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("updates", {
      name: "VFX Keys updates",
      importance: Notifications.AndroidImportance.DEFAULT,
      vibrationPattern: [0, 180, 80, 180],
      lightColor: "#8B5CF6",
    });
  }

  const current = await Notifications.getPermissionsAsync();
  if (current.status === "granted") return true;
  const requested = await Notifications.requestPermissionsAsync();
  return requested.status === "granted";
}

export async function notifyDeviceOfUpdate(update: AppUpdate) {
  if (Platform.OS === "web") return false;

  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: `VFX Keys ${update.latestVersion} is ready`,
        body: update.summary,
        data: { type: "app-update", version: update.latestVersion },
      },
      trigger: { seconds: 1, channelId: "updates" } as never,
    });
    return true;
  } catch {
    return false;
  }
}
