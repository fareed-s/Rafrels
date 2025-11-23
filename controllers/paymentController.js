const Withdrawal = require('../models/Withdrawal');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const mongoose = require('mongoose');

exports.requestWithdrawal = async (req, res) => {
    try {
        const userId = req.userId;
        const { amount, method, accountType, bankName, accountNumber } = req.body;

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        const MIN_WITHDRAWAL = 1000;

        if (!amount || amount < MIN_WITHDRAWAL) {
            return res.status(400).json({ 
                success: false,
                message: `Minimum withdrawal amount is Rs. ${MIN_WITHDRAWAL}` 
            });
        }

        if (!method || !accountType || !accountNumber) {
            return res.status(400).json({ 
                success: false,
                message: 'Method, account type, and account number are required' 
            });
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

        const transaction = new Transaction({
            userId,
            type: 'withdrawal',
            amount: -amount,
            description: `Withdrawal request via ${method}`,
            method: 'withdrawal',
            status: 'pending',
            transactionId: withdrawal.transactionId
        });
        await transaction.save();

        res.json({
            message: 'Withdrawal request submitted successfully',
            withdrawalId: withdrawal._id,
            estimatedTime: '30-40 minutes'
        });

    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.getWithdrawalHistory = async (req, res) => {
    try {
        const userId = req.userId;

        const withdrawals = await Withdrawal.find({ userId })
            .sort({ createdAt: -1 });

        res.json({ withdrawals });

    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.processWithdrawal = async (req, res) => {
    try {
        const { withdrawalId, status, adminNotes } = req.body;

        const withdrawal = await Withdrawal.findById(withdrawalId);
        if (!withdrawal) {
            return res.status(404).json({ message: 'Withdrawal not found' });
        }

        withdrawal.status = status;
        withdrawal.adminNotes = adminNotes;
        withdrawal.processedAt = new Date();

        await withdrawal.save();

        if (status === 'rejected') {
            const user = await User.findById(withdrawal.userId);
            user.walletBalance += withdrawal.amount;
            await user.save();
        }

        res.json({
            message: `Withdrawal ${status} successfully`,
            withdrawal
        });

    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};