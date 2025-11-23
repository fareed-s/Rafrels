const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('../models/User');
const connectDB = require('../config/database');

const createAdmin = async () => {
  try {
    await connectDB();
    
    const email = process.env.DEFAULT_ADMIN_EMAIL || process.env.ADMIN_EMAIL || 'admin@dribzap.com';
    const password = process.env.DEFAULT_ADMIN_PASSWORD || process.env.ADMIN_PASSWORD || 'admin123';
    const fullName = process.env.ADMIN_NAME || 'Admin User';
    
    if (!email || email === 'admin@dribzap.com') {
      console.warn('⚠️  Using default email. Set DEFAULT_ADMIN_EMAIL in .env to customize.');
    }
    if (!password || password === 'admin123') {
      console.warn('⚠️  Using default password. Set DEFAULT_ADMIN_PASSWORD in .env to customize.');
    }

    const existingAdmin = await User.findOne({ email });
    if (existingAdmin) {
      if (existingAdmin.isAdmin) {
        console.log('✅ Admin user already exists:', email);
        process.exit(0);
      } else {
        existingAdmin.isAdmin = true;
        await existingAdmin.save();
        console.log('✅ Existing user promoted to admin:', email);
        process.exit(0);
      }
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const generateReferralId = () => {
      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
      let result = '';
      for (let i = 0; i < 8; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      return result;
    };
    
    let newReferralId = generateReferralId();
    while (await User.findOne({ referralId: newReferralId })) {
      newReferralId = generateReferralId();
    }

    const adminUser = new User({
      userId: `ADM${Date.now()}${Math.random().toString(36).substr(2,5)}`.toUpperCase(),
      fullName,
      email,
      password: hashedPassword,
      referralCode: `ADMIN${Math.random().toString(36).substr(2,5)}`.toUpperCase(),
      referralId: newReferralId,
      isVerified: true,
      isAdmin: true,
      walletBalance: 0
    });

    await adminUser.save();
    console.log('✅ Admin user created successfully!');
    console.log('📧 Email:', email);
    console.log('🔑 Password:', password);
    console.log('⚠️  Please change the password after first login!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating admin user:', error.message);
    process.exit(1);
  }
};

createAdmin();

