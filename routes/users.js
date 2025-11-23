const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { getDashboard, watchVideo, completeTask, requestWithdrawal, getWithdrawalHistory } = require('../controllers/userController');

router.get('/dashboard', auth, getDashboard);
router.post('/watch-video', auth, watchVideo);
router.post('/complete-task', auth, completeTask);
router.post('/withdraw', auth, requestWithdrawal);
router.get('/withdrawals', auth, getWithdrawalHistory);

module.exports = router;
