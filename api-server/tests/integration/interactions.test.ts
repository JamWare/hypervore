import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import request from "supertest";
import { app, startServer, stopServer } from "../../index.js";
import mongoose from "mongoose";
import Video from "../../models/Video.js";
import UserInteraction from "../../models/UserInteraction.js";
import type { IUserInteraction } from "../../models/UserInteraction.js";
import type http from "http";
import { getAvailablePort, waitForPortRelease } from "../setup.js";

const mockSessionId = "integration-test-session-123";
const testVideoId: mongoose.Types.ObjectId = new mongoose.Types.ObjectId();
let server: http.Server;
let testPort: number;
let api: ReturnType<typeof request>;

describe("/api/interactions Integration Tests", () => {
  beforeAll(async () => {
    // Get an available port for this test suite
    testPort = await getAvailablePort(3001);
    console.log(`Using port ${testPort} for interactions tests`);

    const startedServer = await startServer(testPort);
    if (!startedServer) throw new Error("Server failed to start");
    server = startedServer;

    // Create API instance with the correct port
    api = request(app);

    // Create a test video with all required fields
    const video = await Video.create({
      _id: testVideoId,
      title: "Integration Test Video",
      description: "A video for testing interactions",
      source: "youtube",
      sourceId: "int-test-123",
      publishedAt: new Date(),
      viewCount: 100,
      likeCount: 10,
      channelId: "test-channel-id",
      channelTitle: "Test Channel",
      videoUrl: "https://youtube.com/watch?v=int-test-123",
    });

    if (!video) throw new Error("Failed to create test video");
  });

  afterAll(async () => {
    // Clean up test video and interactions (in correct order)
    await UserInteraction.deleteMany({ sessionId: mockSessionId });
    await UserInteraction.deleteMany({
      sessionId: mockSessionId + "-allow-test",
    });
    await UserInteraction.deleteMany({
      sessionId: mockSessionId + "-block-test",
    });
    await Video.findByIdAndDelete(testVideoId);

    // Close server properly using the stopServer function
    if (server) {
      await stopServer();
      console.log("Test server closed successfully.");
    }

    // Wait for port to be released
    if (testPort) {
      await waitForPortRelease(testPort);
      console.log(`Port ${testPort} released`);
    }

    console.log("Interactions test cleanup completed");
  });

  beforeEach(async () => {
    // Clean interactions before each test within this suite
    await UserInteraction.deleteMany({ sessionId: mockSessionId });
  });

  describe("POST /api/interactions", () => {
    it("should record a new interaction (underhyped) successfully", async () => {
      const payload = {
        videoId: testVideoId?.toString(),
        interactionType: "underhyped",
      };

      const res = await api
        .post("/api/interactions")
        .set("x-session-id", mockSessionId)
        .send(payload)
        .expect(200);

      expect(res.body.data).toMatchObject({
        sessionId: mockSessionId,
        videoId: testVideoId?.toString(),
        interactionType: "underhyped",
      });

      // Verify in DB
      const interactionInDb = await UserInteraction.findById(res.body.data._id);
      expect(interactionInDb).not.toBeNull();
      expect(interactionInDb?.interactionType).toBe("underhyped");
    });

    it("should update an existing interaction (underhyped to overhyped) successfully", async () => {
      // Verify test video exists
      const testVideo = await Video.findById(testVideoId);
      if (!testVideo) {
        throw new Error("Test video not found - test setup failed");
      }

      // 1. Create initial 'underhyped' interaction
      await UserInteraction.create({
        videoId: testVideoId,
        sessionId: mockSessionId,
        interactionType: "underhyped",
      });

      // 2. Send request to update to 'overhyped'
      const payload = {
        videoId: testVideoId?.toString(),
        interactionType: "overhyped",
      };

      const res = await api
        .post("/api/interactions")
        .set("x-session-id", mockSessionId)
        .send(payload)
        .expect(200);

      expect(res.body.data).toMatchObject({
        sessionId: mockSessionId,
        videoId: testVideoId?.toString(),
        interactionType: "overhyped",
      });

      // Verify in DB
      const interactionsInDb = await UserInteraction.find({
        sessionId: mockSessionId,
        videoId: testVideoId,
      });
      expect(interactionsInDb).toHaveLength(1);
      expect(interactionsInDb[0].interactionType).toBe("overhyped");
    });

    it("should return 400 if session ID is missing", async () => {
      const payload = {
        videoId: testVideoId?.toString(),
        interactionType: "underhyped",
      };

      const res = await api.post("/api/interactions").send(payload).expect(400);

      expect(res.body.error).toBe("Session ID is required");
    });

    it("should return 400 if videoId is invalid", async () => {
      const payload = {
        videoId: "invalid-id",
        interactionType: "underhyped",
      };

      const res = await api
        .post("/api/interactions")
        .set("x-session-id", mockSessionId)
        .send(payload)
        .expect(400);

      expect(res.body.error).toBe("Invalid video ID");
    });

    it("should return 404 if video does not exist", async () => {
      const nonExistentVideoId = new mongoose.Types.ObjectId();
      const payload = {
        videoId: nonExistentVideoId.toString(),
        interactionType: "underhyped",
      };

      const res = await api
        .post("/api/interactions")
        .set("x-session-id", mockSessionId)
        .send(payload)
        .expect(404);

      expect(res.body.error).toBe("Video not found");
    });
  });

  describe("GET /api/interactions", () => {
    it("should return the interaction history for the session", async () => {
      // Create some interactions
      await UserInteraction.create([
        {
          videoId: testVideoId,
          sessionId: mockSessionId,
          interactionType: "underhyped",
        },
        {
          videoId: new mongoose.Types.ObjectId(),
          sessionId: mockSessionId,
          interactionType: "overhyped",
        }, // Different video
        {
          videoId: testVideoId,
          sessionId: "other-session",
          interactionType: "underhyped",
        }, // Different session
      ]);

      const res = await api
        .get("/api/interactions")
        .set("x-session-id", mockSessionId)
        .expect(200);

      expect(res.body.data).toBeInstanceOf(Array);
      expect(res.body.data).toHaveLength(2);
      // Check if interactions belong to the correct session
      res.body.data.forEach(
        (interaction: IUserInteraction & { _id: string }) => {
          expect(interaction.sessionId).toBe(mockSessionId);
        }
      );
    });

    it("should return 400 if session ID is missing", async () => {
      const res = await api.get("/api/interactions").expect(400);

      expect(res.body.error).toBe("Session ID is required");
    });
  });

  describe("GET /api/interactions/stats", () => {
    it("should return aggregated interaction statistics", async () => {
      // Create interactions for stats
      await UserInteraction.create([
        {
          videoId: testVideoId,
          sessionId: mockSessionId,
          interactionType: "underhyped",
        },
        {
          videoId: new mongoose.Types.ObjectId(),
          sessionId: mockSessionId,
          interactionType: "underhyped",
        },
        {
          videoId: new mongoose.Types.ObjectId(),
          sessionId: "other-session-1",
          interactionType: "underhyped",
        },
        {
          videoId: new mongoose.Types.ObjectId(),
          sessionId: "other-session-2",
          interactionType: "overhyped",
        },
      ]);

      const res = await api.get("/api/interactions/stats").expect(200);

      expect(res.body.data).toBeInstanceOf(Array);
      // Exact stats depend on what other tests/data exist, focus on structure
      expect(res.body.data).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            type: "underhyped",
            count: expect.any(Number),
            uniqueUsers: expect.any(Number),
          }),
          expect.objectContaining({
            type: "overhyped",
            count: expect.any(Number),
            uniqueUsers: expect.any(Number),
          }),
        ])
      );
    });
  });

  // Add a new describe block for Rate Limiting tests
  describe("POST /api/interactions - Rate Limiting", () => {
    const rateLimitPayload = {
      videoId: testVideoId?.toString(),
      interactionType: "underhyped" as "underhyped" | "overhyped",
    };
    const limit = 100; // Match the limit set in interactions.routes.ts
    // Use unique session IDs for rate limit tests to prevent interference
    const allowSessionId = mockSessionId + "-allow-test";
    const blockSessionId = mockSessionId + "-block-test"; // Renamed for clarity

    // Clean up interactions for these specific session IDs before each rate limit test
    beforeEach(async () => {
      await UserInteraction.deleteMany({
        sessionId: { $in: [allowSessionId, blockSessionId] },
      });
    });

    it(`should allow requests below the limit (e.g., 5 requests)`, async () => {
      for (let i = 0; i < 5; i++) {
        const res = await api
          .post("/api/interactions")
          .set("x-session-id", allowSessionId) // Use unique session ID
          .send({
            ...rateLimitPayload,
            interactionType: i % 2 === 0 ? "underhyped" : "overhyped",
          })
          .expect(200);
        // Check rate limit headers (use lowercase legacy names)
        expect(res.headers["x-ratelimit-limit"]).toBe(limit.toString());
        expect(res.headers["x-ratelimit-remaining"]).toBe(
          (limit - 1 - i).toString()
        );
        expect(res.headers["x-ratelimit-reset"]).toBeDefined();
      }
    });

    it(`should block requests exceeding the limit (e.g., ${
      limit + 1
    } requests)`, async () => {
      // Hit the endpoint 'limit' times first to reach the limit
      for (let i = 0; i < limit; i++) {
        await api
          .post("/api/interactions")
          .set("x-session-id", blockSessionId) // Use unique session ID
          .send({
            ...rateLimitPayload,
            interactionType: i % 2 === 0 ? "underhyped" : "overhyped",
          })
          .expect(200); // Expect 200 for allowed requests
      }

      // The (limit + 1)th request should be blocked
      const res = await api
        .post("/api/interactions")
        .set("x-session-id", blockSessionId) // Same unique session ID
        .send(rateLimitPayload)
        .expect(429); // Expect 429 Too Many Requests

      expect(res.text).toContain("Too many requests from this session");
      // Check rate limit headers (use lowercase legacy names)
      expect(res.headers["x-ratelimit-limit"]).toBe(limit.toString());
      expect(res.headers["x-ratelimit-remaining"]).toBe("0"); // Should be 0 after hitting the limit
      expect(res.headers["retry-after"]).toBeDefined(); // Should suggest when to retry
    }, 20000); // Increase timeout for this test as it makes many requests
  });
});
