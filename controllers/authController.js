const User = require('../models/User');
const Admin = require('../models/Admin');
const Transaction = require('../models/Transaction');
const Referral = require('../models/Referral');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getIO } = require('../utils/socket');

require('dotenv').config();

const generateUserId = () => `USR${Date.now()}${Math.random().toString(36).substr(2,5)}`.toUpperCase();
const generateReferralCode = (name) => (name.replace(/\s+/g, '').toUpperCase() + Math.random().toString(36).substr(2,5)).toUpperCase();
const generateReferralId = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

exports.signup = async (req, res) => {
  try {
    const { fullName, email, password, phone, referralId, paymentDetails } = req.body;
    if (!fullName || !email || !password) return res.status(400).json({ message: 'Missing fields' });
    
    if (!paymentDetails || !paymentDetails.accountName || !paymentDetails.transactionId || !paymentDetails.accountType) {
      return res.status(400).json({ message: 'Payment details are required' });
    }

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: 'User already exists' });

    const hashed = await bcrypt.hash(password, 12);
    let newReferralId = generateReferralId();
    while (await User.findOne({ referralId: newReferralId })) {
      newReferralId = generateReferralId();
    }
    
    const user = new User({
      userId: generateUserId(),
      fullName,
      email,
      password: hashed,
      phone,
      referralCode: generateReferralCode(fullName),
      referralId: newReferralId,
      referredBy: referralId || null,
      paymentDetails: {
        accountName: paymentDetails.accountName,
        transactionId: paymentDetails.transactionId,
        accountType: paymentDetails.accountType,
        submittedAt: new Date()
      },
      approvalStatus: 'pending',
      isVerified: false,
      isAdmin: false
    });
    await user.save();

    // Give referral commission if applicable (20% commission system)
    if (referralId) {
      const referrer = await User.findOne({ referralId: referralId });
      if (referrer && referrer.approvalStatus === 'approved') {
        const Referral = require('../models/Referral');
        const mongoose = require('mongoose');
        
        const signupBonusAmount = 100;
        const commissionRate = 0.20;
        const commissionAmount = signupBonusAmount * commissionRate;
        
        referrer.walletBalance += commissionAmount;
        referrer.totalEarnings += commissionAmount;
        referrer.totalReferrals += 1;
        await referrer.save();

        const transaction = new Transaction({
          userId: referrer._id,
          type: 'commission',
          amount: commissionAmount,
          description: `Referral commission (20%) for ${user.fullName} signup`,
          method: 'referral',
          status: 'completed',
          transactionId: `REF${Date.now()}${Math.random().toString(36).substr(2,5)}`.toUpperCase()
        });
        await transaction.save();

        const referralRecord = new Referral({
          referrerId: referrer._id,
          refereeId: user._id,
          referralCode: referrer.referralCode,
          commissionAmount: commissionAmount,
          status: 'completed'
        });
        await referralRecord.save();
      }
    }

    // Notify admins via socket about new registration
    try {
      const io = getIO();
      io.to('admins').emit('notification', {
        type: 'new_user',
        message: `${user.fullName} registered and waiting for approval`,
        timestamp: new Date().toISOString()
      });

      // also emit to update graph counts
      io.to('admins').emit('stats:update', { event: 'new_user', timestamp: Date.now() });
    } catch (e) { /* no socket available */ }

    res.status(201).json({
      success: true,
      message: 'Registration successful! Your account is pending admin approval.',
      user: { 
        userId: user.userId, 
        fullName: user.fullName, 
        email: user.email, 
        approvalStatus: 'pending',
        isAdmin: false 
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    let user = await User.findOne({ email });
    if (!user) {
      const admin = await Admin.findOne({ email });
      if (admin) {
        const ok = await admin.comparePassword(password);
        if (!ok) return res.status(400).json({ success: false, message: 'Invalid credentials' });
        
        const token = jwt.sign({ userId: admin._id, email: admin.email, isAdmin: true }, process.env.JWT_SECRET, { expiresIn: '30d' });
        
        return res.json({
          success: true,
          message: 'Login successful',
          token,
          user: { 
            fullName: admin.fullName, 
            email: admin.email,
            walletBalance: 0,
            videosWatched: 0,
            tasksCompleted: 0,
            completedVideos: [],
            completedTasks: [],
            isAdmin: true 
          }
        });
      }
      return res.status(400).json({ success: false, message: 'User not found' });
    }

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(400).json({ success: false, message: 'Invalid credentials' });

    
    if (!user.isAdmin && user.approvalStatus !== 'approved') {
      return res.status(403).json({ 
        success: false, 
        message: 'Your account is pending approval. Please wait for admin approval before logging in.',
        approvalStatus: user.approvalStatus 
      });
    }

    const token = jwt.sign({ userId: user._id, email: user.email, isAdmin: user.isAdmin || false }, process.env.JWT_SECRET, { expiresIn: '30d' });

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: { 
        userId: user.userId, 
        fullName: user.fullName, 
        email: user.email, 
        walletBalance: user.walletBalance,
        videosWatched: user.videosWatched || 0,
        tasksCompleted: user.tasksCompleted || 0,
        completedVideos: user.completedVideos || [],
        completedTasks: user.completedTasks || [],
        isAdmin: user.isAdmin === true
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
