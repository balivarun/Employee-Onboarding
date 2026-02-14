require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const WorkflowTemplate = require('./models/WorkflowTemplate');
const OnboardingProcess = require('./models/OnboardingProcess');
const Notification = require('./models/Notification');

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  // Clear existing data
  await User.deleteMany({});
  await WorkflowTemplate.deleteMany({});
  await OnboardingProcess.deleteMany({});
  await Notification.deleteMany({});
  console.log('Cleared existing data');

  // Create users
  const admin = await User.create({
    name: 'Alice Admin',
    email: 'admin@example.com',
    password: 'password123',
    role: 'admin'
  });

  const manager = await User.create({
    name: 'Bob Manager',
    email: 'manager@example.com',
    password: 'password123',
    role: 'manager'
  });

  const employee = await User.create({
    name: 'Charlie Employee',
    email: 'employee@example.com',
    password: 'password123',
    role: 'employee'
  });

  console.log('Created users');

  // Create workflow template
  const template = await WorkflowTemplate.create({
    name: 'New Developer Onboarding',
    description: 'Standard onboarding workflow for new software developers joining the team',
    createdBy: admin._id,
    steps: [
      { title: 'Complete HR paperwork', description: 'Fill out tax forms, NDA, and employment agreement', responsibleRole: 'employee', order: 1 },
      { title: 'Set up workstation', description: 'Configure laptop, install required software and dev tools', responsibleRole: 'admin', order: 2 },
      { title: 'Grant system access', description: 'Provide access to GitHub, Slack, Jira, and internal tools', responsibleRole: 'admin', order: 3 },
      { title: 'Team introduction meeting', description: 'Schedule and conduct meet-and-greet with team members', responsibleRole: 'manager', order: 4 },
      { title: 'Code review training', description: 'Walk through codebase, coding standards, and review process', responsibleRole: 'manager', order: 5 }
    ]
  });

  console.log('Created workflow template');

  // Create an onboarding process from the template
  const onboarding = await OnboardingProcess.create({
    employee: employee._id,
    template: template._id,
    assignedBy: manager._id,
    status: 'active',
    tasks: [
      { title: 'Complete HR paperwork', description: 'Fill out tax forms, NDA, and employment agreement', assignee: employee._id, responsibleRole: 'employee', order: 1, status: 'completed', completedAt: new Date() },
      { title: 'Set up workstation', description: 'Configure laptop, install required software and dev tools', assignee: admin._id, responsibleRole: 'admin', order: 2, status: 'in-progress' },
      { title: 'Grant system access', description: 'Provide access to GitHub, Slack, Jira, and internal tools', assignee: admin._id, responsibleRole: 'admin', order: 3, status: 'pending' },
      { title: 'Team introduction meeting', description: 'Schedule and conduct meet-and-greet with team members', assignee: manager._id, responsibleRole: 'manager', order: 4, status: 'pending' },
      { title: 'Code review training', description: 'Walk through codebase, coding standards, and review process', assignee: manager._id, responsibleRole: 'manager', order: 5, status: 'pending' }
    ]
  });

  // Create some notifications
  await Notification.insertMany([
    { user: employee._id, message: 'You have been assigned onboarding tasks for New Developer Onboarding', type: 'task_assigned', relatedProcess: onboarding._id },
    { user: admin._id, message: 'You have been assigned onboarding tasks for Charlie Employee', type: 'task_assigned', relatedProcess: onboarding._id },
    { user: manager._id, message: 'You have been assigned onboarding tasks for Charlie Employee', type: 'task_assigned', relatedProcess: onboarding._id },
    { user: employee._id, message: 'Task "Complete HR paperwork" has been marked as completed', type: 'task_updated', read: true, relatedProcess: onboarding._id }
  ]);

  console.log('Created onboarding process and notifications');
  console.log('\n--- Seed Complete ---');
  console.log('Login credentials:');
  console.log('  Admin:    admin@example.com    / password123');
  console.log('  Manager:  manager@example.com  / password123');
  console.log('  Employee: employee@example.com / password123');

  await mongoose.disconnect();
}

seed().catch(err => { console.error(err); process.exit(1); });
