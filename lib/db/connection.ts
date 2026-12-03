import mongoose from "mongoose";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose | null> | null;
  lastHealthCheck: string | null;
  lastError: string | null;
}

declare global {
  // eslint-disable-next-line no-var
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = global.mongooseCache || {
  conn: null,
  promise: null,
  lastHealthCheck: null,
  lastError: null,
};

if (!global.mongooseCache) {
  global.mongooseCache = cached;
}

export async function connectToDatabase(): Promise<typeof mongoose | null> {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    cached.lastError = "MONGODB_URI environment variable is not configured.";
    return null;
  }

  if (cached.conn && mongoose.connection.readyState === 1) {
    cached.lastHealthCheck = new Date().toISOString();
    cached.lastError = null;
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
    };

    cached.promise = mongoose
      .connect(uri, opts)
      .then((mongooseInstance) => {
        cached.lastHealthCheck = new Date().toISOString();
        cached.lastError = null;
        return mongooseInstance;
      })
      .catch((err) => {
        // Store safe diagnostic without credentials/URI
        cached.lastError = err?.name
          ? `${err.name}: Unable to reach MongoDB server`
          : "Unable to connect to MongoDB";
        cached.promise = null;
        return null;
      });
  }

  try {
    cached.conn = await cached.promise;
  } catch {
    cached.promise = null;
    return null;
  }

  return cached.conn;
}

export function isDbConnected(): boolean {
  return mongoose.connection.readyState === 1;
}

export async function getDatabaseHealth() {
  const start = Date.now();
  const conn = await connectToDatabase();
  const latencyMs = Date.now() - start;

  if (!conn || mongoose.connection.readyState !== 1) {
    return {
      connected: false,
      state: "disconnected",
      databaseName: null,
      latencyMs: null,
      lastHealthCheck: cached.lastHealthCheck,
      safeError: cached.lastError || "MongoDB connection is not active.",
    };
  }

  try {
    await mongoose.connection.db?.admin().ping();
    cached.lastHealthCheck = new Date().toISOString();
    cached.lastError = null;

    return {
      connected: true,
      state: "connected",
      databaseName: mongoose.connection.name || "chai-ki-tapri",
      latencyMs,
      lastHealthCheck: cached.lastHealthCheck,
      safeError: null,
    };
  } catch {
    cached.lastError = "Database ping failed.";
    return {
      connected: false,
      state: "degraded",
      databaseName: mongoose.connection.name || null,
      latencyMs: null,
      lastHealthCheck: cached.lastHealthCheck,
      safeError: cached.lastError,
    };
  }
}
