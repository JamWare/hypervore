import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

export default defineConfig({
  plugins: [vue()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/**/*.test.ts', 'tests/**/*.spec.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      reportsDirectory: './coverage/frontend',
      include: [
        'components/**/*.{vue,ts,js}',
        'composables/**/*.{ts,js}',
        'stores/**/*.{ts,js}',
        'pages/**/*.{vue,ts,js}',
        'services/**/*.{ts,js}',
      ],
      exclude: [
        'tests/**',
        '**/*.d.ts',
        'node_modules/**',
        '.nuxt/**',
        'dist/**',
      ],
    },
  },
  resolve: {
    alias: {
      '~': resolve(__dirname, '.'),
      '@': resolve(__dirname, '.'),
      '#app': resolve(__dirname, 'tests/mocks/nuxt.ts'),
    },
  },
  define: {
    __VUE_OPTIONS_API__: true,
    __VUE_PROD_DEVTOOLS__: false,
  },
});
