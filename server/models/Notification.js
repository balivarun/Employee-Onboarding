const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  message: { type: String, required: true },
  type: { type: String, enum: ['task_assigned', 'task_updated', 'reminder', 'completed'], default: 'reminder' },
  read: { type: Boolean, default: false },
  relatedProcess: { type: mongoose.Schema.Types.ObjectId, ref: 'OnboardingProcess' },
  relatedTaskId: { type: mongoose.Schema.Types.ObjectId }
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);
