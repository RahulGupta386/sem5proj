import dotenv from 'dotenv';
import { sequelize, User, Report, UserConfig, ReportConfig } from '../models/index.js';

dotenv.config();

async function seed() {
  try {
    console.log('Seeding SQLite database...');

    await sequelize.authenticate();
    await sequelize.sync({ alter: false });

    // Create or find admin
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';

    let admin = await User.findOne({ where: { email: adminEmail } });
    if (!admin) {
      admin = await UserConfig.createUser({
        name: 'Admin',
        email: adminEmail,
        password: adminPassword,
        city: 'Kalyan-Dombivli',
        isAdmin: true,
      });
      console.log('Created admin user');
    } else if (!admin.isAdmin) {
      await UserConfig.updateUser(admin.id, { isAdmin: true });
      console.log('Updated existing user to admin');
    } else {
      console.log('Admin user exists');
    }

    // Create demo users
    const demoUsers = [
      { name: 'Riya Sharma', email: 'user1@example.com', password: 'demo123', city: 'Mumbai' },
      { name: 'Aarav Patel', email: 'user2@example.com', password: 'demo123', city: 'Thane' },
      { name: 'Neha Verma', email: 'user3@example.com', password: 'demo123', city: 'Navi Mumbai' },
      { name: 'Aditya Singh', email: 'user4@example.com', password: 'demo123', city: 'Vasai-Virar' },
    ];

    for (const spec of demoUsers) {
      let u = await User.findOne({ where: { email: spec.email } });
      if (!u) {
        await UserConfig.createUser(spec);
        console.log('Created user:', spec.email);
      }
    }

    // Create sample reports
    const author = await User.findOne({ where: { email: 'user1@example.com' } });
    if (author) {
      const samples = [
        {
          title: 'Garbage accumulation near riverbank',
          description: 'There is a large buildup of garbage near the riverbank that needs cleanup.',
          city: 'Kalyan-Dombivli',
          location: 'Near Waldhuni river',
          status: 'approved',
        },
        {
          title: 'Potholes on main road',
          description: 'Multiple potholes making it dangerous for vehicles.',
          city: 'Thane',
          location: 'Ghodbunder Road',
          status: 'progress',
        },
        {
          title: 'Illegal dumping in residential area',
          description: 'Regular dumping of waste in an empty plot.',
          city: 'Navi Mumbai',
          location: 'Sector 12, Vashi',
          status: 'pending',
        },
      ];

      for (const r of samples) {
        // Check if same title already exists
        const exists = await Report.findOne({ where: { title: r.title } });
        if (!exists) {
          await ReportConfig.createReport(r, author.id);
          console.log('Created report:', r.title);
        }
      }
    }

    console.log('✅ Seeding complete.');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding failed:', err.message);
    process.exit(1);
  }
}

seed();
