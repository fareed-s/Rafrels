const mongoose = require('mongoose');

const withdrawalSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  amount: Number,
  method: String,
  accountType: String,
  bankName: String,
  accountNumber: String,
  status: { type: String, default: 'pending' },
  transactionId: String,
  processedAt: Date,
  adminNotes: String,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.models.Withdrawal || mongoose.model('Withdrawal', withdrawalSchema);


