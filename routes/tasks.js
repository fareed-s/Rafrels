const express = require('express');
const router = express.Router();
const adminAuth = require('../middleware/adminAuth');
const {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  getAllTasksAdmin
} = require('../controllers/taskController');

router.get('/', getAllTasks);
router.get('/:id', getTaskById);

router.get('/admin/all', adminAuth, getAllTasksAdmin);
router.post('/admin', adminAuth, createTask);
router.put('/admin/:id', adminAuth, updateTask);
router.delete('/admin/:id', adminAuth, deleteTask);

module.exports = router;

