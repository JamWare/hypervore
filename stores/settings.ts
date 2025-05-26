import { defineStore } from "pinia";
import { ref, computed } from "vue";

export type SwipeMode = "prediction" | "navigation";
export type DownSwipeAction = "share" | "save" | "report" | "notInterested";
export type VideoQuality = "auto" | "high" | "medium" | "low";
export type Theme = "dark" | "light" | "system";

export interface Settings {
  swipeMode: SwipeMode;
  downSwipeAction: DownSwipeAction;
  hapticFeedback: boolean;
  autoPlay: boolean;
  videoQuality: VideoQuality;
  theme: Theme;
  showSwipeHints: boolean;
}

export const useSettingsStore = defineStore("settings", () => {
  // Default settings
  const defaultSettings: Settings = {
    swipeMode: "prediction", // Default to the new prediction mode
    downSwipeAction: "share",
    hapticFeedback: true,
    autoPlay: true,
    videoQuality: "auto",
    theme: "dark",
    showSwipeHints: true,
  };

  // Reactive settings state
  const settings = ref<Settings>({ ...defaultSettings });

  // Computed getters
  const isPredictionMode = computed(
    () => settings.value.swipeMode === "prediction"
  );
  const isNavigationMode = computed(
    () => settings.value.swipeMode === "navigation"
  );
  const isHapticEnabled = computed(() => settings.value.hapticFeedback);

  // Load settings from localStorage on initialization
  const loadSettings = () => {
    // Check if we're in a browser environment
    if (typeof window !== "undefined" && window.localStorage) {
      try {
        const stored = localStorage.getItem("hypavore-settings");
        if (stored) {
          const parsedSettings = JSON.parse(stored);
          settings.value = { ...defaultSettings, ...parsedSettings };
        }
      } catch (error) {
        console.warn("Failed to load settings from localStorage:", error);
        settings.value = { ...defaultSettings };
      }
    } else {
      // Server-side or localStorage not available
      settings.value = { ...defaultSettings };
    }
  };

  // Save settings to localStorage
  const saveSettings = () => {
    // Check if we're in a browser environment
    if (typeof window !== "undefined" && window.localStorage) {
      try {
        localStorage.setItem(
          "hypavore-settings",
          JSON.stringify(settings.value)
        );
      } catch (error) {
        console.warn("Failed to save settings to localStorage:", error);
      }
    }
  };

  // Update swipe mode
  const setSwipeMode = (mode: SwipeMode) => {
    settings.value.swipeMode = mode;
    saveSettings();

    // Emit event for components to react to mode change
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("swipe-mode-changed", { detail: mode })
      );
    }
  };

  // Set down swipe action
  const setDownSwipeAction = (action: DownSwipeAction) => {
    settings.value.downSwipeAction = action;
    saveSettings();
  };

  // Toggle haptic feedback
  const toggleHapticFeedback = () => {
    settings.value.hapticFeedback = !settings.value.hapticFeedback;
    saveSettings();
  };

  // Set video quality
  const setVideoQuality = (quality: VideoQuality) => {
    settings.value.videoQuality = quality;
    saveSettings();
  };

  // Set theme
  const setTheme = (theme: Theme) => {
    settings.value.theme = theme;
    saveSettings();
    applyTheme();
  };

  // Apply theme to document
  const applyTheme = () => {
    if (typeof window !== "undefined") {
      if (settings.value.theme === "system") {
        const prefersDark = window.matchMedia(
          "(prefers-color-scheme: dark)"
        ).matches;
        document.documentElement.classList.toggle("dark", prefersDark);
      } else {
        document.documentElement.classList.toggle(
          "dark",
          settings.value.theme === "dark"
        );
      }
    }
  };

  // Toggle swipe hints
  const toggleSwipeHints = () => {
    settings.value.showSwipeHints = !settings.value.showSwipeHints;
    saveSettings();
  };

  // Reset to defaults
  const resetSettings = () => {
    settings.value = { ...defaultSettings };
    saveSettings();
    applyTheme();
  };

  // Initialize settings on store creation
  loadSettings();
  applyTheme();

  return {
    settings,
    isPredictionMode,
    isNavigationMode,
    isHapticEnabled,
    setSwipeMode,
    setDownSwipeAction,
    toggleHapticFeedback,
    setVideoQuality,
    setTheme,
    toggleSwipeHints,
    resetSettings,
    loadSettings,
    saveSettings,
    applyTheme,
  };
});
