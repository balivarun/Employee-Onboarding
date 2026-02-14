const express = require('express');
const OnboardingProcess = require('../models/OnboardingProcess');
const WorkflowTemplate = require('../models/WorkflowTemplate');
const Notification = require('../models/Notification');
const User = require('../models/User');
const { auth, requireRole } = require('../middleware/auth');
const router = express.Router();

// Create onboarding process from template
router.post('/', auth, requireRole('admin', 'manager'), async (req, res) => {
  try {
    const { templateId, employeeId, assignments } = req.body;
    // assignments: { [stepOrder]: userId } — maps each step to an assignee

    const template = await WorkflowTemplate.findById(templateId);
    if (!template) return res.status(404).json({ message: 'Template not found' });

    const employee = await User.findById(employeeId);
    if (!employee) return res.status(404).json({ message: 'Employee not found' });

    const tasks = template.steps.map(step => ({
      title: step.title,
      description: step.description,
      responsibleRole: step.responsibleRole,
      order: step.order,
      assignee: (assignments && assignments[step.order]) || employeeId,
      status: 'pending'
    }));

    const process = await OnboardingProcess.create({
      employee: employeeId,
      template: templateId,
      assignedBy: req.user._id,
      tasks
    });

    // Send notifications to all unique assignees
    const assigneeIds = [...new Set(tasks.map(t => t.assignee.toString()))];
    const notifications = assigneeIds.map(uid => ({
      user: uid,
      message: `You have been assigned onboarding tasks for ${employee.name}`,
      type: 'task_assigned',
      relatedProcess: process._id
    }));
    await Notification.insertMany(notifications);

    const populated = await OnboardingProcess.findById(process._id)
      .populate('employee', 'name email')
      .populate('assignedBy', 'name email')
      .populate('tasks.assignee', 'name email')
      .populate('template', 'name');

    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all onboarding processes
router.get('/', auth, async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'employee') {
      query = { $or: [{ employee: req.user._id }, { 'tasks.assignee': req.user._id }] };
    }
    const processes = await OnboardingProcess.find(query)
      .populate('employee', 'name email')
      .populate('assignedBy', 'name email')
      .populate('template', 'name')
      .populate('tasks.assignee', 'name email')
      .sort({ createdAt: -1 });
    res.json(processes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get single onboarding process
router.get('/:id', auth, async (req, res) => {
  try {
    const process = await OnboardingProcess.findById(req.params.id)
      .populate('employee', 'name email')
      .populate('assignedBy', 'name email')
      .populate('template', 'name')
      .populate('tasks.assignee', 'name email');
    if (!process) return res.status(404).json({ message: 'Process not found' });
    res.json(process);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update task status
router.patch('/:processId/tasks/:taskId', auth, async (req, res) => {
  try {
    const { status } = req.body;
    const process = await OnboardingProcess.findById(req.params.processId);
    if (!process) return res.status(404).json({ message: 'Process not found' });

    const task = process.tasks.id(req.params.taskId);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    task.status = status;
    if (status === 'completed') task.completedAt = new Date();

    // Check if all tasks completed
    const allDone = process.tasks.every(t => t.status === 'completed');
    if (allDone) process.status = 'completed';

    await process.save();

    // Notify about status change
    await Notification.create({
      user: process.employee,
      message: `Task "${task.title}" has been marked as ${status}`,
      type: 'task_updated',
      relatedProcess: process._id,
      relatedTaskId: task._id
    });

    const populated = await OnboardingProcess.findById(process._id)
      .populate('employee', 'name email')
      .populate('assignedBy', 'name email')
      .populate('template', 'name')
      .populate('tasks.assignee', 'name email');

    res.json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
