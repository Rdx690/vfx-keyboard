export type MotionPreset = "off" | "soft" | "pulse";
export type FontStyleId = "system" | "serif" | "mono" | "rounded";

export type KeyboardTheme = {
  id: string;
  name: string;
  descriptor: string;
  accent: string;
  accentSecondary: string;
  screen: string;
  panel: string;
  keyBackground: string;
  keyText: string;
  specialKey: string;
  outline: string;
  glow: string;
  lightLabel: string;
};

export const KEYBOARD_THEMES: KeyboardTheme[] = [
  {
    id: "violet-signal",
    name: "Violet Signal",
    descriptor: "Night mode / electric calm",
    accent: "#A78BFA",
    accentSecondary: "#22D3EE",
    screen: "#0B1020",
    panel: "#121933",
    keyBackground: "#1A2342",
    keyText: "#F5F3FF",
    specialKey: "#5B4BC4",
    outline: "#353F75",
    glow: "#8B5CF6",
    lightLabel: "#C4B5FD",
  },
  {
    id: "acid-pulse",
    name: "Acid Pulse",
    descriptor: "High energy / lime flash",
    accent: "#D7FF63",
    accentSecondary: "#34D399",
    screen: "#0A1514",
    panel: "#10211E",
    keyBackground: "#17332D",
    keyText: "#F4FFE0",
    specialKey: "#477C38",
    outline: "#31604B",
    glow: "#A3E635",
    lightLabel: "#BEF264",
  },
  {
    id: "blue-hour",
    name: "Blue Hour",
    descriptor: "Soft focus / cool clarity",
    accent: "#7DD3FC",
    accentSecondary: "#60A5FA",
    screen: "#071321",
    panel: "#0E2038",
    keyBackground: "#153353",
    keyText: "#E0F2FE",
    specialKey: "#2E62A1",
    outline: "#2C557C",
    glow: "#38BDF8",
    lightLabel: "#BAE6FD",
  },
  {
    id: "rose-static",
    name: "Rose Static",
    descriptor: "Warm glow / quiet drama",
    accent: "#FDA4AF",
    accentSecondary: "#F0ABFC",
    screen: "#1B0D19",
    panel: "#29152A",
    keyBackground: "#3A1C39",
    keyText: "#FFF1F2",
    specialKey: "#86426C",
    outline: "#6E325D",
    glow: "#F472B6",
    lightLabel: "#FECDD3",
  },
];

export const FONT_STYLES: Array<{
  id: FontStyleId;
  label: string;
  caption: string;
  family: string;
  sample: string;
}> = [
  { id: "system", label: "System", caption: "Clean and familiar", family: "sans-serif", sample: "Aa" },
  { id: "serif", label: "Decorative", caption: "Editorial contrast", family: "serif", sample: "Aa" },
  { id: "mono", label: "Mono", caption: "Tech signal", family: "monospace", sample: "Aa" },
  { id: "rounded", label: "Rounded", caption: "Soft and friendly", family: "sans-serif-rounded", sample: "Aa" },
];

export const KEY_ROWS = [
  ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
  ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
  ["⇧", "Z", "X", "C", "V", "B", "N", "M", "⌫"],
  ["123", "☺", "space", "↵"],
];

export const PRESETS: Array<{
  id: string;
  label: string;
  themeId: string;
  fontStyle: FontStyleId;
  motion: MotionPreset;
}> = [
  { id: "night-run", label: "Night Run", themeId: "violet-signal", fontStyle: "mono", motion: "pulse" },
  { id: "clean-glow", label: "Clean Glow", themeId: "blue-hour", fontStyle: "system", motion: "soft" },
  { id: "soft-signal", label: "Soft Signal", themeId: "rose-static", fontStyle: "serif", motion: "off" },
];

export function getThemeById(themeId: string) {
  return KEYBOARD_THEMES.find((theme) => theme.id === themeId) ?? KEYBOARD_THEMES[0];
}

export function getFontById(fontId: FontStyleId) {
  return FONT_STYLES.find((font) => font.id === fontId) ?? FONT_STYLES[0];
}
