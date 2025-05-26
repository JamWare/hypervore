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

    <!-- Enhanced Side Swipe Indicators -->
    <div v-if="isDragging" class="absolute inset-0 pointer-events-none z-50">
      <!-- Left side - OH! indicator with enhanced effects -->
      <div
        v-if="swipeDirection === 'left'"
        class="absolute top-1/2 -translate-y-1/2 indicator-left"
        :style="{
          transform: `translateY(-50%) scale(${
            0.8 + Math.abs(swipeProgress) * 1.2
          }) rotate(${Math.abs(swipeProgress) * 25}deg)`,
          opacity: Math.min(Math.abs(swipeProgress) * 3, 1),
        }"
      >
        <!-- Glow effect background -->
        <div
          class="indicator-glow oh-glow"
          :style="{ opacity: Math.abs(swipeProgress) * 0.8 }"
        ></div>

        <!-- Main bubble -->
        <div class="side-bubble oh-bubble enhanced-bubble">
          <span class="bubble-text">
            {{ settings.swipeMode === "prediction" ? "OH!" : "DISLIKE" }}
          </span>

          <!-- Particle effects -->
          <div class="particles-container">
            <div
              v-for="i in 6"
              :key="i"
              class="particle oh-particle"
              :style="{
                animationDelay: `${i * 0.1}s`,
                opacity: Math.abs(swipeProgress),
              }"
            ></div>
          </div>
        </div>

        <!-- Ripple effect -->
        <div
          class="ripple-effect oh-ripple"
          :style="{
            transform: `scale(${Math.abs(swipeProgress) * 2})`,
            opacity: Math.abs(swipeProgress) * 0.3,
          }"
        ></div>
      </div>

      <!-- Right side - UH! indicator with enhanced effects -->
      <div
        v-if="swipeDirection === 'right'"
        class="absolute top-1/2 -translate-y-1/2 indicator-right"
        :style="{
          transform: `translateY(-50%) scale(${
            0.8 + Math.abs(swipeProgress) * 1.2
          }) rotate(${-Math.abs(swipeProgress) * 25}deg)`,
          opacity: Math.min(Math.abs(swipeProgress) * 3, 1),
        }"
      >
        <!-- Glow effect background -->
        <div
          class="indicator-glow uh-glow"
          :style="{ opacity: Math.abs(swipeProgress) * 0.8 }"
        ></div>

        <!-- Main bubble -->
        <div class="side-bubble uh-bubble enhanced-bubble">
          <span class="bubble-text">
            {{ settings.swipeMode === "prediction" ? "UH!" : "LIKE" }}
          </span>

          <!-- Particle effects -->
          <div class="particles-container">
            <div
              v-for="i in 6"
              :key="i"
              class="particle uh-particle"
              :style="{
                animationDelay: `${i * 0.1}s`,
                opacity: Math.abs(swipeProgress),
              }"
            ></div>
          </div>
        </div>

        <!-- Ripple effect -->
        <div
          class="ripple-effect uh-ripple"
          :style="{
            transform: `scale(${Math.abs(swipeProgress) * 2})`,
            opacity: Math.abs(swipeProgress) * 0.3,
          }"
        ></div>
      </div>

      <!-- Top - HyperLike indicator with enhanced effects -->
      <div
        v-if="dragDirection === 'up'"
        class="absolute top-8 left-1/2 -translate-x-1/2"
        :style="{
          transform: `translateX(-50%) scale(${
            0.8 + Math.abs(dragY) / 80
          }) rotate(${Math.abs(dragY) * 0.2}deg)`,
          opacity: Math.min(Math.abs(dragY) / 80, 1),
        }"
      >
        <!-- Glow effect background -->
        <div
          class="indicator-glow hyperlike-glow"
          :style="{ opacity: Math.abs(dragY) / 100 }"
        ></div>

        <!-- Main bubble -->
        <div class="side-bubble hyperlike-bubble enhanced-bubble">
          <span class="bubble-text">💖</span>

          <!-- Heart particles -->
          <div class="particles-container">
            <div
              v-for="i in 8"
              :key="i"
              class="particle heart-particle"
              :style="{
                animationDelay: `${i * 0.15}s`,
                opacity: Math.abs(dragY) / 100,
              }"
            >
              💖
            </div>
          </div>
        </div>

        <!-- Ripple effect -->
        <div
          class="ripple-effect hyperlike-ripple"
          :style="{
            transform: `scale(${Math.abs(dragY) / 50})`,
            opacity: Math.abs(dragY) / 150,
          }"
        ></div>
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

/* Enhanced Indicator Positioning - Far Beyond Card Boundaries */
.indicator-left {
  left: 8px; /* Mobile: very close to screen edge */
}

.indicator-right {
  right: 8px; /* Mobile: very close to screen edge */
}

/* Tablet positioning - extend beyond cards */
@media (min-width: 768px) {
  .indicator-left {
    left: 3vw; /* 3% of viewport width from left edge */
  }

  .indicator-right {
    right: 3vw; /* 3% of viewport width from right edge */
  }
}

/* Desktop positioning - much further out for dramatic effect */
@media (min-width: 1024px) {
  .indicator-left {
    left: 6vw; /* 6% of viewport width from left edge */
  }

  .indicator-right {
    right: 6vw; /* 6% of viewport width from right edge */
  }
}

/* Large desktop - maximum extension */
@media (min-width: 1280px) {
  .indicator-left {
    left: 10vw; /* 10% of viewport width from left edge */
  }

  .indicator-right {
    right: 10vw; /* 10% of viewport width from right edge */
  }
}

/* Ultra-wide screens - even more dramatic */
@media (min-width: 1920px) {
  .indicator-left {
    left: 15vw; /* 15% of viewport width from left edge */
  }

  .indicator-right {
    right: 15vw; /* 15% of viewport width from right edge */
  }
}

/* Enhanced Side Bubble Indicators */
.side-bubble {
  display: inline-block;
  padding: 12px 24px;
  font-weight: 900;
  font-size: 24px;
  border-radius: 20px;
  position: relative;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(10px);
  transition: all 0.3s cubic-bezier(0.68, -0.55, 0.265, 1.55);
  overflow: visible;
  z-index: 10;
}

.enhanced-bubble {
  animation: enhanced-bubble-entrance 0.4s
    cubic-bezier(0.68, -0.55, 0.265, 1.55);
  transform-origin: center;
}

.bubble-text {
  position: relative;
  z-index: 2;
  display: block;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

/* Glow Effects */
.indicator-glow {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 200%;
  height: 200%;
  border-radius: 50%;
  filter: blur(20px);
  z-index: -1;
  animation: glow-pulse 1.5s ease-in-out infinite alternate;
}

.oh-glow {
  background: radial-gradient(
    circle,
    rgba(255, 107, 107, 0.6) 0%,
    transparent 70%
  );
}

.uh-glow {
  background: radial-gradient(
    circle,
    rgba(78, 205, 196, 0.6) 0%,
    transparent 70%
  );
}

.hyperlike-glow {
  background: radial-gradient(
    circle,
    rgba(255, 23, 68, 0.6) 0%,
    transparent 70%
  );
}

/* Ripple Effects */
.ripple-effect {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 100px;
  height: 100px;
  border-radius: 50%;
  z-index: -2;
  animation: ripple-expand 1s ease-out infinite;
}

.oh-ripple {
  border: 3px solid rgba(255, 107, 107, 0.4);
}

.uh-ripple {
  border: 3px solid rgba(78, 205, 196, 0.4);
}

.hyperlike-ripple {
  border: 3px solid rgba(255, 23, 68, 0.4);
}

/* Particle Container */
.particles-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  overflow: visible;
}

/* Particle Effects */
.particle {
  position: absolute;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  animation: particle-float 2s ease-in-out infinite;
}

.oh-particle {
  background: #ff6b6b;
  box-shadow: 0 0 10px rgba(255, 107, 107, 0.8);
}

.uh-particle {
  background: #4ecdc4;
  box-shadow: 0 0 10px rgba(78, 205, 196, 0.8);
}

.heart-particle {
  font-size: 12px;
  width: auto;
  height: auto;
  background: none;
  animation: heart-float 2.5s ease-in-out infinite;
}

/* Desktop enhancements */
@media (min-width: 768px) {
  .side-bubble {
    padding: 16px 32px;
    font-size: 32px;
    border-radius: 25px;
    box-shadow: 0 12px 30px rgba(0, 0, 0, 0.5);
  }

  .particle {
    width: 10px;
    height: 10px;
  }

  .heart-particle {
    font-size: 16px;
  }
}

@media (min-width: 1024px) {
  .side-bubble {
    padding: 20px 40px;
    font-size: 36px;
    border-radius: 30px;
  }

  .particle {
    width: 12px;
    height: 12px;
  }

  .heart-particle {
    font-size: 18px;
  }
}

@media (min-width: 1280px) {
  .side-bubble {
    padding: 24px 48px;
    font-size: 40px;
    border-radius: 35px;
  }

  .particle {
    width: 14px;
    height: 14px;
  }

  .heart-particle {
    font-size: 20px;
  }
}

/* Enhanced Bubble Colors with Gradients */
.oh-bubble {
  background: linear-gradient(
    135deg,
    rgba(255, 107, 107, 0.95) 0%,
    rgba(255, 80, 80, 0.95) 100%
  );
  color: white;
  border: 3px solid #ff6b6b;
  box-shadow: 0 8px 20px rgba(255, 107, 107, 0.4),
    inset 0 2px 4px rgba(255, 255, 255, 0.2);
}

.uh-bubble {
  background: linear-gradient(
    135deg,
    rgba(78, 205, 196, 0.95) 0%,
    rgba(50, 180, 170, 0.95) 100%
  );
  color: white;
  border: 3px solid #4ecdc4;
  box-shadow: 0 8px 20px rgba(78, 205, 196, 0.4),
    inset 0 2px 4px rgba(255, 255, 255, 0.2);
}

.hyperlike-bubble {
  background: linear-gradient(
    135deg,
    rgba(255, 23, 68, 0.95) 0%,
    rgba(220, 20, 60, 0.95) 100%
  );
  color: white;
  border: 3px solid #ff1744;
  font-size: 28px;
  box-shadow: 0 8px 20px rgba(255, 23, 68, 0.4),
    inset 0 2px 4px rgba(255, 255, 255, 0.2);
}

/* Enhanced Animations */
@keyframes enhanced-bubble-entrance {
  0% {
    transform: scale(0.3) rotate(-180deg);
    opacity: 0;
  }
  50% {
    transform: scale(1.3) rotate(-90deg);
    opacity: 0.8;
  }
  100% {
    transform: scale(1) rotate(0deg);
    opacity: 1;
  }
}

@keyframes glow-pulse {
  0% {
    transform: translate(-50%, -50%) scale(0.8);
    opacity: 0.3;
  }
  100% {
    transform: translate(-50%, -50%) scale(1.2);
    opacity: 0.7;
  }
}

@keyframes ripple-expand {
  0% {
    transform: translate(-50%, -50%) scale(0.5);
    opacity: 0.8;
  }
  100% {
    transform: translate(-50%, -50%) scale(2);
    opacity: 0;
  }
}

@keyframes particle-float {
  0% {
    transform: translateY(0px) translateX(0px) scale(0.5);
    opacity: 0;
  }
  25% {
    opacity: 1;
  }
  100% {
    transform: translateY(-30px) translateX(20px) scale(1);
    opacity: 0;
  }
}

@keyframes heart-float {
  0% {
    transform: translateY(0px) translateX(0px) scale(0.5) rotate(0deg);
    opacity: 0;
  }
  25% {
    opacity: 1;
  }
  100% {
    transform: translateY(-40px) translateX(15px) scale(1.2) rotate(360deg);
    opacity: 0;
  }
}

/* Particle positioning variations */
.particle:nth-child(1) {
  top: 20%;
  left: 10%;
  animation-delay: 0s;
}
.particle:nth-child(2) {
  top: 30%;
  left: 80%;
  animation-delay: 0.2s;
}
.particle:nth-child(3) {
  top: 60%;
  left: 20%;
  animation-delay: 0.4s;
}
.particle:nth-child(4) {
  top: 70%;
  left: 70%;
  animation-delay: 0.6s;
}
.particle:nth-child(5) {
  top: 40%;
  left: 50%;
  animation-delay: 0.8s;
}
.particle:nth-child(6) {
  top: 80%;
  left: 40%;
  animation-delay: 1s;
}
.particle:nth-child(7) {
  top: 15%;
  left: 60%;
  animation-delay: 1.2s;
}
.particle:nth-child(8) {
  top: 85%;
  left: 15%;
  animation-delay: 1.4s;
}

/* Mobile Responsive Enhancements */
@media (max-width: 768px) {
  .card {
    width: 85%;
    height: 75%;
  }

  /* Mobile-specific bubble adjustments */
  .side-bubble {
    font-size: 20px;
    padding: 10px 20px;
    border-radius: 15px;
  }

  /* Reduce particle effects on mobile for performance */
  .particles-container {
    display: none;
  }

  /* Simplify glow effects on mobile */
  .indicator-glow {
    filter: blur(10px);
    width: 150%;
    height: 150%;
  }

  /* Adjust positioning for mobile */
  .indicator-left {
    left: 4px;
  }

  .indicator-right {
    right: 4px;
  }
}

/* Performance optimizations for older devices */
@media (max-width: 480px) {
  .ripple-effect {
    display: none; /* Disable ripple on very small screens */
  }

  .enhanced-bubble {
    animation: none; /* Simplify animations on very small screens */
  }
}
</style>
