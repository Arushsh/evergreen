const express = require('express');
const Attendance = require('../models/Attendance');
const Setting = require('../models/Setting');
const { auth, adminAuth } = require('../middleware/auth');
const router = express.Router();

// Helper to calculate distance between two coordinates in meters
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371e3; // Earth's radius in meters
  const φ1 = lat1 * Math.PI / 180;
  const φ2 = lat2 * Math.PI / 180;
  const Δφ = (lat2 - lat1) * Math.PI / 180;
  const Δλ = (lon2 - lon1) * Math.PI / 180;

  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // Distance in meters
};

// Get today's attendance for the logged-in engineer
router.get('/today', auth, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const attendance = await Attendance.findOne({
      user: req.user._id,
      date: today
    });

    res.json(attendance);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching today\'s attendance', error: error.message });
  }
});

// Mark check-in
router.post('/check-in', auth, async (req, res) => {
  try {
    const today = new Date();
    
    // Check if today is Sunday
    if (today.getDay() === 0) {
      return res.status(403).json({ 
        message: 'Aaj Sunday hai, office band hai. Attendance mark nahi ho sakti.' 
      });
    }

    const { lat, lng } = req.body;
    if (lat === undefined || lng === undefined) {
      return res.status(400).json({ message: 'Location is required' });
    }

    // Get office location from settings (default to a placeholder)
    let officeSetting = await Setting.findOne({ key: 'office_location' });
    if (!officeSetting) {
      // Default placeholder: India center or some coordinate
      officeSetting = { value: { lat: 20.5937, lng: 78.9629, radius: 500 } }; // Default 500 meters
    }

    const { lat: officeLat, lng: officeLng, radius: allowedRadius } = officeSetting.value;
    const distance = calculateDistance(lat, lng, officeLat, officeLng);

    if (distance > allowedRadius) {
      return res.status(403).json({ 
        message: 'Aap office ki range mein nahi hain. Attendance mark nahi ho sakti.',
        distance: Math.round(distance),
        allowedRadius
      });
    }

    const currentHour = today.getHours();

    if (currentHour >= 12) {
      return res.status(403).json({ 
        message: 'Dopahar ke 12 baje ke baad Check-in nahi ho sakta. Ab sirf Check-out hi available hai.' 
      });
    }

    today.setHours(0, 0, 0, 0);

    // Check if already checked-in
    let attendance = await Attendance.findOne({ user: req.user._id, date: today });
    if (attendance) {
      return res.status(400).json({ message: 'Aap aaj pehle hi check-in kar chuke hain.' });
    }

    attendance = new Attendance({
      user: req.user._id,
      date: today,
      checkIn: new Date(),
      status: currentHour >= 10 ? 'late' : 'present',
      location: { lat, lng },
      distanceFromOffice: Math.round(distance)
    });

    await attendance.save();
    
    // Set user as online
    const User = require('../models/User');
    await User.findByIdAndUpdate(req.user._id, { isOnline: true });
    
    res.json({ message: 'Attendance marked successfully!', attendance });
  } catch (error) {
    res.status(500).json({ message: 'Check-in failed', error: error.message });
  }
});

// Mark check-out
router.post('/check-out', auth, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const attendance = await Attendance.findOne({ user: req.user._id, date: today });
    if (!attendance) {
      return res.status(404).json({ message: 'Check-in nahi mila.' });
    }

    if (attendance.checkOut) {
      return res.status(400).json({ message: 'Aap aaj pehle hi check-out kar chuke hain.' });
    }

    attendance.checkOut = new Date();
    await attendance.save();

    // Set user as offline
    const User = require('../models/User');
    await User.findByIdAndUpdate(req.user._id, { isOnline: false });

    res.json({ message: 'Check-out successfully!', attendance });
  } catch (error) {
    res.status(500).json({ message: 'Check-out failed', error: error.message });
  }
});

// Get attendance history (Engineer's own)
router.get('/history', auth, async (req, res) => {
  try {
    const history = await Attendance.find({ user: req.user._id }).sort({ date: -1 }).limit(30);
    res.json(history);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching history', error: error.message });
  }
});

// Get office location from settings
router.get('/admin/settings/office', auth, adminAuth, async (req, res) => {
  try {
    const setting = await Setting.findOne({ key: 'office_location' });
    res.json(setting);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching office settings', error: error.message });
  }
});

// Update office settings (Admin only)
router.patch('/admin/settings/office', auth, adminAuth, async (req, res) => {
  try {
    const { lat, lng, radius } = req.body;
    const updated = await Setting.findOneAndUpdate(
      { key: 'office_location' },
      { value: { lat, lng, radius } },
      { upsert: true, new: true }
    );
    res.json({ message: 'Office settings updated!', settings: updated });
  } catch (error) {
    res.status(500).json({ message: 'Update failed', error: error.message });
  }
});

// Get all attendance for a date
router.get('/admin/date/:date', auth, adminAuth, async (req, res) => {
  try {
    const dateStr = req.params.date;
    const date = new Date(dateStr);
    date.setHours(0, 0, 0, 0);
    
    // Also auto-mark absent for those who didn't check in if it's past 12 PM
    const now = new Date();
    const isPast12 = now.getHours() >= 12;
    const isToday = now.toDateString() === date.toDateString();

    let logs = await Attendance.find({ date }).populate('user', 'name employeeId phone role');
    
    // If it's today and past 12, we can show who is absent
    if (isToday && isPast12) {
      const User = require('../models/User');
      const allEngineers = await User.find({ role: 'engineer', isApproved: true });
      const checkedInUserIds = logs.map(l => l.user._id.toString());
      
      const absentees = allEngineers.filter(e => !checkedInUserIds.includes(e._id.toString()));
      
      // Merge absentees into logs (virtually)
      const virtualLogs = absentees.map(e => ({
        _id: `absent-${e._id}`,
        user: e,
        date: date,
        status: 'absent',
        checkIn: null,
        checkOut: null,
        distanceFromOffice: null
      }));
      
      logs = [...logs, ...virtualLogs];
    }

    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching daily logs', error: error.message });
  }
});

// Get attendance for a date range (Admin only)
router.get('/admin/range/:startDate/:endDate', auth, adminAuth, async (req, res) => {
  try {
    const { startDate, endDate } = req.params;
    const start = new Date(startDate);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);

    const logs = await Attendance.find({
      date: { $gte: start, $lte: end }
    }).populate('user', 'name employeeId phone role').sort({ date: 1 });

    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching attendance range', error: error.message });
  }
});

// Update attendance (Admin only)
router.patch('/admin/update/:id', auth, adminAuth, async (req, res) => {
  try {
    const { checkIn, checkOut, status } = req.body;
    const updateData = {};
    
    if (checkIn) updateData.checkIn = new Date(checkIn);
    if (checkOut) updateData.checkOut = new Date(checkOut);
    if (status) updateData.status = status;

    const attendance = await Attendance.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    ).populate('user', 'name employeeId');

    if (!attendance) {
      return res.status(404).json({ message: 'Attendance record not found' });
    }

    res.json({ message: 'Attendance updated successfully', attendance });
  } catch (error) {
    res.status(500).json({ message: 'Update failed', error: error.message });
  }
});

// Manual Upsert Attendance (Admin only - for marking absent users as present/late)
router.post('/admin/upsert', auth, adminAuth, async (req, res) => {
  try {
    const { userId, date, checkIn, checkOut, status } = req.body;
    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);

    const updateData = {
      status: status || 'present',
      checkIn: checkIn ? new Date(checkIn) : undefined,
      checkOut: checkOut ? new Date(checkOut) : undefined
    };

    const attendance = await Attendance.findOneAndUpdate(
      { user: userId, date: targetDate },
      updateData,
      { upsert: true, new: true, setDefaultsOnInsert: true }
    ).populate('user', 'name employeeId');

    res.json({ message: 'Attendance marked successfully', attendance });
  } catch (error) {
    res.status(500).json({ message: 'Operation failed', error: error.message });
  }
});

module.exports = router;
