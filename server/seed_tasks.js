const mongoose = require('mongoose');
const User = require('./models/User');
const Task = require('./models/Task');
const dotenv = require('dotenv');

dotenv.config();

const seedTasks = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/evergreen_ems');
    console.log('MongoDB connected for seeding tasks');

    const admin = await User.findOne({ role: 'admin' });
    const engineer = await User.findOne({ role: 'engineer' });

    await Task.deleteMany({});

    const tasks = [
      {
        title: 'AC Repair - Living Room',
        description: 'AC is not cooling, needs gas refill',
        customerName: 'Mr. Sharma',
        customerPhone: '9876543210',
        customerAddress: 'A-123, Evergreen Residency',
        status: 'assigned',
        type: 'repair',
        assignedTo: engineer._id,
        assignedBy: admin._id
      },
      {
        title: 'AMC Service - Quarter 1',
        description: 'Regular AMC maintenance for computer systems',
        customerName: 'City Hospital',
        customerPhone: '1122334455',
        customerAddress: 'Main Road, Sector 15',
        status: 'pending',
        type: 'amc',
        assignedBy: admin._id
      },
      {
        title: 'Network Installation',
        description: 'New router setup and cabling',
        customerName: 'Tech Hub Office',
        customerPhone: '5566778899',
        customerAddress: 'Business Park, Block B',
        status: 'completed',
        type: 'installation',
        assignedTo: engineer._id,
        assignedBy: admin._id,
        jobSheet: {
          workDone: 'Installed TP-Link router and 50m Cat6 cable',
          totalCost: 1500,
          completionDate: new Date()
        }
      }
    ];

    await Task.insertMany(tasks);
    console.log('Sample tasks created');

    process.exit(0);
  } catch (err) {
    console.error('Task seeding error:', err);
    process.exit(1);
  }
};

seedTasks();
