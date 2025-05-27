<!-- Video feed component with infinite scroll -->
<template>
  <div class="h-full">
    <VideoSwiper
      :videos="videos"
      :is-loading="isLoading"
      :can-go-back="canGoBack"
      :current-video-index="currentVideoIndex"
      @underhyped="handleUnderhyped"
      @overhyped="handleOverhyped"
      @load-more="loadMoreVideos"
      @go-back="handleGoBack"
    />
  </div>
</template>

<script setup lang="ts">
import { onMounted } from "vue";
import { useVideoStore } from "~/stores/videos";
import { storeToRefs } from "pinia";
import VideoSwiper from "./VideoSwiper.vue";
import type { Video } from "~/types";

// Use the video store
const videoStore = useVideoStore();

// Get reactive refs from the store
const { videos, isLoading, hasMore, canGoBack, currentVideoIndex } =
  storeToRefs(videoStore);

// Get actions from the store
const { fetchVideos, recordPrediction, addToHistory, goBack } = videoStore;

// Load initial videos
onMounted(() => {
  fetchVideos();
});

const handleUnderhyped = async (video: Video) => {
  addToHistory(video);
  await recordPrediction(video.id, "underhyped");
};

const handleOverhyped = async (video: Video) => {
  addToHistory(video);
  await recordPrediction(video.id, "overhyped");
};

const handleGoBack = () => {
  const previousVideo = goBack();
  if (previousVideo) {
    console.log("Going back to:", previousVideo.title);
  }
};

const loadMoreVideos = () => {
  if (hasMore.value && !isLoading.value) {
    fetchVideos();
  }
};
</script>
