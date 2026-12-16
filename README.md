# Taskdesk: Personal To-Do App

A multi-user task manager built for the **Getfly Technologies internship assignment**. Each person registers, signs in to their own account and manages a private list of tasks. No one else can see, edit, complete or delete those tasks.

## Key features

- **Accounts**: register, log in, log out. Passwords are hashed with bcrypt and sessions use JWT.
- **Tasks**: create, view, edit, delete, mark complete and reopen.
- **Task details**: title, description, priority (low / medium / high) and due date and time.
- **Overview**: counts and filters for pending, upcoming, overdue and completed tasks. Search by title or description, filter by priority, and sort by due date, priority or newest.
- **Profile**: view and update name, email, phone and bio, and change password (current password required).

## Technologies

| Layer | Stack |
|-------|-------|
| Frontend | React 18, React Router, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB with Mongoose |
| Security | bcryptjs, jsonwebtoken, helmet, CORS, rate limiting on auth routes |

## Project structure

```
todo-app/
├── server/                 # Express API
│   └── src/
│       ├── server.js       # app setup, DB connection, error handler
│       ├── models/         # User.js, Task.js
│       ├── middleware/     # auth.js (JWT verification)
│       └── routes/         # auth.js, profile.js, tasks.js
└── client/                 # React app
    └── src/
        ├── api.js          # fetch wrapper that attaches the JWT
        ├── AuthContext.jsx # login state shared across the app
        ├── pages/          # Login, Register, Dashboard, Profile
        └── components/     # TaskForm, TaskItem
```

## Setup

**Prerequisites:** Node.js 18+ and a MongoDB instance (local, or a free MongoDB Atlas cluster).

### 1. Backend

```bash
cd server
npm install
cp .env.example .env     # then edit .env
npm run dev              # starts on http://localhost:5000
```

### 2. Frontend

```bash
cd client
npm install
npm run dev              # starts on http://localhost:5173
```

Open http://localhost:5173, create an account and start adding tasks. In development, Vite proxies `/api` requests to the backend, so no frontend configuration is needed.

## Environment variables

**server/.env** (see `server/.env.example`)

| Variable | Description |
|----------|-------------|
| `PORT` | API port (default `5000`) |
| `MONGO_URI` | MongoDB connection string, e.g. `mongodb://127.0.0.1:27017/personal-todo` |
| `JWT_SECRET` | Long random string used to sign tokens. Keep it secret. |
| `JWT_EXPIRES_IN` | Token lifetime (default `7d`) |
| `CLIENT_ORIGIN` | Allowed frontend origin(s) for CORS, comma-separated |

**client/.env** (optional, see `client/.env.example`)

| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | API base URL for production builds, e.g. `https://api.example.com/api` |

`.env` files are git-ignored. Only the `.env.example` templates are committed, and they contain no real secrets.

## How accounts and private tasks work

1. **Authentication.** `POST /api/auth/register` and `/login` return a JWT. The frontend stores it and sends `Authorization: Bearer <token>` with every request. Logging out discards the token.
2. **Identity comes from the token, never from the request body.** The `auth` middleware verifies the token, loads the user and sets `req.user`.
3. **Ownership is enforced in the database query.** Each `Task` has a required `owner` field. Every task operation (list, stats, read, update, complete, delete) filters by `{ owner: req.user._id }`:
   - Creating a task always sets `owner` from `req.user`. A client-supplied `owner` is ignored.
   - Updates only accept a whitelist of fields (`title`, `description`, `priority`, `dueDate`), so `owner` cannot be reassigned.
   - If a task ID belongs to another user, the API responds `404 Task not found`, the same as for an ID that does not exist. It does not reveal that the task exists.
4. There is no admin role, no sharing and no assignment of tasks to other users.

## API reference

All `/api/tasks` and `/api/profile` routes require a valid token.

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Log in |
| GET | `/api/auth/me` | Current user (restore session) |
| GET / PUT | `/api/profile` | View / update profile |
| PUT | `/api/profile/password` | Change password |
| GET | `/api/tasks?status=&priority=&q=&sort=` | List own tasks. `status`: pending, completed, overdue, upcoming. `sort`: due, priority, newest |
| GET | `/api/tasks/stats` | Counts for the overview cards |
| POST | `/api/tasks` | Create task |
| GET / PUT / DELETE | `/api/tasks/:id` | Read / edit / delete own task |
| PATCH | `/api/tasks/:id/complete` | Body `{ "completed": true \| false }`: complete or reopen |

**Definitions:** *pending* = not completed. *overdue* = pending with a due date in the past. *upcoming* = pending with a due date in the future.

## Testing the privacy rule manually

1. Register two users, A and B, and create a task as A.
2. Copy the task's ID from A's `GET /api/tasks` response.
3. Using B's token, call `GET`, `PUT`, `PATCH .../complete` and `DELETE` on `/api/tasks/<A's task id>`.
4. Every call returns `404`, and A's task is unchanged.

## Screenshots

Add your screenshots to a `screenshots/` folder and reference them here:

```
![Login](screenshots/login.png)
![Dashboard](screenshots/dashboard.png)
![Task form](screenshots/task-form.png)
![Profile](screenshots/profile.png)
```

## Possible improvements

Refresh tokens or httpOnly cookies, email verification and password reset, pagination for very large lists, and automated API tests.
