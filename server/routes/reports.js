import express from 'express';
import { authenticateUser } from '../middleware/auth.js';
import { 
  getReports, 
  getReportById, 
  createReport, 
  updateReport, 
  deleteReport,
  getReportsByCity,
  getReportsByStatus
} from '../../src/lib/storage.js';

const router = express.Router();

// Get all reports (public)
router.get('/', (req, res) => {
  try {
    const { city, status, page = 1, limit = 20 } = req.query;
    
    let reports = getReports();
    
    // Filter by city if provided
    if (city && city !== 'all') {
      reports = reports.filter(report => 
        report.city?.toLowerCase().includes(city.toLowerCase()) ||
        report.location?.toLowerCase().includes(city.toLowerCase())
      );
    }
    
    // Filter by status if provided
    if (status && status !== 'all') {
      reports = reports.filter(report => report.status === status);
    }
    
    // Sort by creation date (newest first)
    reports.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const paginatedReports = reports.slice(startIndex, endIndex);
    
    res.json({
      reports: paginatedReports,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(reports.length / limit),
        totalReports: reports.length,
        hasNextPage: endIndex < reports.length,
        hasPrevPage: page > 1
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch reports', message: error.message });
  }
});

// Get reports by city
router.get('/city/:city', (req, res) => {
  try {
    const { city } = req.params;
    const { page = 1, limit = 20 } = req.query;
    
    const reports = getReportsByCity(city);
    
    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const paginatedReports = reports.slice(startIndex, endIndex);
    
    res.json({
      reports: paginatedReports,
      city,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(reports.length / limit),
        totalReports: reports.length,
        hasNextPage: endIndex < reports.length,
        hasPrevPage: page > 1
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch reports by city', message: error.message });
  }
});

// Get reports by status
router.get('/status/:status', (req, res) => {
  try {
    const { status } = req.params;
    const { page = 1, limit = 20 } = req.query;
    
    const reports = getReportsByStatus(status);
    
    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const paginatedReports = reports.slice(startIndex, endIndex);
    
    res.json({
      reports: paginatedReports,
      status,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(reports.length / limit),
        totalReports: reports.length,
        hasNextPage: endIndex < reports.length,
        hasPrevPage: page > 1
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch reports by status', message: error.message });
  }
});

// Get specific report
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const report = getReportById(id);
    
    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }
    
    res.json(report);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch report', message: error.message });
  }
});

// Create new report (requires authentication)
router.post('/', authenticateUser, (req, res) => {
  try {
    const { title, description, city, imageUrl, location } = req.body;
    
    if (!title || !description) {
      return res.status(400).json({ error: 'Title and description are required' });
    }
    
    const report = createReport({
      title,
      description,
      city,
      imageUrl,
      location,
      status: 'pending' // All new reports start as pending
    }, req.user.id);
    
    res.status(201).json({
      message: 'Report created successfully',
      report
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Update report (requires authentication - only author can update)
router.put('/:id', authenticateUser, (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, city, imageUrl, location } = req.body;
    
    const currentReport = getReportById(id);
    if (!currentReport) {
      return res.status(404).json({ error: 'Report not found' });
    }
    
    // Only the author can update their report
    if (currentReport.authorId !== req.user.id) {
      return res.status(403).json({ error: 'You can only update your own reports' });
    }
    
    const updatedReport = updateReport(id, {
      title,
      description,
      city,
      imageUrl,
      location
    });
    
    res.json({
      message: 'Report updated successfully',
      report: updatedReport
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Delete report (requires authentication - only author can delete)
router.delete('/:id', authenticateUser, (req, res) => {
  try {
    const { id } = req.params;
    
    const currentReport = getReportById(id);
    if (!currentReport) {
      return res.status(404).json({ error: 'Report not found' });
    }
    
    // Only the author can delete their report
    if (currentReport.authorId !== req.user.id) {
      return res.status(403).json({ error: 'You can only delete your own reports' });
    }
    
    deleteReport(id);
    
    res.json({ message: 'Report deleted successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

export default router;
