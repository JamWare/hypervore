// stores/interactions.ts
import { defineStore } from "pinia";
import { ref, computed, watch } from "vue";
import { apiService } from "~/services/api.service";
import type { Video } from "~/types";

interface Prediction {
  videoId: string;
  type: "underhyped" | "overhyped";
  timestamp: Date;
  initialMetrics: {
    views: number;
  };
}

interface HyperLike {
  videoId: string;
  timestamp: Date;
}

interface PendingInteraction {
  type: "prediction" | "hyperlike" | "collection";
  data: PredictionData | HyperLikeData | CollectionData;
  timestamp: Date;
}

interface PredictionData {
  videoId: string;
  type: "underhyped" | "overhyped";
}

interface HyperLikeData {
  videoId: string;
}

interface CollectionData {
  collectionName: string;
  videoId: string;
}

export const useInteractionStore = defineStore("interactions", () => {
  const predictions = ref<Prediction[]>([]);
  const hyperLikes = ref<HyperLike[]>([]);
  const collections = ref<Record<string, string[]>>({}); // collectionName -> videoIds
  const pendingSync = ref<PendingInteraction[]>([]); // For offline support
  const isOnline = ref(true);

  // Computed getters
  const getPredictionForVideo = computed(() => (videoId: string) => {
    return predictions.value.find((p) => p.videoId === videoId);
  });

  const isVideoHyperLiked = computed(() => (videoId: string) => {
    return hyperLikes.value.some((hl) => hl.videoId === videoId);
  });

  const getCollectionsForVideo = computed(() => (videoId: string) => {
    return Object.entries(collections.value)
      .filter(([, videos]) => videos.includes(videoId))
      .map(([name]) => name);
  });

  const recentPredictions = computed(() => {
    return predictions.value
      .sort(
        (a, b) =>
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      )
      .slice(0, 10);
  });

  // Actions
  const recordPrediction = async (
    video: Video,
    type: "underhyped" | "overhyped"
  ) => {
    try {
      const prediction: Prediction = {
        videoId: video.id,
        type,
        timestamp: new Date(),
        initialMetrics: {
          views: video.views || 0,
        },
      };

      // Optimistically add to local state
      predictions.value.push(prediction);

      // Send to backend if online
      if (isOnline.value) {
        try {
          // Use MongoDB _id for backend interactions
          const mongoId = video._id || video.id;
          console.log("🔍 Debug recordPrediction:", {
            videoTitle: video.title,
            videoId: video.id,
            video_id: video._id,
            mongoId: mongoId,
            type: type,
          });

          // Validate that we have a valid MongoDB ObjectId
          if (!mongoId) {
            throw new Error("No valid video ID found");
          }

          await apiService.recordInteraction(mongoId, type);
        } catch (apiError) {
          console.error("API call failed:", apiError);
        }
      } else {
        // If offline, add to pending sync
        pendingSync.value.push({
          type: "prediction",
          data: { videoId: video.id, type },
          timestamp: new Date(),
        });
      }

      // Show feedback
      showPredictionFeedback(type);
    } catch (error) {
      console.error("Failed to record prediction:", error);

      // If failed and offline, add to pending sync
      if (!isOnline.value) {
        pendingSync.value.push({
          type: "prediction",
          data: { videoId: video.id, type },
          timestamp: new Date(),
        });
      }
    }
  };

  const recordHyperLike = async (video: Video) => {
    try {
      const hyperLike: HyperLike = {
        videoId: video.id,
        timestamp: new Date(),
      };

      // Optimistically add to local state
      hyperLikes.value.push(hyperLike);

      // Send to backend if online
      if (isOnline.value) {
        try {
          // Use MongoDB _id for backend interactions
          const mongoId = video._id || video.id;
          await apiService.recordHyperLike(mongoId);
        } catch (apiError) {
          console.error("API call failed:", apiError);
        }
      } else {
        // If offline, add to pending sync
        pendingSync.value.push({
          type: "hyperlike",
          data: { videoId: video.id },
          timestamp: new Date(),
        });
      }

      // Update recommendation engine
      await updateRecommendations(video.id, "hyperlike");
    } catch (error) {
      console.error("Failed to record HyperLike:", error);

      if (!isOnline.value) {
        pendingSync.value.push({
          type: "hyperlike",
          data: { videoId: video.id },
          timestamp: new Date(),
        });
      }
    }
  };

  const saveToCollection = async (
    videoId: string,
    collectionName: string = "default"
  ) => {
    try {
      if (!collections.value[collectionName]) {
        collections.value[collectionName] = [];
      }

      if (!collections.value[collectionName].includes(videoId)) {
        collections.value[collectionName].push(videoId);

        // Persist to backend if online
        if (isOnline.value) {
          try {
            // TODO: Implement collections API endpoint
            console.log("Collections API not implemented yet");
          } catch (apiError) {
            console.error("API call failed:", apiError);
          }
        } else {
          pendingSync.value.push({
            type: "collection",
            data: { collectionName, videoId },
            timestamp: new Date(),
          });
        }
      }

      // Show success feedback
      showCollectionFeedback();
    } catch (error) {
      console.error("Failed to save to collection:", error);
    }
  };

  const markNotInterested = async (videoId: string) => {
    try {
      // Add to a special "not interested" collection
      await saveToCollection(videoId, "not-interested");
    } catch (error) {
      console.error("Failed to mark as not interested:", error);
    }
  };

  const syncPendingInteractions = async () => {
    if (!isOnline.value || pendingSync.value.length === 0) return;

    for (const pending of pendingSync.value) {
      try {
        switch (pending.type) {
          case "prediction": {
            const predictionData = pending.data as PredictionData;
            await apiService.recordInteraction(
              predictionData.videoId,
              predictionData.type
            );
            break;
          }
          case "hyperlike": {
            const hyperLikeData = pending.data as HyperLikeData;
            await apiService.recordHyperLike(hyperLikeData.videoId);
            break;
          }
          case "collection": {
            // TODO: Implement collections API endpoint
            console.log("Collections sync not implemented yet");
            break;
          }
        }
      } catch (error) {
        console.error("Failed to sync pending interaction:", error);
      }
    }

    // Clear synced items
    pendingSync.value = [];
  };

  const showPredictionFeedback = (type: "underhyped" | "overhyped") => {
    // This would trigger a toast or visual feedback
    if (typeof window !== "undefined") {
      const event = new CustomEvent("show-toast", {
        detail: {
          message:
            type === "underhyped"
              ? "UH! Prediction recorded! 🚀"
              : "OH! Prediction recorded! 📉",
          type: type === "underhyped" ? "success" : "info",
        },
      });
      window.dispatchEvent(event);
    }
  };

  const showCollectionFeedback = () => {
    if (typeof window !== "undefined") {
      const event = new CustomEvent("show-toast", {
        detail: {
          message: "Saved to collection! 📌",
          type: "success",
        },
      });
      window.dispatchEvent(event);
    }
  };

  const updateRecommendations = async (videoId: string, action: string) => {
    // This would update the recommendation engine
    // with the user's interaction
    console.log(
      "Updating recommendations based on",
      action,
      "for video",
      videoId
    );
  };

  const setOnlineStatus = (status: boolean) => {
    isOnline.value = status;

    if (status) {
      // Sync pending interactions when coming back online
      syncPendingInteractions();
    }
  };

  // Load user's interaction history from backend
  const loadUserHistory = async () => {
    try {
      const history = await apiService.getUserInteractions();

      if (history) {
        // TODO: Map backend interaction format to frontend format
        console.log("User history loaded:", history);
        // predictions.value = history.predictions || [];
        // hyperLikes.value = history.hyperLikes || [];
        // collections.value = history.collections || {};
      }
    } catch (error) {
      console.error("Failed to load user history:", error);
    }
  };

  // Manual persistence functions
  const saveToLocalStorage = () => {
    if (typeof window !== "undefined") {
      try {
        const data = {
          predictions: predictions.value,
          hyperLikes: hyperLikes.value,
          collections: collections.value,
          pendingSync: pendingSync.value,
        };
        localStorage.setItem("hypavore-interactions", JSON.stringify(data));
      } catch (error) {
        console.error("Failed to save interactions to localStorage:", error);
      }
    }
  };

  const loadFromLocalStorage = () => {
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem("hypavore-interactions");
        if (stored) {
          const data = JSON.parse(stored);
          predictions.value = data.predictions || [];
          hyperLikes.value = data.hyperLikes || [];
          collections.value = data.collections || {};
          pendingSync.value = data.pendingSync || [];
        }
      } catch (error) {
        console.error("Failed to load interactions from localStorage:", error);
      }
    }
  };

  // Load from localStorage on initialization
  loadFromLocalStorage();

  // Watch for changes and save to localStorage
  watch(
    [predictions, hyperLikes, collections, pendingSync],
    () => {
      saveToLocalStorage();
    },
    { deep: true }
  );

  return {
    predictions,
    hyperLikes,
    collections,
    pendingSync,
    isOnline,
    getPredictionForVideo,
    isVideoHyperLiked,
    getCollectionsForVideo,
    recentPredictions,
    recordPrediction,
    recordHyperLike,
    saveToCollection,
    markNotInterested,
    syncPendingInteractions,
    setOnlineStatus,
    loadUserHistory,
  };
});
