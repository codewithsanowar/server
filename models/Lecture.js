import mongoose from 'mongoose';

const Schema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        required: true,
    },
    video: {
        type: String,
        required: false,
    },
    course: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Courses',
        required: true,
    },
    // Module number within the course (1..10)
    moduleNumber: {
        type: Number,
        required: true,
        min: 1,
        max: 10,
    },
    cretedAt: {
        type: Date,
        default: Date.now,
    },
});


export const Lecture = mongoose.model('Lecture', Schema);