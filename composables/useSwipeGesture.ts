import { ref, onMounted, onUnmounted } from 'vue'

interface SwipeOptions {
  threshold?: number // minimum distance for a swipe
  timeout?: number // maximum time for a swipe
  onSwipeLeft?: () => void
  onSwipeRight?: () => void
  onSwipeStart?: () => void
  onSwipeMove?: (progress: number) => void
  onSwipeEnd?: () => void
}

export function useSwipeGesture(element: Ref<HTMLElement | null>, options: SwipeOptions = {}) {
  const {
    threshold = 50,
    timeout = 300,
    onSwipeLeft,
    onSwipeRight,
    onSwipeStart,
    onSwipeMove,
    onSwipeEnd
  } = options

  const startX = ref(0)
  const startY = ref(0)
  const startTime = ref(0)
  const currentX = ref(0)
  const isSwiping = ref(false)

  const handleTouchStart = (e: TouchEvent) => {
    const touch = e.touches[0]
    startX.value = touch.clientX
    startY.value = touch.clientY
    currentX.value = touch.clientX
    startTime.value = Date.now()
    isSwiping.value = true
    onSwipeStart?.()
  }

  const handleTouchMove = (e: TouchEvent) => {
    if (!isSwiping.value) return

    const touch = e.touches[0]
    const deltaX = touch.clientX - startX.value
    const deltaY = touch.clientY - startY.value

    // If vertical scrolling is detected, stop the swipe
    if (Math.abs(deltaY) > Math.abs(deltaX)) {
      isSwiping.value = false
      onSwipeEnd?.()
      return
    }

    currentX.value = touch.clientX
    const progress = deltaX / window.innerWidth
    onSwipeMove?.(progress)

    // Prevent default to stop scrolling
    e.preventDefault()
  }

  const handleTouchEnd = () => {
    if (!isSwiping.value) return

    const deltaX = currentX.value - startX.value
    const deltaTime = Date.now() - startTime.value

    if (deltaTime <= timeout) {
      if (Math.abs(deltaX) >= threshold) {
        if (deltaX > 0) {
          onSwipeRight?.()
        } else {
          onSwipeLeft?.()
        }
      }
    }

    isSwiping.value = false
    onSwipeEnd?.()
  }

  onMounted(() => {
    const el = element.value
    if (!el) return

    el.addEventListener('touchstart', handleTouchStart, { passive: false })
    el.addEventListener('touchmove', handleTouchMove, { passive: false })
    el.addEventListener('touchend', handleTouchEnd)
  })

  onUnmounted(() => {
    const el = element.value
    if (!el) return

    el.removeEventListener('touchstart', handleTouchStart)
    el.removeEventListener('touchmove', handleTouchMove)
    el.removeEventListener('touchend', handleTouchEnd)
  })

  return {
    isSwiping,
    progress: computed(() => {
      if (!isSwiping.value) return 0
      return (currentX.value - startX.value) / window.innerWidth
    })
  }
} 