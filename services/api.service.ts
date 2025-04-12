import axios from 'axios'
import type { Video } from '~/types'

// Create Axios instance with the API base URL
const apiClient = axios.create({
  // The /api prefix will be proxied by Nuxt to the actual API server
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  }
})

// Helper function to format the API response
const formatResponse = (response: any) => {
  // Handle different response structures from the API
  if (response.data && response.data.videos) {
    // Transform data to match the Video interface
    const videos = response.data.videos.map((item: any): Video => ({
      id: item._id || item.id || '',
      title: item.title || '',
      thumbnail: item.thumbnail || '',
      duration: typeof item.duration === 'number' ? item.duration : 0,
      views: typeof item.views === 'number' ? item.views : 0,
      publishedAt: item.publishedAt || new Date().toISOString(),
      channelTitle: item.channelTitle || '',
      channelThumbnail: item.channelThumbnail || '/placeholder-channel.png'
    }))
    
    return {
      data: videos,
      pagination: response.data.pagination || null
    }
  }
  
  // If the data is already in an array format (simple API response)
  if (Array.isArray(response.data)) {
    // Transform each item to match the Video interface
    const videos = response.data.map((item: any): Video => ({
      id: item._id || item.id || '',
      title: item.title || '',
      thumbnail: item.thumbnail || '',
      duration: typeof item.duration === 'number' ? item.duration : 0,
      views: typeof item.views === 'number' ? item.views : 0,
      publishedAt: item.publishedAt || new Date().toISOString(),
      channelTitle: item.channelTitle || '',
      channelThumbnail: item.channelThumbnail || '/placeholder-channel.png'
    }))
    
    return {
      data: videos,
      pagination: null
    }
  }
  
  // If response is in a different format, return an empty array
  console.warn('Unexpected API response format:', response)
  return { data: [], pagination: null }
}

export const apiService = {
  // Get videos with pagination
  getTopVideos: async (page = 1, limit = 10) => {
    try {
      const response = await apiClient.get('/videos', { 
        params: { page, limit }
      })
      return formatResponse(response)
    } catch (error) {
      console.error('API error fetching videos:', error)
      // Return empty data instead of throwing to prevent app crashes
      return { data: [], pagination: null }
    }
  },

  // Record user interaction (like/dislike)
  recordInteraction: async (videoId: string, action: 'like' | 'dislike') => {
    try {
      const response = await apiClient.post('/interactions', { 
        videoId, 
        action 
      })
      return response.data
    } catch (error) {
      console.error(`API error recording ${action}:`, error)
      throw error
    }
  }
}