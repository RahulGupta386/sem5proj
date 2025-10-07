import { DataTypes, Op } from 'sequelize';
import sequelize from '../config/database.js';
import { isValidMaharashtraCity } from '../../src/lib/cities.js';

// Define the Report model schema
export const initModel = () => ({
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [3, 200]
    }
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [10, 5000]
    }
  },
  city: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      isValidCity(value) {
        if (!isValidMaharashtraCity(value)) {
          throw new Error('Invalid Maharashtra city');
        }
      }
    }
  },
  location: {
    type: DataTypes.STRING,
    allowNull: true,
    validate: {
      len: [0, 255]
    }
  },
  imageUrl: {
    type: DataTypes.TEXT,
    allowNull: true,
    validate: {
      isUrl: true
    }
  },
  status: {
    type: DataTypes.ENUM(
      'pending',
      'approved', 
      'progress',
      'resolved',
      'rejected'
    ),
    defaultValue: 'pending'
  },
  authorId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  reviewedBy: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  adminNotes: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  reviewedAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  createdAt: {
    defaultValue: DataTypes.NOW,
    type: DataTypes.DATE
  },
  updatedAt: {
    defaultValue: DataTypes.NOW,
    type: DataTypes.DATE
  }
});

// Configuration
export const config = {
  sequelize,
  tableName: 'reports',
  timestamps: true
};

// Static methods
export const createReport = async (reportData, authorId) => {
  const { title, description, city, location, imageUrl, status } = reportData;
  
  const report = await sequelize.models.Report.create({
    title,
    description,
    city,
    location,
    imageUrl,
    status: status || 'pending',
    authorId
  });
  
  return await sequelize.models.Report.findByPk(report.id, {
    include: [{ association: 'author', attributes: ['id', 'name', 'city'] }]
  });
};

export const getReports = async (options = {}) => {
  const { 
    page = 1, 
    limit = 20, 
    status, 
    city, 
    sortBy = 'createdAt', 
    sortOrder = 'DESC' 
  } = options;
  
  const where = {};
  if (status && status !== 'all') where.status = status;
  if (city && city !== 'all') {
    where.city = {
      [Op.iLike]: `%${city}%`
    };
  }
  
  const offset = (page - 1) * limit;
  
  return await sequelize.models.Report.findAndCountAll({
    where,
    include: [{ 
      association: 'author', 
      attributes: ['id', 'name', 'city'] 
    }],
    order: [[sortBy, sortOrder]],
    limit: parseInt(limit),
    offset
  });
};

export const getReportById = async (id) => {
  return await sequelize.models.Report.findByPk(id, {
    include: [{ 
      association: 'author', 
      attributes: ['id', 'name', 'city'] 
    }]
  });
};

export const getReportsByCity = async (city, options = {}) => {
  const { page = 1, limit = 20 } = options;
  const offset = (page - 1) * limit;
  
  const { count, rows } = await sequelize.models.Report.findAndCountAll({
    where: {
      city: {
        [Op.iLike]: `%${city}%`
      }
    },
    include: [{ 
      association: 'author', 
      attributes: ['id', 'name', 'city'] 
    }],
    order: [['createdAt', 'DESC']],
    limit: parseInt(limit),
    offset
  });
  
  return { count, reports: rows };
};

export const getReportsByStatus = async (status, options = {}) => {
  const { page = 1, limit = 20 } = options;
  const offset = (page - 1) * limit;
  
  const { count, rows } = await sequelize.models.Report.findAndCountAll({
    where: { status },
    include: [{ 
      association: 'author', 
      attributes: ['id', 'name', 'city'] 
    }],
    order: [['createdAt', 'DESC']],
    limit: parseInt(limit),
    offset
  });
  
  return { count, reports: rows };
};

export const updateReport = async (id, updateData) => {
  const report = await sequelize.models.Report.findByPk(id);
  if (!report) {
    throw new Error('Report not found');
  }
  
  return await report.update(updateData);
};

export const deleteReport = async (id) => {
  const report = await sequelize.models.Report.findByPk(id);
  if (!report) {
    throw new Error('Report not found');
  }
  
  await report.destroy();
  return true;
};

export const getReportsByAuthor = async (authorId, options = {}) => {
  const { page = 1, limit = 20 } = options;
  const offset = (page - 1) * limit;
  
  const { count, rows } = await sequelize.models.Report.findAndCountAll({
    where: { authorId },
    include: [{ 
      association: 'author', 
      attributes: ['id', 'name', 'city'] 
    }],
    order: [['createdAt', 'DESC']],
    limit: parseInt(limit),
    offset
  });
  
  return { count, reports: rows };
};

export const getCityStats = async () => {
  const results = await sequelize.models.Report.findAll({
    attributes: [
      'city',
      [sequelize.fn('COUNT', sequelize.col('id')), 'count']
    ],
    group: ['city'],
    order: [[sequelize.fn('COUNT', sequelize.col('id')), 'DESC']]
  });
  
  return results.map(item => ({
    city: item.city,
    count: parseInt(item.dataValues.count)
  }));
};

export const getStatusStats = async () => {
  const results = await sequelize.models.Report.findAll({
    attributes: [
      'status',
      [sequelize.fn('COUNT', sequelize.col('id')), 'count']
    ],
    group: ['status']
  });
  
  return results.map(item => ({
    status: item.status,
    count: parseInt(item.dataValues.count)
  }));
};

export default { 
  initModel, 
  config, 
  createReport, 
  getReports, 
  getReportById, 
  getReportsByCity, 
  getReportsByStatus, 
  updateReport, 
  deleteReport, 
  getReportsByAuthor,
  getCityStats,
  getStatusStats 
};
