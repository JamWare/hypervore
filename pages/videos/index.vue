<template>
  <div class="h-screen flex flex-col bg-gray-100">
    <header class="bg-white shadow-sm p-4 text-center">
      <h1 class="text-xl font-bold text-primary-600">Videos Page</h1>
    </header>

    <main class="flex-1 overflow-hidden flex items-center justify-center p-4">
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
        />
      </div>
    </main>

    <!-- Settings Toggle -->
    <SettingsToggle />
  </div>
</template>

<script setup lang="ts">
import { onMounted } from "vue";
import { storeToRefs } from "pinia";
import { useVideoStore } from "~/stores/videos";
import SettingsToggle from "~/components/ui/SettingsToggle.vue";
import type { Video } from "~/types";

// Use the video store
const videoStore = useVideoStore();

// Get reactive refs from the store
const { videos, isLoading, hasMore, canGoBack, currentVideoIndex } =
  storeToRefs(videoStore);

// Get actions from the store
const { fetchVideos, recordPrediction, addToHistory, goBack } = videoStore;

// Fetch initial videos when the component mounts
onMounted(() => {
  if (videos.value.length === 0) {
    fetchVideos();
  }
});

// Handlers for predictions
const handleUnderhyped = (video: Video) => {
  addToHistory(video);
  recordPrediction(video.id, "underhyped");
};

const handleOverhyped = (video: Video) => {
  addToHistory(video);
  recordPrediction(video.id, "overhyped");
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
    fetchVideos();
  }
};
</script>
