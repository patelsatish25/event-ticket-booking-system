require("dotenv").config();
const mongoose = require("mongoose");
const os = require("os");

const connectDB = async () => {
    try {
        if (!process.env.MONGO_URI) {
            throw new Error("MONGO_URI is not defined");
        }

        await mongoose.connect(process.env.MONGO_URI, {
            runtimeAdapters: {
                os: os
            }
        });

        console.log("MongoDB connected successfully");

        return mongoose.connection;

    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
        throw error;
    }
};

module.exports = connectDB;