import mongoose from "mongoose";
import dotenv from 'dotenv';
dotenv.config();

export const connectDb = async()=>{
    try {
        const dbUri = process.env.DB || 'mongodb://localhost:27017/school';
        await mongoose.connect(dbUri);
        console.log("✅ Database connected successfully");
    } catch (error) {
        console.error("❌ Database connection failed:", error);
        process.exit(1);
    }
}
