import express from 'express';
import { isAdmin, isAuth } from '../middlewares/isAuth.js';
import { addLecture, createCourse, deleteCourse, deleteLecture, getAllStats, getAllUser, updateRole, updateCourse, updateCourseThumbVideo } from '../controllers/admin.js';
import { getEnrolledCourses, getPremiumUsers } from '../controllers/adminEnrolled.js';
import { submitContactMessage, getAllContactMessagesForAdmin, deleteContactMessageForAdmin } from '../controllers/contactController.js';

import { uploadFiles } from '../middlewares/multer.js';
const router = express.Router();


router.post('/course/new', isAuth, isAdmin, uploadFiles, createCourse);
router.post('/course/:id', isAuth, isAdmin, uploadFiles, addLecture);
router.put('/course/:id', isAuth, isAdmin, uploadFiles, updateCourse);
// ALSO support lowercase id param patterns used by frontend (prevents 404 due to route mismatch in some builds)
router.put('/course/:courseId', isAuth, isAdmin, uploadFiles, updateCourse);

// Upload/Update Thumbnail video for the course
router.put('/course/thumb-video/:id', isAuth, isAdmin, uploadFiles, updateCourseThumbVideo);

router.delete('/lecture/:id', isAuth, isAdmin, deleteLecture);

router.delete('/course/:id', isAuth, isAdmin, deleteCourse);

router.get('/stats', isAuth, isAdmin, getAllStats);
router.put('/user/:id',isAuth, updateRole);
router.get('/users', isAuth, isAdmin, getAllUser);

// ARO: list enrolled courses from paid users
router.get('/enrolled-courses', isAuth, isAdmin, getEnrolledCourses);

// PREMIUM USERS: users who purchased courses
router.get('/premium-users', isAuth, isAdmin, getPremiumUsers);

// CONTACT MESSAGES
// Public submit
router.post('/contact', submitContactMessage);
// Admin: list
router.get('/admin/contacts', isAuth, isAdmin, getAllContactMessagesForAdmin);
// Admin: delete
router.delete('/admin/contact/:id', isAuth, isAdmin, deleteContactMessageForAdmin);

export default router;



