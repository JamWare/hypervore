import { ref, onMounted, onUnmounted, computed } from "vue";
import type { Ref } from "vue";

interface SwipeOptions {
  threshold?: number; // minimum distance for a swipe
  timeout?: number; // maximum time for a swipe
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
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
    onSwipeStart,
    onSwipeMove,
    onSwipeEnd,
  } = options;

  const startX = ref(0);
  const startY = ref(0);
  const startTime = ref(0);
  const currentX = ref(0);
  const isSwiping = ref(false);
  const isMouseDown = ref(false);

  // Generic start handler for both touch and mouse
  const handleStart = (clientX: number, clientY: number) => {
    startX.value = clientX;
    startY.value = clientY;
    currentX.value = clientX;
    startTime.value = Date.now();
    isSwiping.value = true;
    onSwipeStart?.();
  };

  // Generic move handler for both touch and mouse
  const handleMove = (
    clientX: number,
    clientY: number,
    preventDefault = true
  ) => {
    if (!isSwiping.value) return;

    const deltaX = clientX - startX.value;
    const deltaY = clientY - startY.value;

    // If vertical scrolling is detected, stop the swipe
    if (Math.abs(deltaY) > Math.abs(deltaX) && Math.abs(deltaY) > 20) {
      isSwiping.value = false;
      isMouseDown.value = false;
      onSwipeEnd?.();
      return;
    }

    // Only proceed if horizontal movement is significant
    if (Math.abs(deltaX) > 10) {
      currentX.value = clientX;
      const progress = deltaX / window.innerWidth;
      onSwipeMove?.(progress);

      if (preventDefault) {
        // Only prevent default for significant horizontal movement
        event?.preventDefault?.();
      }
    }
  };

  // Generic end handler for both touch and mouse
  const handleEnd = () => {
    if (!isSwiping.value) return;

    const deltaX = currentX.value - startX.value;
    const deltaTime = Date.now() - startTime.value;

    if (deltaTime <= timeout && Math.abs(deltaX) >= threshold) {
      if (deltaX > 0) {
        onSwipeRight?.();
      } else {
        onSwipeLeft?.();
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
    handleMove(touch.clientX, touch.clientY, true);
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
    handleMove(e.clientX, e.clientY, false);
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
