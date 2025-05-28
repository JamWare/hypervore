<!-- Video card component displaying video information -->
<template>
  <div
    class="relative bg-white rounded-xl shadow-lg overflow-hidden transform transition-transform duration-200"
    :class="{ 'scale-95': isBeingDragged }"
  >
    <!-- Video Modal -->
    <div
      v-if="isPlaying"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75"
    >
      <div class="relative w-full max-w-4xl aspect-video">
        <button
          class="absolute -top-10 right-0 text-white hover:text-gray-300"
          @click="isPlaying = false"
        >
          <i class="ri-close-line text-2xl" />
        </button>
        <iframe
          ref="videoElement"
          :src="videoSrc"
          class="w-full h-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowfullscreen
        />
      </div>
    </div>

    <div v-if="error" class="p-4">
      <p class="text-red-500 text-sm">{{ error }}</p>
      <button
        class="mt-2 text-sm text-primary-600 hover:text-primary-700"
        @click="$emit('retry')"
      >
        Try Again
      </button>
    </div>
    <template v-else>
      <!-- Thumbnail with Play Button -->
      <div
        ref="videoElement"
        class="relative aspect-video group cursor-pointer"
        @click="playVideo"
      >
        <!-- Show thumbnail when not autoplaying -->
        <img
          v-if="!shouldAutoplay"
          class="w-full h-full object-cover"
          :src="safeVideo.thumbnail"
          :alt="safeVideo.title"
          @error="handleImageError"
        />

        <!-- Autoplay iframe when visible and not in full-screen mode -->
        <iframe
          v-if="shouldAutoplay && !isPlaying"
          class="w-full h-full"
          :src="videoSrc"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowfullscreen
          frameborder="0"
        />

        <!-- Play button overlay - only show when not autoplaying -->
        <div
          v-if="!shouldAutoplay"
          class="absolute inset-0 flex items-center justify-center"
        >
          <div
            class="w-12 h-12 rounded-full bg-black bg-opacity-75 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200"
          >
            <i class="ri-play-fill text-white text-2xl" />
          </div>
        </div>

        <!-- Duration badge - always show -->
        <div
          class="absolute bottom-2 right-2 bg-black bg-opacity-75 text-white text-sm px-2 py-1 rounded"
        >
          {{ formatDuration(safeVideo.duration) }}
        </div>
      </div>

      <!-- Content -->
      <div class="p-4">
        <h3 class="text-lg font-semibold line-clamp-2 mb-2 text-gray-900">
          {{ safeVideo.title }}
        </h3>

        <div class="flex items-center text-sm text-gray-600 mb-3">
          <span class="flex items-center">
            <i class="ri-eye-line mr-1" />
            {{ formatViews(safeVideo.views) }}
          </span>
          <span class="mx-2">•</span>
          <span>{{ formatDate(safeVideo.publishedAt) }}</span>
        </div>

        <div class="flex items-center justify-between">
          <div class="flex items-center">
            <img
              class="w-8 h-8 rounded-full mr-2"
              :src="safeVideo.channelThumbnail"
              :alt="safeVideo.channelTitle"
              @error="handleChannelImageError"
            />
            <span class="text-sm font-medium text-gray-700">{{
              safeVideo.channelTitle
            }}</span>
          </div>

          <div class="flex gap-2">
            <UiButton
              variant="outline"
              size="sm"
              class="text-green-600 border-green-600 hover:bg-green-50"
              :disabled="isLoading"
              @click.stop="handleUnderhyped"
            >
              <span class="text-xs font-bold">UH!</span>
            </UiButton>
            <UiButton
              variant="outline"
              size="sm"
              class="text-red-600 border-red-600 hover:bg-red-50"
              :disabled="isLoading"
              @click.stop="handleOverhyped"
            >
              <span class="text-xs font-bold">OH!</span>
            </UiButton>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import { useIntersectionObserver } from "@vueuse/core";
import type { Video } from "~/types";

interface Props {
  video: Video;
  isBeingDragged?: boolean;
  isLoading?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  isBeingDragged: false,
  isLoading: false,
});

const emit = defineEmits(["underhyped", "overhyped", "retry"]);

const error = ref<string | null>(null);
const isPlaying = ref(false);

// Set fallback images for broken image links
const thumbnailFallback = ref("/images/placeholder.jpg");
const channelThumbnailFallback = ref("/images/channel-placeholder.jpg");

const videoElement = ref(null);
const shouldAutoplay = ref(false);

// Extract video ID from URL or use the video ID directly
const videoId = computed(() => {
  const video = props.video;
  if (!video || !video.id) return "";

  // If it's already a video ID, return it
  if (video.id.length === 11) return video.id;

  // Try to extract ID from URL
  const urlMatch = video.id.match(
    /(?:youtube\.com\/(?:[^/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?/\s]{11})/i
  );
  return urlMatch ? urlMatch[1] : video.id;
});

// Handle video validation errors separately from the computed property
const validateVideo = (
  video: unknown
): { isValid: boolean; error?: string } => {
  if (!video || typeof video !== "object") {
    return { isValid: false, error: "Invalid video data" };
  }
  return { isValid: true };
};

// Create a safe video object with fallbacks for all properties
const safeVideo = computed(() => {
  const validation = validateVideo(props.video);
  if (!validation.isValid) {
    return {
      id: "",
      title: "Error Loading Video",
      thumbnail: thumbnailFallback.value,
      duration: 0,
      views: 0,
      publishedAt: new Date().toISOString(),
      channelTitle: "Unknown Channel",
      channelThumbnail: channelThumbnailFallback.value,
    };
  }

  const video = props.video as Video;
  return {
    id: video.id || "",
    title: video.title || "Untitled Video",
    thumbnail: video.thumbnail || thumbnailFallback.value,
    duration: typeof video.duration === "number" ? video.duration : 0,
    views: typeof video.views === "number" ? video.views : 0,
    publishedAt: video.publishedAt || new Date().toISOString(),
    channelTitle: video.channelTitle || "Unknown Channel",
    channelThumbnail: video.channelThumbnail || channelThumbnailFallback.value,
  };
});

// Set up intersection observer to detect when video is visible
onMounted(() => {
  if (videoElement.value) {
    useIntersectionObserver(
      videoElement,
      ([{ isIntersecting }]) => {
        console.log(
          `Video ${safeVideo.value.title} intersection:`,
          isIntersecting,
          "isDragged:",
          props.isBeingDragged
        );
        if (isIntersecting) {
          // Only autoplay if this is the currently visible card
          // and not being dragged
          if (!props.isBeingDragged) {
            shouldAutoplay.value = true;
          }
        } else {
          shouldAutoplay.value = false;
        }
      },
      { threshold: 0.5 } // Card must be 50% visible to trigger autoplay
    );
  }
});

const videoSrc = computed(() => {
  const baseUrl = `https://www.youtube.com/embed/${videoId.value}?origin=http://localhost:3000`;

  if (isPlaying.value) {
    // Full-screen modal with controls
    return `${baseUrl}&autoplay=1&mute=1&controls=1&modestbranding=1`;
  } else if (shouldAutoplay.value) {
    // Autoplay in card view - muted, no controls, looped
    return `${baseUrl}&autoplay=1&mute=1&controls=0&modestbranding=1&loop=1&playlist=${videoId.value}`;
  } else {
    // Default embed without autoplay
    return `${baseUrl}&controls=0&modestbranding=1`;
  }
});

// Watch for validation errors
watch(
  () => validateVideo(props.video),
  (validation) => {
    error.value = validation.error || null;
  }
);

// Watch for drag state changes to pause autoplay during dragging
watch(
  () => props.isBeingDragged,
  (isDragged) => {
    if (isDragged) {
      // Pause autoplay when being dragged
      shouldAutoplay.value = false;
    }
  }
);

const handleImageError = (event: Event) => {
  const target = event.target as HTMLImageElement;
  target.src = thumbnailFallback.value;
};

const handleChannelImageError = (event: Event) => {
  const target = event.target as HTMLImageElement;
  target.src = channelThumbnailFallback.value;
};

const handleUnderhyped = () => {
  if (!props.isLoading) {
    emit("underhyped");
  }
};

const handleOverhyped = () => {
  if (!props.isLoading) {
    emit("overhyped");
  }
};

const playVideo = () => {
  if (videoId.value) {
    isPlaying.value = true;
  }
};

const formatViews = (views: number): string => {
  try {
    if (views >= 1_000_000) {
      return `${(views / 1_000_000).toFixed(1)}M views`;
    }
    if (views >= 1_000) {
      return `${(views / 1_000).toFixed(1)}K views`;
    }
    return `${views.toLocaleString()} views`;
  } catch {
    return "0 views";
  }
};

const formatDuration = (seconds: number): string => {
  try {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
  } catch {
    return "0:00";
  }
};

const formatDate = (date: string): string => {
  try {
    const now = new Date();
    const publishedDate = new Date(date);

    // Check if date is valid
    if (isNaN(publishedDate.getTime())) {
      return "Recently";
    }

    const diffTime = Math.abs(now.getTime() - publishedDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
    return `${Math.floor(diffDays / 365)} years ago`;
  } catch {
    return "Recently";
  }
};
</script>
