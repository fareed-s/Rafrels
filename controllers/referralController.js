const Referral = require('../models/Referral');
const User = require('../models/User');
const mongoose = require('mongoose');

exports.getReferralStats = async (req, res) => {
    try {
        const userId = req.userId;

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        const referralCount = user.totalReferrals || 0;
        
        const referralEarnings = await Referral.aggregate([
            { $match: { referrerId: new mongoose.Types.ObjectId(userId) } },
            { $group: { _id: null, total: { $sum: '$commissionAmount' } } }
        ]);

        const totalEarnings = referralEarnings[0]?.total || user.totalEarnings || 0;

        res.json({
            success: true,
            data: {
                totalReferrals: referralCount,
                totalEarnings: totalEarnings,
                commissionRate: 20
            }
        });

    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

exports.getReferralId = async (req, res) => {
    try {
        const userId = req.userId;
        
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        if (!user.referralId) {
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
            
            user.referralId = newReferralId;
            await user.save();
        }

        res.json({
            success: true,
            data: {
                referralId: user.referralId,
                message: 'Share your Referral ID with friends to earn 20% commission'
            }
        });

    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};

exports.getReferralHistory = async (req, res) => {
    try {
        const userId = req.userId;

        const referrals = await Referral.find({ referrerId: userId })
            .populate('refereeId', 'fullName email phone createdAt')
            .select('commissionAmount createdAt status refereeId')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            data: referrals
        });

    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
};