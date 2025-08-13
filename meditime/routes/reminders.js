const express = require('express');
const Reminder = require('../models/Reminder');
const auth = require('../middleware/auth');

const router = express.Router();

// All routes require auth
router.use(auth);

// Get all reminders for user
router.get('/', async (req, res) => {
  try {
    const reminders = await Reminder.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(reminders);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create reminder
router.post('/', async (req, res) => {
  try {
    const { name, dosage, time, repeatDays, active } = req.body;
    if (!name || !time) return res.status(400).json({ message: 'Name and time are required' });
    const reminder = await Reminder.create({ userId: req.user.id, name, dosage, time, repeatDays, active });
    res.status(201).json(reminder);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update reminder
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updated = await Reminder.findOneAndUpdate({ _id: id, userId: req.user.id }, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: 'Reminder not found' });
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete reminder
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const removed = await Reminder.findOneAndDelete({ _id: id, userId: req.user.id });
    if (!removed) return res.status(404).json({ message: 'Reminder not found' });
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
