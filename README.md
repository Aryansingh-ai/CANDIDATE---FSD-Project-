# Candidate Shortlisting System

Full-stack MERN application for managing employees, authentication, AI recommendations, and analytics.

## Overview

This project includes:

- A React + Vite frontend for employee management, authentication, AI recommendations, and analytics.
- A Node.js + Express backend with MongoDB/Mongoose.
- JWT authentication with bcrypt password hashing.
- OpenRouter-powered AI recommendation endpoints.
- A dark, responsive recruiter dashboard UI.

## Core Features

- User signup, login, logout, and protected routes.
- JWT-based auth with password hashing.
- Add, view, update, and delete employees.
- Search and filter employees by name, department, skills, and experience.
- AI recommendation output for promotion, training, feedback, and ranking.
- Analytics dashboard with charts.
- Responsive UI for desktop, tablet, and mobile.

## Tech Stack

- Frontend: React, Vite, React Router, Framer Motion, Recharts
- Backend: Node.js, Express
- Database: MongoDB with Mongoose
- Auth: JWT, bcryptjs
- AI: OpenRouter API

## Project Structure

```text
.
├── client
│   ├── src
│   └── package.json
├── server
│   ├── src
│   ├── .env.example
│   └── package.json
└── README.md
```

## Environment Variables

Create `server/.env` from `server/.env.example` and set:

```env
MONGODB_URI=your-mongodb-connection-string
OPENROUTER_API_KEY=your-openrouter-api-key
PORT=5000
JWT_SECRET=your-long-random-secret
```

## Installation and Run

### Backend

```bash
cd server
npm install
cp .env.example .env
npm run dev
```

### Frontend

```bash
cd client
npm install
npm run dev
```

The backend runs on `http://localhost:5000` and the frontend runs on `http://localhost:5173`.

## API Endpoints

### Auth

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `GET /api/auth/me`

### Employees

- `POST /api/employees`
- `GET /api/employees`
- `GET /api/employees/search`
- `PUT /api/employees/:id`
- `DELETE /api/employees/:id`

### AI

- `POST /api/ai/recommend`
- `POST /api/ai/shortlist`
- `POST /api/ai/questions`

## MongoDB Data Model

The backend uses Mongoose models for:

- `User` collection for authentication users
- `Candidate` collection for employee records

If your MongoDB URI does not include a database name, MongoDB will fall back to the default database. Use a named database in `MONGODB_URI` if you want data stored in a specific database.

## Notes

- Do not commit `.env` files.
- The app expects the same `JWT_SECRET` for signing and verifying tokens.
- If you change the JWT secret, previously issued tokens become invalid.
- Duplicate employee emails are prevented by validation.

## Scripts

### Client

- `npm run dev` - start Vite development server
- `npm run build` - build production bundle
- `npm run preview` - preview production build

### Server

- `npm run dev` - start backend with nodemon
- `npm start` - start backend with Node.js

## GitHub Push

If this repository is not initialized yet, run:

```bash
git init
git add .
git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/Aryansingh-ai/CANDIDATE---FSD-Project-.git
git push -u origin main
```

If the remote already exists, use:

```bash
git branch -M main
git push -u origin main
```
