<template>
  <button
    :class="[
      'inline-flex items-center justify-center rounded-lg transition-colors',
      'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500',
      variantClasses,
      sizeClasses,
      disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer',
      className
    ]"
    :disabled="disabled"
    v-bind="$attrs"
  >
    <slot name="icon-left" />
    <slot />
    <slot name="icon-right" />
  </button>
</template>

<script setup lang="ts">
interface Props {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  className?: string
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'primary',
  size: 'md',
  disabled: false,
  className: ''
})

const variantClasses = computed(() => ({
  'bg-primary-600 text-white hover:bg-primary-700': props.variant === 'primary',
  'bg-gray-100 text-gray-900 hover:bg-gray-200': props.variant === 'secondary',
  'border-2 border-primary-600 text-primary-600 hover:bg-primary-50': props.variant === 'outline',
  'text-gray-600 hover:bg-gray-100': props.variant === 'ghost'
}))

const sizeClasses = computed(() => ({
  'text-sm px-3 py-1.5': props.size === 'sm',
  'text-base px-4 py-2': props.size === 'md',
  'text-lg px-6 py-3': props.size === 'lg'
}))
</script> 