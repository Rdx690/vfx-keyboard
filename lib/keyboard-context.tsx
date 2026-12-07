import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useContext, useEffect, useMemo, useState, type PropsWithChildren } from "react";

import { getFontById, getThemeById, type FontStyleId, type KeyboardTheme, type MotionPreset } from "@/constants/keyboard";

const STORAGE_KEY = "@vfxkeys/studio-preferences";

type StoredPreferences = {
  themeId?: string;
  fontStyle?: FontStyleId;
  motion?: MotionPreset;
  favorites?: string[];
};

type KeyboardStudioContextValue = {
  selectedTheme: KeyboardTheme;
  selectedThemeId: string;
  selectedFont: ReturnType<typeof getFontById>;
  selectedFontId: FontStyleId;
  motion: MotionPreset;
  favorites: string[];
  isFavorite: (themeId: string) => boolean;
  setTheme: (themeId: string) => void;
  setFont: (fontStyle: FontStyleId) => void;
  setMotion: (motion: MotionPreset) => void;
  toggleFavorite: (themeId: string) => void;
};

const KeyboardStudioContext = createContext<KeyboardStudioContextValue | null>(null);

export function KeyboardStudioProvider({ children }: PropsWithChildren) {
  const [selectedThemeId, setSelectedThemeId] = useState("violet-signal");
  const [selectedFontId, setSelectedFontId] = useState<FontStyleId>("system");
  const [motion, setMotion] = useState<MotionPreset>("soft");
  const [favorites, setFavorites] = useState<string[]>(["violet-signal"]);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((value) => {
        if (!value) return;
        const stored = JSON.parse(value) as StoredPreferences;
        if (stored.themeId) setSelectedThemeId(stored.themeId);
        if (stored.fontStyle) setSelectedFontId(stored.fontStyle);
        if (stored.motion) setMotion(stored.motion);
        if (stored.favorites) setFavorites(stored.favorites);
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    const stored: StoredPreferences = {
      themeId: selectedThemeId,
      fontStyle: selectedFontId,
      motion,
      favorites,
    };
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(stored)).catch(() => undefined);
  }, [favorites, motion, selectedFontId, selectedThemeId]);

  const value = useMemo<KeyboardStudioContextValue>(
    () => ({
      selectedThemeId,
      selectedTheme: getThemeById(selectedThemeId),
      selectedFontId,
      selectedFont: getFontById(selectedFontId),
      motion,
      favorites,
      isFavorite: (themeId) => favorites.includes(themeId),
      setTheme: (themeId) => setSelectedThemeId(getThemeById(themeId).id),
      setFont: setSelectedFontId,
      setMotion,
      toggleFavorite: (themeId) => {
        setFavorites((current) =>
          current.includes(themeId) ? current.filter((id) => id !== themeId) : [...current, themeId],
        );
      },
    }),
    [favorites, motion, selectedFontId, selectedThemeId],
  );

  return <KeyboardStudioContext.Provider value={value}>{children}</KeyboardStudioContext.Provider>;
}

export function useKeyboardStudio() {
  const value = useContext(KeyboardStudioContext);
  if (!value) throw new Error("useKeyboardStudio must be used inside KeyboardStudioProvider");
  return value;
}
