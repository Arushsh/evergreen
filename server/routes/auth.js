const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { auth } = require('../middleware/auth');
const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, phone } = req.body;
    
    // Check if email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const user = new User({ 
      name, 
      email, 
      password, 
      role: role || 'engineer', 
      phone,
      isApproved: false // Engineers need approval
    });
    
    // Admin is auto-approved for initial setup (in real world, this would be different)
    if (role === 'admin') user.isApproved = true;

    await user.save();
    res.status(201).json({ 
      message: 'Registration successful. Please wait for admin approval.',
      user: { name: user.name, email: user.email, role: user.role }
    });
  } catch (error) {
    res.status(400).json({ message: 'Registration failed', error: error.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Find user by email OR employeeId (for flexibility)
    const user = await User.findOne({ 
      $or: [
        { email: email.toLowerCase() },
        { employeeId: email }
      ]
    });
    
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Enter valid user ID and password' });
    }

    if (!user.isApproved) {
      return res.status(403).json({ message: 'Your account is pending approval from Admin.' });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'evergreen_secret_key');
    
    // Don't send password in response
    const userResponse = user.toObject();
    delete userResponse.password;
    
    res.json({ user: userResponse, token });
  } catch (error) {
    res.status(400).json({ message: 'Login failed', error: error.message });
  }
});

// Get current user
router.get('/me', auth, async (req, res) => {
  res.json(req.user);
});

// Update profile
router.patch('/profile', auth, async (req, res) => {
  try {
    const { name, phone, dob, address, profileImage } = req.body;
    
    // Basic validation
    if (!name || name.trim().length < 2) {
      return res.status(400).json({ message: 'Name must be at least 2 characters long' });
    }
    
    if (phone && !/^\d{10}$/.test(phone.replace(/\D/g, ''))) {
      return res.status(400).json({ message: 'Please enter a valid 10-digit phone number' });
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, phone, dob, address, profileImage },
      { new: true, runValidators: true }
    ).select('-password');
    
    res.json({ message: 'Profile updated successfully', user });
  } catch (error) {
    res.status(500).json({ message: 'Update failed', error: error.message });
  }
});

// Update live location (Engineers only)
router.patch('/location', auth, async (req, res) => {
  try {
    const { lat, lng } = req.body;
    if (lat === undefined || lng === undefined) {
      return res.status(400).json({ message: 'Location is required' });
    }

    // Only update if engineer is "Online" (Checked-in)
    if (req.user.role === 'engineer' && !req.user.isOnline) {
      return res.status(403).json({ message: 'Tracking disabled: Please check-in first' });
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
      { new: true }
    ).select('-password');
    
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Location update failed', error: error.message });
  }
});

module.exports = router;
