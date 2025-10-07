import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';
import adminRoutes from './routes/admin.js';
import authRoutes from './routes/auth.js';
import reportRoutes from './routes/reports.js';
import dbViewerRoutes from './routes/db-viewer.js';
import { testConnection, sequelize } from './config/database.js';
import './models/index.js'; // Initialize models

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));

// Serve static files only in production if the build exists
const distDir = join(__dirname, '../dist');
const indexHtmlPath = join(distDir, 'index.html');
const isProd = (process.env.NODE_ENV || '').toLowerCase() === 'production';
if (isProd && fs.existsSync(indexHtmlPath)) {
  app.use(express.static(distDir));
}

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/db', dbViewerRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// Serve database viewer page
app.get('/db-viewer.html', (req, res) => {
  res.sendFile(join(__dirname, 'db-viewer.html'));
});

// In production, fallback to index.html for non-API routes if build exists
if (isProd && fs.existsSync(indexHtmlPath)) {
  app.get('*', (req, res) => {
    res.sendFile(indexHtmlPath);
  });
}

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    error: 'Something went wrong!',
    message: err.message 
  });
});

// Initialize database and start server
const startServer = async () => {
  try {
    // Test database connection
    await testConnection();
    
    // Sync database (create tables if they don't exist)
    await sequelize.sync({ alter: false });
    console.log('✅ Database synchronized successfully');
    
    // Start server
    app.listen(PORT, () => {
      console.log(`✅ Server running on port ${PORT}`);
      console.log(`🔧 Admin panel available at http://localhost:${PORT}/api/admin/stats`);
      console.log(`🌐 API endpoints available at http://localhost:${PORT}/api`);
    });
    
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
