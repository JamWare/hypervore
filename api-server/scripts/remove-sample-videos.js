import mongoose from "mongoose";
import { connectDB } from "../db/connection.js";
import { Video } from "../models/Video.js";

const removeSampleVideos = async () => {
  try {
    await connectDB();
    console.log("Database connected.");

    // Define the filter to find sample videos
    const filter = { sourceId: { $regex: /^sample/ } };

    console.log("Removing sample videos...");
    const result = await Video.deleteMany(filter);

    console.log(`Removed ${result.deletedCount} sample videos.`);
  } catch (error) {
    console.error("Error removing sample videos:", error);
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

removeSampleVideos();
