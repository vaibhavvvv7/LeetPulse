import mongoose from 'mongoose';
import { env } from './env.js';

let dbConnected = false;
let dbError = null;
let connectPromise = null;

export async function connectDatabase() {
  if (mongoose.connection.readyState === 1) {
    dbConnected = true;
    dbError = null;
    return true;
  }

  if (!env.mongodbUri) {
    dbConnected = false;
    dbError = 'MONGODB_URI not configured; running with in-memory fallback store.';
    console.warn(`[db] ${dbError}`);
    return false;
  }

  if (connectPromise) {
    return connectPromise;
  }

  connectPromise = (async () => {
    try {
      mongoose.set('strictQuery', true);
      await mongoose.connect(env.mongodbUri, {
        serverSelectionTimeoutMS: 3500,
      });
      dbConnected = true;
      dbError = null;
      console.log(`[db] Connected to MongoDB: ${mongoose.connection.name}`);
      return true;
    } catch (err) {
      dbConnected = false;
      dbError = err.message;
      console.warn(
        `[db] Could not connect to MongoDB (${err.message}). Falling back to in-memory store for this session.`
      );
      return false;
    } finally {
      connectPromise = null;
    }
  })();

  return connectPromise;
}

export function isMongoConnected() {
  return dbConnected && mongoose.connection.readyState === 1;
}

export function getDbStatus() {
  return {
    mode: isMongoConnected() ? 'mongodb' : 'memory',
    connected: isMongoConnected(),
    note: isMongoConnected() ? null : dbError,
  };
}
