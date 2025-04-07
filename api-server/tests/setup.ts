import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { beforeAll, afterAll } from 'vitest';

let mongoServer: MongoMemoryServer;
let mongoUri: string;

export const getMongoUri = () => mongoUri;
export const isConnected = () => mongoose.connection.readyState === 1;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  mongoUri = mongoServer.getUri();
  
  // Only connect if we're not already connected
  if (!isConnected()) {
    await mongoose.connect(mongoUri);
    console.log(`In-memory MongoDB started at ${mongoUri}`);
  }
});

afterAll(async () => {
  if (isConnected()) {
    await mongoose.disconnect();
  }
  await mongoServer.stop();
  console.log('In-memory MongoDB stopped');
});

// Remove the global afterEach hook that clears the entire database
// Individual test suites should handle their own specific cleanup 