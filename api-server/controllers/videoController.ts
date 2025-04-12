import type { Request, Response } from 'express'
import { Video } from '../models/Video.js'

export const videoController = {
  // Get videos with pagination
  async getVideos(req: Request, res: Response) {
    try {
      console.log('Fetching videos with query params:', req.query)
      const page = parseInt(req.query.page as string) || 1
      const limit = parseInt(req.query.limit as string) || 10

      const videos = await Video.find()
        .sort({ publishedAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean()

      console.log(`Found ${videos.length} videos`)
      res.json(videos)
    } catch (error: unknown) {
      console.error('Error fetching videos:', error)
      if (error instanceof Error) {
        res.status(500).json({ error: 'Failed to fetch videos', details: error.message })
      } else {
        res.status(500).json({ error: 'Failed to fetch videos', details: 'Unknown error occurred' })
      }
    }
  },

  // Add some sample videos for testing
  async addSampleVideos(req: Request, res: Response) {
    try {
      console.log('Adding sample videos...')
      const sampleVideos = [
        {
          title: 'Amazing Sunset Time-lapse',
          thumbnail: 'https://picsum.photos/seed/sunset/400/300',
          duration: 180,
          views: 15000,
          publishedAt: new Date('2024-03-01'),
          channelTitle: 'Nature Channel',
          channelThumbnail: 'https://picsum.photos/seed/nature/50/50',
          source: 'youtube',
          sourceId: 'sample1',
        },
        {
          title: 'City Life in Tokyo',
          thumbnail: 'https://picsum.photos/seed/tokyo/400/300',
          duration: 240,
          views: 25000,
          publishedAt: new Date('2024-03-02'),
          channelTitle: 'Travel Vibes',
          channelThumbnail: 'https://picsum.photos/seed/travel/50/50',
          source: 'youtube',
          sourceId: 'sample2',
        },
        {
          title: 'Cooking Perfect Pasta',
          thumbnail: 'https://picsum.photos/seed/pasta/400/300',
          duration: 360,
          views: 18000,
          publishedAt: new Date('2024-03-03'),
          channelTitle: 'Food Masters',
          channelThumbnail: 'https://picsum.photos/seed/food/50/50',
          source: 'youtube',
          sourceId: 'sample3',
        },
        {
          title: 'Mountain Climbing Adventure',
          thumbnail: 'https://picsum.photos/seed/mountain/400/300',
          duration: 480,
          views: 12000,
          publishedAt: new Date('2024-03-04'),
          channelTitle: 'Adventure Time',
          channelThumbnail: 'https://picsum.photos/seed/adventure/50/50',
          source: 'youtube',
          sourceId: 'sample4',
        },
        {
          title: 'Urban Street Art',
          thumbnail: 'https://picsum.photos/seed/art/400/300',
          duration: 300,
          views: 9000,
          publishedAt: new Date('2024-03-05'),
          channelTitle: 'Art & Culture',
          channelThumbnail: 'https://picsum.photos/seed/art/50/50',
          source: 'youtube',
          sourceId: 'sample5',
        },
      ]

      console.log('Inserting videos into database...')
      const result = await Video.insertMany(sampleVideos)
      console.log('Sample videos added successfully:', result.length)
      res.json({ message: 'Sample videos added successfully', count: result.length })
    } catch (error: unknown) {
      console.error('Error adding sample videos:', error)
      if (error instanceof Error) {
        res.status(500).json({ error: 'Failed to add sample videos', details: error.message })
      } else {
        res.status(500).json({ error: 'Failed to add sample videos', details: 'Unknown error occurred' })
      }
    }
  },
} 