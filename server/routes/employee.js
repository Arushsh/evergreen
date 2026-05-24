const express = require('express');
const User = require('../models/User');
const { auth, adminAuth } = require('../middleware/auth');
const router = express.Router();

// Get all engineers (Admin only)
router.get('/engineers', auth, adminAuth, async (req, res) => {
  try {
    const engineers = await User.find({ role: 'engineer', isApproved: true }).select('-password');
    res.json(engineers);
  } catch (error) {
    res.status(500).json({ message: 'Fetching engineers failed', error: error.message });
  }
});

// Get pending approvals (Admin only)
router.get('/pending-approvals', auth, adminAuth, async (req, res) => {
  try {
    const pending = await User.find({ isApproved: false }).select('-password');
    res.json(pending);
  } catch (error) {
    res.status(500).json({ message: 'Fetching pending approvals failed', error: error.message });
  }
});

// Approve user (Admin only)
router.patch('/approve/:id', auth, adminAuth, async (req, res) => {
  try {
    const { employeeId } = req.body;
    if (!employeeId) return res.status(400).json({ message: 'Employee ID is required' });

    // Check if employeeId is already taken by another user
    const existingUser = await User.findOne({ employeeId, _id: { $ne: req.params.id } });
    if (existingUser) {
      return res.status(400).json({ message: `Employee ID "${employeeId}" is already assigned to ${existingUser.name}` });
    }

    // Use findByIdAndUpdate to avoid potential issues with save() and hooks
    // and to perform a more targeted update.
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { 
        isApproved: true, 
        employeeId: employeeId 
      },
      { new: true, runValidators: true }
    );

    if (!user) return res.status(404).json({ message: 'User not found' });

    res.json({ message: 'User approved successfully', user });
  } catch (error) {
    console.error('Approval Error:', error);
    
    // Handle duplicate key error specifically
    if (error.code === 11000) {
      return res.status(400).json({ 
        message: 'Approval failed: Employee ID already exists',
        error: `The ID "${req.body.employeeId}" is already in use.`
      });
    }

    res.status(400).json({ 
      message: 'Approval failed', 
      error: error.message 
    });
  }
});

// Update location
router.patch('/location', auth, async (req, res) => {
  try {
    const { lat, lng } = req.body;
    if (lat === undefined || lng === undefined) {
      return res.status(400).json({ message: 'Latitude and Longitude are required' });
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { 
        lastLocation: { 
          lat, 
          lng, 
          updatedAt: new Date() 
        } 
      },
      { new: true, runValidators: true }
    ).select('-password');

    res.json(user);
  } catch (error) {
    console.error('Location update error:', error);
    res.status(400).json({ message: 'Location update failed', error: error.message });
  }
});

// Create new engineer directly (Admin only)
router.post('/', auth, adminAuth, async (req, res) => {
  try {
    const { name, email, password, phone, employeeId } = req.body;

    if (!name || !email || !password || !employeeId) {
      return res.status(400).json({ message: 'Name, email, password and Employee ID are required' });
    }

    // Check if email exists
    const existingEmail = await User.findOne({ email });
    if (existingEmail) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    // Check if employeeId exists
    const existingId = await User.findOne({ employeeId });
    if (existingId) {
      return res.status(400).json({ message: `Employee ID "${employeeId}" is already assigned` });
    }

    const engineer = new User({
      name,
      email,
      password,
      phone,
      employeeId,
      role: 'engineer',
      isApproved: true
    });

    await engineer.save();
    res.status(201).json({ message: 'Engineer created successfully', engineer });
  } catch (error) {
    res.status(400).json({ message: 'Failed to create engineer', error: error.message });
  }
});

// Update engineer details (Admin only)
router.patch('/:id', auth, adminAuth, async (req, res) => {
  try {
    const { name, email, phone, employeeId } = req.body;
    
    // Check if employeeId is being changed and if it's already taken by another user
    if (employeeId) {
      const existingUser = await User.findOne({ employeeId, _id: { $ne: req.params.id } });
      if (existingUser) {
        return res.status(400).json({ message: `Employee ID "${employeeId}" is already assigned to ${existingUser.name}` });
      }
    }

    // Check if email is being changed and if it's already taken
    if (email) {
      const existingEmail = await User.findOne({ email, _id: { $ne: req.params.id } });
      if (existingEmail) {
        return res.status(400).json({ message: 'Email already in use' });
      }
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { name, email, phone, employeeId },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) return res.status(404).json({ message: 'Engineer not found' });

    res.json({ message: 'Engineer updated successfully', user });
  } catch (error) {
    res.status(400).json({ message: 'Update failed', error: error.message });
  }
});

// Delete engineer (Admin only)
router.delete('/:id', auth, adminAuth, async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'Engineer not found' });
    res.json({ message: 'Engineer deleted successfully' });
  } catch (error) {
    res.status(400).json({ message: 'Deletion failed', error: error.message });
  }
});

module.exports = router;
