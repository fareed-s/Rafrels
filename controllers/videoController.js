const Video = require('../models/Video');

exports.getAllVideos = async (req, res) => {
  try {
    const videos = await Video.find({ isActive: true }).sort({ createdAt: -1 });
    res.json({ success: true, data: videos });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

exports.getVideoById = async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);
    if (!video) {
      return res.status(404).json({ success: false, message: 'Video not found' });
    }
    res.json({ success: true, data: video });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

exports.createVideo = async (req, res) => {
  try {
    const { title, description, price, videoLink, duration } = req.body;
    
    if (!title || !description || !price || !videoLink) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    const video = new Video({
      title,
      description,
      price: parseFloat(price),
      videoLink,
      duration: duration || 30,
      isActive: true
    });

    await video.save();
    res.status(201).json({ success: true, message: 'Video created successfully', data: video });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

exports.updateVideo = async (req, res) => {
  try {
    const { title, description, price, videoLink, duration, isActive } = req.body;
    
    const video = await Video.findById(req.params.id);
    if (!video) {
      return res.status(404).json({ success: false, message: 'Video not found' });
    }

    if (title) video.title = title;
    if (description) video.description = description;
    if (price !== undefined) video.price = parseFloat(price);
    if (videoLink) video.videoLink = videoLink;
    if (duration !== undefined) video.duration = duration;
    if (isActive !== undefined) video.isActive = isActive;
    video.updatedAt = new Date();

    await video.save();
    res.json({ success: true, message: 'Video updated successfully', data: video });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

exports.deleteVideo = async (req, res) => {
  try {
    const video = await Video.findByIdAndDelete(req.params.id);
    if (!video) {
      return res.status(404).json({ success: false, message: 'Video not found' });
    }
    res.json({ success: true, message: 'Video deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

exports.getAllVideosAdmin = async (req, res) => {
  try {
    const videos = await Video.find().sort({ createdAt: -1 });
    res.json({ success: true, data: videos });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

