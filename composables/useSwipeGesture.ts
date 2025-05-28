import { ref, onMounted, onUnmounted, computed } from "vue";
import type { Ref } from "vue";

interface SwipeOptions {
  threshold?: number; // minimum distance for a swipe
  timeout?: number; // maximum time for a swipe
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onSwipeUp?: () => void;
  onSwipeDown?: () => void;
  onSwipeStart?: () => void;
  onSwipeMove?: (progress: number) => void;
  onSwipeEnd?: () => void;
}

export function useSwipeGesture(
  element: Ref<HTMLElement | null>,
  options: SwipeOptions = {}
) {
  const {
    threshold = 50,
    timeout = 500,
    onSwipeLeft,
    onSwipeRight,
    onSwipeUp,
    onSwipeDown,
    onSwipeStart,
    onSwipeMove,
    onSwipeEnd,
  } = options;

  const startX = ref(0);
  const startY = ref(0);
  const startTime = ref(0);
  const currentX = ref(0);
  const currentY = ref(0);
  const isSwiping = ref(false);
  const isMouseDown = ref(false);

  // Generic start handler for both touch and mouse
  const handleStart = (clientX: number, clientY: number) => {
    startX.value = clientX;
    startY.value = clientY;
    currentX.value = clientX;
    currentY.value = clientY;
    startTime.value = Date.now();
    isSwiping.value = true;
    onSwipeStart?.();
  };

  // Generic move handler for both touch and mouse
  const handleMove = (
    clientX: number,
    clientY: number,
    event?: Event,
    preventDefault = true
  ) => {
    if (!isSwiping.value) return;

    if (preventDefault && event) {
      event.preventDefault();
    }

    const deltaX = clientX - startX.value;
    const deltaY = clientY - startY.value;

    // Only proceed if movement is significant
    if (Math.abs(deltaX) > 10 || Math.abs(deltaY) > 10) {
      currentX.value = clientX;
      currentY.value = clientY;
      const progress = deltaX / window.innerWidth;
      onSwipeMove?.(progress);

      if (preventDefault && event) {
        // Only prevent default for significant movement
        event.preventDefault();
      }
    }
  };

  // Generic end handler for both touch and mouse
  const handleEnd = () => {
    if (!isSwiping.value) return;

    const deltaX = currentX.value - startX.value;
    const deltaY = startY.value - currentY.value; // Inverted for natural up/down
    const deltaTime = Date.now() - startTime.value;

    if (deltaTime <= timeout) {
      const absX = Math.abs(deltaX);
      const absY = Math.abs(deltaY);

      if (absX >= threshold || absY >= threshold) {
        // Determine if it's primarily horizontal or vertical
        if (absX > absY) {
          // Horizontal swipe
          if (deltaX > 0) {
            onSwipeRight?.();
          } else {
            onSwipeLeft?.();
          }
        } else {
          // Vertical swipe
          if (deltaY > 0) {
            onSwipeUp?.();
          } else {
            onSwipeDown?.();
          }
        }
      }
    }

    isSwiping.value = false;
    isMouseDown.value = false;
    onSwipeEnd?.();
  };

  // Touch event handlers
  const handleTouchStart = (e: TouchEvent) => {
    const touch = e.touches[0];
    handleStart(touch.clientX, touch.clientY);
  };

  const handleTouchMove = (e: TouchEvent) => {
    const touch = e.touches[0];
    handleMove(touch.clientX, touch.clientY, e, true);
  };

  const handleTouchEnd = () => {
    handleEnd();
  };

  // Mouse event handlers for desktop testing
  const handleMouseDown = (e: MouseEvent) => {
    isMouseDown.value = true;
    handleStart(e.clientX, e.clientY);
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isMouseDown.value) return;
    handleMove(e.clientX, e.clientY, e, false);
  };

  const handleMouseUp = () => {
    if (!isMouseDown.value) return;
    handleEnd();
  };

  // Prevent context menu on long press
  const handleContextMenu = (e: Event) => {
    if (isSwiping.value) {
      e.preventDefault();
    }
  };

  onMounted(() => {
    const el = element.value;
    if (!el) return;

    // Touch events
    el.addEventListener("touchstart", handleTouchStart, { passive: false });
    el.addEventListener("touchmove", handleTouchMove, { passive: false });
    el.addEventListener("touchend", handleTouchEnd, { passive: true });

    // Mouse events for desktop
    el.addEventListener("mousedown", handleMouseDown);
    el.addEventListener("mousemove", handleMouseMove);
    el.addEventListener("mouseup", handleMouseUp);
    el.addEventListener("mouseleave", handleMouseUp); // Handle mouse leaving element

    // Prevent context menu during swipe
    el.addEventListener("contextmenu", handleContextMenu);
  });

  onUnmounted(() => {
    const el = element.value;
    if (!el) return;

    // Remove touch events
    el.removeEventListener("touchstart", handleTouchStart);
    el.removeEventListener("touchmove", handleTouchMove);
    el.removeEventListener("touchend", handleTouchEnd);

    // Remove mouse events
    el.removeEventListener("mousedown", handleMouseDown);
    el.removeEventListener("mousemove", handleMouseMove);
    el.removeEventListener("mouseup", handleMouseUp);
    el.removeEventListener("mouseleave", handleMouseUp);

    // Remove context menu prevention
    el.removeEventListener("contextmenu", handleContextMenu);
  });

  return {
    isSwiping,
    progress: computed(() => {
      if (!isSwiping.value) return 0;
      return (currentX.value - startX.value) / window.innerWidth;
    }),
  };
}
