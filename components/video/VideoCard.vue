<!-- Video card component displaying video information -->
<template>
  <div 
    class="relative bg-white rounded-xl shadow-lg overflow-hidden transform transition-transform duration-200"
    :class="{ 'scale-95': isBeingDragged }"
  >
    <!-- Thumbnail -->
    <div class="relative aspect-video">
      <img 
        :src="safeVideo.thumbnail || '/placeholder.jpg'" 
        :alt="safeVideo.title"
        class="w-full h-full object-cover"
        @error="handleImageError"
      />
      <div class="absolute bottom-2 right-2 bg-black bg-opacity-75 text-white text-sm px-2 py-1 rounded">
        {{ formatDuration(safeVideo.duration) }}
      </div>
    </div>

    <!-- Content -->
    <div class="p-4">
      <h3 class="text-lg font-semibold line-clamp-2 mb-2">{{ safeVideo.title }}</h3>
      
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
            :src="safeVideo.channelThumbnail || '/channel-placeholder.jpg'" 
            :alt="safeVideo.channelTitle"
            class="w-8 h-8 rounded-full mr-2"
            @error="handleChannelImageError"
          />
          <span class="text-sm font-medium">{{ safeVideo.channelTitle }}</span>
        </div>
        
        <div class="flex gap-2">
          <UiButton 
            variant="outline" 
            size="sm"
            @click="$emit('like')"
          >
            <i class="ri-thumb-up-line" />
          </UiButton>
          <UiButton 
            variant="outline" 
            size="sm"
            @click="$emit('dislike')"
          >
            <i class="ri-thumb-down-line" />
          </UiButton>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Video } from '~/types'

interface Props {
  video: Video
  isBeingDragged?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  isBeingDragged: false
})

defineEmits(['like', 'dislike'])

// Set fallback images for broken image links
const thumbnailFallback = ref('/placeholder.jpg')
const channelThumbnailFallback = ref('/channel-placeholder.jpg')

// Create a safe video object with fallbacks for all properties
const safeVideo = computed(() => {
  const video = props.video || {} as any
  return {
    id: video.id || '',
    title: video.title || 'Untitled Video',
    thumbnail: video.thumbnail || thumbnailFallback.value,
    duration: typeof video.duration === 'number' ? video.duration : 0,
    views: typeof video.views === 'number' ? video.views : 0,
    publishedAt: video.publishedAt || new Date().toISOString(),
    channelTitle: video.channelTitle || 'Unknown Channel',
    channelThumbnail: video.channelThumbnail || channelThumbnailFallback.value
  }
})

const handleImageError = (event: Event) => {
  const target = event.target as HTMLImageElement
  target.src = thumbnailFallback.value
}

const handleChannelImageError = (event: Event) => {
  const target = event.target as HTMLImageElement
  target.src = channelThumbnailFallback.value
}

const formatViews = (views: number): string => {
  if (views >= 1000000) {
    return `${(views / 1000000).toFixed(1)}M views`
  }
  if (views >= 1000) {
    return `${(views / 1000).toFixed(1)}K views`
  }
  return `${views} views`
}

const formatDuration = (seconds: number): string => {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
}

const formatDate = (date: string): string => {
  try {
    const now = new Date()
    const publishedDate = new Date(date)
    
    // Check if date is valid
    if (isNaN(publishedDate.getTime())) {
      return 'Recently'
    }
    
    const diffTime = Math.abs(now.getTime() - publishedDate.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

    if (diffDays === 1) return 'Yesterday'
    if (diffDays < 7) return `${diffDays} days ago`
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`
    if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`
    return `${Math.floor(diffDays / 365)} years ago`
  } catch (error) {
    console.error('Error formatting date:', error)
    return 'Recently'
  }
}
</script>