import { useVideoStore } from '~/stores/videos'

export function useApi() {
  const videoStore = useVideoStore()

  // Expose store actions and state
  return {
    videos: videoStore.videos,
    isLoading: videoStore.isLoading,
    hasMore: videoStore.hasMore,
    fetchVideos: videoStore.fetchVideos,
    recordInteraction: videoStore.recordInteraction
  }
} 