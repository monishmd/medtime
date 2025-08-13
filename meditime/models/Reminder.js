const mongoose = require('mongoose');
const { Schema } = mongoose;

const ReminderSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true },
  dosage: { type: String, trim: true },
  time: { type: String, required: true }, // e.g., '08:30' (24h)
  repeatDays: { type: [Number], default: [] }, // 0-6 (Sun-Sat). Empty = every day
  active: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Reminder', ReminderSchema);
