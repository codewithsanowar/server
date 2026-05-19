import mongoose from 'mongoose';


const Courseschema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        required: true,
    },
    Image: {
        type: String,
        required: false,
    },
    price: {
        type: Number,
        required: true,
    },
    duration: {
        type: Number,
        required: true,
    },
    category: {
        type: String,
        required: true,
    },
    createdBy: {
        type: String,
        required: true,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
    // Admin can upload a thumbnail video (mp4/webm). Stored as server file path.
    thumbVideo: {
        type: String,
        required: false,
    },
    // Max module count (1..10) used to render module buttons
    modulesCount: {
        type: Number,
        required: true,
        min: 1,
        max: 10,
    },
});


export const Courses = mongoose.model("Courses", Courseschema);


