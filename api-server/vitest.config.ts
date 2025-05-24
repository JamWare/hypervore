import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globals: true,
    environment: "node", // Use Node.js environment for backend tests
    setupFiles: ["./api-server/tests/setup.ts"], // Correct path from project root
    include: ["api-server/**/*.test.ts"], // Look for test files in the api-server directory only
    // Add sequencer configuration to run tests serially
    sequence: {
      concurrent: false, // Use this option to disable concurrent test files
    },
    coverage: {
      provider: "v8",
      reporter: ["text", "json", "html"],
      reportsDirectory: "./coverage",
      // Include only files within api-server for coverage
      include: ["api-server/**/*.{ts,js}"],
      // Exclude certain files/directories if necessary
      exclude: [
        "api-server/tests/**",
        "api-server/vitest.config.ts",
        "api-server/**/*.d.ts",
      ],
    },
  },
});
