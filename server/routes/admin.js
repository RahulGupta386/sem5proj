import express from 'express';
import { authenticateAdmin } from '../middleware/auth.js';
import { 
  getAllReports, 
  getReportsByStatus, 
  updateReportStatus, 
  getReportById,
  getAdminStats,
  getPendingReports,
  getReportsByCity
} from '../controllers/adminController.js';

const router = express.Router();

// All admin routes require authentication
router.use(authenticateAdmin);

// Get all reports (with pagination and filtering)
router.get('/reports', getAllReports);

// Get reports by status
router.get('/reports/status/:status', getReportsByStatus);

// Get reports by city
router.get('/reports/city/:city', getReportsByCity);

// Get pending reports (reports that haven't been reviewed by admin)
router.get('/reports/pending', getPendingReports);

// Get specific report details
router.get('/reports/:id', getReportById);

// Update report status (pending, approved, in-progress, resolved, rejected)
router.patch('/reports/:id/status', updateReportStatus);

// Get admin dashboard statistics
router.get('/stats', getAdminStats);

export default router;
