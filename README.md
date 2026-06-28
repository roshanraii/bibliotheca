# 📚 Bibliotheca — Library Management System

A full-stack library management system built with **Node.js + Express**, **MySQL**, **React + TypeScript**, and **Tailwind CSS**.

---

## Features

- 🔐 **Auth** — JWT-based login/register, role-based (admin / member)
- 📖 **Book Catalog** — Search, filter by genre, pagination
- 🔄 **Borrow / Return** — 14-day loan period, copy tracking
- 📊 **Admin Dashboard** — Stats, all borrows table, add books
- ⏰ **Overdue detection** — Automatic status updates
- 🌐 **Vite proxy** — No CORS issues in dev

---

## Tech Stack

| Layer    | Stack                              |
| -------- | ---------------------------------- |
| Backend  | Node.js, Express, MySQL2, JWT, bcrypt |
| Frontend | React 18, TypeScript, Vite, Tailwind CSS |
| DB       | MySQL 8 (auto-initialized on first run) |
| State    | TanStack Query (React Query) v5    |

---

## Quick Start

### Prerequisites
- Node.js 18+
- MySQL 8 running locally

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MySQL credentials
npm run dev
```

Server starts at `http://localhost:5000`. The database and tables are created automatically on first run, with a seeded admin user and 6 sample books.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

App runs at `http://localhost:5173`. API calls are proxied to `:5000` via Vite.

---

## Default Credentials

| Role   | Email                | Password  |
| ------ | -------------------- | --------- |
| Admin  | admin@library.com    | Admin@123 |
| Member | Register any account | —         |

---

## API Endpoints

### Auth
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/register` | Register member |
| POST | `/api/auth/login` | Login |
| GET  | `/api/auth/me` | Current user |

### Books
| Method | Path | Description |
|--------|------|-------------|
| GET    | `/api/books` | List with search/genre/page |
| GET    | `/api/books/genres` | Distinct genres |
| GET    | `/api/books/:id` | Book detail |
| POST   | `/api/books` | Add book (admin) |
| PUT    | `/api/books/:id` | Update book (admin) |
| DELETE | `/api/books/:id` | Delete book (admin) |

### Borrows
| Method | Path | Description |
|--------|------|-------------|
| POST   | `/api/books/:id/borrow` | Borrow a book |
| PATCH  | `/api/borrows/:id/return` | Return a book |
| GET    | `/api/my-borrows` | User's borrow history |
| GET    | `/api/admin/borrows` | All borrows (admin) |
| GET    | `/api/admin/stats` | Dashboard stats (admin) |

---

## Project Structure

```
library-app/
├── backend/
│   ├── src/
│   │   ├── config/db.js        # MySQL pool + DB init
│   │   ├── controllers/        # authController, bookController, borrowController
│   │   ├── middleware/auth.js  # JWT middleware
│   │   ├── routes/             # auth, books, borrows
│   │   └── index.js            # Express entry point
│   └── .env.example
└── frontend/
    └── src/
        ├── components/         # Navbar, BookCard, ProtectedRoute
        ├── hooks/useAuth.tsx   # Auth context
        ├── lib/api.ts          # Axios instance
        ├── pages/              # Login, Register, Books, Detail, Borrows, Admin
        └── types/index.ts      # TypeScript interfaces
```
