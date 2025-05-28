<template>
  <div class="h-screen flex flex-col bg-gray-100">
    <!-- Header -->
    <header class="bg-white shadow-sm p-4 flex justify-between items-center">
      <h1 class="text-xl font-bold text-primary-600">Hypavore Feed</h1>
      <!-- Category Filter Dropdown -->
      <div class="relative">
        <select
          v-model="selectedCategory"
          class="block appearance-none bg-white border border-gray-300 text-gray-700 py-2 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
          @change="handleCategoryChange"
        >
          <option value="All">All Categories</option>
          <option
            v-for="category in categories"
            :key="category"
            :value="category"
          >
            {{ category }}
          </option>
        </select>
        <div
          class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700"
        >
          <svg
            class="fill-current h-4 w-4"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
          >
            <path
              d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"
            />
          </svg>
        </div>
      </div>
    </header>

    <!-- Main Content Area -->
    <main
      class="flex-1 overflow-hidden flex items-center justify-center p-4 relative"
    >
      <div class="w-full max-w-sm h-full">
        <VideoSwiper
          :videos="videos"
          :is-loading="isLoading"
          :can-go-back="canGoBack"
          :current-video-index="currentVideoIndex"
          @underhyped="handleUnderhyped"
          @overhyped="handleOverhyped"
          @load-more="handleLoadMore"
          @go-back="handleGoBack"
          @swipe-state-change="handleSwipeStateChange"
          @next-video="handleNextVideo"
        />
      </div>

      <!-- Enhanced Side Swipe Indicators - Outside the cards stack -->
      <div
        v-if="swipeState.isDragging || swipeState.swipeDirection"
        class="absolute inset-0 pointer-events-none z-50"
      >
        <!-- Left side - OH! indicator with enhanced effects -->
        <div
          v-if="swipeState.swipeDirection === 'left'"
          class="absolute top-1/2 left-4 -translate-y-1/2 indicator-container"
          :class="{
            'fade-out':
              swipeState.isFadingOut && swipeState.swipeDirection === 'left',
          }"
          :style="{
            transform: `translateY(-50%) scale(${
              1.5 + Math.abs(swipeState.swipeProgress) * 2.5
            }) rotate(${Math.abs(swipeState.swipeProgress) * 25}deg)`,
            opacity: swipeState.isDragging
              ? Math.min(Math.abs(swipeState.swipeProgress) * 4 + 0.3, 0.95)
              : 0.95,
          }"
        >
          <!-- Glow effect background -->
          <div
            class="indicator-glow oh-glow"
            :style="{ opacity: Math.abs(swipeState.swipeProgress) * 0.8 }"
          />

          <!-- Main bubble -->
          <div class="side-bubble oh-bubble enhanced-bubble">
            <span class="bubble-text">OH!</span>

            <!-- Particle effects -->
            <div class="particles-container">
              <div
                v-for="i in 6"
                :key="i"
                class="particle oh-particle"
                :style="{
                  animationDelay: `${i * 0.1}s`,
                  opacity: Math.abs(swipeState.swipeProgress),
                }"
              />
            </div>
          </div>

          <!-- Ripple effect -->
          <div
            class="ripple-effect oh-ripple"
            :style="{
              transform: `scale(${Math.abs(swipeState.swipeProgress) * 2})`,
              opacity: Math.abs(swipeState.swipeProgress) * 0.3,
            }"
          />
        </div>

        <!-- Right side - UH! indicator with enhanced effects -->
        <div
          v-if="swipeState.swipeDirection === 'right'"
          class="absolute top-1/2 right-4 -translate-y-1/2 indicator-container"
          :class="{
            'fade-out':
              swipeState.isFadingOut && swipeState.swipeDirection === 'right',
          }"
          :style="{
            transform: `translateY(-50%) scale(${
              1.5 + Math.abs(swipeState.swipeProgress) * 2.5
            }) rotate(${-Math.abs(swipeState.swipeProgress) * 25}deg)`,
            opacity: swipeState.isDragging
              ? Math.min(Math.abs(swipeState.swipeProgress) * 4 + 0.3, 0.95)
              : 0.95,
          }"
        >
          <!-- Glow effect background -->
          <div
            class="indicator-glow uh-glow"
            :style="{ opacity: Math.abs(swipeState.swipeProgress) * 0.8 }"
          />

          <!-- Main bubble -->
          <div class="side-bubble uh-bubble enhanced-bubble">
            <span class="bubble-text">UH!</span>

            <!-- Particle effects -->
            <div class="particles-container">
              <div
                v-for="i in 6"
                :key="i"
                class="particle uh-particle"
                :style="{
                  animationDelay: `${i * 0.1}s`,
                  opacity: Math.abs(swipeState.swipeProgress),
                }"
              />
            </div>
          </div>

          <!-- Ripple effect -->
          <div
            class="ripple-effect uh-ripple"
            :style="{
              transform: `scale(${Math.abs(swipeState.swipeProgress) * 2})`,
              opacity: Math.abs(swipeState.swipeProgress) * 0.3,
            }"
          />
        </div>
      </div>
    </main>

    <!-- Settings Toggle -->
    <SettingsToggle />
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from "vue";
import { storeToRefs } from "pinia";
import { useVideoStore } from "~/stores/videos";
import SettingsToggle from "~/components/ui/SettingsToggle.vue";
import type { Video } from "~/types";
import { useSettingsStore } from "~/stores/settings";

// Use the video store
const videoStore = useVideoStore();

// Use the settings store
const settingsStore = useSettingsStore();

// Get reactive refs from the store
const { videos, isLoading, hasMore, canGoBack, currentVideoIndex } =
  storeToRefs(videoStore);

// Get actions from the store
const { fetchVideos, recordPrediction, addToHistory, goBack } = videoStore;

// State for category filter
const selectedCategory = ref("All");
// Hardcoded categories to match sample data for testing
const categories = ref([
  "Film & Animation",
  "Autos & Vehicles",
  "Music",
  "Pets & Animals",
  "Sports",
  "Travel & Events",
  "Gaming",
  "Comedy",
  "Entertainment",
  "News & Politics",
  "Howto & Style",
  "Education",
  "Science & Technology",
]);

// State for swipe indicators
const swipeState = ref({
  isDragging: false,
  swipeDirection: null as "left" | "right" | null,
  swipeProgress: 0,
  dragDirection: null as "left" | "right" | "up" | "down" | null,
  dragX: 0,
  dragY: 0,
  isFadingOut: false,
});

// Fetch initial videos when the component mounts
onMounted(() => {
  console.log("🏠 Index page onMounted called!");
  console.log(
    "🏠 Index page mounted, videos.value.length:",
    videos.value.length
  );
  console.log("🏠 Selected category:", selectedCategory.value);
  console.log("🏠 fetchVideos function:", typeof fetchVideos);
  if (videos.value.length === 0) {
    console.log("🏠 Calling fetchVideos...");
    fetchVideos(selectedCategory.value);
  } else {
    console.log("🏠 Videos already exist, skipping fetch");
  }
});

// Watch for changes in selectedCategory and fetch videos
watch(selectedCategory, (newCategory) => {
  fetchVideos(newCategory);
});

// Handler for next video
const handleNextVideo = (video: Video) => {
  addToHistory(video);
  console.log("Next video index:", currentVideoIndex.value);
};

// Handler for category change (optional, watcher handles it)
const handleCategoryChange = () => {
  // Watcher handles fetching, but this can be used for other logic if needed
  console.log("Category changed to:", selectedCategory.value);
};

// Handlers for predictions
const handleUnderhyped = async (video: Video) => {
  try {
    console.log("🏠 handleUnderhyped called with video:", {
      id: video.id,
      _id: video._id,
      title: video.title,
    });
    addToHistory(video);
    await recordPrediction(video.id, "underhyped");
  } catch (error) {
    console.error("🏠 Error in handleUnderhyped:", error);
  }
};

const handleOverhyped = async (video: Video) => {
  try {
    console.log("🏠 handleOverhyped called with video:", {
      id: video.id,
      _id: video._id,
      title: video.title,
    });
    addToHistory(video);
    await recordPrediction(video.id, "overhyped");
  } catch (error) {
    console.error("🏠 Error in handleOverhyped:", error);
  }
};

// Handler for going back
const handleGoBack = () => {
  const previousVideo = goBack();
  if (previousVideo) {
    // The video will be shown again from history
    console.log("Going back to:", previousVideo.title);
  }
};

// Handler for loading more videos
const handleLoadMore = () => {
  if (hasMore.value) {
    fetchVideos(selectedCategory.value); // Pass current category when loading more
  }
};

// Handler for swipe state changes
const handleSwipeStateChange = (state: {
  isDragging: boolean;
  swipeDirection: "left" | "right" | null;
  swipeProgress: number;
  dragDirection: "left" | "right" | "up" | "down" | null;
  dragX: number;
  dragY: number;
}) => {
  // Get current mode from settings store
  const isPredictionMode = settingsStore.isPredictionMode;

  // If in navigation mode, don't show OH!/UH! indicators
  if (
    !isPredictionMode &&
    (state.swipeDirection === "left" || state.swipeDirection === "right")
  ) {
    // For navigation mode, either don't update swipeState or set swipeDirection to null
    swipeState.value = {
      ...state,
      swipeDirection: null, // Don't show directional indicators in navigation mode
      isFadingOut: state.isDragging ? false : swipeState.value.isFadingOut,
    };
    return;
  }

  // If starting a new drag, reset fade-out state
  if (state.isDragging && !swipeState.value.isDragging) {
    swipeState.value.isFadingOut = false;
  }

  // Update state while preserving isFadingOut if not starting new drag
  swipeState.value = {
    ...state,
    isFadingOut: state.isDragging ? false : swipeState.value.isFadingOut,
  };

  // If dragging just ended, start extended fade-out sequence
  if (!state.isDragging && state.swipeDirection) {
    // First, keep the indicator visible for a longer moment to show the selection
    setTimeout(() => {
      // Start the fade-out animation
      if (!swipeState.value.isDragging) {
        swipeState.value.isFadingOut = true;
      }
    }, 1000); // Increased from 600ms to 1000ms for better visibility

    // Then clear everything after the full fade-out completes
    setTimeout(() => {
      if (!swipeState.value.isDragging) {
        swipeState.value.swipeDirection = null;
        swipeState.value.isFadingOut = false;
      }
    }, 3500); // Increased total time: 1000ms + 2500ms fade = 3500ms
  }
};
</script>

<style>
/* Ensure html and body take full height */
html,
body,
#__nuxt {
  height: 100%;
  margin: 0;
  padding: 0;
}

/* Indicator Container */
.indicator-container {
  transition: opacity 0.4s ease-out, transform 0.4s ease-out;
}

.indicator-container.fade-out {
  animation: fade-out-indicator 2.5s ease-out forwards;
}

/* Enhanced Side Bubble Indicators */
.side-bubble {
  display: inline-block;
  padding: 16px 32px;
  font-weight: 900;
  font-size: 32px;
  border-radius: 25px;
  position: relative;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(15px);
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

/* Enhanced Animations */
@keyframes fade-out-indicator {
  0% {
    opacity: 0.95;
    transform: translateY(-50%) scale(4);
  }
  20% {
    opacity: 0.92;
    transform: translateY(-50%) scale(3.9);
  }
  40% {
    opacity: 0.85;
    transform: translateY(-50%) scale(3.5);
  }
  60% {
    opacity: 0.7;
    transform: translateY(-50%) scale(2.8);
  }
  75% {
    opacity: 0.5;
    transform: translateY(-50%) scale(2);
  }
  85% {
    opacity: 0.3;
    transform: translateY(-50%) scale(1.5);
  }
  95% {
    opacity: 0.1;
    transform: translateY(-50%) scale(1.1);
  }
  100% {
    opacity: 0;
    transform: translateY(-50%) scale(1);
  }
}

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

/* Particle positioning variations */
.particle:nth-child(1) {
  top: 20%;
  left: 10%;
  animation-delay: 0s;
}

.particle:nth-child(2) {
  top: 40%;
  left: 20%;
  animation-delay: 0.2s;
}

.particle:nth-child(3) {
  top: 60%;
  left: 30%;
  animation-delay: 0.4s;
}

.particle:nth-child(4) {
  top: 80%;
  left: 40%;
  animation-delay: 0.6s;
}

.particle:nth-child(5) {
  top: 30%;
  left: 50%;
  animation-delay: 0.8s;
}

.particle:nth-child(6) {
  top: 70%;
  left: 60%;
  animation-delay: 1s;
}

/* Desktop enhancements */
@media (min-width: 768px) {
  .side-bubble {
    padding: 20px 40px;
    font-size: 40px;
    border-radius: 30px;
    box-shadow: 0 16px 40px rgba(0, 0, 0, 0.6);
  }

  .particle {
    width: 12px;
    height: 12px;
  }
}

@media (min-width: 1024px) {
  .side-bubble {
    padding: 28px 56px;
    font-size: 48px;
    border-radius: 35px;
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.7);
  }

  .particle {
    width: 14px;
    height: 14px;
  }
}

@media (min-width: 1280px) {
  .side-bubble {
    padding: 32px 64px;
    font-size: 56px;
    border-radius: 40px;
    box-shadow: 0 24px 60px rgba(0, 0, 0, 0.8);
  }

  .particle {
    width: 16px;
    height: 16px;
  }
}

/* Mobile Responsive Enhancements */
@media (max-width: 768px) {
  /* Mobile-specific bubble adjustments */
  .side-bubble {
    font-size: 28px;
    padding: 14px 28px;
    border-radius: 20px;
    box-shadow: 0 12px 30px rgba(0, 0, 0, 0.6);
  }

  /* Reduce particle effects on mobile for performance */
  .particles-container {
    display: none;
  }

  /* Simplify glow effects on mobile */
  .indicator-glow {
    filter: blur(15px);
    width: 180%;
    height: 180%;
  }
}

/* Add this to your existing <style> section */
.swiper-container,
.card,
.card-content {
  user-select: none;
  -webkit-user-select: none;
  -moz-user-select: none;
  -ms-user-select: none;
}
</style>
