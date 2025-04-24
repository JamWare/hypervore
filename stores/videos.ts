import { defineStore } from 'pinia'
import { ref } from 'vue'
import { apiService } from '~/services/api.service'
import type { Video } from '~/types'

export const useVideoStore = defineStore('videos', () => {
  const videos = ref<Video[]>([])
  const currentPage = ref(1)
  const isLoading = ref(false)
  const hasMore = ref(true)
  const error = ref<string | null>(null)

  async function fetchVideos() {
    // Don't fetch if already loading or no more videos
    if (isLoading.value || !hasMore.value) return

    error.value = null // Reset error state before new fetch
    isLoading.value = true
    
    try {
      const response = await apiService.getTopVideos(currentPage.value)
      
      // Check if we got valid data
      if (response.data && Array.isArray(response.data)) {
        // Filter out any invalid videos
        const validVideos = response.data.filter(video => 
          video && 
          typeof video === 'object' && 
          video.id && 
          video.title
        )
        
        if (validVideos.length > 0) {
          videos.value.push(...validVideos)
          currentPage.value++
          // Check if we have more pages
          if (response.pagination) {
            hasMore.value = currentPage.value <= response.pagination.totalPages
          }
        } else {
          hasMore.value = false
        }
      } else {
        hasMore.value = false
      }
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to fetch videos'
      hasMore.value = false // Prevent further fetching on error
    } finally {
      isLoading.value = false
    }
  }

  async function recordInteraction(videoId: string, action: 'like' | 'dislike') {
    try {
      await apiService.recordInteraction(videoId, action)
      // Remove the video from the list after successful interaction
      videos.value = videos.value.filter(v => v.id !== videoId)
      // If we're running low on videos, fetch more
      if (videos.value.length < 5 && hasMore.value) {
        fetchVideos()
      }
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to record interaction'
      // Don't remove the video if the interaction failed
    }
  }

  // Reset store state
  function reset() {
    videos.value = []
    currentPage.value = 1
    isLoading.value = false
    hasMore.value = true
    error.value = null
  }

  return {
    videos,
    isLoading,
    hasMore,
    error,
    fetchVideos,
    recordInteraction,
    reset
  }
})