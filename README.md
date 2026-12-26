# TaskFlow – MERN Task Management System

TaskFlow is a full-stack task management application built using the MERN stack. It allows users to securely manage their daily tasks, track progress, and organize work based on priority and status.

## Features

- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Protected dashboard and task APIs.
- Create, view, update, and delete tasks.
- Task status: Pending, In Progress, Completed.
- Task priority: Low, Medium, High.
- Set task due dates.
- Dashboard with task statistics.
- Search tasks by title.
- Filter tasks by status.
- Sort tasks by creation date and due date.
- Responsive user interface.

## Technology Stack

**Frontend**
- React.js
- Vite
- Tailwind CSS
- React Router
- Axios
- Lucide React

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- bcryptjs
- express-validator

## Project Structure

```text
TaskFlow/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── .env.example
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── services/
│   └── package.json
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Prat-ksh-nde/TaskFlow.git
cd TaskFlow
```

### 2. Backend setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/taskflow
JWT_SECRET=your_secret_key
CLIENT_URL=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

### 3. Frontend setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the application at:

http://localhost:5173

## API Endpoints

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| POST | `/api/auth/register` | Register user | No |
| POST | `/api/auth/login` | Login user | No |
| GET | `/api/auth/me` | Get current user | Yes |
| POST | `/api/tasks` | Create task | Yes |
| GET | `/api/tasks` | Get user's tasks | Yes |
| GET | `/api/tasks/stats` | Get dashboard statistics | Yes |
| PUT | `/api/tasks/:id` | Update task | Yes |
| DELETE | `/api/tasks/:id` | Delete task | Yes |

## Authentication and Security

- Passwords are hashed before storing them in MongoDB.
- JWT tokens are used to authenticate users.
- Protected routes prevent unauthorized access.
- Task queries are restricted to the authenticated user.
- Request validation checks incoming data.

## Code0 Development Assistance

Code0 was used as a development assistant during selected implementation activities.

For each activity, document:
- The actual prompt used.
- How Code0 assisted.
- How the generated suggestion was independently reviewed or tested.
- The final outcome.

## Screenshots

Add screenshots of the following application screens:

- Registration page
- Login page
- Dashboard
- Create/Edit Task modal
- Task list with different statuses and priorities

## Testing

Document the actual tests you performed, including:

- Registration and login.
- Invalid input validation.
- Task creation and editing.
- Task deletion.
- Status and priority updates.
- Search, filtering, and sorting.
- Protected API access.

## Limitations

- Authentication uses browser local storage for JWT storage.
- MongoDB must be available for local execution.
- No automated test suite is currently included unless added separately.

## Future Improvements

- Task reminders and notifications.
- Pagination for large task lists.
- Automated backend and frontend tests.
- Deployment with a hosted MongoDB database.

## Author

**Pratik Shinde**

GitHub: https://github.com/Prat-ksh-nde

---

*Built as a MERN stack technical assessment project.*

## Application Screenshots

### Login
![Login](screenshots/login.png)

### Registration
![Register](screenshots/register.png)

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Create/Edit Task
![Task Modal](screenshots/task-modal.png)

### Task List
![Task List](screenshots/task-list.png)