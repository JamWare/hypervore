<template>
  <button
    v-if="canGoBack"
    class="fixed top-20 left-4 z-50 w-12 h-12 bg-white bg-opacity-90 backdrop-blur-sm rounded-full shadow-lg flex items-center justify-center transition-all duration-200 hover:bg-opacity-100 hover:scale-110 active:scale-95"
    @click="goBack"
    :disabled="isLoading"
  >
    <i class="ri-arrow-left-line text-xl text-gray-700" />
  </button>
</template>

<script setup lang="ts">
interface Props {
  canGoBack?: boolean
  isLoading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  canGoBack: false,
  isLoading: false
})

const emit = defineEmits(['goBack'])

const goBack = () => {
  if (!props.isLoading && props.canGoBack) {
    emit('goBack')
  }
}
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

button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

button:disabled:hover {
  animation: none;
  transform: none;
}
</style>
