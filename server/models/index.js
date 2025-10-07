import sequelize from '../config/database.js';
import * as UserConfig from './User.js';
import * as ReportConfig from './Report.js';

// Initialize models
const User = sequelize.define('User', UserConfig.initModel(), UserConfig.config);
const Report = sequelize.define('Report', ReportConfig.initModel(), ReportConfig.config);

// Define associations
User.hasMany(Report, {
  foreignKey: 'authorId',
  as: 'reports'
});

Report.belongsTo(User, {
  foreignKey: 'authorId',
  as: 'author'
});

export { sequelize, User, Report, UserConfig, ReportConfig };
