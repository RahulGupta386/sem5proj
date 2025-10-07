import express from 'express';
import { authenticateAdmin } from '../middleware/auth.js';
import { sequelize, User, Report, UserConfig, ReportConfig } from '../models/index.js';
import { isValidMaharashtraCity } from '../../src/lib/cities.js';
import { DataTypes } from 'sequelize';

const router = express.Router();

// Database details endpoint - admin only
router.get('/', authenticateAdmin, async (req, res) => {
  try {
    const tables = await sequelize.query(
      "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'",
      { type: sequelize.QueryTypes.SELECT }
    );
    
    res.json({
      tables: tables.map(t => t.name),
      message: 'Database tables retrieved successfully'
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get tables', message: error.message });
  }
});

// Get table data - admin only
router.get('/table/:tableName', authenticateAdmin, async (req, res) => {
  try {
    const { tableName } = req.params;
    const { page = 1, limit = 50 } = req.query;
    
    // Validate table name to prevent SQL injection
    const validTables = ['users', 'reports'];
    if (!validTables.includes(tableName)) {
      return res.status(400).json({ error: 'Invalid table name' });
    }
    
    const offset = (page - 1) * limit;
    let data;

    if (tableName === 'reports') {
      // Include author details for reports
      const q = `
        SELECT r.id, r.title, r.description, r.city, r.location, r.imageUrl, r.status,
               r.authorId, r.reviewedBy, r.adminNotes, r.reviewedAt, r.createdAt, r.updatedAt,
               u.name AS authorName, u.city AS authorCity, u.email AS authorEmail
        FROM reports r
        LEFT JOIN users u ON u.id = r.authorId
        ORDER BY r.createdAt DESC
        LIMIT ${limit} OFFSET ${offset}
      `;
      data = await sequelize.query(q, { type: sequelize.QueryTypes.SELECT });
    } else {
      data = await sequelize.query(
        `SELECT * FROM ${tableName} ORDER BY createdAt DESC LIMIT ${limit} OFFSET ${offset}`,
        { type: sequelize.QueryTypes.SELECT }
      );
    }
    
    const count = await sequelize.query(
      `SELECT COUNT(*) as total FROM ${tableName}`,
      { type: sequelize.QueryTypes.SELECT }
    );
    
    res.json({
      data,
      pagination: {
        currentPage: parseInt(page),
        totalRecords: count[0].total,
        totalPages: Math.ceil(count[0].total / limit),
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get table data', message: error.message });
  }
});

// Get database stats - admin only
router.get('/stats', authenticateAdmin, async (req, res) => {
  try {
    const userCount = await sequelize.query(
      'SELECT COUNT(*) as count FROM users',
      { type: sequelize.QueryTypes.SELECT }
    );
    
    const reportCount = await sequelize.query(
      'SELECT COUNT(*) as count FROM reports',
      { type: sequelize.QueryTypes.SELECT }
    );
    
    const reportsByStatus = await sequelize.query(
      'SELECT status, COUNT(*) as count FROM reports GROUP BY status',
      { type: sequelize.QueryTypes.SELECT }
    );
    
    const reportsByCity = await sequelize.query(
      'SELECT city, COUNT(*) as count FROM reports GROUP BY city ORDER BY count DESC',
      { type: sequelize.QueryTypes.SELECT }
    );
    
    res.json({
      totalUsers: userCount[0].count,
      totalReports: reportCount[0].count,
      reportsByStatus,
      reportsByCity: reportsByCity.slice(0, 10) // Top 10 cities
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get stats', message: error.message });
  }
});

export default router;

// One-time import endpoint to migrate localStorage data into DB (admin only)
router.post('/import', authenticateAdmin, async (req, res) => {
  try {
    const { users = [], reports = [] } = req.body || {};
    // Normalize city to allowed list
    const normalizeCity = (city) => {
      const raw = String(city || '').trim();
      if (!raw) return 'Mumbai';
      const alias = {
        'kalyan': 'Kalyan-Dombivli',
        'kalyan dombivli': 'Kalyan-Dombivli',
        'kalyan-dombivili': 'Kalyan-Dombivli',
        'navi mumbai': 'Navi Mumbai',
        'vasai virar': 'Vasai-Virar',
        'vasai-virar': 'Vasai-Virar',
        'bhiwandi': 'Bhiwandi',
        'thane': 'Thane',
        'panvel': 'Panvel',
        'mumbai': 'Mumbai',
      };
      const candidate = alias[raw.toLowerCase()] || raw;
      return isValidMaharashtraCity(candidate) ? candidate : 'Mumbai';
    };

    const normalizeImageUrl = (url) => {
      const s = String(url || '').trim();
      if (/^https?:\/\//i.test(s)) return s;
      // Drop data/base64 or invalid URLs to avoid validation errors
      return null;
    };

    const normalizeStatus = (status) => {
      const allowed = ['pending','approved','progress','resolved','rejected'];
      const s = String(status || '').toLowerCase();
      return allowed.includes(s) ? s : 'pending';
    };


    // Basic validations
    if (!Array.isArray(users) || !Array.isArray(reports)) {
      return res.status(400).json({ error: 'Invalid payload. Expect { users: [], reports: [] }' });
    }

    // Determine an admin id for fallbacks (ensure it exists)
    let adminId = req.user?.id || null;
    try {
      if (!adminId) {
        const existingAdmin = await User.findOne({ where: { email: 'admin@example.com' } });
        if (existingAdmin) adminId = existingAdmin.id;
      }
      if (!adminId) {
        const createdAdmin = await UserConfig.createUser({
          name: 'Admin',
          email: 'admin@example.com',
          password: 'AdminTemp123!',
          city: 'Mumbai',
          isAdmin: true,
        });
        adminId = createdAdmin.id;
      }
    } catch (_) {}

    // Upsert users by email
    const emailToUserId = new Map();
    for (const u of users) {
      if (!u?.email) continue;
      const existing = await User.findOne({ where: { email: u.email } });
      if (existing) {
        await UserConfig.updateUser(existing.id, {
          name: u.name || existing.name,
          city: normalizeCity(u.city || existing.city),
          isAdmin: !!u.isAdmin || !!existing.isAdmin,
        });
        emailToUserId.set(u.email, existing.id);
      } else {
        // Ensure password meets validation
        const safePassword = (typeof u.password === 'string' && u.password.length >= 6)
          ? u.password
          : 'Temp123!';
        try {
          const created = await UserConfig.createUser({
            name: u.name || u.email.split('@')[0],
            email: u.email,
            password: safePassword,
            city: normalizeCity(u.city),
            isAdmin: !!u.isAdmin,
          });
          emailToUserId.set(u.email, created.id);
        } catch (e) {
          // Skip if create fails for any reason
        }
      }
    }

    // Upsert reports by title+author (best-effort)
    let createdReports = 0;
    let skippedReports = 0;
    for (const r of reports) {
      if (!r?.title) continue;
      // Resolve authorId
      let authorId = r.authorId;
      if (!authorId && r.authorEmail) {
        authorId = emailToUserId.get(r.authorEmail);
      }
      if (!authorId) authorId = adminId; // fallback to a guaranteed admin
      try {
        if (authorId) {
          await ReportConfig.createReport({
            title: String(r.title).slice(0,200),
            description: String(r.description || '').slice(0,5000),
            city: normalizeCity(r.city),
            location: String(r.location || '').slice(0,255),
            imageUrl: normalizeImageUrl(r.imageUrl),
            status: normalizeStatus(r.status),
          }, authorId);
          createdReports += 1;
        } else {
          skippedReports += 1;
        }
      } catch (e) {
        skippedReports += 1;
      }
    }

    return res.json({
      message: 'Import complete',
      usersImported: emailToUserId.size,
      reportsCreated: createdReports,
      reportsSkipped: skippedReports,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to import data', message: error.message });
  }
});

// Admin-only: purge seeded demo users and their reports
router.post('/purge-demo', authenticateAdmin, async (req, res) => {
  try {
    const demoEmails = [
      'user1@example.com',
      'user2@example.com',
      'user3@example.com',
      'user4@example.com',
      // Also remove seeded admin per request
      'admin@example.com'
    ];

    // Find demo users
    const demoUsers = await User.findAll({ where: { email: demoEmails } });
    let deletedReports = 0;
    let deletedUsers = 0;

    // Delete their reports first due to FK constraints
    for (const du of demoUsers) {
      const reports = await Report.findAll({ where: { authorId: du.id } });
      for (const r of reports) {
        await r.destroy();
        deletedReports += 1;
      }
      await du.destroy();
      deletedUsers += 1;
    }

    return res.json({
      message: 'Purge complete',
      deletedUsers,
      deletedReports
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to purge demo data', message: error.message });
  }
});

// Admin-only: reset a user's password and optionally promote to admin
router.post('/admin/reset-password', authenticateAdmin, async (req, res) => {
  try {
    const { email, newPassword, makeAdmin = true, city } = req.body || {};
    if (!email || !newPassword || newPassword.length < 6) {
      return res.status(400).json({ error: 'Email and a password (min 6 chars) are required' });
    }

    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const updates = { password: newPassword };
    if (makeAdmin) updates.isAdmin = true;
    if (city) updates.city = city;
    await UserConfig.updateUser(user.id, updates);

    return res.json({ message: 'Password reset successful', email, isAdmin: !!updates.isAdmin });
  } catch (error) {
    res.status(500).json({ error: 'Failed to reset password', message: error.message });
  }
});
