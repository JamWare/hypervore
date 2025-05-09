<!-- Video feed component with infinite scroll -->
<template>
  <div class="h-full">
    <VideoSwiper 
      :videos="videos"
      :is-loading="isLoading"
      @like="handleLike"
      @dislike="handleDislike"
      @load-more="loadMoreVideos"
    />
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useApi } from '~/composables/useApi'
import VideoSwiper from './VideoSwiper.vue'
import type { Video } from '~/types'

const { videos, isLoading, hasMore, fetchVideos, recordInteraction } = useApi()

// Load initial videos
onMounted(() => {
  fetchVideos()
})

const handleLike = async (video: Video) => {
  await recordInteraction(video.id, 'like')
}

const handleDislike = async (video: Video) => {
  await recordInteraction(video.id, 'dislike')
}

const loadMoreVideos = () => {
  if (hasMore && !isLoading) {
    fetchVideos()
  }
}
</script>