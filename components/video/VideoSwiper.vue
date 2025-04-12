<template>
  <div 
    ref="swiperContainer"
    class="relative w-full h-full overflow-hidden"
  >
    <Swiper
      :modules="[Virtual, EffectCards]"
      :effect="'cards'"
      :slides-per-view="1"
      :virtual="true"
      :cards-effect="{
        rotate: false,
        perSlideOffset: 8,
        perSlideRotate: 0,
        slideShadows: false
      }"
      :grab-cursor="true"
      :resistance="false"
      :threshold="5"
      @swiper="onSwiper"
      @slide-change="onSlideChange"
      class="h-full"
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
          @like="handleLike(video)"
          @dislike="handleDislike(video)"
          :style="{
            transform: `scale(${1 - Math.abs(swipeProgress) * 0.1})`,
            opacity: 1 - Math.abs(swipeProgress) * 0.5
          }"
        />
      </SwiperSlide>

      <!-- Empty slide to show when all cards are swiped -->
      <SwiperSlide v-if="validVideos.length === 0" class="!h-auto">
        <div class="flex items-center justify-center h-64 bg-gray-100 rounded-xl">
          <p class="text-gray-500">No more videos to show</p>
        </div>
      </SwiperSlide>
    </Swiper>

    <!-- Swipe indicators -->
    <div 
      class="absolute inset-x-0 top-1/2 -translate-y-1/2 pointer-events-none transition-opacity duration-200"
      :class="{ 'opacity-0': !isDragging }"
    >
      <div class="container mx-auto px-4 flex justify-between items-center">
        <!-- Dislike indicator -->
        <div 
          class="w-16 h-16 rounded-full bg-red-500 flex items-center justify-center transition-all duration-200"
          :class="{ 
            'opacity-50 scale-75': swipeDirection !== 'left',
            'scale-100': swipeDirection === 'left'
          }"
          :style="{
            opacity: swipeDirection === 'left' ? 0.5 + Math.abs(swipeProgress) * 0.5 : 0.5
          }"
        >
          <i class="ri-thumb-down-line text-white text-2xl" />
        </div>

        <!-- Like indicator -->
        <div 
          class="w-16 h-16 rounded-full bg-green-500 flex items-center justify-center transition-all duration-200"
          :class="{ 
            'opacity-50 scale-75': swipeDirection !== 'right',
            'scale-100': swipeDirection === 'right'
          }"
          :style="{
            opacity: swipeDirection === 'right' ? 0.5 + Math.abs(swipeProgress) * 0.5 : 0.5
          }"
        >
          <i class="ri-thumb-up-line text-white text-2xl" />
        </div>
      </div>
    </div>

    <!-- Loading indicator -->
    <div 
      v-if="isLoading"
      class="absolute inset-0 flex items-center justify-center bg-white bg-opacity-75"
    >
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { Swiper, SwiperSlide } from 'swiper/vue'
import { Virtual, EffectCards } from 'swiper/modules'
import type { Swiper as SwiperType } from 'swiper/types'
import { useSwipeGesture } from '~/composables/useSwipeGesture'
import 'swiper/css'
import 'swiper/css/effect-cards'
import type { Video } from '~/types'

interface Props {
  videos: Video[]
  isLoading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  isLoading: false
})

const emit = defineEmits(['like', 'dislike', 'loadMore'])

// Filter out invalid videos
const validVideos = computed(() => {
  return props.videos.filter(video => 
    video && 
    typeof video === 'object' && 
    video.id && 
    video.title && 
    typeof video.duration === 'number'
  )
})

const swiper = ref<SwiperType>()
const swiperContainer = ref<HTMLElement | null>(null)
const isDragging = ref(false)
const swipeDirection = ref<'left' | 'right' | null>(null)
const swipeProgress = ref(0)

// Initialize swipe gesture handling
const { isSwiping } = useSwipeGesture(swiperContainer, {
  threshold: 50,
  onSwipeStart: () => {
    isDragging.value = true
  },
  onSwipeMove: (p) => {
    swipeProgress.value = p
    swipeDirection.value = p > 0 ? 'right' : 'left'
  },
  onSwipeEnd: () => {
    isDragging.value = false
    swipeProgress.value = 0
    swipeDirection.value = null
  },
  onSwipeLeft: () => {
    const activeIndex = swiper.value?.activeIndex ?? 0
    if (validVideos.value[activeIndex]) {
      handleDislike(validVideos.value[activeIndex])
    }
  },
  onSwipeRight: () => {
    const activeIndex = swiper.value?.activeIndex ?? 0
    if (validVideos.value[activeIndex]) {
      handleLike(validVideos.value[activeIndex])
    }
  }
})

// Watch for swipe state changes
watch(isSwiping, (value) => {
  isDragging.value = value
})

const onSwiper = (swiperInstance: SwiperType) => {
  swiper.value = swiperInstance
}

const onSlideChange = () => {
  // Load more videos when we're close to the end
  if (swiper.value && validVideos.value.length - swiper.value.activeIndex < 3) {
    emit('loadMore')
  }
}

const handleLike = (video: Video) => {
  emit('like', video)
  swiper.value?.slideNext()
}

const handleDislike = (video: Video) => {
  emit('dislike', video)
  swiper.value?.slideNext()
}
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