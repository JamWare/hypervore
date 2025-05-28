<template>
  <div ref="swiperContainer" class="swiper-container">
    <!-- Stack of cards -->
    <div class="cards-stack">
      <div
        v-for="(video, index) in visibleVideos"
        :key="video.id || index"
        ref="cards"
        :class="['card', { 'is-dragging': isDragging && index === 0 }]"
        :style="getCardStyle(index)"
      >
        <!-- Card content -->
        <div class="card-content">
          <VideoCard
            :video="video"
            :is-being-dragged="isDragging && index === 0"
            @underhyped="handleUnderhyped(video)"
            @overhyped="handleOverhyped(video)"
          />
        </div>
      </div>

      <!-- Empty state when no videos -->
      <div v-if="validVideos.length === 0" class="card empty-state">
        <div
          class="flex items-center justify-center h-64 bg-gray-100 rounded-xl"
        >
          <p class="text-gray-500">No more videos to show</p>
        </div>
      </div>
    </div>

    <!-- Back Button -->
    <BackButton
      :can-go-back="canGoBack"
      :is-loading="isLoading"
      @go-back="handleGoBack"
    />

    <!-- Loading indicator -->
    <div
      v-if="isLoading"
      class="absolute inset-0 flex items-center justify-center bg-white bg-opacity-75"
    >
      <div
        class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, computed, onMounted, onUnmounted } from "vue";
import { useSwipeGesture } from "~/composables/useSwipeGesture";
import { useSettingsStore } from "~/stores/settings";
import { useInteractionStore } from "~/stores/interactions";
import { useHaptics } from "~/composables/useHaptics";
import { storeToRefs } from "pinia";
import BackButton from "./BackButton.vue";
import type { Video } from "~/types";

interface Props {
  videos: Video[];
  isLoading?: boolean;
  canGoBack?: boolean;
  currentVideoIndex?: number;
}

const props = withDefaults(defineProps<Props>(), {
  isLoading: false,
  canGoBack: false,
  currentVideoIndex: 0,
});

const emit = defineEmits([
  "underhyped",
  "overhyped",
  "loadMore",
  "goBack",
  "swipeStateChange",
  "nextVideo",
]);

// Store instances
const settingsStore = useSettingsStore();
const interactionStore = useInteractionStore();
const { triggerHaptic } = useHaptics();
const { settings, isPredictionMode, isNavigationMode, isHapticEnabled } =
  storeToRefs(settingsStore);

// Filter out invalid videos
const validVideos = computed(() => {
  console.log("📹 Raw videos from props:", props.videos);

  const filtered = props.videos.filter((video) => {
    const isValid =
      video &&
      typeof video === "object" &&
      video.id &&
      video.title &&
      typeof video.duration === "number";

    if (!isValid) {
      console.log("❌ Invalid video:", {
        video,
        hasVideo: !!video,
        isObject: typeof video === "object",
        hasId: !!(video && video.id),
        hasTitle: !!(video && video.title),
        durationIsNumber: !!(video && typeof video.duration === "number"),
        actualDuration: video && video.duration,
        durationType: video && typeof video.duration,
      });
    }

    return isValid;
  });

  console.log(
    `📹 Valid videos count: ${filtered.length}`,
    filtered.map((v) => v.title)
  );
  return filtered;
});

const swiperContainer = ref<HTMLElement | null>(null);
const isDragging = ref(false);
const swipeDirection = ref<"left" | "right" | null>(null);
const swipeProgress = ref(0);

// Use the currentVideoIndex from props instead of internal state
const currentIndex = computed(() => props.currentVideoIndex);

// Touch/drag state
const dragX = ref(0);
const dragY = ref(0);
const dragDirection = ref<"left" | "right" | "up" | "down" | null>(null);

// Computed property for visible videos (show 3 cards in stack)
const visibleVideos = computed(() => {
  const videos = validVideos.value;
  return videos.slice(currentIndex.value, currentIndex.value + 3);
});

// Initialize swipe gesture handling
const { isSwiping } = useSwipeGesture(swiperContainer, {
  threshold: 80, // Increased threshold for more deliberate swipes
  timeout: 800, // Increased timeout for better gesture recognition
  onSwipeStart: () => {
    console.log("👆 Swipe started");
    isDragging.value = true;
    emit("swipeStateChange", {
      isDragging: true,
      swipeDirection: null,
      swipeProgress: 0,
      dragDirection: null,
      dragX: 0,
      dragY: 0,
    });
  },
  onSwipeMove: (p) => {
    swipeProgress.value = p;
    swipeDirection.value = p > 0 ? "right" : "left";
    dragX.value = p * window.innerWidth;
    dragDirection.value = p > 0 ? "right" : "left";
    console.log(
      `👆 Swipe progress: ${p.toFixed(2)}, direction: ${swipeDirection.value}`
    );
    emit("swipeStateChange", {
      isDragging: true,
      swipeDirection: swipeDirection.value,
      swipeProgress: p,
      dragDirection: dragDirection.value,
      dragX: dragX.value,
      dragY: dragY.value,
    });
  },
  onSwipeEnd: () => {
    console.log("👆 Swipe ended");
    isDragging.value = false;

    // Preserve swipe direction for fade-out animation
    const currentSwipeDirection = swipeDirection.value;
    const currentDragDirection = dragDirection.value;

    // Reset progress and drag values but keep direction for animation
    swipeProgress.value = 0;
    dragX.value = 0;
    dragY.value = 0;

    emit("swipeStateChange", {
      isDragging: false,
      swipeDirection: currentSwipeDirection, // Keep direction for fade-out
      swipeProgress: 0,
      dragDirection: currentDragDirection, // Keep drag direction for fade-out
      dragX: 0,
      dragY: 0,
    });

    // Reset local direction values after a delay to allow for fade-out
    setTimeout(() => {
      swipeDirection.value = null;
      dragDirection.value = null;
    }, 3600); // Allow time for complete fade-out sequence (3500ms + 100ms buffer)
  },
  onSwipeLeft: () => {
    console.log(`👈 Swipe LEFT detected! Current index: ${currentIndex.value}`);
    if (visibleVideos.value[0]) {
      const video = visibleVideos.value[0];
      console.log("🔴 Triggering OH! (Overhyped) for:", video.title);

      // Trigger haptic feedback if enabled
      if (isHapticEnabled.value) {
        triggerHaptic("left");
      }

      // Handle different swipe modes
      if (isPredictionMode.value) {
        // Prediction mode: left = OH! (overhyped) - content has peaked
        //interactionStore.recordPrediction(video, "overhyped");
        handleOverhyped(video);
      } else {
        // Navigation mode: left = previous video
        handleGoBack();
      }
    } else {
      console.log("❌ No valid video at current index");
    }
  },
  onSwipeRight: () => {
    console.log(
      `👉 Swipe RIGHT detected! Current index: ${currentIndex.value}`
    );
    if (visibleVideos.value[0]) {
      const video = visibleVideos.value[0];
      console.log("🟢 Triggering UH! (Underhyped) for:", video.title);

      // Trigger haptic feedback if enabled
      if (isHapticEnabled.value) {
        triggerHaptic("right");
      }

      // Handle different swipe modes
      if (isPredictionMode.value) {
        // Prediction mode: right = UH! (underhyped) - content will gain traction
        //interactionStore.recordPrediction(video, "underhyped");
        handleUnderhyped(video);
      } else {
        // Navigation mode: right = next video
        //advanceToNext();
        emit("nextVideo", video);
      }
    } else {
      console.log("❌ No valid video at current index");
    }
  },
  onSwipeUp: () => {
    console.log(`👆 Swipe UP detected! Current index: ${currentIndex.value}`);
    if (visibleVideos.value[0]) {
      const video = visibleVideos.value[0];
      console.log("💖 Triggering HyperLike for:", video.title);
      dragDirection.value = "up";

      // Trigger haptic feedback if enabled
      if (isHapticEnabled.value) {
        triggerHaptic("up");
      }

      // Record HyperLike
      interactionStore.recordHyperLike(video);

      // Don't advance to next video for HyperLike in prediction mode
      if (isNavigationMode.value) {
        // In navigation mode, up swipe doesn't advance
        console.log("💖 HyperLike recorded (navigation mode)");
      }
    } else {
      console.log("❌ No valid video at current index");
    }
  },
  onSwipeDown: () => {
    console.log(`👇 Swipe DOWN detected! Current index: ${currentIndex.value}`);
    if (visibleVideos.value[0]) {
      const video = visibleVideos.value[0];
      console.log("⬇️ Triggering custom action for:", video.title);
      dragDirection.value = "down";

      // Trigger haptic feedback if enabled
      if (isHapticEnabled.value) {
        triggerHaptic("down");
      }

      // Handle custom down swipe action based on settings
      handleCustomAction(video);
    } else {
      console.log("❌ No valid video at current index");
    }
  },
});

// Watch for swipe state changes
watch(isSwiping, (value) => {
  isDragging.value = value;
});

// Card styling function
const getCardStyle = (index: number) => {
  const baseStyle = {
    zIndex: 3 - index,
    transform: `scale(${1 - index * 0.05}) translateY(${index * 10}px)`,
    opacity: index < 2 ? 1 : 0.5,
  };

  // Apply drag transforms to the top card
  if (index === 0 && isDragging.value) {
    const rotation = dragX.value * 0.1;
    baseStyle.transform = `translateX(${dragX.value}px) translateY(${dragY.value}px) rotate(${rotation}deg)`;
  }

  return baseStyle;
};

// Navigation functions
const advanceToNext = () => {
  // Increased delay to allow for better fade-out animation
  setTimeout(() => {
    // The currentIndex is now managed by the store, so we don't modify it here
    resetDrag();
    // Preload more videos if needed
    if (currentIndex.value >= validVideos.value.length - 3) {
      emit("loadMore");
    }
  }, 800); // Increased from 300ms to 800ms for smoother transition
};

const resetDrag = () => {
  dragX.value = 0;
  dragY.value = 0;
  dragDirection.value = null;
  swipeProgress.value = 0;
  swipeDirection.value = null;
};

const handleUnderhyped = (video: Video) => {
  console.log("🟢 UH! (Underhyped) - Video will gain traction:", video.title);
  emit("underhyped", video);
  // In both modes, advance to next video after prediction/interaction
  console.log("📱 Advancing to next video...");
  advanceToNext();
};

const handleOverhyped = (video: Video) => {
  console.log("🔴 OH! (Overhyped) - Video has peaked:", video.title);
  emit("overhyped", video);
  // In both modes, advance to next video after prediction/interaction
  console.log("📱 Advancing to next video...");
  advanceToNext();
};

const handleGoBack = () => {
  console.log("Back button clicked");
  emit("goBack");
  // The currentIndex is now managed by the store, so we don't modify it here
  resetDrag();
};

const handleCustomAction = async (video: Video) => {
  const downSwipeAction = settings.value.downSwipeAction;

  switch (downSwipeAction) {
    case "share":
      await shareVideo(video);
      break;
    case "save":
      await interactionStore.saveToCollection(video.id, "watch-later");
      showToast("Saved to Watch Later", "success");
      break;
    case "report":
      // Open report dialog or send report
      showToast("Content reported", "info");
      break;
    case "notInterested":
      await interactionStore.markNotInterested(video.id);
      showToast("We'll show you less of this", "info");
      break;
  }
};

const shareVideo = async (video: Video) => {
  // Construct YouTube URL from video ID
  const videoUrl = `https://www.youtube.com/watch?v=${video.id}`;

  if (navigator.share) {
    try {
      await navigator.share({
        title: video.title,
        text: `Check out this video: ${video.title}`,
        url: videoUrl,
      });
    } catch (error) {
      console.log("Share cancelled or failed:", error);
    }
  } else {
    // Fallback: copy to clipboard
    try {
      await navigator.clipboard.writeText(videoUrl);
      showToast("Link copied to clipboard!", "success");
    } catch (error) {
      console.error("Failed to copy to clipboard:", error);
      showToast("Failed to copy link", "error");
    }
  }
};

const showToast = (message: string, type: "success" | "info" | "error") => {
  if (typeof window !== "undefined") {
    const event = new CustomEvent("show-toast", {
      detail: { message, type },
    });
    window.dispatchEvent(event);
  }
};

// Keyboard shortcuts
const handleKeyboard = (e: KeyboardEvent) => {
  const video = visibleVideos.value[0];

  if (!video) return;

  switch (e.key) {
    case "ArrowLeft":
      e.preventDefault();
      if (isPredictionMode.value) {
        handleOverhyped(video);
      } else {
        handleGoBack();
      }
      break;
    case "ArrowRight":
      e.preventDefault();
      if (isPredictionMode.value) {
        handleUnderhyped(video);
      } else {
        console.log("➡️ Advancing to next video with keyboard...");
        // Force reset any lingering back navigation state
        // if (isGoingBack.value) {
        //   isGoingBack.value = false;
        // }
        advanceToNext();
        emit("nextVideo", video);
      }
      break;
    case "ArrowUp":
      e.preventDefault();
      interactionStore.recordHyperLike(video);
      break;
    case "ArrowDown":
      e.preventDefault();
      handleCustomAction(video);
      break;
  }
};

// Lifecycle
onMounted(() => {
  window.addEventListener("keydown", handleKeyboard);
});

onUnmounted(() => {
  window.removeEventListener("keydown", handleKeyboard);
});
</script>

<style scoped>
.swiper-container {
  position: relative;
  width: 100%;
  height: 100vh;
  overflow: hidden;
  background: #0a0a0a;
}

.cards-stack {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.card {
  position: absolute;
  width: 90%;
  max-width: 400px;
  height: 70%;
  max-height: 600px;
  background: #1a1a1a;
  border-radius: 20px;
  overflow: hidden;
  cursor: grab;
  transition: transform 0.2s ease-out, opacity 0.2s ease-out;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
}

.card.is-dragging {
  cursor: grabbing;
  transition: none;
}

.card-content {
  width: 100%;
  height: 100%;
  position: relative;
}

.empty-state {
  background: white;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Mobile Responsive Enhancements */
@media (max-width: 768px) {
  .card {
    width: 85%;
    height: 75%;
  }
}
</style>
