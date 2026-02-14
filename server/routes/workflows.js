const express = require('express');
const WorkflowTemplate = require('../models/WorkflowTemplate');
const { auth, requireRole } = require('../middleware/auth');
const router = express.Router();

// Get all templates
router.get('/', auth, async (req, res) => {
  try {
    const templates = await WorkflowTemplate.find().populate('createdBy', 'name email');
    res.json(templates);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get single template
router.get('/:id', auth, async (req, res) => {
  try {
    const template = await WorkflowTemplate.findById(req.params.id).populate('createdBy', 'name email');
    if (!template) return res.status(404).json({ message: 'Template not found' });
    res.json(template);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create template (admin only)
router.post('/', auth, requireRole('admin'), async (req, res) => {
  try {
    const { name, description, steps } = req.body;
    const template = await WorkflowTemplate.create({
      name, description, steps, createdBy: req.user._id
    });
    res.status(201).json(template);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update template (admin only)
router.put('/:id', auth, requireRole('admin'), async (req, res) => {
  try {
    const template = await WorkflowTemplate.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!template) return res.status(404).json({ message: 'Template not found' });
    res.json(template);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete template (admin only)
router.delete('/:id', auth, requireRole('admin'), async (req, res) => {
  try {
    await WorkflowTemplate.findByIdAndDelete(req.params.id);
    res.json({ message: 'Template deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
