import Constants from "expo-constants";

import { apiCall } from "@/lib/_core/api";

export const CURRENT_APP_VERSION = Constants.expoConfig?.version ?? "1.0.0";

export type AppUpdate = {
  latestVersion: string;
  releasedAt: string;
  title: string;
  summary: string;
  notes: string[];
  kind: "app" | "theme";
};

export const FALLBACK_UPDATE: AppUpdate = {
  latestVersion: "1.1.0",
  releasedAt: "2026-12-04",
  title: "New motion controls",
  summary: "Dial in the energy of every keypress with a softer, calmer motion preset.",
  notes: ["Soft motion is now available in every theme", "Rose Static joins the theme gallery", "Faster favorite syncing on launch"],
  kind: "app",
};

export function compareVersions(left: string, right: string) {
  const a = left.split(".").map(Number);
  const b = right.split(".").map(Number);
  for (let index = 0; index < Math.max(a.length, b.length); index += 1) {
    const leftPart = a[index] ?? 0;
    const rightPart = b[index] ?? 0;
    if (leftPart > rightPart) return 1;
    if (leftPart < rightPart) return -1;
  }
  return 0;
}

export async function fetchLatestUpdate(): Promise<AppUpdate> {
  try {
    return await apiCall<AppUpdate>("/api/app/update");
  } catch {
    return FALLBACK_UPDATE;
  }
}
