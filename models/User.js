const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  userId: { type: String, unique: true },
  fullName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  phone: { type: String },
  referralCode: { type: String, unique: true },
  referralId: { type: String, unique: true },
  referredBy: { type: String, default: null },
  walletBalance: { type: Number, default: 0 },
  totalEarnings: { type: Number, default: 0 },
  totalReferrals: { type: Number, default: 0 },
  videosWatched: { type: Number, default: 0 },
  tasksCompleted: { type: Number, default: 0 },
  completedVideos: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Video' }],
  completedTasks: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Task' }],
  signupPayment: { type: Object },
  paymentDetails: {
    accountName: { type: String },
    transactionId: { type: String },
    accountType: { type: String },
    submittedAt: { type: Date }
  },
  approvalStatus: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  isVerified: { type: Boolean, default: false },
  isAdmin: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.models.User || mongoose.model('User', userSchema);
