const User = require('../models/User');
const Transaction = require('../models/Transaction');
const Withdrawal = require('../models/Withdrawal');
const Video = require('../models/Video');
const Task = require('../models/Task');
const Referral = require('../models/Referral');
const { getIO } = require('../utils/socket');

exports.getDashboard = async (req, res) => {
  try {
    const userId = req.userId;
    const user = await User.findById(userId).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });

    const transactions = await Transaction.find({ userId }).sort({ createdAt: -1 }).limit(20);
    
    const userData = {
      ...user.toObject(),
      completedVideos: user.completedVideos || [],
      completedTasks: user.completedTasks || []
    };
    
    res.json({ user: userData, transactions });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.watchVideo = async (req, res) => {
  try {
    const userId = req.userId;
    const { videoId } = req.body;

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const video = await Video.findById(videoId);
    if (!video) return res.status(404).json({ success: false, message: 'Video not found' });
    if (!video.isActive) return res.status(400).json({ success: false, message: 'Video is not active' });

    if (user.completedVideos && user.completedVideos.includes(videoId)) {
      return res.status(400).json({ success: false, message: 'You have already watched this video' });
    }

    const earnings = video.price;
    user.walletBalance += earnings;
    user.totalEarnings += earnings;
    user.videosWatched += 1;
    
    if (!user.completedVideos) {
      user.completedVideos = [];
    }
    user.completedVideos.push(videoId);
    
    await user.save();

    const tx = new Transaction({
      userId,
      type: 'earning',
      amount: earnings,
      description: `Earned for watching: ${video.title}`,
      method: 'video',
      transactionId: `VID${Date.now()}`
    });
    await tx.save();

    if (user.referredBy) {
      const referrer = await User.findOne({ referralId: user.referredBy });
      if (referrer && referrer.approvalStatus === 'approved') {
        const commissionRate = 0.20;
        const commissionAmount = earnings * commissionRate;
        
        referrer.walletBalance += commissionAmount;
        referrer.totalEarnings += commissionAmount;
        await referrer.save();

        const commissionTx = new Transaction({
          userId: referrer._id,
          type: 'commission',
          amount: commissionAmount,
          description: `Referral commission (20%) from ${user.fullName} - Video: ${video.title}`,
          method: 'referral',
          status: 'completed',
          transactionId: `REF${Date.now()}${Math.random().toString(36).substr(2,5)}`.toUpperCase()
        });
        await commissionTx.save();

        await Referral.findOneAndUpdate(
          { referrerId: referrer._id, refereeId: user._id },
          { $inc: { commissionAmount: commissionAmount } },
          { upsert: true, new: true }
        );
      }
    }

    try {
      const io = getIO();
      io.to('admins').emit('notification', {
        type: 'video_watch',
        message: `${user.fullName} watched: ${video.title}`,
        timestamp: new Date().toISOString()
      });
      io.to('admins').emit('stats:update', { event: 'video_watch', timestamp: Date.now() });
    } catch(e) {}

    res.json({ success: true, message: 'Video watched', earnings, newBalance: user.walletBalance });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

exports.completeTask = async (req, res) => {
  try {
    const userId = req.userId;
    const { taskId } = req.body;

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const task = await Task.findById(taskId);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
    if (!task.isActive) return res.status(400).json({ success: false, message: 'Task is not active' });

    if (user.completedTasks && user.completedTasks.includes(taskId)) {
      return res.status(400).json({ success: false, message: 'You have already completed this task' });
    }

    const earnings = task.price;
    user.walletBalance += earnings;
    user.totalEarnings += earnings;
    user.tasksCompleted += 1;
    
    if (!user.completedTasks) {
      user.completedTasks = [];
    }
    user.completedTasks.push(taskId);
    
    await user.save();

    const tx = new Transaction({
      userId,
      type: 'earning',
      amount: earnings,
      description: `Earned for completing: ${task.title}`,
      method: 'task',
      transactionId: `TASK${Date.now()}`
    });
    await tx.save();

    if (user.referredBy) {
      const referrer = await User.findOne({ referralId: user.referredBy });
      if (referrer && referrer.approvalStatus === 'approved') {
        const commissionRate = 0.20;
        const commissionAmount = earnings * commissionRate;
        
        referrer.walletBalance += commissionAmount;
        referrer.totalEarnings += commissionAmount;
        await referrer.save();

        const commissionTx = new Transaction({
          userId: referrer._id,
          type: 'commission',
          amount: commissionAmount,
          description: `Referral commission (20%) from ${user.fullName} - Task: ${task.title}`,
          method: 'referral',
          status: 'completed',
          transactionId: `REF${Date.now()}${Math.random().toString(36).substr(2,5)}`.toUpperCase()
        });
        await commissionTx.save();

        await Referral.findOneAndUpdate(
          { referrerId: referrer._id, refereeId: user._id },
          { $inc: { commissionAmount: commissionAmount } },
          { upsert: true, new: true }
        );
      }
    }

    try {
      const io = getIO();
      io.to('admins').emit('notification', {
        type: 'task_complete',
        message: `${user.fullName} completed: ${task.title}`,
        timestamp: new Date().toISOString()
      });
      io.to('admins').emit('stats:update', { event: 'task_complete', timestamp: Date.now() });
    } catch(e) {}

    res.json({ success: true, message: 'Task completed', earnings, newBalance: user.walletBalance });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

exports.requestWithdrawal = async (req, res) => {
  try {
    const userId = req.userId;
    const { amount, method, accountType, bankName, accountNumber } = req.body;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    if (!amount || amount < 1000) {
      return res.status(400).json({ success: false, message: 'Minimum withdrawal amount is Rs. 1000' });
    }

    if (!method || !accountType || !accountNumber) {
      return res.status(400).json({ success: false, message: 'Method, account type, and account number are required' });
    }

    if (amount > user.walletBalance) {
      return res.status(400).json({ success: false, message: 'Insufficient balance' });
    }

    const withdrawal = new Withdrawal({
      userId,
      amount,
      method,
      accountType,
      bankName: bankName || '',
      accountNumber,
      status: 'pending',
      transactionId: `WTH${Date.now()}`
    });
    await withdrawal.save();

    user.walletBalance -= amount;
    await user.save();

    const tx = new Transaction({
      userId,
      type: 'withdrawal',
      amount: -amount,
      description: `Withdrawal request via ${method}`,
      method: 'withdrawal',
      status: 'pending',
      transactionId: withdrawal.transactionId
    });
    await tx.save();

    try {
      const io = getIO();
      io.to('admins').emit('notification', {
        type: 'withdrawal_request',
        message: `${user.fullName} requested withdrawal of Rs. ${amount}`,
        timestamp: new Date().toISOString()
      });
      io.to('admins').emit('stats:update', { event: 'withdrawal_request', timestamp: Date.now() });
    } catch(e) {}

    res.json({
      success: true,
      message: 'Withdrawal request submitted successfully. Your request will be approved within 2 working days.',
      withdrawalId: withdrawal._id
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

exports.getWithdrawalHistory = async (req, res) => {
  try {
    const userId = req.userId;
    const withdrawals = await Withdrawal.find({ userId })
      .sort({ createdAt: -1 })
      .lean();

    res.json({
      success: true,
      data: { withdrawals }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};
