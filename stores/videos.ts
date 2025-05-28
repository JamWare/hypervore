import { defineStore } from "pinia";
import { ref, computed } from "vue";
import { apiService } from "~/services/api.service";
import type { Video } from "~/types";

export const useVideoStore = defineStore("videos", () => {
  console.log("🏪 Video store initialized");
  const videos = ref<Video[]>([]);
  const currentPage = ref(1);
  const isLoading = ref(false);
  const hasMore = ref(true);
  const error = ref<string | null>(null);
  const currentCategory = ref<string | undefined>(undefined); // Track current category
  const videoHistory = ref<string[]>([]); // Track video IDs for back navigation
  const isGoingBack = ref(false); // Flag to indicate if we're going back
  const currentVideoIndex = ref(0); // Track which video is currently being shown

  async function fetchVideos(category?: string) {
    console.log("🏪 Store: fetchVideos called with category:", category);

    // If category changes, reset state
    if (category !== undefined && category !== currentCategory.value) {
      console.log("🏪 Store: Category changed, resetting state");
      reset();
      currentCategory.value = category;
    }

    // Don't fetch if already loading or no more videos for the current category
    if (isLoading.value || !hasMore.value) {
      console.log(
        "🏪 Store: Skipping fetch - isLoading:",
        isLoading.value,
        "hasMore:",
        hasMore.value
      );
      return;
    }

    console.log("🏪 Store: Starting fetch - page:", currentPage.value);
    error.value = null; // Reset error state before new fetch
    isLoading.value = true;

    try {
      console.log("🏪 Store: About to call apiService.getTopVideos");
      const response = await apiService.getTopVideos(
        currentPage.value,
        10,
        currentCategory.value
      );

      console.log("🏪 Store: Received response:", response);

      // Check if we got valid data
      if (response.data && Array.isArray(response.data)) {
        console.log(
          "🏪 Store: Response data is valid array with",
          response.data.length,
          "items"
        );

        // Filter out any invalid videos
        const validVideos = response.data.filter(
          (video) =>
            video && typeof video === "object" && video.id && video.title
        );

        console.log(
          "🏪 Store: Valid videos after filtering:",
          validVideos.length
        );
        console.log(
          "🏪 Store: Valid videos with IDs:",
          validVideos.map((v) => ({
            id: v.id,
            _id: v._id,
            title: v.title,
            duration: v.duration,
          }))
        );

        if (validVideos.length > 0) {
          if (currentPage.value === 1) {
            // Replace videos if it's the first page for a new category
            videos.value = validVideos;
          } else {
            // Otherwise, push videos for pagination
            videos.value.push(...validVideos);
          }
          currentPage.value++;
          // Check if we have more pages
          if (response.pagination) {
            hasMore.value = currentPage.value <= response.pagination.totalPages;
          } else {
            // If no pagination info, assume no more pages if less than limit is returned
            hasMore.value = validVideos.length === 10;
          }
          console.log(
            "🏪 Store: Updated videos array, total count:",
            videos.value.length
          );
        } else {
          hasMore.value = false;
          console.log("🏪 Store: No valid videos found");
        }
      } else {
        hasMore.value = false;
        console.log("🏪 Store: Invalid response format");
      }
    } catch (e) {
      error.value = e instanceof Error ? e.message : "Failed to fetch videos";
      hasMore.value = false; // Prevent further fetching on error
      console.error("🏪 Store: Error fetching videos:", e);
    } finally {
      isLoading.value = false;
      console.log("🏪 Store: Fetch completed");
    }
  }

  async function recordInteraction(
    videoId: string,
    action: "underhyped" | "overhyped"
  ) {
    try {
      await apiService.recordInteraction(videoId, action);
      // Remove the video from the list after successful interaction
      videos.value = videos.value.filter((v) => v.id !== videoId);
      // If we're running low on videos, fetch more for the current category
      if (videos.value.length < 5 && hasMore.value) {
        fetchVideos(currentCategory.value);
      }
    } catch (e) {
      error.value =
        e instanceof Error ? e.message : "Failed to record interaction";
      // Don't remove the video if the interaction failed
    }
  }

  // Add video to history when user interacts with it
  function addToHistory(video: Video) {
    // Don't add to history if we're going back
    if (isGoingBack.value) {
      isGoingBack.value = false;
      return;
    }

    // Store the current video ID in history before moving to next
    const currentVideoId = video.id;

    // Don't add duplicate videos to history
    const existingIndex = videoHistory.value.findIndex(
      (videoId) => videoId === currentVideoId
    );
    if (existingIndex !== -1) {
      // Remove the existing entry so we can add it to the end (most recent)
      videoHistory.value.splice(existingIndex, 1);
    }

    // Limit history to last 20 videos for performance
    if (videoHistory.value.length >= 20) {
      videoHistory.value.shift();
    }
    videoHistory.value.push(currentVideoId);

    // Move to next video in the array
    if (currentVideoIndex.value < videos.value.length - 1) {
      currentVideoIndex.value++;
    }
  }

  // Go back to previous video
  function goBack(): Video | null {
    if (videoHistory.value.length > 0) {
      const previousVideoId = videoHistory.value.pop();
      if (previousVideoId) {
        isGoingBack.value = true;

        // Find the video in the current videos array by ID
        const videoIndex = videos.value.findIndex(
          (v) => v.id === previousVideoId
        );

        if (videoIndex !== -1) {
          // Set the current video index to the found video
          currentVideoIndex.value = videoIndex;

          //Reset isGoingBack after a short delay to ensure state is consistent
          setTimeout(() => {
            isGoingBack.value = false;
          }, 50);

          return videos.value[videoIndex];
        }
      }
    }
    isGoingBack.value = false; // Ensure flag is reset even if no video
    // is found

    return null;
  }

  // Check if we can go back (computed property)
  const canGoBack = computed(() => {
    return videoHistory.value.length > 0;
  });

  // Get the current video based on the current index
  const currentVideo = computed(() => {
    return videos.value[currentVideoIndex.value] || null;
  });

  // Record prediction (replaces recordInteraction)
  async function recordPrediction(
    videoId: string,
    prediction: "underhyped" | "overhyped"
  ) {
    try {
      // Find the video to get its MongoDB _id
      const video = videos.value.find((v) => v.id === videoId);
      console.log("🏪 Store recordPrediction:", {
        videoId,
        prediction,
        foundVideo: !!video,
        videoTitle: video?.title,
        video_id: video?._id,
        videosCount: videos.value.length,
      });

      // Validate that we have a valid MongoDB ObjectId
      if (!video?._id) {
        console.error("❌ No MongoDB _id found for video:", videoId);
        throw new Error(`Video not found or missing MongoDB ID: ${videoId}`);
      }

      const mongoId = video._id;
      console.log("🏪 Store using mongoId:", mongoId);

      await apiService.recordInteraction(mongoId, prediction);
    } catch (err) {
      console.error("Failed to record prediction:", err);
      error.value = "Failed to record prediction";
      throw err; // Re-throw to let the caller handle it
    }
  }

  // Reset store state
  function reset() {
    videos.value = [];
    currentPage.value = 1;
    isLoading.value = false;
    hasMore.value = true;
    error.value = null;
    videoHistory.value = [];
    isGoingBack.value = false;
    currentVideoIndex.value = 0;
    // currentCategory.value = undefined // Keep the current category when resetting for new fetch
  }

  return {
    videos,
    isLoading,
    hasMore,
    error,
    fetchVideos,
    recordInteraction,
    recordPrediction,
    addToHistory,
    goBack,
    canGoBack,
    reset,
    currentCategory, // Expose current category
    videoHistory,
    isGoingBack,
    currentVideoIndex,
    currentVideo,
  };
});
