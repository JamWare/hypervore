import { defineStore } from "pinia";
import { ref } from "vue";

export type SwipeMode = "prediction" | "navigation";

export interface SwipeSettings {
  mode: SwipeMode;
  hapticFeedback: boolean;
  showSwipeHints: boolean;
}

export const useSettingsStore = defineStore("settings", () => {
  // Default settings
  const defaultSettings: SwipeSettings = {
    mode: "prediction", // Mode 1: left = OH!, right = UH!, both advance to next video
    hapticFeedback: true,
    showSwipeHints: true,
  };

  // Reactive settings state
  const settings = ref<SwipeSettings>({ ...defaultSettings });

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
    settings.value.mode = mode;
    saveSettings();
  };

  // Toggle haptic feedback
  const toggleHapticFeedback = () => {
    settings.value.hapticFeedback = !settings.value.hapticFeedback;
    saveSettings();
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
  };

  // Initialize settings on store creation
  loadSettings();

  return {
    settings,
    setSwipeMode,
    toggleHapticFeedback,
    toggleSwipeHints,
    resetSettings,
    loadSettings,
    saveSettings,
  };
});
