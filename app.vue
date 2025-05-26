<template>
  <div class="app">
    <!-- Navigation Header -->
    <nav
      class="fixed top-0 left-0 right-0 z-50 bg-black bg-opacity-80 backdrop-blur-sm border-b border-gray-800"
    >
      <div
        class="container mx-auto px-4 py-3 flex justify-between items-center"
      >
        <NuxtLink
          to="/"
          class="text-xl font-bold text-white hover:text-blue-400 transition-colors"
        >
          HyperVore
        </NuxtLink>
        <div class="flex items-center gap-4">
          <NuxtLink
            to="/settings"
            class="text-gray-300 hover:text-white transition-colors"
            title="Settings"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <circle cx="12" cy="12" r="3"></circle>
              <path
                d="M12 1v6m0 6v6m11-7h-6m-6 0H1m17-4a4 4 0 0 1-8 0 4 4 0 0 1 8 0zM7 21a4 4 0 0 1-8 0 4 4 0 0 1 8 0z"
              ></path>
            </svg>
          </NuxtLink>
        </div>
      </div>
    </nav>

    <!-- Main Content -->
    <main class="pt-16">
      <NuxtPage />
    </main>

    <!-- Toast Notifications -->
    <ToastNotification />
  </div>
</template>

<script setup>
import ToastNotification from "~/components/ui/ToastNotification.vue";
</script>

<style>
body {
  margin: 0;
  padding: 0;
  background: #0a0a0a;
  color: white;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
}

.app {
  min-height: 100vh;
}
</style>
