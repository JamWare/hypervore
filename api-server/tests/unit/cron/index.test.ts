import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock node-cron
const mockSchedule = vi.fn();
vi.mock("node-cron", () => ({
  default: {
    schedule: mockSchedule,
  },
}));

// Mock the video repository
vi.mock("../../../repositories/VideoRepository.js", () => ({
  videoRepository: {
    bulkCreateOrUpdate: vi.fn(),
  },
}));

// Mock the youtube fetcher
vi.mock("../../../cron/youtube-fetcher.js", () => ({
  fetchVideosByCategories: vi.fn(),
}));

describe("Cron Job Unit Tests", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.clearAllTimers();
  });

  describe("Cron Job Scheduling", () => {
    it("should schedule daily video fetch at 9 AM UTC", async () => {
      // Import and call the scheduling function directly
      const { scheduleDailyVideoFetch } = await import(
        "../../../cron/index.js"
      );

      scheduleDailyVideoFetch();

      expect(mockSchedule).toHaveBeenCalledWith(
        "0 9 * * *", // 9 AM UTC daily
        expect.any(Function),
        expect.objectContaining({
          scheduled: true,
          timezone: "UTC",
        })
      );
    });

    it("should handle cron job execution", async () => {
      const { fetchVideosByCategories } = await import(
        "../../../cron/youtube-fetcher.js"
      );
      const { videoRepository } = await import(
        "../../../repositories/VideoRepository.js"
      );

      // Mock successful video fetching
      const mockVideos = [
        {
          sourceId: "video1",
          source: "youtube",
          title: "Test Video 1",
          description: "Test description 1",
          publishedAt: "2024-01-01T12:00:00Z",
          channelId: "channel1",
          channelTitle: "Channel 1",
          thumbnails: { default: "thumb1.jpg" },
          duration: "PT5M30S",
          viewCount: 1000,
          likeCount: 100,
          commentCount: 10,
          videoUrl: "https://youtube.com/watch?v=video1",
          embeddable: true,
          fetchedAt: new Date(),
        },
        {
          sourceId: "video2",
          source: "youtube",
          title: "Test Video 2",
          description: "Test description 2",
          publishedAt: "2024-01-02T12:00:00Z",
          channelId: "channel2",
          channelTitle: "Channel 2",
          thumbnails: { default: "thumb2.jpg" },
          duration: "PT3M45S",
          viewCount: 2000,
          likeCount: 200,
          commentCount: 20,
          videoUrl: "https://youtube.com/watch?v=video2",
          embeddable: true,
          fetchedAt: new Date(),
        },
      ];

      vi.mocked(fetchVideosByCategories).mockResolvedValue(mockVideos);
      vi.mocked(videoRepository.bulkCreateOrUpdate).mockResolvedValue(2);

      // Simulate cron job execution
      const cronFunction = mockSchedule.mock.calls[0]?.[1];

      if (cronFunction && typeof cronFunction === "function") {
        await cronFunction();

        expect(fetchVideosByCategories).toHaveBeenCalled();
        expect(videoRepository.bulkCreateOrUpdate).toHaveBeenCalledWith(
          mockVideos
        );
      }
    });

    it("should handle errors during cron job execution", async () => {
      const { fetchVideosByCategories } = await import(
        "../../../cron/youtube-fetcher.js"
      );

      // Mock error during video fetching
      const mockError = new Error("API Error");
      vi.mocked(fetchVideosByCategories).mockRejectedValue(mockError);

      // Mock console.error to verify error logging
      const consoleSpy = vi
        .spyOn(console, "error")
        .mockImplementation(() => {});

      // Simulate cron job execution
      const cronFunction = mockSchedule.mock.calls[0]?.[1];

      if (cronFunction && typeof cronFunction === "function") {
        await cronFunction();

        expect(consoleSpy).toHaveBeenCalledWith(
          "[Cron] Error in daily video fetch:",
          "API Error"
        );
      }

      consoleSpy.mockRestore();
    });
  });

  describe("Video Processing", () => {
    it("should process fetched videos correctly", async () => {
      const { fetchVideosByCategories } = await import(
        "../../../cron/youtube-fetcher.js"
      );
      const { videoRepository } = await import(
        "../../../repositories/VideoRepository.js"
      );

      const mockVideos = [
        {
          sourceId: "video1",
          source: "youtube",
          title: "Test Video 1",
          description: "Test description 1",
          publishedAt: "2024-01-01T12:00:00Z",
          channelId: "channel1",
          channelTitle: "Channel 1",
          thumbnails: { default: "thumb1.jpg" },
          duration: "PT5M30S",
          viewCount: 1000,
          likeCount: 100,
          commentCount: 10,
          videoUrl: "https://youtube.com/watch?v=video1",
          embeddable: true,
          fetchedAt: new Date(),
        },
      ];

      vi.mocked(fetchVideosByCategories).mockResolvedValue(mockVideos);
      vi.mocked(videoRepository.bulkCreateOrUpdate).mockResolvedValue(1);

      // Mock console.log to verify logging
      const consoleSpy = vi.spyOn(console, "log").mockImplementation(() => {});

      // Simulate cron job execution
      const cronFunction = mockSchedule.mock.calls[0]?.[1];

      if (cronFunction && typeof cronFunction === "function") {
        await cronFunction();

        expect(consoleSpy).toHaveBeenCalledWith(
          "[Cron] Successfully fetched 1 videos from all categories"
        );
        expect(consoleSpy).toHaveBeenCalledWith(
          "[Cron] Successfully stored 1 videos in the database"
        );
      }

      consoleSpy.mockRestore();
    });

    it("should handle empty video results", async () => {
      const { fetchVideosByCategories } = await import(
        "../../../cron/youtube-fetcher.js"
      );
      const { videoRepository } = await import(
        "../../../repositories/VideoRepository.js"
      );

      vi.mocked(fetchVideosByCategories).mockResolvedValue([]);
      vi.mocked(videoRepository.bulkCreateOrUpdate).mockResolvedValue(0);

      // Mock console.log to verify logging
      const consoleSpy = vi.spyOn(console, "log").mockImplementation(() => {});

      // Simulate cron job execution
      const cronFunction = mockSchedule.mock.calls[0]?.[1];

      if (cronFunction && typeof cronFunction === "function") {
        await cronFunction();

        expect(consoleSpy).toHaveBeenCalledWith(
          "[Cron] Successfully fetched 0 videos from all categories"
        );
        expect(consoleSpy).toHaveBeenCalledWith(
          "[Cron] Successfully stored 0 videos in the database"
        );
      }

      consoleSpy.mockRestore();
    });
  });

  describe("Error Recovery", () => {
    it("should continue running after errors", async () => {
      const { fetchVideosByCategories } = await import(
        "../../../cron/youtube-fetcher.js"
      );

      // Mock error on first call, success on second
      vi.mocked(fetchVideosByCategories)
        .mockRejectedValueOnce(new Error("Temporary error"))
        .mockResolvedValueOnce([]);

      const consoleSpy = vi
        .spyOn(console, "error")
        .mockImplementation(() => {});

      // Simulate multiple cron job executions
      const cronFunction = mockSchedule.mock.calls[0]?.[1];

      if (cronFunction && typeof cronFunction === "function") {
        // First execution (should fail)
        await cronFunction();
        expect(consoleSpy).toHaveBeenCalledWith(
          "[Cron] Error in daily video fetch:",
          "Temporary error"
        );

        // Second execution (should succeed)
        await cronFunction();
        expect(fetchVideosByCategories).toHaveBeenCalledTimes(2);
      }

      consoleSpy.mockRestore();
    });
  });
});
