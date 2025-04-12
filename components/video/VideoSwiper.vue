<template>
  <div class="relative w-full h-full">
    <Swiper
      :modules="[Virtual, EffectCards]"
      :effect="'cards'"
      :slides-per-view="1"
      :virtual="true"
      :cards-effect="{
        rotate: false,
        perSlideOffset: 8,
        perSlideRotate: 0
      }"
      @swiper="onSwiper"
      @slide-change="onSlideChange"
      @progress="onProgress"
      class="h-full"
    >
      <SwiperSlide 
        v-for="(video, index) in videos" 
        :key="video.id"
        :virtual-index="index"
        class="!h-auto"
      >
        <VideoCard 
          :video="video"
          :is-being-dragged="isDragging"
          @like="handleLike(video)"
          @dislike="handleDislike(video)"
        />
      </SwiperSlide>
    </Swiper>

    <!-- Swipe indicators -->
    <div 
      class="absolute inset-x-0 top-1/2 -translate-y-1/2 pointer-events-none"
      :class="{ 'opacity-0': !isDragging }"
    >
      <div class="container mx-auto px-4 flex justify-between items-center">
        <div 
          class="w-12 h-12 rounded-full bg-red-500 flex items-center justify-center transition-opacity"
          :class="{ 'opacity-50': swipeDirection !== 'left' }"
        >
          <i class="ri-thumb-down-line text-white text-xl" />
        </div>
        <div 
          class="w-12 h-12 rounded-full bg-green-500 flex items-center justify-center transition-opacity"
          :class="{ 'opacity-50': swipeDirection !== 'right' }"
        >
          <i class="ri-thumb-up-line text-white text-xl" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { Swiper, SwiperSlide } from 'swiper/vue'
import { Virtual, EffectCards } from 'swiper/modules'
import type { Swiper as SwiperType } from 'swiper/types'
import 'swiper/css'
import 'swiper/css/effect-cards'

interface Video {
  id: string
  title: string
  thumbnail: string
  duration: number
  views: number
  publishedAt: string
  channelTitle: string
  channelThumbnail: string
}

interface Props {
  videos: Video[]
}

const props = defineProps<Props>()
const emit = defineEmits(['like', 'dislike', 'loadMore'])

const swiper = ref<SwiperType>()
const isDragging = ref(false)
const swipeDirection = ref<'left' | 'right' | null>(null)
const previousProgress = ref(0)

const onSwiper = (swiperInstance: SwiperType) => {
  swiper.value = swiperInstance
}

const onSlideChange = () => {
  // Load more videos when we're close to the end
  if (swiper.value && props.videos.length - swiper.value.activeIndex < 3) {
    emit('loadMore')
  }
}

const onProgress = (swiper: SwiperType) => {
  const progress = swiper.progress
  isDragging.value = progress !== 0 && progress !== 1
  
  if (isDragging.value) {
    swipeDirection.value = progress > previousProgress.value ? 'right' : 'left'
  } else {
    swipeDirection.value = null
  }
  
  previousProgress.value = progress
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
}
</style> 