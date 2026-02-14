# Employee Onboarding Task Tracker

A full-stack application to define and track onboarding tasks for new employees.

## Features

- **Workflow Templates** — Admin creates reusable onboarding step templates with assigned roles
- **Task Assignment** — Assign onboarding tasks to new hires, managers, and admins
- **Progress Tracking** — Visual progress bars and status tracking for each onboarding process
- **In-app Notifications** — Real-time notification badge with task assignment and status updates

## Tech Stack

- **Frontend:** React.js (Vite), React Router
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose

## Getting Started

### Prerequisites

- Node.js (v18+)
- MongoDB running locally on port 27017

### Installation

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### Seed the Database

```bash
cd server
npm run seed
```

This creates sample users and an example onboarding template.

### Run the App

```bash
# Terminal 1 — Start the server
cd server
npm run dev

# Terminal 2 — Start the client
cd client
npm run dev
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

### Demo Credentials

| Role     | Email                  | Password    |
|----------|------------------------|-------------|
| Admin    | admin@example.com      | password123 |
| Manager  | manager@example.com    | password123 |
| Employee | employee@example.com   | password123 |

## Project Structure

```
├── server/
│   ├── config/db.js          # MongoDB connection
│   ├── middleware/auth.js     # JWT auth & role middleware
│   ├── models/
│   │   ├── User.js            # User model (admin/manager/employee)
│   │   ├── WorkflowTemplate.js# Workflow template with steps
│   │   ├── OnboardingProcess.js# Onboarding instance with tasks
│   │   └── Notification.js    # In-app notifications
│   ├── routes/
│   │   ├── auth.js            # Register, login, user list
│   │   ├── workflows.js       # CRUD for workflow templates
│   │   ├── onboarding.js      # Create/manage onboarding processes
│   │   └── notifications.js   # Notification management
│   ├── seed.js                # Database seed script
│   └── index.js               # Express server entry
├── client/
│   ├── src/
│   │   ├── context/AuthContext.jsx  # Auth state management
│   │   ├── components/Navbar.jsx    # Navigation with notification badge
│   │   ├── pages/
│   │   │   ├── Login.jsx            # Login page
│   │   │   ├── Register.jsx         # Registration page
│   │   │   ├── Dashboard.jsx        # Main dashboard with stats
│   │   │   ├── WorkflowTemplates.jsx# View all templates
│   │   │   ├── CreateWorkflow.jsx   # Build new template
│   │   │   ├── CreateOnboarding.jsx # Start onboarding from template
│   │   │   ├── OnboardingDetail.jsx # Task progress & status updates
│   │   │   └── Notifications.jsx    # Notification center
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── index.html
└── README.md
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Get current user |
| GET | /api/auth/users | List all users |
| GET | /api/workflows | List templates |
| POST | /api/workflows | Create template (admin) |
| PUT | /api/workflows/:id | Update template (admin) |
| DELETE | /api/workflows/:id | Delete template (admin) |
| GET | /api/onboarding | List onboarding processes |
| POST | /api/onboarding | Create from template |
| GET | /api/onboarding/:id | Get process details |
| PATCH | /api/onboarding/:processId/tasks/:taskId | Update task status |
| GET | /api/notifications | Get notifications |
| PATCH | /api/notifications/:id/read | Mark as read |
| PATCH | /api/notifications/read-all | Mark all as read |
