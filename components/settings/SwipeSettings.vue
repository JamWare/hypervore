<template>
  <div class="swipe-settings">
    <h3>Swipe Mode</h3>
    
    <div class="mode-selector">
      <label class="mode-option">
        <input 
          type="radio" 
          v-model="swipeMode" 
          value="prediction"
          @change="updateSwipeMode"
        />
        <div class="mode-card">
          <h4>Prediction Mode (Recommended)</h4>
          <div class="mode-description">
            <div class="gesture-item">
              <span class="gesture">← Swipe Left</span>
              <span class="action oh">OH! (Overhyped)</span>
            </div>
            <div class="gesture-item">
              <span class="gesture">→ Swipe Right</span>
              <span class="action uh">UH! (Underhyped)</span>
            </div>
            <p class="note">Both swipes advance to next video</p>
          </div>
        </div>
      </label>
      
      <label class="mode-option">
        <input 
          type="radio" 
          v-model="swipeMode" 
          value="navigation"
          @change="updateSwipeMode"
        />
        <div class="mode-card">
          <h4>Navigation Mode</h4>
          <div class="mode-description">
            <div class="gesture-item">
              <span class="gesture">← Swipe Left</span>
              <span class="action">Previous Video</span>
            </div>
            <div class="gesture-item">
              <span class="gesture">→ Swipe Right</span>
              <span class="action">Next Video</span>
            </div>
            <p class="note">Use buttons for predictions</p>
          </div>
        </div>
      </label>
    </div>
    
    <div class="additional-settings">
      <h4>Other Gestures</h4>
      <div class="gesture-list">
        <div class="gesture-item">
          <span class="gesture">↑ Swipe Up</span>
          <span class="action hyperlike">HyperLike 💖</span>
        </div>
        <div class="gesture-item">
          <span class="gesture">↓ Swipe Down</span>
          <select v-model="downSwipeAction" @change="updateDownSwipeAction">
            <option value="share">Share</option>
            <option value="save">Save to Watch Later</option>
            <option value="report">Report Content</option>
            <option value="notInterested">Not Interested</option>
          </select>
        </div>
      </div>
    </div>

    <div class="toggle-settings">
      <h4>Preferences</h4>
      <div class="toggle-list">
        <div class="toggle-item">
          <label>
            <input 
              type="checkbox" 
              v-model="hapticFeedback" 
              @change="updateHapticFeedback"
            />
            <span>Haptic Feedback</span>
          </label>
        </div>
        <div class="toggle-item">
          <label>
            <input 
              type="checkbox" 
              v-model="showSwipeHints" 
              @change="updateSwipeHints"
            />
            <span>Show Swipe Hints</span>
          </label>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useSettingsStore } from '~/stores/settings'
import type { SwipeMode, DownSwipeAction } from '~/stores/settings'

const settingsStore = useSettingsStore()

const swipeMode = ref<SwipeMode>(settingsStore.settings.swipeMode)
const downSwipeAction = ref<DownSwipeAction>(settingsStore.settings.downSwipeAction)
const hapticFeedback = ref(settingsStore.settings.hapticFeedback)
const showSwipeHints = ref(settingsStore.settings.showSwipeHints)

const updateSwipeMode = () => {
  settingsStore.setSwipeMode(swipeMode.value)
}

const updateDownSwipeAction = () => {
  settingsStore.setDownSwipeAction(downSwipeAction.value)
}

const updateHapticFeedback = () => {
  settingsStore.toggleHapticFeedback()
}

const updateSwipeHints = () => {
  settingsStore.toggleSwipeHints()
}

onMounted(() => {
  swipeMode.value = settingsStore.settings.swipeMode
  downSwipeAction.value = settingsStore.settings.downSwipeAction
  hapticFeedback.value = settingsStore.settings.hapticFeedback
  showSwipeHints.value = settingsStore.settings.showSwipeHints
})
</script>

<style scoped>
.swipe-settings {
  padding: 20px;
  max-width: 600px;
  margin: 0 auto;
}

h3 {
  font-size: 24px;
  font-weight: 700;
  margin-bottom: 20px;
  color: #fff;
}

h4 {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 12px;
  color: #fff;
}

.mode-selector {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 32px;
}

.mode-option {
  cursor: pointer;
}

.mode-option input[type="radio"] {
  position: absolute;
  opacity: 0;
}

.mode-card {
  padding: 20px;
  background: #1a1a1a;
  border: 2px solid #333;
  border-radius: 12px;
  transition: all 0.2s ease;
}

.mode-option input[type="radio"]:checked + .mode-card {
  border-color: #4ecdc4;
  background: #1f2a2a;
}

.mode-description {
  margin-top: 12px;
}

.gesture-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #333;
}

.gesture-item:last-child {
  border-bottom: none;
}

.gesture {
  font-family: monospace;
  font-size: 14px;
  color: #888;
  background: #0a0a0a;
  padding: 4px 8px;
  border-radius: 4px;
}

.action {
  font-weight: 600;
  font-size: 14px;
  color: #fff;
}

.action.oh {
  color: #ff6b6b;
}

.action.uh {
  color: #4ecdc4;
}

.action.hyperlike {
  color: #ff1744;
}

.note {
  margin-top: 12px;
  font-size: 12px;
  color: #666;
  font-style: italic;
}

.additional-settings, .toggle-settings {
  background: #1a1a1a;
  padding: 20px;
  border-radius: 12px;
  margin-bottom: 20px;
}

.gesture-list, .toggle-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.gesture-list .gesture-item {
  border-bottom: none;
  padding: 0;
}

.toggle-item label {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  color: #fff;
}

.toggle-item input[type="checkbox"] {
  width: 20px;
  height: 20px;
  accent-color: #4ecdc4;
}

select {
  background: #0a0a0a;
  color: #fff;
  border: 1px solid #333;
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
}

select:focus {
  outline: none;
  border-color: #4ecdc4;
}

@media (max-width: 640px) {
  .swipe-settings {
    padding: 16px;
  }
  
  .mode-card {
    padding: 16px;
  }
}
</style>
