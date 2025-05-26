<template>
  <div class="settings-page">
    <div class="container mx-auto px-4 py-8">
      <h1 class="text-3xl font-bold text-white mb-8">Settings</h1>
      
      <div class="max-w-4xl mx-auto">
        <SwipeSettings />
        
        <div class="mt-8 p-6 bg-gray-800 rounded-lg">
          <h2 class="text-xl font-semibold text-white mb-4">Current Settings</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <span class="text-gray-400">Swipe Mode:</span>
              <span class="text-white ml-2 capitalize">{{ settings.swipeMode }}</span>
            </div>
            <div>
              <span class="text-gray-400">Down Swipe Action:</span>
              <span class="text-white ml-2 capitalize">{{ settings.downSwipeAction }}</span>
            </div>
            <div>
              <span class="text-gray-400">Haptic Feedback:</span>
              <span class="text-white ml-2">{{ settings.hapticFeedback ? 'Enabled' : 'Disabled' }}</span>
            </div>
            <div>
              <span class="text-gray-400">Show Swipe Hints:</span>
              <span class="text-white ml-2">{{ settings.showSwipeHints ? 'Enabled' : 'Disabled' }}</span>
            </div>
            <div>
              <span class="text-gray-400">Video Quality:</span>
              <span class="text-white ml-2 capitalize">{{ settings.videoQuality }}</span>
            </div>
            <div>
              <span class="text-gray-400">Theme:</span>
              <span class="text-white ml-2 capitalize">{{ settings.theme }}</span>
            </div>
          </div>
        </div>

        <div class="mt-8 flex justify-center">
          <NuxtLink 
            to="/" 
            class="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            Back to Videos
          </NuxtLink>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useSettingsStore } from '~/stores/settings'
import { storeToRefs } from 'pinia'
import SwipeSettings from '~/components/settings/SwipeSettings.vue'

// Set page meta
definePageMeta({
  title: 'Settings - HyperVore'
})

const settingsStore = useSettingsStore()
const { settings } = storeToRefs(settingsStore)
</script>

<style scoped>
.settings-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #0a0a0a 0%, #1a1a1a 100%);
}
</style>
