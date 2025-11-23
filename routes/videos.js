const express = require('express');
const router = express.Router();
const adminAuth = require('../middleware/adminAuth');
const {
  getAllVideos,
  getVideoById,
  createVideo,
  updateVideo,
  deleteVideo,
  getAllVideosAdmin
} = require('../controllers/videoController');

router.get('/', getAllVideos);
router.get('/:id', getVideoById);

router.get('/admin/all', adminAuth, getAllVideosAdmin);
router.post('/admin', adminAuth, createVideo);
router.put('/admin/:id', adminAuth, updateVideo);
router.delete('/admin/:id', adminAuth, deleteVideo);

module.exports = router;

