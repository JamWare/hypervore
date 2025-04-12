<!-- A base card component that can be used for various content types -->
<template>
  <div
    :class="[
      'bg-white rounded-xl shadow-sm overflow-hidden',
      'transition-all duration-200',
      padding && paddingClasses,
      { 'hover:shadow-md': hover }
    ]"
  >
    <slot />
  </div>
</template>

<script setup lang="ts">
interface Props {
  padding?: boolean | 'sm' | 'md' | 'lg'
  hover?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  padding: 'md',
  hover: true
})

const paddingClasses = computed(() => {
  if (props.padding === false) return ''
  return {
    'p-2': props.padding === 'sm',
    'p-4': props.padding === 'md',
    'p-6': props.padding === 'lg'
  }
})
</script> 