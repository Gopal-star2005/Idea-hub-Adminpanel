# Innovative Hub — Admin Console

A production-grade admin panel for the Innovative Hub platform. Built with React 18, TypeScript, Vite, Framer Motion, and Recharts.

---

## ⚡ Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env` and set your API URL:

```env
VITE_API_URL=https://your-api-host.onrender.com
```

> For local development: `VITE_API_URL=http://localhost:5000`

### 3. Run development server

```bash
npm run dev
```

Visit: [http://localhost:5173](http://localhost:5173)

### 4. Build for production

```bash
npm run build
```

---

## 🔐 Authentication

- Log in with an account that has `role: "admin"` in the database.
- The JWT token is stored in `localStorage` under the key `hub_admin_token`.
- All API calls attach `Authorization: Bearer <token>` automatically.
- If the token is invalid or expired, you are redirected to `/login`.

> **Dev tip:** You can also set `ADMIN_OPEN_MODE=1` on the API server to bypass auth during development.

---

## 📦 Project Structure

```
src/
├── api/           # API client (fetch + token injection)
├── components/
│   └── ui/        # Shared: Toast, Modal, Badge, Skeleton, EmptyState, ConfirmDialog
├── hooks/         # useAuth, useToast
├── layouts/       # AppLayout (sidebar + header + outlet)
├── pages/         # Dashboard, Ideas, Users, Withdrawals, Transactions, Login
├── types/         # TypeScript interfaces (AdminStats, Idea, User, Withdrawal, Transaction)
├── index.css      # Full design system (CSS variables, components, dark/light theme)
└── main.tsx       # React entry point
```

---

## 🎨 Features

| Feature | Details |
|---|---|
| **Dark / Light mode** | Toggle in header, persisted to localStorage |
| **Sidebar** | Collapsible on desktop, slide-over on mobile |
| **KPI Dashboard** | Stats cards, area charts, bar charts (Recharts) |
| **Idea Moderation** | Filter by status, preview modal, approve/reject/reset |
| **User Management** | Search, role filter, pagination, promote/demote admin |
| **Withdrawals** | Full breakdown, approve/reject/mark paid, financial detail modal |
| **Transactions** | Paginated table with buyer → creator flow |
| **Toast Notifications** | Success / error / warning / info |
| **Loading Skeletons** | Shimmer placeholders during data fetches |
| **Empty States** | Contextual messages when lists are empty |
| **Confirm Dialogs** | Prevents accidental destructive actions |
| **Framer Motion** | Page transitions, list stagger, modal animations |

---

## 🌐 API Endpoints Used

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/auth/login` | POST | Admin login |
| `/api/auth/me` | GET | Verify session on load |
| `/api/admin/stats` | GET | Dashboard KPIs |
| `/api/admin/ideas` | GET | List ideas with status filter |
| `/api/admin/ideas/:id/status` | PATCH | Approve / reject / reset idea |
| `/api/admin/users` | GET | List users with search + pagination |
| `/api/admin/users/:id/role` | PATCH | Toggle admin / user role |
| `/api/admin/withdrawals` | GET | List all withdrawal requests |
| `/api/admin/withdrawals/:id/approve` | POST | Approve withdrawal |
| `/api/admin/withdrawals/:id/reject` | POST | Reject withdrawal |
| `/api/admin/withdrawals/:id/paid` | POST | Mark withdrawal as paid |
| `/api/admin/transactions` | GET | Paginated transaction ledger |

---

## 🚀 Deployment (Vercel)

1. Push to GitHub
2. Import the repo in Vercel
3. Set `VITE_API_URL` as an environment variable in project settings
4. Deploy — Vercel auto-detects Vite

---

## 🔧 Environment Variables

| Variable | Required | Description |
|---|---|---|
| `VITE_API_URL` | ✅ | Base URL of the Express API (no trailing slash) |
