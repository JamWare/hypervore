<template>
  <div class="fixed top-4 right-4 z-50">
    <button
      class="w-12 h-12 bg-white bg-opacity-90 backdrop-blur-sm rounded-full shadow-lg flex items-center justify-center transition-all duration-200 hover:bg-opacity-100 hover:scale-110 active:scale-95"
      @click="toggleSettings"
    >
      <i class="ri-settings-3-line text-xl text-gray-700" />
    </button>

    <!-- Settings Panel -->
    <div
      v-if="showSettings"
      class="absolute top-16 right-0 w-80 bg-white rounded-lg shadow-xl border border-gray-200 p-4 z-50"
    >
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-lg font-semibold text-gray-800">Settings</h3>
        <button
          class="text-gray-500 hover:text-gray-700"
          @click="showSettings = false"
        >
          <i class="ri-close-line text-xl" />
        </button>
      </div>

      <!-- Swipe Mode Setting -->
      <div class="mb-6">
        <label class="block text-sm font-medium text-gray-700 mb-2">
          Swipe Mode
        </label>
        <div class="space-y-2">
          <label class="flex items-center">
            <input
              type="radio"
              :value="'prediction'"
              v-model="currentSwipeMode"
              class="mr-2"
              @change="updateSwipeMode"
            />
            <div>
              <div class="font-medium">Prediction Mode</div>
              <div class="text-sm text-gray-600">
                Left = OH! (Overhyped), Right = UH! (Underhyped)
              </div>
            </div>
          </label>
          <label class="flex items-center">
            <input
              type="radio"
              :value="'navigation'"
              v-model="currentSwipeMode"
              class="mr-2"
              @change="updateSwipeMode"
            />
            <div>
              <div class="font-medium">Navigation Mode</div>
              <div class="text-sm text-gray-600">
                Left = Dislike, Right = Like (same actions, different labels)
              </div>
            </div>
          </label>
        </div>
      </div>

      <!-- Haptic Feedback Setting -->
      <div class="mb-6">
        <label class="flex items-center justify-between">
          <span class="text-sm font-medium text-gray-700">Haptic Feedback</span>
          <button
            class="relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
            :class="settings.hapticFeedback ? 'bg-primary-600' : 'bg-gray-200'"
            @click="settingsStore.toggleHapticFeedback()"
          >
            <span
              class="inline-block h-4 w-4 transform rounded-full bg-white transition-transform"
              :class="settings.hapticFeedback ? 'translate-x-6' : 'translate-x-1'"
            />
          </button>
        </label>
      </div>

      <!-- Swipe Hints Setting -->
      <div class="mb-4">
        <label class="flex items-center justify-between">
          <span class="text-sm font-medium text-gray-700">Show Swipe Hints</span>
          <button
            class="relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
            :class="settings.showSwipeHints ? 'bg-primary-600' : 'bg-gray-200'"
            @click="settingsStore.toggleSwipeHints()"
          >
            <span
              class="inline-block h-4 w-4 transform rounded-full bg-white transition-transform"
              :class="settings.showSwipeHints ? 'translate-x-6' : 'translate-x-1'"
            />
          </button>
        </label>
      </div>

      <!-- Reset Button -->
      <button
        class="w-full py-2 px-4 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm"
        @click="resetSettings"
      >
        Reset to Defaults
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { useSettingsStore } from "~/stores/settings";
import { storeToRefs } from "pinia";
import type { SwipeMode } from "~/stores/settings";

const settingsStore = useSettingsStore();
const { settings } = storeToRefs(settingsStore);

const showSettings = ref(false);
const currentSwipeMode = ref<SwipeMode>(settings.value.mode);

const toggleSettings = () => {
  showSettings.value = !showSettings.value;
};

const updateSwipeMode = () => {
  settingsStore.setSwipeMode(currentSwipeMode.value);
};

const resetSettings = () => {
  settingsStore.resetSettings();
  currentSwipeMode.value = settings.value.mode;
};
</script>

<style scoped>
/* Add a subtle pulse animation when hovering */
button:hover {
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.4);
  }
  70% {
    box-shadow: 0 0 0 10px rgba(59, 130, 246, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(59, 130, 246, 0);
  }
}
</style>
