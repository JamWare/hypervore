import { vi } from "vitest";
import { config } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";

// Set up Pinia for tests
const pinia = createPinia();
setActivePinia(pinia);

// Mock Nuxt auto-imports
global.defineNuxtConfig = vi.fn();
global.useRuntimeConfig = vi.fn(() => ({
  public: {
    apiBase: "http://localhost:3001",
  },
}));

global.useRouter = vi.fn(() => ({
  push: vi.fn(),
  replace: vi.fn(),
  go: vi.fn(),
  back: vi.fn(),
  forward: vi.fn(),
}));

global.useRoute = vi.fn(() => ({
  path: "/",
  params: {},
  query: {},
  hash: "",
  fullPath: "/",
  matched: [],
  meta: {},
  name: undefined,
  redirectedFrom: undefined,
}));

global.navigateTo = vi.fn();
global.useNuxtApp = vi.fn(() => ({
  $router: global.useRouter(),
  $route: global.useRoute(),
}));

// Mock Pinia
global.defineStore = vi.fn();
global.useStore = vi.fn();

// Configure Vue Test Utils
config.global.mocks = {
  $t: (key: string) => key, // Mock i18n
  $router: global.useRouter(),
  $route: global.useRoute(),
};

// Add global plugins for tests
config.global.plugins = [pinia];

// Mock UI components
config.global.stubs = {
  UiButton: {
    template: "<button @click=\"$emit('click', $event)\"><slot /></button>",
    props: ["variant", "size", "disabled"],
    emits: ["click"],
  },
};

// Mock IntersectionObserver
global.IntersectionObserver = vi.fn(() => ({
  disconnect: vi.fn(),
  observe: vi.fn(),
  unobserve: vi.fn(),
}));

// Mock ResizeObserver
global.ResizeObserver = vi.fn(() => ({
  disconnect: vi.fn(),
  observe: vi.fn(),
  unobserve: vi.fn(),
}));

// Mock window.matchMedia
Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: vi.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(), // deprecated
    removeListener: vi.fn(), // deprecated
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};
global.localStorage = localStorageMock;

// Mock sessionStorage
const sessionStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};
global.sessionStorage = sessionStorageMock;
