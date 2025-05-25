// stores/settings.ts
import { defineStore } from 'pinia'

export type SwipeMode = 'prediction' | 'navigation'
export type DownSwipeAction = 'share' | 'save' | 'report' | 'notInterested'

interface Settings {
  swipeMode: SwipeMode
  downSwipeAction: DownSwipeAction
  hapticFeedback: boolean
  autoPlay: boolean
  videoQuality: 'auto' | 'high' | 'medium' | 'low'
  theme: 'dark' | 'light' | 'system'
}

export const useSettingsStore = defineStore('settings', {
  state: (): Settings => ({
    swipeMode: 'prediction', // Default to the new prediction mode
    downSwipeAction: 'share',
    hapticFeedback: true,
    autoPlay: true,
    videoQuality: 'auto',
    theme: 'dark'
  }),

  getters: {
    isPredictionMode: (state) => state.swipeMode === 'prediction',
    isNavigationMode: (state) => state.swipeMode === 'navigation',
    isHapticEnabled: (state) => state.hapticFeedback
  },

  actions: {
    setSwipeMode(mode: SwipeMode) {
      this.swipeMode = mode
      
      // Emit event for components to react to mode change
      const nuxtApp = useNuxtApp()
      nuxtApp.$bus.emit('swipe-mode-changed', mode)
    },

    setDownSwipeAction(action: DownSwipeAction) {
      this.downSwipeAction = action
    },

    toggleHapticFeedback() {
      this.hapticFeedback = !this.hapticFeedback
    },

    setVideoQuality(quality: Settings['videoQuality']) {
      this.videoQuality = quality
    },

    setTheme(theme: Settings['theme']) {
      this.theme = theme
      this.applyTheme()
    },

    applyTheme() {
      if (this.theme === 'system') {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
        document.documentElement.classList.toggle('dark', prefersDark)
      } else {
        document.documentElement.classList.toggle('dark', this.theme === 'dark')
      }
    },

    resetToDefaults() {
      this.$reset()
    }
  },

  persist: {
    storage: persistedState.localStorage,
    paths: ['swipeMode', 'downSwipeAction', 'hapticFeedback', 'autoPlay', 'videoQuality', 'theme']
  }
})
