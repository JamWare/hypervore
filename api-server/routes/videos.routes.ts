import { Router } from "express";
import { videosController } from "../controllers/videos.controller.js";

const router = Router();

// Get paginated videos
router.get("/", (req, res, next) => {
  videosController.getTopVideos(req, res).catch(next);
});

// Get a single video by ID
router.get("/:id", (req, res, next) => {
  videosController.getVideoById(req, res).catch(next);
});

// Add sample videos (for development/testing)
router.post("/samples", (req, res, next) => {
  videosController.addSampleVideos(req, res).catch(next);
});

// Temporary route to add sample videos from browser
router.get("/add-samples-temp", (req, res, next) => {
  videosController.addSampleVideos(req, res).catch(next);
});

export default router;
