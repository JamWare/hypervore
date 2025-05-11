import mongoose from "mongoose";
import { connectDB } from "../db/connection.js";
import { videosController } from "../controllers/videos.controller.js";

const addSampleVideos = async () => {
  try {
    await connectDB();
    console.log("Database connected.");

    // Create mock request and response objects for the controller function
    const mockReq = {};
    const mockRes = {
      json: (data) => console.log("Add sample videos result:", data),
      status: (code) => ({
        json: (data) =>
          console.error(`Add sample videos failed with status ${code}:`, data),
      }),
    };

    console.log("Adding sample videos...");
    await videosController.addSampleVideos(mockReq, mockRes);
  } catch (error) {
    console.error("Error adding sample videos:", error);
    process.exit(1);
  } finally {
    // Disconnect from the database
    if (mongoose.connection.readyState === 1) {
      await mongoose.disconnect();
      console.log("Database disconnected.");
    }
    process.exit(0);
  }
};

addSampleVideos();
