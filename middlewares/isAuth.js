import jwt from 'jsonwebtoken'
import { user } from '../models/user.js';
import { Courses } from '../models/Courses.js';
import { Lecture } from '../models/Lecture.js';

export const isAuth = async (req, res, next) => {
  try {
    // Try to read token from common places
    const authHeader = req.header('Authorization');
    const tokenFromHeader = req.header('token'); // legacy
    const tokenFromXAccessToken = req.header('x-access-token');

    let token = null;

    if (authHeader) {
      // Support both formats:
      // 1) Authorization: Bearer <token>
      // 2) Authorization: <token>
      if (authHeader.startsWith('Bearer ')) {
        token = authHeader.slice(7);
      } else {
        token = authHeader;
      }
    }

    // Fallbacks
    if (!token) token = tokenFromHeader;
    if (!token) token = tokenFromXAccessToken;

    // Optional cookie fallback (only if you ever set it)
    if (!token && req.cookies?.token) token = req.cookies.token;

    if (!token) {
      return res.status(401).json({
        message: 'Access denied. No token provided.',
      });
    }

    const decoded = jwt.verify(token, process.env.jwt_sec);
    req.user = await user.findById(decoded._id).select('-password');

    if (!req.user) {
      return res.status(401).json({
        message: 'Invalid token.',
      });
    }

    next();
  } catch (error) {
    console.error('Auth middleware error:', error.message);

    let message = 'Invalid token. Please login again.';
    if (error?.name === 'TokenExpiredError') message = 'Session expired. Please login again.';

    return res.status(401).json({ message });
  }
};



export const isAdmin = (req,res,next) => {
    try {
        if(req.user.role !== "admin")  
            return res.status(403).json({
            message: "You are not Admin",
        });

        next();
    } catch (error) {
        res.status(500).json({
        message: error.message,
      });
    }
};



