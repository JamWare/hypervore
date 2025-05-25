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
    <main class="flex-1 overflow-hidden flex items-center justify-center p-4">
      <div class="w-full max-w-sm h-full">
        <VideoSwiper
          :videos="videos"
          :is-loading="isLoading"
          :can-go-back="canGoBack()"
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
import { onMounted, ref, watch } from "vue";
import { storeToRefs } from "pinia";
import { useVideoStore } from "~/stores/videos";
import SettingsToggle from "~/components/ui/SettingsToggle.vue";
import type { Video } from "~/types";

// Use the video store
const videoStore = useVideoStore();

// Get reactive refs from the store
const { videos, isLoading, hasMore } = storeToRefs(videoStore);

// Get actions from the store
const { fetchVideos, recordPrediction, addToHistory, goBack, canGoBack } =
  videoStore;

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

// Fetch initial videos when the component mounts
onMounted(() => {
  console.log(
    "🏠 Index page mounted, videos.value.length:",
    videos.value.length
  );
  console.log("🏠 Selected category:", selectedCategory.value);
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

// Handler for category change (optional, watcher handles it)
const handleCategoryChange = () => {
  // Watcher handles fetching, but this can be used for other logic if needed
  console.log("Category changed to:", selectedCategory.value);
};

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
    fetchVideos(selectedCategory.value); // Pass current category when loading more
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
</style>
