<template>
  <div ref="swiperContainer" class="relative w-full h-full overflow-hidden">
    <!-- Swipe Action Feedback Overlays -->
    <div
      v-if="isDragging && swipeDirection"
      class="absolute inset-0 z-40 pointer-events-none flex items-center justify-center"
    >
      <!-- Left Swipe (OH!) -->
      <div
        v-if="swipeDirection === 'left'"
        class="absolute left-0 top-0 w-full h-full bg-red-500 bg-opacity-20 flex items-center justify-center transition-opacity duration-200"
        :style="{ opacity: Math.abs(swipeProgress) }"
      >
        <div
          class="text-6xl font-black text-red-600 transform transition-transform duration-200"
          :style="{
            transform: `scale(${1 + Math.abs(swipeProgress) * 0.5}) rotate(${
              Math.abs(swipeProgress) * 10
            }deg)`,
            textShadow: '2px 2px 4px rgba(0,0,0,0.3)',
          }"
        >
          {{ settings.mode === "prediction" ? "OH!" : "DISLIKE" }}
        </div>
      </div>

      <!-- Right Swipe (UH!) -->
      <div
        v-if="swipeDirection === 'right'"
        class="absolute right-0 top-0 w-full h-full bg-green-500 bg-opacity-20 flex items-center justify-center transition-opacity duration-200"
        :style="{ opacity: Math.abs(swipeProgress) }"
      >
        <div
          class="text-6xl font-black text-green-600 transform transition-transform duration-200"
          :style="{
            transform: `scale(${1 + Math.abs(swipeProgress) * 0.5}) rotate(${
              -Math.abs(swipeProgress) * 10
            }deg)`,
            textShadow: '2px 2px 4px rgba(0,0,0,0.3)',
          }"
        >
          {{ settings.mode === "prediction" ? "UH!" : "LIKE" }}
        </div>
      </div>
    </div>

    <Swiper
      :modules="[Virtual, EffectCards]"
      :effect="'cards'"
      :slides-per-view="1"
      :virtual="true"
      :cards-effect="{
        rotate: false,
        perSlideOffset: 8,
        perSlideRotate: 0,
        slideShadows: false,
      }"
      :grab-cursor="false"
      :allow-touch-move="false"
      :resistance="false"
      :threshold="5"
      class="h-full"
      @swiper="onSwiper"
      @slide-change="onSlideChange"
    >
      <!-- Only render valid video objects -->
      <SwiperSlide
        v-for="(video, index) in validVideos"
        :key="video.id || index"
        :virtual-index="index"
        class="!h-auto"
      >
        <VideoCard
          :video="video"
          :is-being-dragged="isDragging"
          :style="{
            transform: `scale(${1 - Math.abs(swipeProgress) * 0.1})`,
            opacity: 1 - Math.abs(swipeProgress) * 0.5,
          }"
          @underhyped="handleUnderhyped(video)"
          @overhyped="handleOverhyped(video)"
        />
      </SwiperSlide>

      <!-- Empty slide to show when all cards are swiped -->
      <SwiperSlide v-if="validVideos.length === 0" class="!h-auto">
        <div
          class="flex items-center justify-center h-64 bg-gray-100 rounded-xl"
        >
          <p class="text-gray-500">No more videos to show</p>
        </div>
      </SwiperSlide>
    </Swiper>

    <!-- Swipe indicators with cartoony OH! and UH! -->
    <div
      class="absolute inset-x-0 top-1/2 -translate-y-1/2 pointer-events-none transition-opacity duration-200"
      :class="{ 'opacity-0': !isDragging }"
    >
      <div class="container mx-auto px-4 flex justify-between items-center">
        <!-- Overhyped (OH!) indicator -->
        <div
          class="relative transition-all duration-300 ease-out"
          :class="{
            'scale-75 opacity-50': swipeDirection !== 'left',
            'scale-125 opacity-100': swipeDirection === 'left',
          }"
          :style="{
            transform: `scale(${
              swipeDirection === 'left'
                ? 1.2 + Math.abs(swipeProgress) * 0.3
                : 0.75
            }) rotate(${
              swipeDirection === 'left' ? Math.abs(swipeProgress) * 10 : 0
            }deg)`,
            opacity:
              swipeDirection === 'left'
                ? 0.7 + Math.abs(swipeProgress) * 0.3
                : 0.5,
          }"
        >
          <div
            class="text-6xl font-black text-red-500 drop-shadow-lg transform -rotate-12"
          >
            OH!
          </div>
          <div
            class="absolute -inset-2 bg-red-500 rounded-full opacity-20 blur-xl"
          />
        </div>

        <!-- Underhyped (UH!) indicator -->
        <div
          class="relative transition-all duration-300 ease-out"
          :class="{
            'scale-75 opacity-50': swipeDirection !== 'right',
            'scale-125 opacity-100': swipeDirection === 'right',
          }"
          :style="{
            transform: `scale(${
              swipeDirection === 'right'
                ? 1.2 + Math.abs(swipeProgress) * 0.3
                : 0.75
            }) rotate(${
              swipeDirection === 'right' ? Math.abs(swipeProgress) * -10 : 0
            }deg)`,
            opacity:
              swipeDirection === 'right'
                ? 0.7 + Math.abs(swipeProgress) * 0.3
                : 0.5,
          }"
        >
          <div
            class="text-6xl font-black text-green-500 drop-shadow-lg transform rotate-12"
          >
            UH!
          </div>
          <div
            class="absolute -inset-2 bg-green-500 rounded-full opacity-20 blur-xl"
          />
        </div>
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
import { ref, watch, computed, nextTick } from "vue";
import { Swiper, SwiperSlide } from "swiper/vue";
import { Virtual, EffectCards } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper/types";
import { useSwipeGesture } from "~/composables/useSwipeGesture";
import { useSettingsStore } from "~/stores/settings";
import { storeToRefs } from "pinia";
import BackButton from "./BackButton.vue";
import "swiper/css";
import "swiper/css/effect-cards";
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

// Use settings store
const settingsStore = useSettingsStore();
const { settings } = storeToRefs(settingsStore);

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

const swiper = ref<SwiperType>();
const swiperContainer = ref<HTMLElement | null>(null);
const isDragging = ref(false);
const swipeDirection = ref<"left" | "right" | null>(null);
const swipeProgress = ref(0);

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
    console.log(
      `👆 Swipe progress: ${p.toFixed(2)}, direction: ${swipeDirection.value}`
    );
  },
  onSwipeEnd: () => {
    console.log("👆 Swipe ended");
    isDragging.value = false;
    swipeProgress.value = 0;
    swipeDirection.value = null;
  },
  onSwipeLeft: () => {
    const activeIndex = swiper.value?.activeIndex ?? 0;
    console.log(`👈 Swipe LEFT detected! Active index: ${activeIndex}`);
    if (validVideos.value[activeIndex]) {
      console.log(
        "🔴 Triggering OH! (Overhyped) for:",
        validVideos.value[activeIndex].title
      );
      // Left swipe = OH! (overhyped) - content has peaked
      handleOverhyped(validVideos.value[activeIndex]);
    } else {
      console.log("❌ No valid video at active index");
    }
  },
  onSwipeRight: () => {
    const activeIndex = swiper.value?.activeIndex ?? 0;
    console.log(`👉 Swipe RIGHT detected! Active index: ${activeIndex}`);
    if (validVideos.value[activeIndex]) {
      console.log(
        "🟢 Triggering UH! (Underhyped) for:",
        validVideos.value[activeIndex].title
      );
      // Right swipe = UH! (underhyped) - content will gain traction
      handleUnderhyped(validVideos.value[activeIndex]);
    } else {
      console.log("❌ No valid video at active index");
    }
  },
});

// Watch for swipe state changes
watch(isSwiping, (value) => {
  isDragging.value = value;
});

const onSwiper = (swiperInstance: SwiperType) => {
  swiper.value = swiperInstance;
};

const onSlideChange = () => {
  // Load more videos when we're close to the end
  if (swiper.value && validVideos.value.length - swiper.value.activeIndex < 3) {
    emit("loadMore");
  }
};

const handleUnderhyped = (video: Video) => {
  console.log("🟢 UH! (Underhyped) - Video will gain traction:", video.title);
  emit("underhyped", video);
  // In both modes, advance to next video after prediction/interaction
  nextTick(() => {
    if (swiper.value) {
      console.log("📱 Advancing to next video...");
      swiper.value.slideNext();
    }
  });
};

const handleOverhyped = (video: Video) => {
  console.log("🔴 OH! (Overhyped) - Video has peaked:", video.title);
  emit("overhyped", video);
  // In both modes, advance to next video after prediction/interaction
  nextTick(() => {
    if (swiper.value) {
      console.log("📱 Advancing to next video...");
      swiper.value.slideNext();
    }
  });
};

const handleGoBack = () => {
  console.log("Back button clicked");
  emit("goBack");
  // After going back, the previous video should be at index 0
  // So we need to slide to the first slide
  nextTick(() => {
    if (swiper.value) {
      swiper.value.slideTo(0, 300); // Slide to first video with animation
    }
  });
};
</script>

<style scoped>
.swiper {
  width: 100%;
  padding: 1rem;
}

.swiper-slide {
  width: 100%;
  height: auto;
  transition: transform 0.3s ease-out;
}

/* Add smooth transitions for card movements */
.swiper-slide-active {
  transition: transform 0.3s ease-out;
}

/* Improve card stacking effect */
.swiper-slide:not(.swiper-slide-active) {
  opacity: 0.5;
  transform: scale(0.9);
}
</style>
