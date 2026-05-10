# Task Management Application

A full-stack task management web app for creating, updating, deleting, and tracking tasks.

## Features

- User registration and login
- Signed session tokens
- Password hashing with PBKDF2
- Task CRUD operations
- Per-user task authorization
- Real-time task refresh with Server-Sent Events
- Responsive desktop and mobile UI
- Local JSON persistence in `data/db.json`

## Run

```bash
npm start
```

Open `http://localhost:3000`.

No external packages are required.

## API

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/me`
- `GET /api/tasks`
- `POST /api/tasks`
- `PUT /api/tasks/:id`
- `DELETE /api/tasks/:id`
- `GET /api/tasks/stream`

Set a production token secret before deploying:

```bash
TOKEN_SECRET="replace-with-a-long-random-secret" npm start
```
