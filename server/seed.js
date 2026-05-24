const mongoose = require('mongoose');
const User = require('./models/User');
const dotenv = require('dotenv');

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/evergreen_ems');
    console.log('MongoDB connected for seeding');

    // Clear existing users
    await User.deleteMany({});

    // Add Admin
    const admin = new User({
      name: 'Evergreen Admin',
      email: 'admin@evergreen.com',
      password: 'adminpassword',
      role: 'admin',
      phone: '9876543210',
      isApproved: true,
      employeeId: 'ADMIN-001'
    });
    await admin.save();
    console.log('Admin user created');

    // Add Engineer
    const engineer = new User({
      name: 'John Engineer',
      email: 'john@evergreen.com',
      password: 'engineerpassword',
      role: 'engineer',
      phone: '1234567890',
      isApproved: true,
      employeeId: 'EVG-2026-001'
    });
    await engineer.save();
    console.log('Engineer user created');

    process.exit(0);
  } catch (err) {
    console.error('Seeding error:', err);
    process.exit(1);
  }
};

seedData();
