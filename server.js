// server.js
const express = require('express');
const http = require('http');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const connectDB = require('./config/database');

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const adminRoutes = require('./routes/admin');
const paymentRoutes = require('./routes/payments');
const videoRoutes = require('./routes/videos');
const taskRoutes = require('./routes/tasks');
const referralRoutes = require('./routes/referrals');

const { initSocket } = require('./utils/socket');

const app = express();
const server = http.createServer(app);

// connect DB
connectDB().catch(err => {
  console.error('DB connection failed', err);

});

// Body parser
app.use(express.json({ limit: '10mb' }));


const FRONTEND = process.env.FRONTEND_URL || `http://localhost:${process.env.PORT || 80}`;
app.use(cors({
  origin: (origin, callback) => {
   
    if (!origin) return callback(null, true);

    if (origin.startsWith(FRONTEND)) return callback(null, true);

    return callback(null, true);
  },
  credentials: true,
  methods: ['GET','POST','PUT','DELETE','OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));


app.options('*', (req, res) => {
  res.header('Access-Control-Allow-Origin', req.headers.origin || FRONTEND);
  res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type,Authorization,X-Requested-With');
  res.header('Access-Control-Allow-Credentials', 'true');
  return res.sendStatus(204);
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/videos', videoRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/referrals', referralRoutes);

// health
app.get('/api/health', (req, res) => {
  res.json({ message: 'DribZap API is running!', timestamp: new Date().toISOString() });
});

// error handler (must be before static file serving)
app.use((err, req, res, next) => {
  console.error('Server error', err);
  res.status(500).json({ message: 'Internal server error', error: process.env.NODE_ENV === 'development' ? err.message : {} });
});

// Serve static files from the React app build directory
const clientBuildPath = path.join(__dirname, 'client', 'dist');
app.use(express.static(clientBuildPath));

// Serve React app for all non-API routes (SPA fallback)
app.get('*', (req, res) => {
  // Don't serve index.html for API routes
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ message: 'API route not found' });
  }
  res.sendFile(path.join(clientBuildPath, 'index.html'));
});


const io = initSocket(server);


const PORT = process.env.PORT || 80;
const HOST = process.env.HOST || '0.0.0.0';
server.listen(PORT, HOST, () => {
  console.log(`🚀 Server running on ${HOST}:${PORT}`);
  console.log(`📊 Health check: http://${process.env.HOST || 'localhost'}:${PORT}/api/health`);
  console.log(`🌐 Frontend: http://${process.env.HOST || 'localhost'}:${PORT}`);
});
