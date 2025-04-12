import { Router } from 'express'
import { videosController } from '../controllers/videos.controller.js'

const router = Router()

// Get paginated videos
router.get('/', videosController.getTopVideos)

// Add sample videos (for development/testing)
router.post('/samples', videosController.addSampleVideos)

export default router 