import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import { beforeAll, afterAll } from "vitest";

let mongoServer: MongoMemoryServer;
let mongoUri: string;

export const getMongoUri = () => mongoUri;
export const isConnected = () => mongoose.connection.readyState === 1;

// Helper function to get available port
export const getAvailablePort = async (startPort = 3001): Promise<number> => {
  const net = await import("net");

  return new Promise((resolve, reject) => {
    const server = net.createServer();

    server.listen(startPort, () => {
      const port = (server.address() as any)?.port;
      server.close(() => {
        resolve(port);
      });
    });

    server.on("error", (err: any) => {
      if (err.code === "EADDRINUSE") {
        // Port is in use, try next one
        resolve(getAvailablePort(startPort + 1));
      } else {
        reject(err);
      }
    });
  });
};

// Helper function to wait for port to be released
export const waitForPortRelease = (
  port: number,
  timeout = 5000
): Promise<void> => {
  return new Promise((resolve, reject) => {
    const startTime = Date.now();

    const checkPort = async () => {
      try {
        const net = await import("net");
        const server = net.createServer();

        server.listen(port, () => {
          server.close(() => {
            resolve();
          });
        });

        server.on("error", (err: any) => {
          if (err.code === "EADDRINUSE") {
            if (Date.now() - startTime > timeout) {
              reject(new Error(`Port ${port} still in use after ${timeout}ms`));
            } else {
              setTimeout(checkPort, 100);
            }
          } else {
            reject(err);
          }
        });
      } catch (error) {
        reject(error);
      }
    };

    checkPort();
  });
};

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  mongoUri = mongoServer.getUri();

  // Set environment variable for tests
  process.env.MONGO_URI = mongoUri;
  process.env.NODE_ENV = "test";

  // Only connect if we're not already connected
  if (!isConnected()) {
    await mongoose.connect(mongoUri);
    console.log(`In-memory MongoDB started at ${mongoUri}`);
  }
});

afterAll(async () => {
  if (isConnected()) {
    await mongoose.disconnect();
    console.log("MongoDB disconnected");
  }
  if (mongoServer) {
    await mongoServer.stop();
    console.log("In-memory MongoDB stopped");
  }
});

// Remove the global afterEach hook that clears the entire database
// Individual test suites should handle their own specific cleanup
