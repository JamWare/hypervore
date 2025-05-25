// stores/interactions.ts
import { defineStore } from 'pinia'
import { useApi } from '~/composables/useApi'

interface Prediction {
  videoId: string
  type: 'underhyped' | 'overhyped'
  timestamp: Date
  initialMetrics: {
    views: number
    likes: number
  }
}

interface HyperLike {
  videoId: string
  timestamp: Date
}

export const useInteractionStore = defineStore('interactions', {
  state: () => ({
    predictions: [] as Prediction[],
    hyperLikes: [] as HyperLike[],
    collections: {} as Record<string, string[]>, // collectionName -> videoIds
    pendingSync: [] as any[], // For offline support
    isOnline: true
  }),

  getters: {
    getPredictionForVideo: (state) => (videoId: string) => {
      return state.predictions.find(p => p.videoId === videoId)
    },
    
    isVideoHyperLiked: (state) => (videoId: string) => {
      return state.hyperLikes.some(hl => hl.videoId === videoId)
    },
    
    getCollectionsForVideo: (state) => (videoId: string) => {
      return Object.entries(state.collections)
        .filter(([, videos]) => videos.includes(videoId))
        .map(([name]) => name)
    },
    
    recentPredictions: (state) => {
      return state.predictions
        .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
        .slice(0, 10)
    }
  },

  actions: {
    async recordPrediction(videoId: string, type: 'underhyped' | 'overhyped') {
      const { $api } = useNuxtApp()
      
      try {
        // Get current video metrics
        const video = await $api.videos.getById(videoId)
        
        const prediction: Prediction = {
          videoId,
          type,
          timestamp: new Date(),
          initialMetrics: {
            views: video.views,
            likes: video.likes
          }
        }
        
        // Optimistically add to local state
        this.predictions.push(prediction)
        
        // Send to backend
        await $api.interactions.recordPrediction({
          videoId,
          prediction: type,
          initialMetrics: prediction.initialMetrics
        })
        
        // Show feedback
        this.showPredictionFeedback(type)
        
      } catch (error) {
        console.error('Failed to record prediction:', error)
        
        // If offline, add to pending sync
        if (!this.isOnline) {
          this.pendingSync.push({
            type: 'prediction',
            data: { videoId, type },
            timestamp: new Date()
          })
        }
      }
    },
    
    async recordHyperLike(videoId: string) {
      const { $api } = useNuxtApp()
      
      try {
        const hyperLike: HyperLike = {
          videoId,
          timestamp: new Date()
        }
        
        // Optimistically add to local state
        this.hyperLikes.push(hyperLike)
        
        // Send to backend
        await $api.interactions.recordHyperLike(videoId)
        
        // Update recommendation engine
        await this.updateRecommendations(videoId, 'hyperlike')
        
      } catch (error) {
        console.error('Failed to record HyperLike:', error)
        
        if (!this.isOnline) {
          this.pendingSync.push({
            type: 'hyperlike',
            data: { videoId },
            timestamp: new Date()
          })
        }
      }
    },
    
    async saveToCollection(videoId: string, collectionName: string = 'default') {
      try {
        if (!this.collections[collectionName]) {
          this.collections[collectionName] = []
        }
        
        if (!this.collections[collectionName].includes(videoId)) {
          this.collections[collectionName].push(videoId)
          
          // Persist to backend if online
          if (this.isOnline) {
            const { $api } = useNuxtApp()
            await $api.collections.addVideo(collectionName, videoId)
          }
        }
        
        // Show success feedback
        this.showCollectionFeedback()
        
      } catch (error) {
        console.error('Failed to save to collection:', error)
      }
    },
    
    async syncPendingInteractions() {
      if (!this.isOnline || this.pendingSync.length === 0) return
      
      const { $api } = useNuxtApp()
      
      for (const pending of this.pendingSync) {
        try {
          switch (pending.type) {
            case 'prediction':
              await $api.interactions.recordPrediction(pending.data)
              break
            case 'hyperlike':
              await $api.interactions.recordHyperLike(pending.data.videoId)
              break
          }
        } catch (error) {
          console.error('Failed to sync pending interaction:', error)
        }
      }
      
      // Clear synced items
      this.pendingSync = []
    },
    
    showPredictionFeedback(type: 'underhyped' | 'overhyped') {
      // This would trigger a toast or visual feedback
      const { $toast } = useNuxtApp()
      
      if (type === 'underhyped') {
        $toast.success('UH! Prediction recorded! 🚀')
      } else {
        $toast.info('OH! Prediction recorded! 📉')
      }
    },
    
    showCollectionFeedback() {
      const { $toast } = useNuxtApp()
      $toast.success('Saved to collection! 📌')
    },
    
    async updateRecommendations(videoId: string, action: string) {
      // This would update the recommendation engine
      // with the user's interaction
      console.log('Updating recommendations based on', action, 'for video', videoId)
    },
    
    setOnlineStatus(status: boolean) {
      this.isOnline = status
      
      if (status) {
        // Sync pending interactions when coming back online
        this.syncPendingInteractions()
      }
    },
    
    // Load user's interaction history from backend
    async loadUserHistory() {
      try {
        const { $api } = useNuxtApp()
        const history = await $api.interactions.getUserHistory()
        
        this.predictions = history.predictions
        this.hyperLikes = history.hyperLikes
        this.collections = history.collections
        
      } catch (error) {
        console.error('Failed to load user history:', error)
      }
    }
  },
  
  persist: {
    // Persist to localStorage for offline support
    storage: persistedState.localStorage,
    paths: ['predictions', 'hyperLikes', 'collections', 'pendingSync']
  }
})
