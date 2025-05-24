import { describe, it, expect, vi, beforeEach } from "vitest";
import { setActivePinia, createPinia } from "pinia";
import { useApi } from "~/composables/useApi";

// Mock the video store
vi.mock("~/stores/videos", () => ({
  useVideoStore: vi.fn(() => ({
    videos: [],
    isLoading: false,
    hasMore: true,
    fetchVideos: vi.fn(),
    recordInteraction: vi.fn(),
  })),
}));

describe("useApi Composable", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.resetAllMocks();
  });

  describe("Store Integration", () => {
    it("should expose video store state", () => {
      const api = useApi();

      expect(api.videos).toBeDefined();
      expect(api.isLoading).toBeDefined();
      expect(api.hasMore).toBeDefined();
    });

    it("should expose video store actions", () => {
      const api = useApi();

      expect(api.fetchVideos).toBeDefined();
      expect(api.recordInteraction).toBeDefined();
      expect(typeof api.fetchVideos).toBe("function");
      expect(typeof api.recordInteraction).toBe("function");
    });
  });

  describe("Video Methods", () => {
    it("should return fetchVideos function from store", () => {
      const api = useApi();

      expect(typeof api.fetchVideos).toBe("function");
    });

    it("should expose fetchVideos from store", () => {
      const api = useApi();

      // Since we're mocking the store, we just verify the function exists
      expect(api.fetchVideos).toBeDefined();
      expect(typeof api.fetchVideos).toBe("function");
    });
  });

  describe("Interaction Methods", () => {
    it("should return recordInteraction function from store", () => {
      const api = useApi();

      expect(typeof api.recordInteraction).toBe("function");
    });

    it("should expose recordInteraction from store", () => {
      const api = useApi();

      // Since we're mocking the store, we just verify the function exists
      expect(api.recordInteraction).toBeDefined();
      expect(typeof api.recordInteraction).toBe("function");
    });
  });
});
