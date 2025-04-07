import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import { app, startServer } from '../../index.js'; // Remove getServerInstance
import mongoose from 'mongoose';
import Video from '../../models/Video.js';
import UserInteraction from '../../models/UserInteraction.js';
import type { IUserInteraction } from '../../models/UserInteraction.js'; // Import type separately
import type http from 'http';

const api = request(app);
const mockSessionId = 'integration-test-session-123';
const testVideoId: mongoose.Types.ObjectId = new mongoose.Types.ObjectId(); // Use const
let server: http.Server | null;

describe('/api/interactions Integration Tests', () => {

  beforeAll(async () => {
    server = await startServer();
    if (!server) throw new Error('Server failed to start');

    // Create a test video with all required fields
    const video = await Video.create({
      _id: testVideoId,
      title: 'Integration Test Video',
      description: 'A video for testing interactions',
      source: 'youtube',
      sourceId: 'int-test-123',
      publishedAt: new Date(),
      viewCount: 100,
      likeCount: 10,
      channelId: 'test-channel-id',
      channelTitle: 'Test Channel',
      videoUrl: 'https://youtube.com/watch?v=int-test-123'
    });
    if (!video) throw new Error('Failed to create test video');
  });

  afterAll(async () => {
    // Clean up test video and interactions (in correct order)
    await UserInteraction.deleteMany({ sessionId: mockSessionId });
    await Video.findByIdAndDelete(testVideoId);
    if (server) {
      await new Promise<void>((resolve) => {
        server.close(() => resolve());
      });
    }
    console.log('Test cleanup completed');
  });

  beforeEach(async () => {
    // Clean interactions before each test within this suite
    await UserInteraction.deleteMany({ sessionId: mockSessionId });
  });

  describe('POST /api/interactions', () => {
    it('should record a new interaction (like) successfully', async () => {
      const payload = {
        videoId: testVideoId?.toString(),
        interactionType: 'like'
      };

      const res = await api
        .post('/api/interactions')
        .set('x-session-id', mockSessionId)
        .send(payload)
        .expect(200);

      expect(res.body.data).toMatchObject({
        sessionId: mockSessionId,
        videoId: testVideoId?.toString(),
        interactionType: 'like'
      });

      // Verify in DB
      const interactionInDb = await UserInteraction.findById(res.body.data._id);
      expect(interactionInDb).not.toBeNull();
      expect(interactionInDb?.interactionType).toBe('like');
    });

    it('should update an existing interaction (like to dislike) successfully', async () => {
      // Verify test video exists
      const testVideo = await Video.findById(testVideoId);
      if (!testVideo) {
        throw new Error('Test video not found - test setup failed');
      }

      // 1. Create initial 'like' interaction
      await UserInteraction.create({
        videoId: testVideoId,
        sessionId: mockSessionId,
        interactionType: 'like'
      });

      // 2. Send request to update to 'dislike'
      const payload = {
        videoId: testVideoId?.toString(),
        interactionType: 'dislike'
      };

      const res = await api
        .post('/api/interactions')
        .set('x-session-id', mockSessionId)
        .send(payload)
        .expect(200);

      expect(res.body.data).toMatchObject({
        sessionId: mockSessionId,
        videoId: testVideoId?.toString(),
        interactionType: 'dislike'
      });

      // Verify in DB
      const interactionsInDb = await UserInteraction.find({ sessionId: mockSessionId, videoId: testVideoId });
      expect(interactionsInDb).toHaveLength(1);
      expect(interactionsInDb[0].interactionType).toBe('dislike');
    });

    it('should return 400 if session ID is missing', async () => {
      const payload = {
        videoId: testVideoId?.toString(),
        interactionType: 'like'
      };

      const res = await api
        .post('/api/interactions')
        .send(payload)
        .expect(400);

      expect(res.body.error).toBe('Session ID is required');
    });

    it('should return 400 if videoId is invalid', async () => {
      const payload = {
        videoId: 'invalid-id',
        interactionType: 'like'
      };

      const res = await api
        .post('/api/interactions')
        .set('x-session-id', mockSessionId)
        .send(payload)
        .expect(400);

      expect(res.body.error).toBe('Invalid video ID');
    });

    it('should return 404 if video does not exist', async () => {
      const nonExistentVideoId = new mongoose.Types.ObjectId();
      const payload = {
        videoId: nonExistentVideoId.toString(),
        interactionType: 'like'
      };

      const res = await api
        .post('/api/interactions')
        .set('x-session-id', mockSessionId)
        .send(payload)
        .expect(404);

      expect(res.body.error).toBe('Video not found');
    });
  });

  describe('GET /api/interactions', () => {
    it('should return the interaction history for the session', async () => {
      // Create some interactions
      await UserInteraction.create([
        { videoId: testVideoId, sessionId: mockSessionId, interactionType: 'like' },
        { videoId: new mongoose.Types.ObjectId(), sessionId: mockSessionId, interactionType: 'dislike' }, // Different video
        { videoId: testVideoId, sessionId: 'other-session', interactionType: 'like' } // Different session
      ]);

      const res = await api
        .get('/api/interactions')
        .set('x-session-id', mockSessionId)
        .expect(200);

      expect(res.body.data).toBeInstanceOf(Array);
      expect(res.body.data).toHaveLength(2);
      // Check if interactions belong to the correct session
      res.body.data.forEach((interaction: IUserInteraction & { _id: string }) => {
        expect(interaction.sessionId).toBe(mockSessionId);
      });
    });

     it('should return 400 if session ID is missing', async () => {
      const res = await api
        .get('/api/interactions')
        .expect(400);

      expect(res.body.error).toBe('Session ID is required');
    });
  });

  describe('GET /api/interactions/stats', () => {
    it('should return aggregated interaction statistics', async () => {
      // Create interactions for stats
      await UserInteraction.create([
        { videoId: testVideoId, sessionId: mockSessionId, interactionType: 'like' },
        { videoId: new mongoose.Types.ObjectId(), sessionId: mockSessionId, interactionType: 'like' },
        { videoId: new mongoose.Types.ObjectId(), sessionId: 'other-session-1', interactionType: 'like' },
        { videoId: new mongoose.Types.ObjectId(), sessionId: 'other-session-2', interactionType: 'dislike' }
      ]);

      const res = await api
        .get('/api/interactions/stats')
        .expect(200);

      expect(res.body.data).toBeInstanceOf(Array);
      // Exact stats depend on what other tests/data exist, focus on structure
      expect(res.body.data).toEqual(expect.arrayContaining([
        expect.objectContaining({ type: 'like', count: expect.any(Number), uniqueUsers: expect.any(Number) }),
        expect.objectContaining({ type: 'dislike', count: expect.any(Number), uniqueUsers: expect.any(Number) })
      ]));
    });
  });
}); 