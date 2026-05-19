import TryCatch from "../middlewares/TryCatch.js";
import { Courses } from "../models/Courses.js";
import { Lecture } from "../models/Lecture.js";
import { rm } from "fs";
import { promisify } from "util";
import fs from "fs";
import { user } from "../models/user.js";

export const createCourse = TryCatch(async (req, res) => {

    const { title, description, category, createdBy, duration, price, modulesCount } = req.body;

    // NOTE: Existing multer middleware supports a single file field named `file`.

    // We'll treat it as a thumbnail video OR an image depending on mimetype/extension.
    const uploaded = req.file;

    let imagePath;
    let thumbVideoPath;

    if (uploaded?.path) {
        if (uploaded.mimetype && uploaded.mimetype.startsWith('video/')) {
            thumbVideoPath = uploaded.path;
        } else {
            // default to Image
            imagePath = uploaded.path;
        }
    }

    // create with whichever file is uploaded (image OR thumbnail video)
    const course = await Courses.create({
        title,
        description,
        category,
        createdBy,
        duration,
        price,
        modulesCount,
        Image: imagePath,

        thumbVideo: thumbVideoPath,
    });

    // If the frontend uploaded a video to the `file` field, don't require Image.
    // If it uploaded an image, don't require thumbVideo.

    // (No further response needed)


    res.status(201).json({
        message: "Course created successfully",
    });
});


export const updateCourse = TryCatch(async (req, res) => {
    const { title, description, category, createdBy, duration, price } = req.body;
// Frontend sends PUT /course/:id (or sometimes :courseId). Support both.
const { id, courseId } = req.params;
const courseParamId = id || courseId;

    // FormData values arrive as strings; convert to numbers for Mongoose.
    const parsedDuration = duration !== undefined && duration !== null && duration !== ""
        ? Number(duration)
        : duration;
    const parsedPrice = price !== undefined && price !== null && price !== ""
        ? Number(price)
        : price;


    const course = await Courses.findById(id);

    if (!course) {
        return res.status(404).json({
            message: "No course with this id",
        });
    }

    // If a new image is uploaded, delete the old one
    const newImage = req.file;
    if (newImage?.path) {
        if (course.Image) {
            rm(course.Image, () => {
                console.log("Image deleted successfully");
            });
        }
        course.Image = newImage.path;
    }

    course.title = title;
    course.description = description;
    course.category = category;
    course.createdBy = createdBy;
    course.duration = parsedDuration;
    course.price = parsedPrice;


    await course.save();

    return res.status(200).json({
        message: "Course updated successfully",
        course,
    });
});



export const addLecture = TryCatch(async (req, res) => {
    const course = await Courses.findById(req.params.id);

    if (!course) {
        return res.status(404).json({
            message: "No course with this id",
        });
    }

    const { title, description, moduleNumber } = req.body;
    const file = req.file;


    const lecture = await Lecture.create({
        title,
        description,
        moduleNumber: moduleNumber !== undefined && moduleNumber !== null && moduleNumber !== "" ? Number(moduleNumber) : 1,
        video: file?.path,
        course: course._id,
    });


    return res.status(201).json({
        message: "Lecture added successfully",
        lecture,
    });
});

// Admin uploads/updates a "thumbVideo" for the whole course
export const updateCourseThumbVideo = TryCatch(async (req, res) => {
    const { id, courseId } = req.params;
    const courseParamId = id || courseId;

    const course = await Courses.findById(courseParamId);
    if (!course) {
        return res.status(404).json({
            message: "No course with this id",
        });
    }

    const file = req.file;
    if (!file?.path) {
        return res.status(400).json({
            message: "Please upload a video file",
        });
    }

    // delete old thumb video file if exists
    if (course.thumbVideo) {
        rm(course.thumbVideo, () => {
            console.log("Thumb video deleted successfully");
        });
    }

    course.thumbVideo = file.path;
    await course.save();

    return res.status(200).json({
        message: "Thumbnail video updated successfully",
        course,
    });
});



export const deleteLecture = TryCatch(async (req,res) =>{
    const lecture = await Lecture.findById(req.params.id);

    if (!lecture)
        return res.status(404).json({
            message: "No lecture with this id",
        });

    if (lecture.video) {
        rm(lecture.video,()=>{
            console.log("Video deleted successfully");
        });
    }

    await lecture.deleteOne()

    res.json({message: " Lecture deleted successfully"});
});

const unlinkAsync =  promisify(fs.unlink);


export const deleteCourse = TryCatch(async (req,res) => {
    const course = await Courses.findById(req.params.id);

    if (!course)
        return res.status(404).json({
            message: "No course with this id",
        });

    const lectures = await Lecture.find({ course: course._id });

    await Promise.all( 
        lectures.map(async(lecture) => {
            if (lecture.video) {
                await unlinkAsync(lecture.video);
                console.log("Video deleted successfully");
            }
        })
    );

    if (course.Image) {
        rm(course.Image, ()=>{
            console.log("Image deleted successfully");
        });
    }

    await Lecture.find({ course: req.params.id }).deleteMany()
    await course.deleteOne();

    await user.updateMany({}, { $pull: { subscription: req.params.id } });

    res.json({
        message: "Course deleted successfully",
    });
});


export const getAllStats = TryCatch(async (req,res) => {
    const totalCourses = ((await Courses.find()).length);
    const totalLectures = ((await Lecture.find()).length);
    const totalUsers = ((await user.find()).length);

    const stats = {
        totalCourses,
        totalLectures,
        totalUsers,
    };

    res.json({
        stats,
    });
});


export const getAllUser = TryCatch(async(req,res)=>{
    const users = await user.find({_id: { $ne: req.user._id }}).select(
        "-password"
    );


    res.json({ users });
});

export const updateRole = TryCatch(async(req,res)=>{
    if(req.user.mainrole !== "superadmin") return res.status(403).json({
        message: "Only superadmin can update roles",
    })
    const User = await user.findById(req.params.id)


    if(User.role === "user"){
      User.role = "admin";
      await User.save();


      return res.status(200).json({
        message: "Role updated to admin",
      });
    }


    if(User.role === "admin"){
      User.role = "user";
      await User.save();


      return res.status(200).json({
        message: "Role updated",
      });
    }
});
