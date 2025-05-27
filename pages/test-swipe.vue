<template>
  <div class="h-screen flex flex-col bg-gray-100">
    <header class="bg-white shadow-sm p-4 text-center">
      <h1 class="text-xl font-bold text-primary-600">Swipe Test Page</h1>
      <p class="text-sm text-gray-600 mt-2">
        Test swipe gestures: Left = OH! (Overhyped), Right = UH! (Underhyped)
      </p>
    </header>

    <main class="flex-1 overflow-hidden flex items-center justify-center p-4">
      <div class="w-full max-w-sm h-full">
        <!-- Debug Info -->
        <div class="bg-white p-4 rounded-lg mb-4 text-sm">
          <h3 class="font-bold mb-2">Debug Info:</h3>
          <p>Videos loaded: {{ videos.length }}</p>
          <p>Is loading: {{ isLoading }}</p>
          <p>Can go back: {{ canGoBack }}</p>
          <p>History length: {{ videoHistory.length }}</p>
        </div>

        <!-- Video Swiper -->
        <VideoSwiper
          :videos="videos"
          :is-loading="isLoading"
          :can-go-back="canGoBack"
          :current-video-index="currentVideoIndex"
          @underhyped="handleUnderhyped"
          @overhyped="handleOverhyped"
          @load-more="handleLoadMore"
          @go-back="handleGoBack"
        />
      </div>
    </main>

    <!-- Console Log Display -->
    <div
      class="bg-black text-green-400 p-4 h-32 overflow-y-auto text-xs font-mono"
    >
      <h4 class="text-white font-bold mb-2">Console Logs:</h4>
      <div v-for="(log, index) in consoleLogs" :key="index" class="mb-1">
        {{ log }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { storeToRefs } from "pinia";
import { useVideoStore } from "~/stores/videos";
import type { Video } from "~/types";

// Use the video store
const videoStore = useVideoStore();

// Get reactive refs from the store
const {
  videos,
  isLoading,
  hasMore,
  videoHistory,
  canGoBack,
  currentVideoIndex,
} = storeToRefs(videoStore);

// Get actions from the store
const { fetchVideos, recordPrediction, addToHistory, goBack } = videoStore;

// Console logs for debugging
const consoleLogs = ref<string[]>([]);

// Override console.log to capture logs
const originalConsoleLog = console.log;
console.log = (...args: unknown[]) => {
  originalConsoleLog(...args);
  const logMessage = args
    .map((arg) => (typeof arg === "object" ? JSON.stringify(arg) : String(arg)))
    .join(" ");
  consoleLogs.value.push(`${new Date().toLocaleTimeString()}: ${logMessage}`);
  // Keep only last 20 logs
  if (consoleLogs.value.length > 20) {
    consoleLogs.value.shift();
  }
};

// Fetch initial videos when the component mounts
onMounted(() => {
  console.log("🚀 Test page mounted, fetching videos...");
  if (videos.value.length === 0) {
    fetchVideos();
  }
});

// Handlers for predictions
const handleUnderhyped = (video: Video) => {
  console.log("✅ Test page received UH! event for:", video.title);
  addToHistory(video);
  recordPrediction(video.id, "underhyped");
};

const handleOverhyped = (video: Video) => {
  console.log("✅ Test page received OH! event for:", video.title);
  addToHistory(video);
  recordPrediction(video.id, "overhyped");
};

// Handler for going back
const handleGoBack = () => {
  console.log("✅ Test page received go back event");
  const previousVideo = goBack();
  if (previousVideo) {
    console.log("✅ Going back to:", previousVideo.title);
  }
};

// Handler for loading more videos
const handleLoadMore = () => {
  console.log("✅ Test page received load more event");
  if (hasMore.value) {
    fetchVideos();
  }
};
</script>
