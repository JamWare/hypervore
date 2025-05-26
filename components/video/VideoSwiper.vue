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

        <!-- Swipe indicators -->
        <div class="swipe-indicators">
          <div
            :class="[
              'indicator',
              'indicator-oh',
              {
                active:
                  dragDirection === 'left' &&
                  Math.abs(dragX) > 50 &&
                  index === 0,
              },
            ]"
          >
            <span class="bubble">{{
              settings.swipeMode === "prediction" ? "OH!" : "DISLIKE"
            }}</span>
          </div>
          <div
            :class="[
              'indicator',
              'indicator-uh',
              {
                active:
                  dragDirection === 'right' &&
                  Math.abs(dragX) > 50 &&
                  index === 0,
              },
            ]"
          >
            <span class="bubble">{{
              settings.swipeMode === "prediction" ? "UH!" : "LIKE"
            }}</span>
          </div>
          <div
            :class="[
              'indicator',
              'indicator-hyperlike',
              {
                active:
                  dragDirection === 'up' && Math.abs(dragY) > 50 && index === 0,
              },
            ]"
          >
            <span class="bubble">💖</span>
          </div>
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

    <!-- Swipe indicators with cartoony OH! and UH! -->
    <div
      class="absolute inset-x-0 top-1/2 -translate-y-1/2 pointer-events-none transition-opacity duration-200"
      :class="{ 'opacity-0': !isDragging }"
    >
      <div class="container mx-auto px-4 flex justify-between items-center">
        <!-- Overhyped (OH!) indicator -->
        <div
          class="relative transition-all duration-300 ease-out"
          :class="{
            'scale-75 opacity-50': swipeDirection !== 'left',
            'scale-125 opacity-100': swipeDirection === 'left',
          }"
          :style="{
            transform: `scale(${
              swipeDirection === 'left'
                ? 1.2 + Math.abs(swipeProgress) * 0.3
                : 0.75
            }) rotate(${
              swipeDirection === 'left' ? Math.abs(swipeProgress) * 10 : 0
            }deg)`,
            opacity:
              swipeDirection === 'left'
                ? 0.7 + Math.abs(swipeProgress) * 0.3
                : 0.5,
          }"
        >
          <div
            class="text-6xl font-black text-red-500 drop-shadow-lg transform -rotate-12"
          >
            OH!
          </div>
          <div
            class="absolute -inset-2 bg-red-500 rounded-full opacity-20 blur-xl"
          />
        </div>

        <!-- Underhyped (UH!) indicator -->
        <div
          class="relative transition-all duration-300 ease-out"
          :class="{
            'scale-75 opacity-50': swipeDirection !== 'right',
            'scale-125 opacity-100': swipeDirection === 'right',
          }"
          :style="{
            transform: `scale(${
              swipeDirection === 'right'
                ? 1.2 + Math.abs(swipeProgress) * 0.3
                : 0.75
            }) rotate(${
              swipeDirection === 'right' ? Math.abs(swipeProgress) * -10 : 0
            }deg)`,
            opacity:
              swipeDirection === 'right'
                ? 0.7 + Math.abs(swipeProgress) * 0.3
                : 0.5,
          }"
        >
          <div
            class="text-6xl font-black text-green-500 drop-shadow-lg transform rotate-12"
          >
            UH!
          </div>
          <div
            class="absolute -inset-2 bg-green-500 rounded-full opacity-20 blur-xl"
          />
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
}

const props = withDefaults(defineProps<Props>(), {
  isLoading: false,
  canGoBack: false,
});

const emit = defineEmits(["underhyped", "overhyped", "loadMore", "goBack"]);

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
const currentIndex = ref(0);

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
  },
  onSwipeMove: (p) => {
    swipeProgress.value = p;
    swipeDirection.value = p > 0 ? "right" : "left";
    dragX.value = p * window.innerWidth;
    dragDirection.value = p > 0 ? "right" : "left";
    console.log(
      `👆 Swipe progress: ${p.toFixed(2)}, direction: ${swipeDirection.value}`
    );
  },
  onSwipeEnd: () => {
    console.log("👆 Swipe ended");
    isDragging.value = false;
    swipeProgress.value = 0;
    swipeDirection.value = null;
    dragX.value = 0;
    dragY.value = 0;
    dragDirection.value = null;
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
        interactionStore.recordPrediction(video, "overhyped");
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
        interactionStore.recordPrediction(video, "underhyped");
        handleUnderhyped(video);
      } else {
        // Navigation mode: right = next video
        advanceToNext();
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
  setTimeout(() => {
    currentIndex.value++;
    resetDrag();
    // Preload more videos if needed
    if (currentIndex.value >= validVideos.value.length - 3) {
      emit("loadMore");
    }
  }, 300);
};

const goToPrevious = () => {
  if (currentIndex.value > 0) {
    currentIndex.value--;
    resetDrag();
  }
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
  // Use goToPrevious for navigation
  goToPrevious();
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
        interactionStore.recordPrediction(video, "overhyped");
        handleOverhyped(video);
      } else {
        handleGoBack();
      }
      break;
    case "ArrowRight":
      e.preventDefault();
      if (isPredictionMode.value) {
        interactionStore.recordPrediction(video, "underhyped");
        handleUnderhyped(video);
      } else {
        advanceToNext();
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

/* Swipe indicators */
.swipe-indicators {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
}

.indicator {
  position: absolute;
  opacity: 0;
  transition: opacity 0.2s ease-out;
}

.indicator.active {
  opacity: 1;
}

.indicator-oh {
  left: 20px;
  top: 50%;
  transform: translateY(-50%);
}

.indicator-uh {
  right: 20px;
  top: 50%;
  transform: translateY(-50%);
}

.indicator-hyperlike {
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
}

/* Comic-style bubbles */
.bubble {
  display: inline-block;
  padding: 12px 24px;
  background: white;
  color: black;
  font-weight: 900;
  font-size: 24px;
  border-radius: 20px;
  position: relative;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.3);
  animation: bubble-pop 0.3s ease-out;
}

.bubble::after {
  content: "";
  position: absolute;
  bottom: -10px;
  left: 50%;
  transform: translateX(-50%);
  width: 0;
  height: 0;
  border-left: 10px solid transparent;
  border-right: 10px solid transparent;
  border-top: 10px solid white;
}

.indicator-oh .bubble {
  background: #ff6b6b;
  color: white;
}

.indicator-oh .bubble::after {
  border-top-color: #ff6b6b;
}

.indicator-uh .bubble {
  background: #4ecdc4;
  color: white;
}

.indicator-uh .bubble::after {
  border-top-color: #4ecdc4;
}

.indicator-hyperlike .bubble {
  background: #ff1744;
  color: white;
}

.indicator-hyperlike .bubble::after {
  border-top-color: #ff1744;
}

/* Animations */
@keyframes bubble-pop {
  0% {
    transform: scale(0.8);
  }
  50% {
    transform: scale(1.2);
  }
  100% {
    transform: scale(1);
  }
}

/* Responsive */
@media (max-width: 768px) {
  .card {
    width: 85%;
    height: 75%;
  }

  .bubble {
    font-size: 20px;
    padding: 10px 20px;
  }
}
</style>
