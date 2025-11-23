const mongoose = require('mongoose');
require('dotenv').config();

const User = require('../models/User');
const Admin = require('../models/Admin');
const Transaction = require('../models/Transaction');
const Referral = require('../models/Referral');
const Withdrawal = require('../models/Withdrawal');
const connectDB = require('../config/database');

const cleanDB = async () => {
  try {
    await connectDB();
    
    console.log('🧹 Cleaning database...');
    
    const deletedUsers = await User.deleteMany({});
    console.log(`✅ Deleted ${deletedUsers.deletedCount} users`);
    
    const deletedAdmins = await Admin.deleteMany({});
    console.log(`✅ Deleted ${deletedAdmins.deletedCount} admins`);
    
    const deletedTransactions = await Transaction.deleteMany({});
    console.log(`✅ Deleted ${deletedTransactions.deletedCount} transactions`);
    
    const deletedReferrals = await Referral.deleteMany({});
    console.log(`✅ Deleted ${deletedReferrals.deletedCount} referrals`);
    
    const deletedWithdrawals = await Withdrawal.deleteMany({});
    console.log(`✅ Deleted ${deletedWithdrawals.deletedCount} withdrawals`);
    
    console.log('✅ Database cleaned successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error cleaning database:', error.message);
    process.exit(1);
  }
};

cleanDB();

