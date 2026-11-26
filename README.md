# TaskFlow - Full-Stack Task Manager

A MERN-style task manager where users register, log in and manage their own tasks, with search, filters, sorting and pagination.

**Live demo:** <frontend-url> (replace)
**API:** <backend-url>/health (replace)

> Note: the backend runs on a free tier and may sleep after inactivity. The first request can take up to a minute.

![Screenshot](docs/screenshot-tasks.png)

## Features

**Core**
- [x] User registration (unique email, bcrypt-hashed password)
- [x] Login / logout with JWT
- [x] Protected routes (API middleware + frontend redirect to login)
- [x] Full CRUD for tasks
- [x] User-owned data (users only see and edit their own tasks)
- [x] Server-side and client-side validation
- [x] Central error handling with proper HTTP status codes
- [x] Responsive UI (mobile-first CSS)
- [x] Environment config with `.env.example`
- [x] README

**Intermediate**
- [x] Pagination (`?page=2&limit=10`, total count returned)
- [x] Search and filters (text search, status, priority)
- [x] Sorting (`?sort=-createdAt`)
- [x] Profile page (update name, change password)
- [x] Loading, empty and error states, toast messages
- [x] Rate limiting and security headers (express-rate-limit, helmet)
- [x] Request logging (morgan)

**Planned**
- [ ] File upload
- [ ] Dashboard with charts
- [ ] Role-based admin panel
- [ ] Automated tests

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | HTML5, CSS3, JavaScript (ES modules), Fetch API |
| Backend | Node.js, Express 4 |
| Database | MongoDB Atlas + Mongoose |
| Auth | jsonwebtoken, bcryptjs |
| Validation | express-validator |
| Security | helmet, cors, express-rate-limit, express-mongo-sanitize |
| Deployment | Render (API), Netlify (frontend), MongoDB Atlas (DB) |

## Folder Structure

```
taskflow-fullstack/
|-- backend/
|   |-- server.js
|   |-- package.json
|   |-- .env.example
|   `-- src/
|       |-- app.js
|       |-- config/db.js
|       |-- models/        (User.js, Task.js)
|       |-- controllers/   (auth.controller.js, task.controller.js)
|       |-- routes/        (index.js, auth.routes.js, task.routes.js)
|       |-- middlewares/   (auth, error, validate)
|       |-- validators/    (auth.validator.js, task.validator.js)
|       `-- utils/         (ApiError, asyncHandler, generateToken)
`-- frontend/
    |-- index.html
    |-- pages/             (login, register, tasks, profile, 404)
    |-- css/style.css
    `-- js/                (config, api, auth, ui, utils, pages/)
```

## Getting Started

**Prerequisites:** Node.js LTS, Git, a free MongoDB Atlas cluster (or local MongoDB).

```bash
# 1. clone
git clone <repo-url>
cd taskflow-fullstack

# 2. backend
cd backend
npm install
cp .env.example .env     # then fill in the values
npm run dev              # http://localhost:5000

# 3. frontend (new terminal)
# Open the frontend folder in VS Code and click "Go Live" (Live Server),
# then open pages/register.html
```

If you use a different frontend address than `http://127.0.0.1:5500`, update `CLIENT_URL` in `backend/.env` to match exactly.

## Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | API port | `5000` |
| `NODE_ENV` | Environment | `development` |
| `MONGO_URI` | MongoDB connection string | `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/taskflow` |
| `JWT_SECRET` | Long random string used to sign tokens | `change_this_to_a_long_random_string` |
| `JWT_EXPIRES_IN` | Token lifetime | `7d` |
| `CLIENT_URL` | Frontend origin allowed by CORS | `http://127.0.0.1:5500` |

The frontend API address is set in `frontend/js/config.js` (`API_URL`).

## API Documentation

Base URL: `/api/v1`. All responses are JSON: `{ success, data, message }`. Errors: `{ success: false, message, errors }`.

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/auth/register` | Public | Create account, returns JWT |
| POST | `/auth/login` | Public | Login, returns JWT |
| GET | `/auth/me` | Private | Current user |
| PUT | `/auth/profile` | Private | Update name |
| PUT | `/auth/change-password` | Private | Change password |
| GET | `/tasks` | Private | List my tasks. Query: `page`, `limit`, `search`, `status`, `priority`, `sort` |
| POST | `/tasks` | Private | Create task |
| GET | `/tasks/:id` | Private (owner) | Task details |
| PUT | `/tasks/:id` | Private (owner) | Update task |
| DELETE | `/tasks/:id` | Private (owner) | Delete task |

Authenticated requests send the header `Authorization: Bearer <token>`.

**Status codes used:** 200, 201, 400 (validation), 401 (bad/missing token or credentials), 403 (not owner), 404, 409 (duplicate email), 429 (rate limit), 500.

## Database Schema

**users:** `name`, `email` (unique), `password` (hashed, hidden by default), `role` (user/admin), `isActive`, timestamps

**tasks:** `title`, `description`, `status` (todo / in-progress / done), `priority` (low / medium / high), `dueDate`, `createdBy` (ref User), timestamps. Indexes: text index on title and description; compound index on `createdBy` and `status`.

Relationship: one user has many tasks.

![Database diagram](docs/db-diagram.png)

## Screenshots

| Login | Tasks | Profile |
|-------|-------|---------|
| ![](docs/screenshot-login.png) | ![](docs/screenshot-tasks.png) | ![](docs/screenshot-profile.png) |

## Testing

Manual test cases (tested with Postman and the browser):

| Test case | Expected | Result |
|-----------|----------|--------|
| Register with an existing email | 409 and error message | Pass |
| Login with wrong password | 401 and error message | Pass |
| Open tasks page without a token | Redirect to login | Pass |
| Edit or delete another user's task | 403 | Pass |
| Submit empty task form | Validation error shown | Pass |
| Create, edit, delete a task, then refresh | Changes persist | Pass |
| Search, filter, sort and paginate | Correct results | Pass |

(Update the Result column after you test each one.)

## Deployment

1. **Database:** MongoDB Atlas (M0 free). Create a database user, allow network access, copy the connection string.
2. **Backend:** Render web service. Root directory `backend`, build `npm install`, start `npm start`. Add all environment variables.
3. **Frontend:** Netlify. Publish the `frontend` folder. Set `API_URL` in `frontend/js/config.js` to the Render URL plus `/api/v1`.
4. Set `CLIENT_URL` on Render to the Netlify URL and redeploy.

## Author

Your Name - [GitHub](https://github.com/your-username) - [LinkedIn](https://linkedin.com/in/your-profile)
