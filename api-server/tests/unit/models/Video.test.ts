import { describe, it, expect, beforeAll, beforeEach } from "vitest";
import Video, { type VideoDocument } from "../../../models/Video.js";
import mongoose from "mongoose";

// Note: DB connection is handled by ../../setup.ts

describe("Video Model", () => {
  let sampleVideoData: Partial<VideoDocument>;

  beforeAll(() => {
    // Sample data for creating videos
    sampleVideoData = {
      sourceId: "testVideo123",
      source: "youtube",
      title: "Test Video Title",
      description: "A description for the test video.",
      publishedAt: new Date("2023-10-26T10:00:00Z"),
      channelId: "testChannel123",
      channelTitle: "Test Channel",
      thumbnails: {
        default: "default.jpg",
        medium: "medium.jpg",
        high: "high.jpg",
      },
      duration: 330, // Duration in seconds
      viewCount: 1000,
      likeCount: 100,
      commentCount: 10,
      videoUrl: "https://youtube.com/watch?v=testVideo123",
      embeddable: true,
      categories: ["Testing", "Development"],
      formattedDuration: "5:30",
      formattedViewCount: "1K",
      formattedLikeCount: "100",
      formattedCommentCount: "10",
      fetchedAt: new Date(),
    };
  });

  beforeEach(async () => {
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.collection("videos").deleteMany({});
    }
  });

  it("should create and save a video successfully", async () => {
    const video = new Video(sampleVideoData);
    const savedVideo = await video.save();

    expect(savedVideo._id).toBeDefined();
    expect(savedVideo.sourceId).toBe(sampleVideoData.sourceId);
    expect(savedVideo.title).toBe(sampleVideoData.title);
    expect(savedVideo.source).toBe("youtube");
    expect(savedVideo.viewCount).toBe(1000);
    expect(savedVideo.createdAt).toBeInstanceOf(Date);
    expect(savedVideo.updatedAt).toBeInstanceOf(Date);
  });

  it("should fail to save a video without required fields", async () => {
    const videoDataWithoutRequired = {
      sourceId: "incompleteVideo",
      source: "youtube",
      // Missing title, publishedAt, channelId, channelTitle, videoUrl
    };
    const video = new Video(videoDataWithoutRequired);
    await expect(video.save()).rejects.toThrow();
  });

  it("should apply default values correctly", async () => {
    const minimalVideoData = {
      sourceId: "minimalVideo",
      source: "youtube",
      title: "Minimal Video",
      publishedAt: new Date(),
      channelId: "minimalChannel",
      channelTitle: "Minimal Channel",
      videoUrl: "https://youtube.com/watch?v=minimalVideo",
    };
    const video = new Video(minimalVideoData);
    const savedVideo = await video.save();

    expect(savedVideo.viewCount).toBe(0);
    expect(savedVideo.likeCount).toBe(0);
    expect(savedVideo.commentCount).toBe(0);
    expect(savedVideo.embeddable).toBe(true);
    expect(savedVideo.categories).toEqual([]);
    expect(savedVideo.fetchedAt).toBeInstanceOf(Date);
  });

  it("should enforce uniqueness on source and sourceId", async () => {
    // Create the first video
    const video1 = new Video({
      ...sampleVideoData,
      sourceId: "uniqueTestVideo",
    });
    await video1.save();

    // Attempt to create a second video with the same sourceId
    const video2 = new Video({
      ...sampleVideoData,
      sourceId: "uniqueTestVideo",
      title: "Duplicate Title", // Different title, same ID
    });

    // Expect the save to fail due to the unique index
    await expect(video2.save()).rejects.toThrow(/duplicate key error/);
  });

  it("should correctly assign timestamps", async () => {
    const timestampVideoData = {
      ...sampleVideoData,
      sourceId: "timestampTestVideo",
    };
    const video = new Video(timestampVideoData);
    const savedVideo = await video.save();
    expect(savedVideo.createdAt).toBeInstanceOf(Date);
    expect(savedVideo.updatedAt).toBeInstanceOf(Date);
    expect(savedVideo.updatedAt.getTime()).toBeGreaterThanOrEqual(
      savedVideo.createdAt.getTime()
    );

    savedVideo.title = "Updated Title";
    const updatedVideo = await savedVideo.save();
    expect(updatedVideo.updatedAt.getTime()).toBeGreaterThan(
      savedVideo.createdAt.getTime() - 1
    );
  });
});
