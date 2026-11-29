# mern-first

A MERN learning app: user authentication with **M**ongoDB (Atlas), **E**xpress, **R**eact and **N**ode.js.

## Features

- Register, log in and log out
- Protected dashboard (only for logged-in users)
- Forgot password and reset password by email
- Login stored as a JWT (a signed token) in an httpOnly cookie, which page JavaScript cannot read
- Passwords stored as bcrypt hashes, never as plain text

## Tech stack

| Part | Tools |
|---|---|
| Frontend | React, React Router, Axios, Vite, oxlint |
| Backend | Node.js, Express 5, Mongoose, JSON Web Token, bcryptjs, Nodemailer |
| Database | MongoDB Atlas |

## Getting started

### What you need

- Node.js 20.19+ or 22.12+
- A free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster, with:
  - a database user (under **Database Access**)
  - your IP address on the access list (under **Network Access**)

### 1. Install dependencies

From the project root:

```bash
cd backend && npm install
cd ../frontend && npm install
```

### 2. Create the backend settings file

From the project root:

```bash
cp backend/.env.example backend/.env
```

Then edit `backend/.env`:

| Variable | What to put |
|---|---|
| `PORT` | `5001` (the frontend proxy expects this) |
| `MONGODB_URI` | Your Atlas connection string, with your database username and password |
| `JWT_SECRET` | A long random value (command below) |
| `CLIENT_URL` | `http://localhost:5173` |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` | Optional. Only needed to send real emails |

Generate a `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Never commit `.env`: it contains your secrets.

### 3. Run the app

Use two terminals, both starting in the project root.

```bash
# Terminal 1: backend
cd backend && npm run dev
```

```bash
# Terminal 2: frontend
cd frontend && npm run dev
```

Wait for `MongoDB connected` in the backend terminal, then open http://localhost:5173.

## How it works

```
Browser -> Vite (5173) --/api--> Express (5001) -> MongoDB Atlas
```

During development, Vite forwards any request starting with `/api` to the backend, so the browser only talks to one address.

## API

All routes start with `/api/auth`.

| Method | Route | Purpose |
|---|---|---|
| POST | `/register` | Create an account (`name`, `email`, `password` of 6+ characters) |
| POST | `/login` | Log in (`email`, `password`) |
| POST | `/logout` | Log out |
| GET | `/me` | Get the logged-in user |
| POST | `/forgot-password` | Request a reset link (`email`) |
| POST | `/reset-password/:token` | Set a new `password` |

Reset links expire after 15 minutes and work once. If `SMTP_HOST` is empty, the email is printed in the backend terminal instead of being sent.

## Project structure

```
backend/src/
  server.js        app setup and database connection
  routes/          URL to function mapping
  controllers/     the logic for each route
  middleware/      checks that run before a route (login check)
  models/          database schema
  utils/           helpers (email)
frontend/src/
  api/             Axios setup
  context/         logged-in user state
  components/      reusable pieces (protected route)
  pages/           Login, Register, Dashboard, Forgot and Reset password
```

## Troubleshooting

| Problem | Fix |
|---|---|
| `502 Bad Gateway` in the browser | The backend is not running. Check its terminal |
| "IP that isn't whitelisted" | Add your current IP in Atlas under **Network Access** |
| `bad auth : authentication failed` | Check the database username and password in `MONGODB_URI` |
| `EADDRINUSE` | Port 5001 is already in use. Stop the other process |

## Roadmap

- [ ] Rate limiting on login and forgot password
- [ ] Input validation
- [ ] Email verification
- [ ] Profile editing and change password
- [ ] Refresh tokens and user roles
- [ ] Tests and deployment
