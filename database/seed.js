import dotenv from 'dotenv';
import { connectDb } from './db.js';
import { Courses } from '../models/Courses.js';

dotenv.config();

const seedCourses = [
  {
    title: 'React Complete Guide',
    description: 'Master React from scratch to advanced concepts',
    Image: 'react-course.jpg',
    price: 499,
    duration: 24,
    category: 'Frontend',
    createdBy: 'John Doe'
  },
  {
    title: 'Node.js & Express API',
    description: 'Build production-ready REST APIs with Node.js',
    Image: 'nodejs-course.jpg', 
    price: 399,
    duration: 18,
    category: 'Backend',
    createdBy: 'Jane Smith'
  },
  {
    title: 'Fullstack MERN Stack',
    description: 'Complete MERN stack development course',
    Image: 'mern-course.jpg',
    price: 799,
    duration: 36,
    category: 'Fullstack',
    createdBy: 'Alex Johnson'
  },
  {
    title: 'MongoDB Mastery',
    description: 'Advanced MongoDB for developers',
    Image: 'mongodb-course.jpg',
    price: 299,
    duration: 12,
    category: 'Database',
    createdBy: 'Sarah Wilson'
  }
];

async function seedDB() {
  try {
    await connectDb();
    console.log('🌱 Connected to DB, seeding courses...');
    
    // Clear existing courses
    await Courses.deleteMany({});
    console.log('🗑️ Cleared existing courses');
    
    // Insert sample courses
    await Courses.insertMany(seedCourses);
    console.log(`✅ Seeded ${seedCourses.length} sample courses!`);
    
    console.log('🎉 Seed complete. Run server and visit /courses');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  }
}

seedDB();
