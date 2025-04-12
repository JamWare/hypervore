import axios from 'axios'

const apiClient = axios.create({
  baseURL: '/api', // Assuming backend is served under /api
  headers: {
    'Content-Type': 'application/json',
  }
})

export const apiService = {
  getTopVideos: (page = 1, limit = 10) => {
    return apiClient.get('/videos', { params: { page, limit } })
  },

  recordInteraction: (videoId: string, action: 'like' | 'dislike') => {
    return apiClient.post('/interactions', { videoId, action })
  }
} 