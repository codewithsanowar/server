import express from "express"
import dotenv from "dotenv"
import { connectDb } from "./database/db.js";
import Razorpay from "razorpay";
import cors from "cors";

dotenv.config({ path: './.env' });


const app = express()

let instance;
if (process.env.RAZORPAY_KEY && process.env.RAZORPAY_SECRET) {
    instance = new Razorpay({
        key_id: process.env.RAZORPAY_KEY,
        key_secret: process.env.RAZORPAY_SECRET
    });
    console.log('Razorpay initialized successfully');
} else {
    instance = null;
    console.warn('Razorpay not initialized - Add RAZORPAY_KEY and RAZORPAY_SECRET to server/.env');
}
export { instance };





// using middlewares

app.use(express.json());
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175', 'http://localhost:5176', 'http://localhost:5177', 'http://localhost:5178', 'http://localhost:5179', 'http://localhost:5180'],
  credentials: true,
  allowedHeaders: ['Content-Type', 'Authorization', 'token'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']
}));



const port = process.env.PORT || 5000;

app.get('/', (req,res) =>{
    res.send("Server in wokring");
});


app.use("/uploads", express.static("uploads"));

// impoting routes

import userRoutes from './routes/user.js';
import CourseRoutes from './routes/Course.js';
import adminRoutes from './routes/admin.js';


//  using routes

app.use("/api", userRoutes);
app.use("/api", CourseRoutes);
app.use("/api", adminRoutes);



connectDb().then(() => {
    app.listen(port, () => {
        console.log(`server in running on http://localhost:${port}`);
    });
}).catch((err) => {
    console.error('DB connection failed:', err);
    process.exit(1);
});

