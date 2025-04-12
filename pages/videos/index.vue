<template>
  <div class="h-screen flex flex-col bg-gray-100">
    <header class="bg-white shadow-sm p-4 text-center">
      <h1 class="text-xl font-bold text-primary-600">Videos Page</h1>
    </header>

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
import { onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useVideoStore } from '~/stores/videos'
import type { Video } from '~/types'

// Use the video store
const videoStore = useVideoStore()

// Get reactive refs from the store
const { videos, isLoading, hasMore } = storeToRefs(videoStore)

// Get actions from the store
const { fetchVideos, recordInteraction } = videoStore

// Fetch initial videos when the component mounts
onMounted(() => {
  if (videos.value.length === 0) {
    fetchVideos()
  }
})

// Handlers for interactions
const handleLike = (video: Video) => {
  recordInteraction(video.id, 'like')
}

const handleDislike = (video: Video) => {
  recordInteraction(video.id, 'dislike')
}

// Handler for loading more videos
const handleLoadMore = () => {
  if (hasMore.value) {
    fetchVideos()
  }
}
</script>