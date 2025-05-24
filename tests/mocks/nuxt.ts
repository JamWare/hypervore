import { vi } from 'vitest'

// Mock Nuxt runtime composables
export const useRuntimeConfig = vi.fn(() => ({
  public: {
    apiBase: 'http://localhost:3001',
  },
}))

export const useRouter = vi.fn(() => ({
  push: vi.fn(),
  replace: vi.fn(),
  go: vi.fn(),
  back: vi.fn(),
  forward: vi.fn(),
  currentRoute: {
    value: {
      path: '/',
      params: {},
      query: {},
      hash: '',
      fullPath: '/',
      matched: [],
      meta: {},
      name: undefined,
      redirectedFrom: undefined,
    },
  },
}))

export const useRoute = vi.fn(() => ({
  path: '/',
  params: {},
  query: {},
  hash: '',
  fullPath: '/',
  matched: [],
  meta: {},
  name: undefined,
  redirectedFrom: undefined,
}))

export const useNuxtApp = vi.fn(() => ({
  $router: useRouter(),
  $route: useRoute(),
  runWithContext: vi.fn((fn) => fn()),
}))

export const navigateTo = vi.fn()

export const defineNuxtConfig = vi.fn()

export const createError = vi.fn((error) => error)

export const showError = vi.fn()

export const clearError = vi.fn()

export const isNuxtError = vi.fn(() => false)

export const useHead = vi.fn()

export const useSeoMeta = vi.fn()

export const useState = vi.fn((key, init) => {
  const state = ref(typeof init === 'function' ? init() : init)
  return state
})

export const useCookie = vi.fn((name, options) => {
  return ref(null)
})

export const useRequestHeaders = vi.fn(() => ({}))

export const useRequestURL = vi.fn(() => new URL('http://localhost:3000'))

export const refresh = vi.fn()

export const refreshCookie = vi.fn()

// Mock ref and reactive from Vue
export const ref = vi.fn((value) => ({
  value,
  __v_isRef: true,
}))

export const reactive = vi.fn((obj) => obj)

export const computed = vi.fn((fn) => ({
  value: fn(),
  __v_isRef: true,
}))

export const watch = vi.fn()

export const watchEffect = vi.fn()

export const onMounted = vi.fn()

export const onUnmounted = vi.fn()

export const nextTick = vi.fn(() => Promise.resolve())
