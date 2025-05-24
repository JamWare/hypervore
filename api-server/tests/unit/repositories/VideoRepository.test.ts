import { describe, it, expect, beforeEach, afterEach } from "vitest";
import mongoose from "mongoose";
import { VideoRepository } from "../../../repositories/VideoRepository.js";
import Video from "../../../models/Video.js";
import type { FormattedVideo } from "../../../cron/youtube-fetcher.js";

describe("VideoRepository Unit Tests", () => {
  let videoRepository: VideoRepository;

  beforeEach(async () => {
    videoRepository = new VideoRepository();
    // Clear any existing videos before each test
    await Video.deleteMany({});
  });

  afterEach(async () => {
    // Clean up after each test
    await Video.deleteMany({});
  });

  describe("createOrUpdate", () => {
    const sampleFormattedVideo: FormattedVideo = {
      sourceId: "test123",
      source: "youtube",
      title: "Test Video",
      description: "Test description",
      publishedAt: "2024-01-01T12:00:00Z",
      channelId: "channel123",
      channelTitle: "Test Channel",
      thumbnails: {
        default: "default.jpg",
        medium: "medium.jpg",
        high: "high.jpg",
      },
      duration: 300,
      viewCount: 1000,
      likeCount: 100,
      commentCount: 10,
      videoUrl: "https://youtube.com/watch?v=test123",
      embeddable: true,
      fetchedAt: new Date(),
      category: {
        id: "10",
        name: "Music",
      },
    };

    it("should create a new video when it doesn't exist", async () => {
      const result = await videoRepository.createOrUpdate(sampleFormattedVideo);

      expect(result).toBeDefined();
      expect(result?.sourceId).toBe(sampleFormattedVideo.sourceId);
      expect(result?.title).toBe(sampleFormattedVideo.title);
      expect(result?.source).toBe(sampleFormattedVideo.source);
      expect(result?.categories).toEqual(["Music"]);
      expect(result?.publishedAt).toBeInstanceOf(Date);
    });

    it("should update an existing video when it already exists", async () => {
      // First, create a video
      await videoRepository.createOrUpdate(sampleFormattedVideo);

      // Then update it with new data
      const updatedVideoData: FormattedVideo = {
        ...sampleFormattedVideo,
        title: "Updated Test Video",
        viewCount: 2000,
        likeCount: 200,
      };

      const result = await videoRepository.createOrUpdate(updatedVideoData);

      expect(result).toBeDefined();
      expect(result?.title).toBe("Updated Test Video");
      expect(result?.viewCount).toBe(2000);
      expect(result?.likeCount).toBe(200);
      expect(result?.sourceId).toBe(sampleFormattedVideo.sourceId);
    });

    it("should handle video without category", async () => {
      const videoWithoutCategory: FormattedVideo = {
        ...sampleFormattedVideo,
        category: undefined,
      };

      const result = await videoRepository.createOrUpdate(videoWithoutCategory);

      expect(result).toBeDefined();
      expect(result?.categories).toEqual([]);
    });

    it("should properly convert publishedAt string to Date", async () => {
      const result = await videoRepository.createOrUpdate(sampleFormattedVideo);

      expect(result).toBeDefined();
      expect(result?.publishedAt).toBeInstanceOf(Date);
      expect(result?.publishedAt.toISOString()).toBe(
        "2024-01-01T12:00:00.000Z"
      );
    });
  });

  describe("bulkCreateOrUpdate", () => {
    const sampleVideos: FormattedVideo[] = [
      {
        sourceId: "bulk1",
        source: "youtube",
        title: "Bulk Video 1",
        description: "Bulk description 1",
        publishedAt: "2024-01-01T12:00:00Z",
        channelId: "channel1",
        channelTitle: "Channel 1",
        thumbnails: { default: "bulk1.jpg" },
        duration: 300,
        viewCount: 1000,
        likeCount: 100,
        commentCount: 10,
        videoUrl: "https://youtube.com/watch?v=bulk1",
        embeddable: true,
        fetchedAt: new Date(),
      },
      {
        sourceId: "bulk2",
        source: "youtube",
        title: "Bulk Video 2",
        description: "Bulk description 2",
        publishedAt: "2024-01-02T12:00:00Z",
        channelId: "channel2",
        channelTitle: "Channel 2",
        thumbnails: { default: "bulk2.jpg" },
        duration: 400,
        viewCount: 2000,
        likeCount: 200,
        commentCount: 20,
        videoUrl: "https://youtube.com/watch?v=bulk2",
        embeddable: true,
        fetchedAt: new Date(),
      },
    ];

    it("should create multiple videos in bulk", async () => {
      const processedCount = await videoRepository.bulkCreateOrUpdate(
        sampleVideos
      );

      expect(processedCount).toBe(2);

      const videos = await Video.find({});
      expect(videos).toHaveLength(2);
      expect(videos.map((v) => v.sourceId)).toEqual(
        expect.arrayContaining(["bulk1", "bulk2"])
      );
    });

    it("should update existing videos in bulk", async () => {
      // First, create the videos
      await videoRepository.bulkCreateOrUpdate(sampleVideos);

      // Then update them
      const updatedVideos: FormattedVideo[] = sampleVideos.map((video) => ({
        ...video,
        viewCount: video.viewCount * 2,
      }));

      const processedCount = await videoRepository.bulkCreateOrUpdate(
        updatedVideos
      );

      expect(processedCount).toBe(2);

      const videos = await Video.find({});
      expect(videos).toHaveLength(2);
      expect(videos.find((v) => v.sourceId === "bulk1")?.viewCount).toBe(2000);
      expect(videos.find((v) => v.sourceId === "bulk2")?.viewCount).toBe(4000);
    });

    it("should return 0 for empty array", async () => {
      const processedCount = await videoRepository.bulkCreateOrUpdate([]);

      expect(processedCount).toBe(0);
    });
  });

  describe("findById", () => {
    it("should find a video by its ID", async () => {
      const video = new Video({
        sourceId: "findbyid123",
        source: "youtube",
        title: "Find By ID Video",
        publishedAt: new Date(),
        channelId: "channel123",
        channelTitle: "Test Channel",
        videoUrl: "https://youtube.com/watch?v=findbyid123",
      });
      const savedVideo = await video.save();

      const result = await videoRepository.findById(savedVideo._id.toString());

      expect(result).toBeDefined();
      expect(result?._id.toString()).toBe(savedVideo._id.toString());
      expect(result?.title).toBe("Find By ID Video");
    });

    it("should return null for non-existent ID", async () => {
      const nonExistentId = new mongoose.Types.ObjectId().toString();
      const result = await videoRepository.findById(nonExistentId);

      expect(result).toBeNull();
    });
  });

  describe("findBySourceId", () => {
    it("should find a video by source and sourceId", async () => {
      const video = new Video({
        sourceId: "findbysource123",
        source: "youtube",
        title: "Find By Source Video",
        publishedAt: new Date(),
        channelId: "channel123",
        channelTitle: "Test Channel",
        videoUrl: "https://youtube.com/watch?v=findbysource123",
      });
      await video.save();

      const result = await videoRepository.findBySourceId(
        "youtube",
        "findbysource123"
      );

      expect(result).toBeDefined();
      expect(result?.sourceId).toBe("findbysource123");
      expect(result?.source).toBe("youtube");
    });

    it("should return null for non-existent source/sourceId combination", async () => {
      const result = await videoRepository.findBySourceId(
        "youtube",
        "nonexistent"
      );

      expect(result).toBeNull();
    });
  });

  describe("deleteById", () => {
    it("should delete a video by its ID", async () => {
      const video = new Video({
        sourceId: "deletebyid123",
        source: "youtube",
        title: "Delete By ID Video",
        publishedAt: new Date(),
        channelId: "channel123",
        channelTitle: "Test Channel",
        videoUrl: "https://youtube.com/watch?v=deletebyid123",
      });
      const savedVideo = await video.save();

      const result = await videoRepository.deleteById(
        savedVideo._id.toString()
      );

      expect(result).toBe(true);

      const deletedVideo = await Video.findById(savedVideo._id);
      expect(deletedVideo).toBeNull();
    });

    it("should return false for non-existent ID", async () => {
      const nonExistentId = new mongoose.Types.ObjectId().toString();
      const result = await videoRepository.deleteById(nonExistentId);

      expect(result).toBe(false);
    });
  });

  describe("getVideos", () => {
    beforeEach(async () => {
      // Create test data
      const testVideos = [
        {
          sourceId: "query1",
          source: "youtube",
          title: "Query Video 1",
          description: "Music video description",
          publishedAt: new Date("2024-01-01"),
          channelId: "channel1",
          channelTitle: "Music Channel",
          videoUrl: "https://youtube.com/watch?v=query1",
          viewCount: 1000,
          likeCount: 100,
          categories: ["Music"],
        },
        {
          sourceId: "query2",
          source: "youtube",
          title: "Gaming Video 2",
          description: "Gaming video description",
          publishedAt: new Date("2024-01-02"),
          channelId: "channel2",
          channelTitle: "Gaming Channel",
          videoUrl: "https://youtube.com/watch?v=query2",
          viewCount: 2000,
          likeCount: 200,
          categories: ["Gaming"],
        },
        {
          sourceId: "query3",
          source: "instagram",
          title: "Query Video 3",
          description: "Instagram video description",
          publishedAt: new Date("2024-01-03"),
          channelId: "channel3",
          channelTitle: "Instagram Channel",
          videoUrl: "https://instagram.com/p/query3",
          viewCount: 500,
          likeCount: 50,
          categories: ["Entertainment"],
        },
      ];

      await Video.insertMany(testVideos);
    });

    it("should return paginated videos with default options", async () => {
      const result = await videoRepository.getVideos();

      expect(result.videos).toHaveLength(3);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(20);
      expect(result.totalVideos).toBe(3);
      expect(result.totalPages).toBe(1);
    });

    it("should filter videos by source", async () => {
      const result = await videoRepository.getVideos({ source: "youtube" });

      expect(result.videos).toHaveLength(2);
      expect(result.videos.every((v) => v.source === "youtube")).toBe(true);
    });

    it("should filter videos by category", async () => {
      const result = await videoRepository.getVideos({ categoryId: "Music" });

      expect(result.videos).toHaveLength(1);
      expect(result.videos[0].categories).toContain("Music");
    });

    it("should filter videos by minimum views", async () => {
      const result = await videoRepository.getVideos({ minViews: 1500 });

      expect(result.videos).toHaveLength(1);
      expect(result.videos[0].viewCount).toBeGreaterThanOrEqual(1500);
    });

    it("should search videos by title", async () => {
      const result = await videoRepository.getVideos({ search: "Gaming" });

      expect(result.videos).toHaveLength(1);
      expect(result.videos[0].title).toContain("Gaming");
    });

    it("should sort videos by view count descending", async () => {
      const result = await videoRepository.getVideos(
        {},
        {
          sortBy: "viewCount",
          sortDirection: "desc",
        }
      );

      expect(result.videos).toHaveLength(3);
      expect(result.videos[0].viewCount).toBe(2000);
      expect(result.videos[1].viewCount).toBe(1000);
      expect(result.videos[2].viewCount).toBe(500);
    });

    it("should handle pagination correctly", async () => {
      const result = await videoRepository.getVideos(
        {},
        {
          page: 2,
          limit: 2,
        }
      );

      expect(result.videos).toHaveLength(1);
      expect(result.page).toBe(2);
      expect(result.limit).toBe(2);
      expect(result.totalVideos).toBe(3);
      expect(result.totalPages).toBe(2);
    });
  });

  describe("getTrendingVideos", () => {
    it("should return trending videos from the last week", async () => {
      const now = new Date();
      const threeDaysAgo = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000);
      const tenDaysAgo = new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000);

      const testVideos = [
        {
          sourceId: "trending1",
          source: "youtube",
          title: "Recent Trending Video",
          publishedAt: threeDaysAgo,
          channelId: "channel1",
          channelTitle: "Channel 1",
          videoUrl: "https://youtube.com/watch?v=trending1",
          viewCount: 10000,
        },
        {
          sourceId: "trending2",
          source: "youtube",
          title: "Old Video",
          publishedAt: tenDaysAgo,
          channelId: "channel2",
          channelTitle: "Channel 2",
          videoUrl: "https://youtube.com/watch?v=trending2",
          viewCount: 20000,
        },
      ];

      await Video.insertMany(testVideos);

      const result = await videoRepository.getTrendingVideos();

      expect(result).toHaveLength(1);
      expect(result[0].title).toBe("Recent Trending Video");
    });
  });

  describe("getVideosByCategory", () => {
    it("should return videos filtered by category", async () => {
      const testVideos = [
        {
          sourceId: "cat1",
          source: "youtube",
          title: "Music Video",
          publishedAt: new Date(),
          channelId: "channel1",
          channelTitle: "Channel 1",
          videoUrl: "https://youtube.com/watch?v=cat1",
          categories: ["Music"],
        },
        {
          sourceId: "cat2",
          source: "youtube",
          title: "Gaming Video",
          publishedAt: new Date(),
          channelId: "channel2",
          channelTitle: "Channel 2",
          videoUrl: "https://youtube.com/watch?v=cat2",
          categories: ["Gaming"],
        },
      ];

      await Video.insertMany(testVideos);

      const result = await videoRepository.getVideosByCategory("Music");

      expect(result).toHaveLength(1);
      expect(result[0].title).toBe("Music Video");
      expect(result[0].categories).toContain("Music");
    });
  });
});
