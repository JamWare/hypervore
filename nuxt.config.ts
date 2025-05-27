// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2024-11-01",
  devtools: { enabled: true },
  css: ["remixicon/fonts/remixicon.css"],
  modules: ["@nuxtjs/tailwindcss", "@pinia/nuxt", "@nuxt/eslint"],
  // Set explicit port for Nuxt
  app: {
    baseURL: "/",
    head: {
      link: [{ rel: "icon", type: "image/x-icon", href: "/favicon.ico" }],
    },
  },
  devServer: {
    port: parseInt(process.env.NUXT_PORT || "3000"), // Use NUXT_PORT
  },
  nitro: {
    devProxy: {
      "/api": {
        target: (process.env.API_URL || "http://localhost:3001") + "/api",
        changeOrigin: true,
        pathRewrite: { "^/api": "" },
      },
    },
  },
  // Add runtime config for API URL
  runtimeConfig: {
    public: {
      apiUrl: process.env.API_URL || "http://localhost:3001",
    },
  },
});
