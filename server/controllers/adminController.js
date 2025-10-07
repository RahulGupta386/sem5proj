import { ReportConfig, UserConfig } from '../models/index.js';

// Get all reports with pagination and filtering
export const getAllReports = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, city, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
    
    const result = await ReportConfig.getReports({
      page: parseInt(page),
      limit: parseInt(limit),
      status: status || 'all',
      city: city || 'all',
      sortBy,
      sortOrder: sortOrder?.toUpperCase() || 'DESC'
    });
    
    res.json({
      reports: result.rows,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(result.count / limit),
        totalReports: result.count,
        hasNextPage: (parseInt(page) * parseInt(limit)) < result.count,
        hasPrevPage: page > 1
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch reports', message: error.message });
  }
};

// Get reports by specific status
export const getReportsByStatus = async (req, res) => {
  try {
    const { status } = req.params;
    const { page = 1, limit = 20 } = req.query;
    
    const result = await ReportConfig.getReportsByStatus(status, {
      page: parseInt(page),
      limit: parseInt(limit)
    });
    
    res.json({
      reports: result.reports,
      status,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(result.count / limit),
        totalReports: result.count,
        hasNextPage: (parseInt(page) * parseInt(limit)) < result.count,
        hasPrevPage: page > 1
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch reports by status', message: error.message });
  }
};

// Get reports by city
export const getReportsByCity = (req, res) => {
  try {
    const { city } = req.params;
    const { page = 1, limit = 20 } = req.query;
    
    let reports = getReports().filter(report => 
      report.city?.toLowerCase().includes(city.toLowerCase()) ||
      report.location?.toLowerCase().includes(city.toLowerCase())
    );
    
    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const paginatedReports = reports.slice(startIndex, endIndex);
    
    // Add author information
    const reportsWithAuthors = paginatedReports.map(report => {
      const author = getUserById(report.authorId);
      return {
        ...report,
        author: author ? { id: author.id, name: author.name, city: author.city } : null
      };
    });
    
    res.json({
      reports: reportsWithAuthors,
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
};

// Get pending reports (reports that haven't been reviewed by admin)
export const getPendingReports = (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    
    // Get reports with 'pending' status
    let reports = getReports().filter(report => report.status === 'pending');
    
    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const paginatedReports = reports.slice(startIndex, endIndex);
    
    // Add author information
    const reportsWithAuthors = paginatedReports.map(report => {
      const author = getUserById(report.authorId);
      return {
        ...report,
        author: author ? { id: author.id, name: author.name, city: author.city } : null
      };
    });
    
    res.json({
      reports: reportsWithAuthors,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(reports.length / limit),
        totalReports: reports.length,
        hasNextPage: endIndex < reports.length,
        hasPrevPage: page > 1
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch pending reports', message: error.message });
  }
};

// Get specific report details
export const getReportById = (req, res) => {
  try {
    const { id } = req.params;
    const report = getReportFromStorage(id);
    
    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }
    
    // Add author information
    const author = getUserById(report.authorId);
    const reportWithAuthor = {
      ...report,
      author: author ? { id: author.id, name: author.name, city: author.city } : null
    };
    
    res.json(reportWithAuthor);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch report', message: error.message });
  }
};

// Update report status
export const updateReportStatus = (req, res) => {
  try {
    const { id } = req.params;
    const { status, adminNotes } = req.body;
    
    // Validate status
    const validStatuses = ['pending', 'approved', 'in-progress', 'resolved', 'rejected'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ 
        error: 'Invalid status', 
        validStatuses 
      });
    }
    
    // Get current report
    const currentReport = getReportFromStorage(id);
    if (!currentReport) {
      return res.status(404).json({ error: 'Report not found' });
    }
    
    // Update report with new status and admin notes
    const updatedReport = updateReport(id, {
      status,
      adminNotes: adminNotes || '',
      reviewedAt: new Date().toISOString(),
      reviewedBy: req.user.id // From auth middleware
    });
    
    // Add author information
    const author = getUserById(updatedReport.authorId);
    const reportWithAuthor = {
      ...updatedReport,
      author: author ? { id: author.id, name: author.name, city: author.city } : null
    };
    
    res.json({
      message: 'Report status updated successfully',
      report: reportWithAuthor
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update report status', message: error.message });
  }
};

// Get admin dashboard statistics
export const getAdminStats = (req, res) => {
  try {
    const reports = getReports();
    const users = getUsers();
    
    // Count reports by status
    const statusCounts = reports.reduce((acc, report) => {
      acc[report.status] = (acc[report.status] || 0) + 1;
      return acc;
    }, {});
    
    // Count reports by city
    const cityCounts = reports.reduce((acc, report) => {
      const city = report.city || report.location || 'Unknown';
      acc[city] = (acc[city] || 0) + 1;
      return acc;
    }, {});
    
    // Recent activity (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const recentReports = reports.filter(report => 
      new Date(report.createdAt) >= sevenDaysAgo
    );
    
    const recentStatusUpdates = reports.filter(report => 
      report.reviewedAt && new Date(report.reviewedAt) >= sevenDaysAgo
    );
    
    // Top cities by report count
    const topCities = Object.entries(cityCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([city, count]) => ({ city, count }));
    
    res.json({
      totalReports: reports.length,
      totalUsers: users.length,
      statusCounts,
      cityCounts,
      topCities,
      recentActivity: {
        newReports: recentReports.length,
        statusUpdates: recentStatusUpdates.length
      },
      pendingReports: statusCounts.pending || 0,
      resolvedReports: statusCounts.resolved || 0
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch admin statistics', message: error.message });
  }
};
