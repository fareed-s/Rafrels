const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const User = require('../models/User');
require('dotenv').config();

const adminAuth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ message: 'No token, admin authorization denied' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    if (decoded.isAdmin) {
      const user = await User.findById(decoded.userId);
      if (user && user.isAdmin) {
        req.userId = decoded.userId;
        req.isAdmin = true;
        return next();
      }
    }
    
    if (decoded.adminId) {
      const admin = await Admin.findById(decoded.adminId);
      if (admin) {
        req.adminId = decoded.adminId;
        req.isAdmin = true;
        return next();
      }
    }

    return res.status(401).json({ message: 'Admin access denied' });
  } catch (err) {
    res.status(401).json({ message: 'Admin token invalid' });
  }
};

module.exports = adminAuth;
