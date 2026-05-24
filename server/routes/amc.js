const express = require('express');
const AMC = require('../models/AMC');
const { auth, adminAuth } = require('../middleware/auth');
const router = express.Router();

// Get all AMCs (Admin only)
router.get('/', auth, adminAuth, async (req, res) => {
  try {
    const amcs = await AMC.find().populate('engineer', 'name employeeId');
    res.json(amcs);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching AMCs', error: error.message });
  }
});

// Create new AMC (Admin only)
router.post('/', auth, adminAuth, async (req, res) => {
  try {
    const amc = new AMC(req.body);
    await amc.save();
    res.status(201).json(amc);
  } catch (error) {
    res.status(400).json({ message: 'Error creating AMC', error: error.message });
  }
});

// Update AMC (Admin only)
router.patch('/:id', auth, adminAuth, async (req, res) => {
  try {
    const amc = await AMC.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(amc);
  } catch (error) {
    res.status(400).json({ message: 'Error updating AMC', error: error.message });
  }
});

// Delete AMC (Admin only)
router.delete('/:id', auth, adminAuth, async (req, res) => {
  try {
    await AMC.findByIdAndDelete(req.params.id);
    res.json({ message: 'AMC deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting AMC', error: error.message });
  }
});

// Get engineer's AMCs
router.get('/engineer', auth, async (req, res) => {
  try {
    const amcs = await AMC.find({ engineer: req.user._id });
    res.json(amcs);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching engineer AMCs', error: error.message });
  }
});

module.exports = router;
