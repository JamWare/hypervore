import { describe, it, expect, beforeEach, afterEach } from "vitest";
import mongoose from "mongoose";
import UserInteraction from "../../../models/UserInteraction.js";
import Video from "../../../models/Video.js";

describe("UserInteraction Model Unit Tests", () => {
  let testVideoId: mongoose.Types.ObjectId;

  beforeEach(async () => {
    // Clear any existing data
    await UserInteraction.deleteMany({});
    await Video.deleteMany({});

    // Create a test video for interactions
    const testVideo = new Video({
      title: "Test Video for Interactions",
      source: "youtube",
      sourceId: "interaction-test-123",
      publishedAt: new Date(),
      channelId: "test-channel",
      channelTitle: "Test Channel",
      videoUrl: "https://youtube.com/watch?v=interaction-test-123",
    });
    const savedVideo = await testVideo.save();
    testVideoId = savedVideo._id as mongoose.Types.ObjectId;
  });

  afterEach(async () => {
    // Clean up after each test
    await UserInteraction.deleteMany({});
    await Video.deleteMany({});
  });

  describe("UserInteraction Schema Validation", () => {
    it("should create a valid interaction with all required fields", async () => {
      const interactionData = {
        videoId: testVideoId,
        sessionId: "test-session-123",
        interactionType: "like",
      };

      const interaction = new UserInteraction(interactionData);
      const savedInteraction = await interaction.save();

      expect(savedInteraction._id).toBeDefined();
      expect(savedInteraction.videoId.toString()).toBe(testVideoId.toString());
      expect(savedInteraction.sessionId).toBe(interactionData.sessionId);
      expect(savedInteraction.interactionType).toBe(
        interactionData.interactionType
      );
      expect(savedInteraction.createdAt).toBeDefined();
      expect(savedInteraction.updatedAt).toBeDefined();
    });

    it("should fail validation when required fields are missing", async () => {
      const invalidInteractionData = {
        sessionId: "test-session-123",
        // Missing videoId and interactionType
      };

      const interaction = new UserInteraction(invalidInteractionData);

      await expect(interaction.save()).rejects.toThrow();
    });

    it("should fail validation with invalid interactionType enum value", async () => {
      const invalidInteractionData = {
        videoId: testVideoId,
        sessionId: "test-session-123",
        interactionType: "invalid_type", // Invalid enum value
      };

      const interaction = new UserInteraction(invalidInteractionData);

      await expect(interaction.save()).rejects.toThrow();
    });

    it("should accept valid interactionType enum values", async () => {
      const interactionTypes = ["like", "dislike"];

      for (const interactionType of interactionTypes) {
        const interactionData = {
          videoId: testVideoId,
          sessionId: `test-session-${interactionType}`,
          interactionType,
        };

        const interaction = new UserInteraction(interactionData);
        const savedInteraction = await interaction.save();

        expect(savedInteraction.interactionType).toBe(interactionType);
      }
    });

    it("should fail validation with invalid videoId", async () => {
      const invalidInteractionData = {
        videoId: "invalid-object-id",
        sessionId: "test-session-123",
        interactionType: "like",
      };

      const interaction = new UserInteraction(invalidInteractionData);

      await expect(interaction.save()).rejects.toThrow();
    });

    it("should enforce unique constraint on videoId + sessionId combination", async () => {
      const interactionData1 = {
        videoId: testVideoId,
        sessionId: "duplicate-session",
        interactionType: "like",
      };

      const interactionData2 = {
        videoId: testVideoId,
        sessionId: "duplicate-session", // Same videoId and sessionId
        interactionType: "dislike", // Different interaction type
      };

      const interaction1 = new UserInteraction(interactionData1);
      await interaction1.save();

      const interaction2 = new UserInteraction(interactionData2);
      await expect(interaction2.save()).rejects.toThrow();
    });

    it("should allow same sessionId for different videos", async () => {
      // Create another test video
      const testVideo2 = new Video({
        title: "Test Video 2",
        source: "youtube",
        sourceId: "interaction-test-456",
        publishedAt: new Date(),
        channelId: "test-channel-2",
        channelTitle: "Test Channel 2",
        videoUrl: "https://youtube.com/watch?v=interaction-test-456",
      });
      const savedVideo2 = await testVideo2.save();

      const interactionData1 = {
        videoId: testVideoId,
        sessionId: "same-session",
        interactionType: "like",
      };

      const interactionData2 = {
        videoId: savedVideo2._id, // Different video
        sessionId: "same-session", // Same session
        interactionType: "dislike",
      };

      const interaction1 = new UserInteraction(interactionData1);
      const savedInteraction1 = await interaction1.save();

      const interaction2 = new UserInteraction(interactionData2);
      const savedInteraction2 = await interaction2.save();

      expect(savedInteraction1._id).toBeDefined();
      expect(savedInteraction2._id).toBeDefined();
      expect(savedInteraction1._id).not.toEqual(savedInteraction2._id);
    });
  });

  describe("UserInteraction Model Methods", () => {
    it("should update timestamps on save", async () => {
      const interactionData = {
        videoId: testVideoId,
        sessionId: "timestamp-test-session",
        interactionType: "like",
      };

      const interaction = new UserInteraction(interactionData);
      const savedInteraction = await interaction.save();

      const originalUpdatedAt = savedInteraction.updatedAt;

      // Wait a bit and update
      await new Promise((resolve) => setTimeout(resolve, 10));
      savedInteraction.interactionType = "dislike";
      const updatedInteraction = await savedInteraction.save();

      expect(updatedInteraction.updatedAt!.getTime()).toBeGreaterThan(
        originalUpdatedAt!.getTime()
      );
    });

    it("should convert to JSON properly", async () => {
      const interactionData = {
        videoId: testVideoId,
        sessionId: "json-test-session",
        interactionType: "like",
      };

      const interaction = new UserInteraction(interactionData);
      const savedInteraction = await interaction.save();
      const interactionJson = savedInteraction.toJSON();

      expect(interactionJson._id).toBeDefined();
      expect(interactionJson.videoId.toString()).toBe(testVideoId.toString());
      expect(interactionJson.sessionId).toBe(interactionData.sessionId);
      expect(interactionJson.interactionType).toBe(
        interactionData.interactionType
      );
      expect(interactionJson.createdAt).toBeInstanceOf(Date); // Should be a Date object
    });
  });

  describe("UserInteraction Queries", () => {
    beforeEach(async () => {
      // Create additional test videos
      const testVideo2 = new Video({
        title: "Test Video 2",
        source: "youtube",
        sourceId: "query-test-456",
        publishedAt: new Date(),
        channelId: "test-channel-2",
        channelTitle: "Test Channel 2",
        videoUrl: "https://youtube.com/watch?v=query-test-456",
      });
      const savedVideo2 = await testVideo2.save();

      // Create test interactions
      const testInteractions = [
        {
          videoId: testVideoId,
          sessionId: "session-1",
          interactionType: "like",
        },
        {
          videoId: testVideoId,
          sessionId: "session-2",
          interactionType: "dislike",
        },
        {
          videoId: savedVideo2._id,
          sessionId: "session-1",
          interactionType: "like",
        },
        {
          videoId: savedVideo2._id,
          sessionId: "session-3",
          interactionType: "dislike",
        },
      ];

      await UserInteraction.insertMany(testInteractions);
    });

    it("should find interactions by sessionId", async () => {
      const session1Interactions = await UserInteraction.find({
        sessionId: "session-1",
      });
      const session2Interactions = await UserInteraction.find({
        sessionId: "session-2",
      });

      expect(session1Interactions).toHaveLength(2);
      expect(session2Interactions).toHaveLength(1);
      expect(
        session1Interactions.every(
          (interaction) => interaction.sessionId === "session-1"
        )
      ).toBe(true);
    });

    it("should find interactions by videoId", async () => {
      const video1Interactions = await UserInteraction.find({
        videoId: testVideoId,
      });

      expect(video1Interactions).toHaveLength(2);
      expect(
        video1Interactions.every(
          (interaction) =>
            interaction.videoId.toString() === testVideoId.toString()
        )
      ).toBe(true);
    });

    it("should find interactions by interactionType", async () => {
      const likeInteractions = await UserInteraction.find({
        interactionType: "like",
      });
      const dislikeInteractions = await UserInteraction.find({
        interactionType: "dislike",
      });

      expect(likeInteractions).toHaveLength(2);
      expect(dislikeInteractions).toHaveLength(2);
      expect(
        likeInteractions.every(
          (interaction) => interaction.interactionType === "like"
        )
      ).toBe(true);
    });

    it("should aggregate interaction statistics", async () => {
      const stats = await UserInteraction.aggregate([
        {
          $group: {
            _id: "$interactionType",
            count: { $sum: 1 },
            uniqueUsers: { $addToSet: "$sessionId" },
          },
        },
        {
          $project: {
            type: "$_id",
            count: 1,
            uniqueUsers: { $size: "$uniqueUsers" },
            _id: 0,
          },
        },
      ]);

      expect(stats).toHaveLength(2);

      const likeStats = stats.find((stat) => stat.type === "like");
      const dislikeStats = stats.find((stat) => stat.type === "dislike");

      expect(likeStats?.count).toBe(2);
      expect(likeStats?.uniqueUsers).toBe(1); // session-1 appears twice
      expect(dislikeStats?.count).toBe(2);
      expect(dislikeStats?.uniqueUsers).toBe(2); // session-2 and session-3
    });

    it("should sort interactions by creation date", async () => {
      const interactions = await UserInteraction.find({}).sort({
        createdAt: -1,
      });

      expect(interactions).toHaveLength(4);

      // Check that they are sorted in descending order
      for (let i = 1; i < interactions.length; i++) {
        expect(interactions[i].createdAt!.getTime()).toBeLessThanOrEqual(
          interactions[i - 1].createdAt!.getTime()
        );
      }
    });

    it("should find interactions within date range", async () => {
      const now = new Date();
      const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);

      const recentInteractions = await UserInteraction.find({
        createdAt: { $gte: oneHourAgo, $lte: now },
      });

      expect(recentInteractions).toHaveLength(4); // All interactions should be recent
    });
  });
});
