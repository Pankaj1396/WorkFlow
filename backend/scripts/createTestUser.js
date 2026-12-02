
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

import connectDB from '../config/db.js';
import User from '../models/User.js';

dotenv.config();

const createTestUser = async () => {
  try {
    const email = process.env.TEST_USER_EMAIL;
    const password = process.env.TEST_USER_PASSWORD;

    if (!email || !password) {
      throw new Error(
        'Please provide TEST_USER_EMAIL and TEST_USER_PASSWORD'
      );
    }

    await connectDB();

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      console.log('Test user already exists.');
      console.log('User ID:', existingUser._id.toString());
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: 'WorkFlow Test User',
      email,
      password: hashedPassword,
    });

    console.log('Test user created successfully!');
    console.log('User ID:', user._id.toString());
  } catch (error) {
    console.error('Test user creation failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

createTestUser();
