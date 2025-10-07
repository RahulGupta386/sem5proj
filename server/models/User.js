import { DataTypes } from 'sequelize';
import bcrypt from 'bcryptjs';
import sequelize from '../config/database.js';
import { isValidMaharashtraCity } from '../../src/lib/cities.js';

// Define the User model schema
export const initModel = () => ({
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [2, 100]
    }
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true
    }
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      len: [6, 255]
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
  isAdmin: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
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
  tableName: 'users',
  timestamps: true,
  hooks: {
    beforeCreate: async (user) => {
      if (user.password) {
        const saltRounds = 10;
        user.password = await bcrypt.hash(user.password, saltRounds);
      }
    },
    beforeUpdate: async (user) => {
      if (user.password && user.changed('password')) {
        const saltRounds = 10;
        user.password = await bcrypt.hash(user.password, saltRounds);
      }
    }
  },
  defaultScope: {
    attributes: {
      exclude: ['password']
    }
  },
  instanceMethods: {
    comparePassword: async function(candidatePassword) {
      return bcrypt.compare(candidatePassword, this.password);
    },
    toJSON: function() {
      const values = { ...this.get() };
      delete values.password;
      return values;
    }
  }
};

// Static methods
export const createUser = async (userData) => {
  const { name, email, password, city } = userData;
  
  // Check if user already exists
  const existingUser = await sequelize.models.User.findOne({ where: { email } });
  if (existingUser) {
    throw new Error('User with this email already exists');
  }
  
  const user = await sequelize.models.User.create({
    name,
    email,
    password,
    city,
    isAdmin: userData.isAdmin || false
  });
  
  return user;
};

export const signInUser = async (email, password) => {
  const user = await sequelize.models.User.findOne({ 
    where: { email },
    scope: null // Override default scope to include password
  });
  
  if (!user) {
    throw new Error('Invalid email or password');
  }
  
  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new Error('Invalid email or password');
  }
  
  return user;
};

export const getUserByEmail = async (email) => {
  return await sequelize.models.User.findOne({ where: { email } });
};

export const getUsers = async () => {
  return await sequelize.models.User.findAll({
    order: [['createdAt', 'DESC']]
  });
};

export const getUserById = async (id) => {
  return await sequelize.models.User.findByPk(id);
};

export const updateUser = async (id, updateData) => {
  const user = await sequelize.models.User.findByPk(id);
  if (!user) {
    throw new Error('User not found');
  }
  
  return await user.update(updateData);
};

export default { initModel, config, createUser, signInUser, getUserByEmail, getUsers, getUserById, updateUser };