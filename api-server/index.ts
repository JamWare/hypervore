// Load environment variables first
import dotenv from "dotenv";
import express from "express";
// Use 'import type' for types used only in type annotations
import type { Express, Request, Response, NextFunction } from "express";
import cors from "cors";
// Add .js extensions for NodeNext module resolution
import { connectDB, isConnected } from "./db/connection.js";
import routes from "./routes/index.js";
import { errorHandler, notFound } from "./utils/errorHandler.js";
import { initializeCronJobs } from "./cron/index.js";
// import interactionsRoutes from './routes/interactions.routes.js'; // Removed unused import
import type http from "http";

// Initialize environment
dotenv.config();

// Initialize Express app
const app: Express = express();
// const PORT: number = parseInt(process.env.API_PORT || '3001', 10); // Removed unused variable
const FRONTEND_URL: string =
  process.env.FRONTEND_URL || "http://localhost:3000";

// Middleware
app.use(
  cors({
    origin: FRONTEND_URL,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

let runningServerInstance: http.Server | null = null;

const startServer = async (testPort?: number) => {
  try {
    // Only connect to the real DB when not in test environment
    if (process.env.NODE_ENV !== "test" && !isConnected()) {
      await connectDB();
    }
    // Initialize cron jobs only outside of test environment
    if (process.env.NODE_ENV !== "test") {
      initializeCronJobs();
    }

    const port = testPort || process.env.API_PORT || 3001;
    runningServerInstance = app.listen(port, () => {
      console.log(`🚀 API Server listening on port ${port}`);
    });

    // Ensure proper cleanup on server close
    runningServerInstance.on("close", () => {
      console.log("Server closed");
      runningServerInstance = null;
    });

    return runningServerInstance;
  } catch (error) {
    console.error("❌ Failed to start server:", error);
    if (process.env.NODE_ENV !== "test") {
      process.exit(1); // Only exit in non-test environments
    } else {
      throw error; // Re-throw error in test environment
    }
  }
};

// Function to get the current server instance (for testing)
const getServerInstance = () => runningServerInstance;

// Function to stop the server (for testing)
const stopServer = async () => {
  if (runningServerInstance) {
    await new Promise<void>((resolve, reject) => {
      runningServerInstance?.close((err) => {
        if (err) {
          console.error("Error closing server:", err);
          reject(err);
        } else {
          console.log("Server closed successfully");
          runningServerInstance = null;
          resolve();
        }
      });
    });
  }
};

if (process.env.NODE_ENV !== "test") {
  startServer();
}

// Root route with API information
app.get("/", (req: Request, res: Response) => {
  res.json({
    name: "Social Media Search API",
    version: "1.0.0",
    description: "API for fetching and interacting with social media content",
    endpoints: {
      health: "/api/health",
      youtube: "/api/youtube/trending",
      cron: "/api/cron/fetch/trending",
      videos: "/api/videos",
      interactions: "/api/interactions/:videoId",
    },
    frontend: FRONTEND_URL,
  });
});

// Mount all API routes (including GET /api/videos/:id via videos router)
app.use("/api", routes);

// API health check
// Health check is now handled by the main router mounted at '/'
// app.get('/api/health', (req: Request, res: Response) => {
//   res.json({
//     status: 'success',
//     message: 'API is healthy',
//     timestamp: new Date().toISOString(),
//     port: PORT
//   });
// });

// Apply error handling middleware
// Use specific types for middleware
app.use(notFound as (req: Request, res: Response, next: NextFunction) => void);
// Type the error parameter as Error or unknown for better type safety
app.use(
  errorHandler as (
    err: Error,
    req: Request,
    res: Response,
    next: NextFunction
  ) => void
);

// Handle uncaught exceptions
process.on("uncaughtException", (error: Error) => {
  console.error("Uncaught Exception:", error);
  // Only exit in non-test environments
  if (process.env.NODE_ENV !== "test") {
    process.exit(1);
  } else {
    // In tests, log the error but don't exit, let Vitest handle it
    console.error(
      "Uncaught exception occurred during test run. Vitest will likely report a failure."
    );
    // Optionally re-throw if you want Vitest to explicitly catch it, but logging might be sufficient
    // throw error;
  }
});

// Handle unhandled promise rejections
process.on(
  "unhandledRejection",
  (reason: unknown, promise: Promise<unknown>) => {
    console.error("Unhandled Rejection at:", promise, "reason:", reason);
    // Consider similar logic for test environment if needed,
    // though unhandled rejections are often indicative of test issues needing fixing.
  }
);

export { app, startServer, stopServer, getServerInstance };
