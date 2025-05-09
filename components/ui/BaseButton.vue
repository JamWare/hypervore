<!-- A reusable button component with different variants and states -->
<template>
  <button
    :class="[
      'inline-flex items-center justify-center px-4 py-2 rounded-lg transition-colors duration-200',
      'focus:outline-none focus:ring-2 focus:ring-offset-2',
      variantClasses,
      sizeClasses,
      { 'opacity-50 cursor-not-allowed': disabled }
    ]"
    :disabled="disabled"
    @click="$emit('click', $event)"
  >
    <slot name="icon-left" />
    <span :class="{ 'ml-2': $slots['icon-left'] }">
      <slot />
    </span>
    <slot name="icon-right" />
  </button>
</template>

<script setup lang="ts">
interface Props {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
}

const _emit = defineEmits<{
  (e: 'click', event: MouseEvent): void
}>()

const props = withDefaults(defineProps<Props>(), {
  variant: 'primary',
  size: 'md',
  disabled: false
})

const variantClasses = computed(() => ({
  'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500': props.variant === 'primary',
  'bg-gray-200 text-gray-700 hover:bg-gray-300 focus:ring-gray-500': props.variant === 'secondary',
  'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500': props.variant === 'danger',
  'bg-transparent text-gray-700 hover:bg-gray-100 focus:ring-gray-500': props.variant === 'ghost'
}))

const sizeClasses = computed(() => ({
  'text-sm': props.size === 'sm',
  'text-base': props.size === 'md',
  'text-lg': props.size === 'lg'
}))
</script> 