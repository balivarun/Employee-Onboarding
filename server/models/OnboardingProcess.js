const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  assignee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['pending', 'in-progress', 'completed'], default: 'pending' },
  responsibleRole: { type: String },
  order: { type: Number },
  dueDate: { type: Date },
  completedAt: { type: Date }
});

const onboardingProcessSchema = new mongoose.Schema({
  employee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  template: { type: mongoose.Schema.Types.ObjectId, ref: 'WorkflowTemplate', required: true },
  assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['active', 'completed', 'cancelled'], default: 'active' },
  tasks: [taskSchema]
}, { timestamps: true });

module.exports = mongoose.model('OnboardingProcess', onboardingProcessSchema);
