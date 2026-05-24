const express = require('express');
const Task = require('../models/Task');
const { auth, adminAuth } = require('../middleware/auth');
const router = express.Router();

// Create a new task (Admin only)
router.post('/', auth, adminAuth, async (req, res) => {
  try {
    const { lat, lng, ...rest } = req.body;
    const taskData = { ...rest, assignedBy: req.user._id };
    
    // Handle location if lat/lng are top-level
    if (lat !== undefined && lng !== undefined) {
      taskData.location = { lat: parseFloat(lat), lng: parseFloat(lng) };
    }

    // Remove assignedTo if it's empty string to avoid CastError
    if (taskData.assignedTo === '' || taskData.assignedTo === null) {
      delete taskData.assignedTo;
    } else if (taskData.assignedTo) {
      taskData.status = 'assigned'; // Auto-set status to assigned if engineer is picked
    }

    const task = new Task(taskData);
    await task.save();
    res.status(201).json(task);
  } catch (error) {
    console.error('Task Creation Error:', error);
    res.status(400).json({ message: error.message || 'Task creation failed' });
  }
});

// Get all tasks (Admin only)
router.get('/', auth, async (req, res) => {
  try {
    let tasks;
    if (req.user.role === 'admin') {
      tasks = await Task.find().populate('assignedTo', 'name email').populate('assignedBy', 'name email').sort({ createdAt: -1 });
    } else {
      tasks = await Task.find({ assignedTo: req.user._id }).populate('assignedBy', 'name email').sort({ createdAt: -1 });
    }
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: 'Fetching tasks failed', error: error.message });
  }
});

// Update task status/job sheet
router.patch('/:id', auth, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    // Permission check: Admin can update anything, Engineer only their assigned tasks
    if (req.user.role !== 'admin') {
      if (!task.assignedTo || task.assignedTo.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Access denied: Task not assigned to you' });
      }
    }

    const { lat, lng, ...updateData } = req.body;
    
    // Handle location update separately to avoid overwriting the whole object if partial
    if (lat !== undefined || lng !== undefined) {
      task.location = {
        lat: lat !== undefined ? parseFloat(lat) : task.location?.lat,
        lng: lng !== undefined ? parseFloat(lng) : task.location?.lng
      };
    }

    // Handle assignedTo changes
    if (updateData.assignedTo === '' || updateData.assignedTo === null) {
      task.assignedTo = undefined;
      // If task was assigned but now unassigned, move back to pending
      if (task.status === 'assigned' || task.status === 'in-progress') {
        task.status = 'pending';
      }
    } else if (updateData.assignedTo) {
      task.assignedTo = updateData.assignedTo;
      // If task was pending and now assigned, move to assigned
      if (task.status === 'pending') {
        task.status = 'assigned';
      }
    }

    // Update other fields
    Object.keys(updateData).forEach(key => {
      if (key !== 'assignedTo' && key !== 'location' && updateData[key] !== undefined) {
        task[key] = updateData[key];
      }
    });

    await task.save();
    res.json(task);
  } catch (error) {
    console.error('Task Update Error:', error);
    res.status(400).json({ message: error.message || 'Update failed' });
  }
});

// Delete task (Admin only)
router.delete('/:id', auth, adminAuth, async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    res.status(400).json({ message: 'Deletion failed', error: error.message });
  }
});

module.exports = router;
