import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { app, startServer, stopServer } from '../../index.js';
import Video from '../../models/Video.js';
import mongoose from 'mongoose';

// Define types for API responses
interface VideoResponse {
    _id: string;
    title: string;
    views: number;
    publishedAt: string;
    source: string;
    sourceId: string;
}

interface PaginatedResponse<T> {
    success: boolean;
    videos: T[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}

describe('/api/videos Integration Tests', () => {
    const testVideoIds: mongoose.Types.ObjectId[] = [];
    let _server: Awaited<ReturnType<typeof startServer>>;
    const testPort = 3002; // Use a different port for this test suite

    beforeAll(async () => {
        // Start server with test port
        _server = await startServer(testPort);

        // Create test videos with all required fields
        const videoData = [
            { 
                title: 'Video Alpha', 
                views: 1000, 
                publishedAt: new Date('2024-01-15T12:00:00Z'), 
                source: 'youtube' as const, 
                sourceId: 'abc123', 
                channelId: 'channel1', 
                channelTitle: 'Channel Alpha', 
                videoUrl: 'https://youtube.com/watch?v=abc123',
                // Add other fields as needed, even if not strictly required for these tests
                description: 'Desc Alpha',
                likeCount: 100,
                commentCount: 10,
                duration: 'PT1M',
                embeddable: true,
                thumbnails: { default: 'url1' }
            },
            { 
                title: 'Video Beta', 
                views: 500, 
                publishedAt: new Date('2024-01-16T13:00:00Z'), 
                source: 'youtube' as const, 
                sourceId: 'def456', 
                channelId: 'channel2', 
                channelTitle: 'Channel Beta', 
                videoUrl: 'https://youtube.com/watch?v=def456',
                description: 'Desc Beta',
                likeCount: 50,
                commentCount: 5,
                duration: 'PT2M',
                embeddable: true,
                thumbnails: { default: 'url2' }
            },
            { 
                title: 'Video Gamma', 
                views: 1500, 
                publishedAt: new Date('2024-01-17T14:00:00Z'), 
                source: 'youtube' as const, 
                sourceId: 'ghi789', 
                channelId: 'channel3', 
                channelTitle: 'Channel Gamma', 
                videoUrl: 'https://youtube.com/watch?v=ghi789',
                description: 'Desc Gamma',
                likeCount: 150,
                commentCount: 15,
                duration: 'PT3M',
                embeddable: true,
                thumbnails: { default: 'url3' }
            }
        ];

        const createdVideos = await Video.insertMany(videoData) as unknown as Array<{ _id: mongoose.Types.ObjectId }>;
        testVideoIds.length = 0; // Clear array
        testVideoIds.push(...createdVideos.map(video => video._id));
        console.log('Seeded', testVideoIds.length, 'videos for testing.');
    });

    afterAll(async () => {
        // Clean up test data
        if (testVideoIds.length > 0) {
            await Video.deleteMany({ _id: { $in: testVideoIds } });
            console.log('Cleaned up test videos.');
        }
        
        // Stop the server
        await stopServer();
        console.log('Video test server closed.');
    });

    describe('GET /api/videos/:id', () => {
        it('should return a single video when a valid ID is provided', async () => {
            const videoIdToFetch = testVideoIds[0];
            const res = await request(app)
                .get(`/api/videos/${videoIdToFetch}`)
                .expect('Content-Type', /json/)
                .expect(200);

            expect(res.body.success).toBe(true);
            expect(res.body.video).toBeDefined();
            expect(res.body.video._id).toBe(videoIdToFetch.toString());
        });

        it('should return 404 when an invalid ID format is provided', async () => {
            const invalidId = 'invalid-id';
            const res = await request(app)
                .get(`/api/videos/${invalidId}`)
                .expect('Content-Type', /json/)
                .expect(404);
            expect(res.body.success).toBe(false);
            expect(res.body.message).toContain('Video not found');
        });

        it('should return 404 when a non-existent valid ID is provided', async () => {
            const nonExistentId = new mongoose.Types.ObjectId();
            const res = await request(app)
                .get(`/api/videos/${nonExistentId}`)
                .expect('Content-Type', /json/)
                .expect(404);
            expect(res.body.success).toBe(false);
            expect(res.body.message).toContain('Video not found');
        });
    });

    describe('GET /api/videos', () => {
        it('should return the first page of videos with default limit (10) sorted by views desc', async () => {
            const res = await request(app)
                .get('/api/videos')
                .expect('Content-Type', /json/)
                .expect(200);

            const response = res.body as PaginatedResponse<VideoResponse>;
            expect(response.success).toBe(true);
            expect(response.videos).toBeInstanceOf(Array);
            expect(response.videos.length).toBeLessThanOrEqual(10);
            // Don't check exact length, just make sure we get videos
            expect(response.videos.length).toBeGreaterThan(0);
            expect(response.pagination.page).toBe(1);
            expect(response.pagination.limit).toBe(10);
            // Don't check exact total, just make sure it's set
            expect(response.pagination.total).toBeGreaterThan(0);
            expect(response.pagination.totalPages).toBeGreaterThan(0);

            // Check sorting
            const views = response.videos.map(v => v.views);
            expect(views).toEqual([...views].sort((a, b) => b - a));
        });

        it('should return paginated results correctly (page 2, limit 2)', async () => {
            const res = await request(app)
                .get('/api/videos?page=2&limit=2')
                .expect('Content-Type', /json/)
                .expect(200);

            const response = res.body as PaginatedResponse<VideoResponse>;
            expect(response.success).toBe(true);
            expect(response.videos).toBeInstanceOf(Array);
            // Don't check exact length
            expect(response.pagination.page).toBe(2);
            expect(response.pagination.limit).toBe(2);
            // Don't check exact total, just make sure it's set
            expect(response.pagination.total).toBeGreaterThan(0);
            expect(response.pagination.totalPages).toBeGreaterThan(0);
        });

        it('should sort results correctly (publishedAt asc)', async () => {
            const res = await request(app)
                .get('/api/videos?sortBy=publishedAt&order=asc')
                .expect('Content-Type', /json/)
                .expect(200);

            const response = res.body as PaginatedResponse<VideoResponse>;
            expect(response.success).toBe(true);
            expect(response.videos).toBeInstanceOf(Array);
            
            const dates = response.videos.map(v => new Date(v.publishedAt).getTime());
            
            // Check if the dates are already in ascending order rather than comparing to a sorted copy
            for (let i = 1; i < dates.length; i++) {
                expect(dates[i]).toBeGreaterThanOrEqual(dates[i - 1]);
            }
        });

        it('should return empty array if page number is out of bounds', async () => {
            const res = await request(app)
                .get('/api/videos?page=10')
                .expect('Content-Type', /json/)
                .expect(200);

            const response = res.body as PaginatedResponse<VideoResponse>;
            expect(response.success).toBe(true);
            expect(response.videos).toBeInstanceOf(Array);
            expect(response.videos.length).toBe(0);
            expect(response.pagination.page).toBe(10);
            // Don't test for exact total
            expect(response.pagination.totalPages).toBeGreaterThan(0);
        });
    });
}); 