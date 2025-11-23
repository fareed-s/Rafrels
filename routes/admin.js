const express = require('express');
const router = express.Router();
const adminAuth = require('../middleware/adminAuth');
const { 
  adminRegister,
  adminLogin, 
  dashboardStats, 
  getAllUsers, 
  getWithdrawals, 
  processWithdrawal,
  getUserDetails,
  updateUser,
  getPendingApprovals,
  approveUser,
  rejectUser,
  getAdminAccountDetails,
  updateAdminAccountDetails
} = require('../controllers/adminController');

// Add register route
router.post('/register', adminRegister);
router.post('/login', adminLogin);

// Dashboard
router.get('/stats', adminAuth, dashboardStats);

// Users management
router.get('/users', adminAuth, getAllUsers);
router.get('/users/:userId', adminAuth, getUserDetails);
router.put('/users/:userId', adminAuth, updateUser);

// Withdrawals management
router.get('/withdrawals', adminAuth, getWithdrawals);
router.post('/withdrawals/process', adminAuth, processWithdrawal);

// User approvals
router.get('/approvals', adminAuth, getPendingApprovals);
router.post('/approvals/:userId/approve', adminAuth, approveUser);
router.post('/approvals/:userId/reject', adminAuth, rejectUser);

// Admin account details
router.get('/account-details', getAdminAccountDetails);
router.put('/account-details', adminAuth, updateAdminAccountDetails);

module.exports = router;