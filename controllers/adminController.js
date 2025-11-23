const Admin = require('../models/Admin');
const User = require('../models/User');
const Withdrawal = require('../models/Withdrawal');
const Transaction = require('../models/Transaction');
const Referral = require('../models/Referral');
const Config = require('../models/Config');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const { getIO } = require('../utils/socket');
require('dotenv').config();

(async function ensureDefaultAdmin() {
  const email = process.env.DEFAULT_ADMIN_EMAIL;
  const pwd = process.env.DEFAULT_ADMIN_PASSWORD;
  if (!email || !pwd) return;
  try {
    const exists = await Admin.findOne({ email });
    if (!exists) {
      await Admin.create({
        fullName: 'Default Admin',
        email,
        password: pwd,
        username: 'admin'
      });
      console.log(`✅ Default admin created: ${email}`);
    }
  } catch (err) {
    console.error('❌ ensureDefaultAdmin error:', err.message);
  }
})();

exports.adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    const admin = await Admin.findOne({ email });
    if (!admin) return res.status(404).json({ message: 'Admin not found' });

    const ok = await admin.comparePassword(password);
    if (!ok) return res.status(400).json({ message: 'Invalid credentials' });

    const token = jwt.sign(
      { adminId: admin._id, email: admin.email },
      process.env.JWT_SECRET,
      { expiresIn: '14d' }
    );

    res.json({
      message: 'Login successful',
      token,
      admin: { 
        fullName: admin.fullName, 
        email: admin.email,
        role: admin.role 
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


exports.adminRegister = async (req, res) => {
  try {
    const { fullName, email, password, secretKey } = req.body;

    if (!fullName || !email || !password || !secretKey) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const validSecretKey = process.env.DEFAULT_ADMIN_KEY;
    if (secretKey !== validSecretKey) {
      return res.status(400).json({ message: 'Invalid admin secret key' });
    }

    const existingAdmin = await Admin.findOne({ email });
    if (existingAdmin) {
      return res.status(400).json({ message: 'Admin already exists with this email' });
    }

    const admin = new Admin({
      fullName,
      email,
      password,
      role: 'admin'
    });

    await admin.save();

    const token = jwt.sign(
      { adminId: admin._id, email: admin.email },
      process.env.JWT_SECRET,
      { expiresIn: '14d' }
    );

    res.status(201).json({
      message: 'Admin account created successfully',
      token,
      admin: { 
        fullName: admin.fullName, 
        email: admin.email,
        role: admin.role 
      }
    });
  } catch (err) {
    console.error('Admin register error:', err);
    res.status(500).json({ message: 'Server error during admin registration' });
  }
};

exports.dashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalWithdrawals = await Withdrawal.countDocuments();
    const pendingWithdrawals = await Withdrawal.countDocuments({ status: 'pending' });

    const totalRevenueAgg = await Transaction.aggregate([
      { 
        $match: { 
          amount: { $gt: 0 }, 
          status: 'completed',
          type: { $in: ['earning', 'commission', 'video', 'task'] }
        } 
      },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const totalRevenue = totalRevenueAgg[0]?.total || 0;

    const totalProcessedWithdrawalsAgg = await Withdrawal.aggregate([
      { $match: { status: 'approved' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const totalProcessedAmount = totalProcessedWithdrawalsAgg[0]?.total || 0;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const completedToday = await Withdrawal.countDocuments({
      status: 'approved',
      processedAt: { $gte: today }
    });

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const activeUsers = await User.countDocuments({
      $or: [
        { lastActivity: { $gte: sevenDaysAgo } },
        { createdAt: { $gte: sevenDaysAgo } }
      ]
    });

    const earningUsers = await User.countDocuments({
      walletBalance: { $gt: 0 }
    });

    const referralUsers = await User.countDocuments({
      referredBy: { $ne: null }
    });

    const recentActivities = await Transaction.find()
      .populate('userId', 'fullName email userId')
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    const formattedActivities = recentActivities.map(activity => ({
      type: activity.type,
      amount: activity.amount,
      description: activity.description,
      status: activity.status,
      userName: activity.userId?.fullName || 'Unknown User',
      userEmail: activity.userId?.email || 'N/A',
      createdAt: activity.createdAt
    }));

    const sevenDaysAgoChart = new Date();
    sevenDaysAgoChart.setDate(sevenDaysAgoChart.getDate() - 7);

    const userRegistrations = await User.aggregate([
      {
        $match: {
          createdAt: { $gte: sevenDaysAgoChart }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 }
      }
    ]);

    const earningsData = await Transaction.aggregate([
      {
        $match: {
          type: { $in: ['earning', 'commission', 'video', 'task'] },
          status: 'completed',
          amount: { $gt: 0 },
          createdAt: { $gte: sevenDaysAgoChart }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          },
          totalEarnings: { $sum: '$amount' }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 }
      }
    ]);

    const withdrawalsData = await Withdrawal.aggregate([
      {
        $match: {
          status: 'approved',
          processedAt: { $gte: sevenDaysAgoChart }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$processedAt' },
            month: { $month: '$processedAt' },
            day: { $dayOfMonth: '$processedAt' }
          },
          totalWithdrawals: { $sum: '$amount' }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 }
      }
    ]);

    res.json({
      totalUsers,
      totalWithdrawals,
      pendingWithdrawals,
      totalRevenue,
      totalProcessedAmount,
      completedToday,
      
      activeUsers,
      earningUsers,
      referralUsers,
      
      recentActivities: formattedActivities,
      chartData: {
        userRegistrations,
        earningsData,
        withdrawalsData
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    const skip = (page - 1) * limit;

    let query = {};
    if (search) {
      query = {
        $or: [
          { fullName: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } },
          { userId: { $regex: search, $options: 'i' } }
        ]
      };
    }

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const totalUsers = await User.countDocuments(query);

    const formattedUsers = users.map(user => ({
      _id: user._id,
      userId: user.userId,
      fullName: user.fullName,
      email: user.email,
      walletBalance: user.walletBalance || 0,
      totalEarnings: user.totalEarnings || 0,
      totalReferrals: user.totalReferrals || 0,
      videosWatched: user.videosWatched || 0,
      tasksCompleted: user.tasksCompleted || 0,
      status: user.isVerified ? 'Active' : 'Pending',
      joinedDate: user.createdAt,
      lastActivity: user.lastActivity || user.createdAt
    }));

    res.json({ 
      users: formattedUsers,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalUsers / limit),
        totalUsers,
        hasNext: page * limit < totalUsers,
        hasPrev: page > 1
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getWithdrawals = async (req, res) => {
  try {
    const { page = 1, limit = 10, status = 'all', search = '' } = req.query;
    const skip = (page - 1) * limit;

    let query = {};
    if (status && status !== 'all') {
      query.status = status;
    }

    if (search) {
      const users = await User.find({
        $or: [
          { fullName: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } }
        ]
      }).select('_id');
      
      const userIds = users.map(user => user._id);
      query.userId = { $in: userIds };
    }

    const withdrawals = await Withdrawal.find(query)
      .populate('userId', 'fullName email userId')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const totalWithdrawals = await Withdrawal.countDocuments(query);

    const formattedWithdrawals = withdrawals.map(withdrawal => ({
      _id: withdrawal._id,
      user: {
        name: withdrawal.userId?.fullName || 'Unknown User',
        email: withdrawal.userId?.email || 'N/A',
        userId: withdrawal.userId?.userId || 'N/A'
      },
      amount: withdrawal.amount,
      method: withdrawal.method,
      accountType: withdrawal.accountType || 'N/A',
      bankName: withdrawal.bankName || 'N/A',
      accountNumber: withdrawal.accountNumber,
      status: withdrawal.status,
      requestedDate: withdrawal.createdAt,
      processedDate: withdrawal.processedAt,
      adminNotes: withdrawal.adminNotes
    }));

    res.json({ 
      success: true,
      data: {
        withdrawals: formattedWithdrawals,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(totalWithdrawals / limit),
          totalWithdrawals,
          hasNext: page * limit < totalWithdrawals,
          hasPrev: page > 1
        }
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.processWithdrawal = async (req, res) => {
  try {
    const { withdrawalId, status, adminNotes } = req.body;

    const withdrawal = await Withdrawal.findById(withdrawalId).populate('userId');
    if (!withdrawal) {
      return res.status(404).json({ message: 'Withdrawal not found' });
    }

    if (withdrawal.status !== 'pending') {
      return res.status(400).json({ message: 'Withdrawal already processed' });
    }

    withdrawal.status = status;
    withdrawal.adminNotes = adminNotes;
    withdrawal.processedAt = new Date();

    await withdrawal.save();

    await Transaction.findOneAndUpdate(
      { transactionId: withdrawal.transactionId },
      { 
        status: status === 'approved' ? 'completed' : 'failed',
        description: `Withdrawal ${status} - ${adminNotes || 'Processed by admin'}`
      }
    );

    if (status === 'rejected') {
      const user = await User.findById(withdrawal.userId._id);
      user.walletBalance += withdrawal.amount;
      await user.save();

      const refundTransaction = new Transaction({
        userId: withdrawal.userId._id,
        type: 'refund',
        amount: withdrawal.amount,
        description: `Refund for rejected withdrawal`,
        method: 'refund',
        status: 'completed',
        transactionId: `REF${Date.now()}`
      });
      await refundTransaction.save();
    }

    res.json({
      success: true,
      message: `Withdrawal ${status} successfully`,
      data: { withdrawal }
    });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getUserDetails = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const transactions = await Transaction.find({ userId })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    const withdrawals = await Withdrawal.find({ userId })
      .sort({ createdAt: -1 })
      .lean();

    const referrals = await Referral.find({ referrerId: userId })
      .populate('refereeId', 'fullName email createdAt')
      .sort({ createdAt: -1 })
      .lean();

    res.json({
      user,
      transactions,
      withdrawals,
      referrals: referrals.map(ref => ({
        name: ref.refereeId.fullName,
        email: ref.refereeId.email,
        joinDate: ref.createdAt,
        commission: ref.commissionAmount
      }))
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const { isVerified, walletBalance } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (isVerified !== undefined) {
      user.isVerified = isVerified;
    }

    if (walletBalance !== undefined) {
      user.walletBalance = walletBalance;
    }

    await user.save();

    res.json({
      message: 'User updated successfully',
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        isVerified: user.isVerified,
        walletBalance: user.walletBalance
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getPendingApprovals = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const users = await User.find({ approvalStatus: 'pending' })
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const totalPending = await User.countDocuments({ approvalStatus: 'pending' });

    const formattedUsers = users.map(user => ({
      _id: user._id,
      userId: user.userId,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      paymentDetails: user.paymentDetails || {},
      createdAt: user.createdAt
    }));

    res.json({
      success: true,
      users: formattedUsers,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalPending / limit),
        totalPending,
        hasNext: page * limit < totalPending,
        hasPrev: page > 1
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.approveUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user.approvalStatus === 'approved') {
      return res.status(400).json({ success: false, message: 'User already approved' });
    }

    user.approvalStatus = 'approved';
    user.isVerified = true;
    await user.save();

    try {
      const io = getIO();
      io.to('admins').emit('notification', {
        type: 'user_approved',
        message: `${user.fullName} has been approved`,
        timestamp: new Date().toISOString()
      });
    } catch (e) {}

    res.json({
      success: true,
      message: 'User approved successfully',
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        approvalStatus: user.approvalStatus
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.rejectUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const userName = user.fullName;
    const userEmail = user.email;

    await User.findByIdAndDelete(userId);

    try {
      const io = getIO();
      io.to('admins').emit('notification', {
        type: 'user_rejected',
        message: `${userName} has been rejected and removed`,
        timestamp: new Date().toISOString()
      });
    } catch (e) {}

    res.json({
      success: true,
      message: 'User rejected and removed successfully'
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getAdminAccountDetails = async (req, res) => {
  try {
    const config = await Config.findOne({ key: 'adminAccountDetails' });
    
    if (!config) {
      return res.json({
        success: true,
        data: {
          accountName: '',
          accountNumber: '',
          accountType: '',
          bankName: ''
        }
      });
    }

    res.json({
      success: true,
      data: config.value
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateAdminAccountDetails = async (req, res) => {
  try {
    const { accountName, accountNumber, accountType, bankName } = req.body;

    if (!accountName || !accountNumber || !accountType) {
      return res.status(400).json({ 
        success: false, 
        message: 'Account name, account number, and account type are required' 
      });
    }

    const accountDetails = {
      accountName,
      accountNumber,
      accountType,
      bankName: bankName || ''
    };

    await Config.findOneAndUpdate(
      { key: 'adminAccountDetails' },
      { 
        key: 'adminAccountDetails',
        value: accountDetails,
        updatedAt: new Date()
      },
      { upsert: true, new: true }
    );

    res.json({
      success: true,
      message: 'Account details updated successfully',
      data: accountDetails
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};