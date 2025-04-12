<template>
  <div class="min-h-screen bg-gray-100">
    <!-- Header -->
    <header class="fixed top-0 left-0 right-0 z-10 bg-white shadow-sm">
      <div class="container mx-auto px-4 py-4">
        <h1 class="text-2xl font-bold text-primary-600">Hypavore</h1>
      </div>
    </header>

    <!-- Main content -->
    <main class="pt-16 h-[calc(100vh-4rem)]">
      <div class="container mx-auto px-4 h-full">
        <VideoFeed />
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import VideoFeed from '~/components/video/VideoFeed.vue'
</script>

<style>
html, body {
  height: 100%;
  margin: 0;
  padding: 0;
  overflow: hidden;
}
</style>