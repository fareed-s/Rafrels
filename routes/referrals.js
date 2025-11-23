const express = require('express');
const { getReferralStats, getReferralId, getReferralHistory } = require('../controllers/referralController');
const auth = require('../middleware/auth');
const router = express.Router();

// @route   GET /api/referrals/stats
// @desc    Get user referral statistics
// @access  Private
router.get('/stats', auth, getReferralStats);

// @route   GET /api/referrals/id
// @desc    Get user referral ID
// @access  Private
router.get('/id', auth, getReferralId);

// @route   GET /api/referrals/history
// @desc    Get referral history
// @access  Private
router.get('/history', auth, getReferralHistory);

module.exports = router;