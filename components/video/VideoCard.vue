<!-- Video card component displaying video information -->
<template>
  <div 
    class="relative bg-white rounded-xl shadow-lg overflow-hidden transform transition-transform duration-200"
    :class="{ 'scale-95': isBeingDragged }"
  >
    <!-- Thumbnail -->
    <div class="relative aspect-video">
      <img 
        :src="video.thumbnail" 
        :alt="video.title"
        class="w-full h-full object-cover"
      />
      <div class="absolute bottom-2 right-2 bg-black bg-opacity-75 text-white text-sm px-2 py-1 rounded">
        {{ formatDuration(video.duration) }}
      </div>
    </div>

    <!-- Content -->
    <div class="p-4">
      <h3 class="text-lg font-semibold line-clamp-2 mb-2">{{ video.title }}</h3>
      
      <div class="flex items-center text-sm text-gray-600 mb-3">
        <span class="flex items-center">
          <i class="ri-eye-line mr-1" />
          {{ formatViews(video.views) }}
        </span>
        <span class="mx-2">•</span>
        <span>{{ formatDate(video.publishedAt) }}</span>
      </div>

      <div class="flex items-center justify-between">
        <div class="flex items-center">
          <img 
            :src="video.channelThumbnail" 
            :alt="video.channelTitle"
            class="w-8 h-8 rounded-full mr-2"
          />
          <span class="text-sm font-medium">{{ video.channelTitle }}</span>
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
  video: Video
  isBeingDragged?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  isBeingDragged: false
})

defineEmits(['like', 'dislike'])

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
  const now = new Date()
  const publishedDate = new Date(date)
  const diffTime = Math.abs(now.getTime() - publishedDate.getTime())
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

  if (diffDays === 1) return 'Yesterday'
  if (diffDays < 7) return `${diffDays} days ago`
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`
  if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`
  return `${Math.floor(diffDays / 365)} years ago`
}
</script> 