import { defineStore } from 'pinia'
import { ref } from 'vue'
import { apiService } from '~/services/api.service'
import type { Video } from '~/types'

export const useVideoStore = defineStore('videos', () => {
  const videos = ref<Video[]>([])
  const currentPage = ref(1)
  const isLoading = ref(false)
  const hasMore = ref(true)

  async function fetchVideos() {
    if (isLoading.value || !hasMore.value) return

    isLoading.value = true
    try {
      const response = await apiService.getTopVideos(currentPage.value)
      if (response.data && response.data.length > 0) {
        videos.value.push(...response.data)
        currentPage.value++
      } else {
        hasMore.value = false // No more videos to load
      }
    } catch (error) {
      console.error('Error fetching videos:', error)
      // Handle error appropriately (e.g., show a notification)
    } finally {
      isLoading.value = false
    }
  }

  async function recordInteraction(videoId: string, action: 'like' | 'dislike') {
    try {
      await apiService.recordInteraction(videoId, action)
      // Optionally remove the video from the list after interaction
      videos.value = videos.value.filter(v => v.id !== videoId)
    } catch (error) {
      console.error(`Error recording ${action}:`, error)
      // Handle error appropriately
    }
  }

  return {
    videos,
    isLoading,
    hasMore,
    fetchVideos,
    recordInteraction
  }
}) 