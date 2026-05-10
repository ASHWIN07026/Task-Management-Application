# Task Management Application

A full-stack Task Management Web Application built using Node.js, Express.js, HTML, CSS, and JavaScript. The application allows users to securely create, update, delete, and track tasks with real-time updates and responsive design.

---

## Features

* User Registration & Login
* Authentication & Authorization
* Secure Signed Tokens
* Password Hashing using PBKDF2
* CRUD Operations for Tasks
* Per-user Task Protection
* Real-time Updates using Server-Sent Events (SSE)
* Responsive Desktop & Mobile UI
* Local JSON Database Persistence

---

## Technologies Used

* Node.js
* Express.js
* HTML
* CSS
* JavaScript

---

## Project Structure

```text id="z1x4m5"
Task Manager Project/
│
├── data/
│   └── db.json
│
├── public/
│   ├── index.html
│   ├── app.js
│   └── styles.css
│
├── .env
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
└── server.js
```

---

## Installation

Clone the repository:

```bash id="v6j5xh"
git clone https://github.com/yourusername/task-management-application.git
```

Go to the project folder:

```bash id="w0k2dt"
cd task-management-application
```

Install dependencies:

```bash id="rm6n7w"
npm install
```

---

## Environment Variables

Create a `.env` file in the root folder:

```env id="gwj1x5"
JWT_SECRET=your_secret_key_here
```

---

## Run the Project

```bash id="d3z4pc"
npm start
```

Open:

```text id="vw4ff3"
http://localhost:3000
```

---

## API Endpoints

### Authentication

* `POST /api/auth/register`
* `POST /api/auth/login`

### User

* `GET /api/me`

### Tasks

* `GET /api/tasks`
* `POST /api/tasks`
* `PUT /api/tasks/:id`
* `DELETE /api/tasks/:id`

### Real-time Updates

* `GET /api/tasks/stream`

---

## Expected Outcomes Achieved

* Learned Full-stack Application Structure
* Learned API Integration
* Learned Dynamic Data Handling
* Implemented Secure Authentication Workflow
* Built Responsive Frontend and Backend Integration

---

## Security

Before deploying to production, set a secure token secret:

```bash id="kk99f0"
JWT_SECRET=replace-with-a-long-random-secret
```

Add `.env` to `.gitignore`:

```gitignore id="c5f8r1"
node_modules
.env
data/db.json
```

---

## Author

Ashwin S
