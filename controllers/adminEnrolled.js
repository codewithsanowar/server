import TryCatch from "../middlewares/TryCatch.js";
import { Courses } from "../models/Courses.js";
import { user } from "../models/user.js";
import { Payment } from "../models/Payment.js";

// Return all enrolled courses (unique)
export const getEnrolledCourses = TryCatch(async (req, res) => {
  // Fetch all users with subscriptions
  const users = await user
    .find({ subscription: { $exists: true, $ne: [] } })
    .select("subscription name");

  const courseIds = new Set();
  for (const u of users) {
    for (const sub of u.subscription || []) {
      courseIds.add(sub.toString());
    }
  }

  const ids = Array.from(courseIds);
  if (ids.length === 0) {
    return res.json({ enrolledCourses: [] });
  }

  const enrolledCourses = await Courses.find({ _id: { $in: ids } });
  res.json({ enrolledCourses });
});

// PREMIUM USERS
// Users who successfully purchased at least one course.
// Returns user profile + purchased course name + purchase date.
export const getPremiumUsers = TryCatch(async (req, res) => {
  // Payment documents hold purchase timestamp + user/course mapping.
  const payments = await Payment.find({
    user: { $ne: null },
    course: { $ne: null },
  })
    .populate({ path: "user", select: "name email avatar role" })
    .populate({ path: "course", select: "title" })
    .sort({ createdAt: -1 });

  if (!payments?.length) {
    return res.json({ premiumUsers: [] });
  }

  // Group by user + accumulate purchased courses.
  const map = new Map();
  for (const p of payments) {
    const u = p.user;
    const c = p.course;
    if (!u || !c) continue;

    const uid = u._id.toString();
    if (!map.has(uid)) {
      map.set(uid, {
        user: {
          _id: u._id,
          name: u.name,
          email: u.email,
          avatar: u.avatar || null,
        },
        purchasedCourses: [],
      });
    }

    map.get(uid).purchasedCourses.push({
      courseName: c.title,
      purchaseDate: p.createdAt,
    });
  }

  const premiumUsers = Array.from(map.values()).map((x) => {
    // Most recent purchase first in each user's list
    x.purchasedCourses.sort((a, b) => new Date(b.purchaseDate) - new Date(a.purchaseDate));
    return x;
  });

  res.json({ premiumUsers });
});


