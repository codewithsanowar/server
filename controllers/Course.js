import { instance } from "../index.js";
import TryCatch from "../middlewares/TryCatch.js";
import {Courses} from "../models/Courses.js";
import {Lecture} from "../models/Lecture.js";
import { Payment } from "../models/Payment.js";
import {user}  from "../models/user.js";
import crypto from "crypto";

export const getAllCourses = TryCatch(async (req, res) => {
    const courses = await Courses.find({});
    res.json({
        success: true,
        courses,
    });
});

export const getSingleCourse = TryCatch(async (req, res) => {
    const course = await Courses.findById(req.params.id)

    res.json({
        course,
    });
});


export const fetchLectures = TryCatch(async (req,res) => {
    const lectures = await Lecture.find({ course: req.params.id })

    const currentUser = await user.findById(req.user._id);
    if(currentUser.role === "admin" ) {
        return res.json({
            lectures,
        });
    }

    if(!currentUser.subscription.some(sub => sub.toString() === req.params.id)) 
        return res.status(400).json({
            message: "You have not subscribed to this course.",
        });


     res.json({ lectures });   
    
});


export const fetchLecture = TryCatch(async (req,res) => {

    const lecture = await Lecture.findById(req.params.id);

    if(!lecture) {
        return res.status(404).json({
            message: "Lecture not found.",
        });
    }

    const currentUser = await user.findById(req.user._id);
    if(currentUser.role === "admin" ) {
        return res.json({
            lecture,
        });
    }

    if(!currentUser.subscription.some(sub => sub.toString() === lecture.course.toString())) 
        return res.status(400).json({
            message: "You have not subscribed to this course.",
        });


     res.json({ lecture });   
    
});



export const getMycourses = TryCatch(async (req,res) => {
    const courses = await Courses.find({_id: req.user.subscription});

    res.json({
        courses,
    });
});


export const checkout = TryCatch(async (req,res) => {
    if (!instance) {
        return res.status(500).json({
            message: "Razorpay not configured. Check server environment variables.",
        });
    }

    const currentUser = await user.findById(req.user._id);

    const course = await Courses.findById(req.params.id);

    if (!course) {
        return res.status(404).json({
            message: "Course not found",
        });
    }

    if (typeof course.price !== 'number' || course.price <= 0) {
        return res.status(400).json({
            message: "Invalid course price",
        });
    }

    if(currentUser.subscription.includes(course._id)){
        return res.status(400).json({
            message: "You already have this course",
        });
    }

    const options = {
        amount: course.price * 100,
        currency: "INR",
    };

    const order = await instance.orders.create(options);

    res.status(201).json({
        order,
        course,
    });

});

export const paymentVerification = TryCatch(async (req,res) => {
    const {razorpay_order_id, razorpay_payment_id, razorpay_signature} = req.body;


    const body = razorpay_order_id + "|" + razorpay_payment_id;
    
    const expectedSignature = crypto
        .createHmac("sha256", process.env.RAZORPAY_SECRET)
        .update(body)
        .digest("hex");

        const isAuthentic = expectedSignature === razorpay_signature;

        if (isAuthentic) {
            const currentUser = await user.findById(req.user._id);
            const course = await Courses.findById(req.params.id);

            await Payment.create({
                razorpay_order_id,
                razorpay_payment_id,
                razorpay_signature,
                user: currentUser._id,
                course: course._id,
            });

            currentUser.subscription.push(course._id);
            await currentUser.save();
            res.status(200).json({
                message: "Course purchased successfully",
            });
        } else {
            return res.status(400).json({
                message: "Payment Failed",
            });
        };
});