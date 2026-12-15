
import dns from "node:dns";
import mongoose from "mongoose";

// Google DNS for local SRV lookup
dns.setServers(["8.8.8.8", "8.8.4.4"]);

let cached = globalThis.mongooseConnection;

if (!cached) {
    cached = globalThis.mongooseConnection = {
        conn: null,
        promise: null
    };
}

const connectDB = async () => {
    const MONGODB_URI = process.env.MONGODB_URI;

    if (!MONGODB_URI) {
        throw new Error("MONGODB_URI environment variable is missing");
    }

    // Reuse existing connection
    if (cached.conn && mongoose.connection.readyState === 1) {
        return cached.conn;
    }

    // Create connection only once
    if (!cached.promise) {
        cached.promise = mongoose.connect(MONGODB_URI, {
            bufferCommands: false,
            maxPoolSize: 10,
            serverSelectionTimeoutMS: 10000,
            socketTimeoutMS: 45000
        })
        .then((instance) => {
            console.log("MongoDB connected successfully");
            return instance;
        })
        .catch((error) => {
            cached.conn = null;
            cached.promise = null;
            console.error("MongoDB connection failed:", error.message);
            throw error;
        });
    }

    try {
        cached.conn = await cached.promise;
        return cached.conn;
    } catch (error) {
        cached.conn = null;
        cached.promise = null;
        throw error;
    }
};

export default connectDB;
