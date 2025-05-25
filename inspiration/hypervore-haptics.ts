// composables/useHaptics.ts
export const useHaptics = () => {
  // Check if the Vibration API is supported
  const isHapticsSupported = () => {
    return 'vibrate' in navigator
  }

  // Different haptic patterns for different actions
  const hapticPatterns = {
    // Quick double tap for OH! (overhyped)
    left: [0, 50, 50, 50],
    
    // Strong single vibration for UH! (underhyped)
    right: [0, 100],
    
    // Three quick pulses for HyperLike
    up: [0, 30, 30, 30, 30, 30],
    
    // Gentle tap for down swipe
    down: [0, 40],
    
    // Light tap for UI interactions
    light: [0, 20],
    
    // Success pattern
    success: [0, 50, 100, 50],
    
    // Error pattern
    error: [0, 200]
  }

  const triggerHaptic = (type: keyof typeof hapticPatterns | number[]) => {
    if (!isHapticsSupported()) return

    try {
      if (Array.isArray(type)) {
        navigator.vibrate(type)
      } else {
        navigator.vibrate(hapticPatterns[type] || hapticPatterns.light)
      }
    } catch (error) {
      console.warn('Haptic feedback failed:', error)
    }
  }

  // Stop any ongoing vibration
  const stopHaptic = () => {
    if (isHapticsSupported()) {
      navigator.vibrate(0)
    }
  }

  return {
    isHapticsSupported,
    triggerHaptic,
    stopHaptic,
    hapticPatterns
  }
}
