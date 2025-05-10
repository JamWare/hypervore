<template>
  <div class="h-screen flex flex-col bg-gray-100">
    <!-- Header -->
    <header class="bg-white shadow-sm p-4 flex justify-between items-center">
      <h1 class="text-xl font-bold text-primary-600">Hypavore Feed</h1>
      <!-- Category Filter Dropdown -->
      <div class="relative">
        <select
          v-model="selectedCategory"
          @change="handleCategoryChange"
          class="block appearance-none bg-white border border-gray-300 text-gray-700 py-2 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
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
          @like="handleLike"
          @dislike="handleDislike"
          @load-more="handleLoadMore"
        />
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from "vue";
import { storeToRefs } from "pinia";
import { useVideoStore } from "~/stores/videos";
import type { Video } from "~/types";

// Use the video store
const videoStore = useVideoStore();

// Get reactive refs from the store
const { videos, isLoading, hasMore } = storeToRefs(videoStore);

// Get actions from the store
const { fetchVideos, recordInteraction } = videoStore;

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
  if (videos.value.length === 0) {
    fetchVideos(selectedCategory.value);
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

// Handlers for interactions
const handleLike = (video: Video) => {
  recordInteraction(video.id, "like");
};

const handleDislike = (video: Video) => {
  recordInteraction(video.id, "dislike");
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
