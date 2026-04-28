# Library Management System — Backend API

A Node.js/Express REST API for managing a library's users, products (books & movies), and memberships. Built with a structured MVC architecture, JWT authentication, MongoDB/Mongoose, and auto-documented via Swagger UI.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js |
| Framework | Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT (JSON Web Tokens) |
| Validation | Custom middleware |
| Docs | Swagger UI (`/api-docs`) |

---

## Project Structure

```
├── server.js                    # Server entry point
├── app.js                       # Express application setup & route registration
├── config/
│   ├── index.js                 # Centralised environment config
│   └── database.js              # MongoDB connection
├── controllers/
│   ├── userController.js        # Auth + user management
│   ├── productController.js     # Product (book/movie) CRUD & search
│   ├── membershipController.js  # Membership CRUD
|
├── middleware/
│   ├── auth.js                  # protect() + restrictTo() JWT guards
│   ├── validators.js            # Request validation middleware
│   └── errorHandler.js         # Global error handler
├── models/
│   ├── counter.js               # Auto-increment integer ID helper
│   ├── user.js                  # User schema
│   ├── product.js               # Product schema (books & movies)
│   ├── membership.js            # Membership schema
│   └── issue.js                 # Issue / Borrowing schema
├── routes/
│   ├── userRoutes.js            # /api/users
│   ├── productRouter.js         # /api/products
│   ├── membershipRouter.js      # /api/memberships
│   └── issueRouter.js           # /api/issues
├── swagger/
│   ├── swagger.js               # Swagger UI setup
│   └── definitions.js           # Shared schema definitions
├── utils/                       # Utility functions
├── tests/                       # Unit and integration tests
├── .env.example                 # Environment variable template
├── package.json
└── README.md
```

---

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment variables
```bash
cp .env.example .env
```

Edit `.env` and fill in:

```env
PORT=3000
NODE_ENV=development
DB_URI=mongodb://localhost:27017/library-management
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=90d
```

### 3. Start the server
```bash
npm start
```

### 4. Development mode (with auto-restart)
```bash
npm run dev
```

---

## Interactive API Docs

Swagger UI is available once the server is running:

```
http://localhost:3000/api-docs
```

---

## Modules & Roles

| Module | Access |
|---|---|
| Auth (signup / login) | Public |
| User profile | Any authenticated user |
| User management (list / update) | Admin only |
| Product — read & search | Any authenticated user |
| Product — create / update / delete | Admin only |
| Memberships — all operations | Admin only |
| Issues (Borrowing) — all operations | Admin only |

> **First user to register automatically becomes admin.** All subsequent signups are assigned the `user` role.

---

## Authentication

All protected endpoints require a Bearer token in the `Authorization` header:

```
Authorization: Bearer <your-jwt-token>
```

Tokens are returned on signup and login.

---

## Testing

```bash
npm test
```

---

## API Summary

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/users/signup` | Public | Register a new user |
| POST | `/api/users/login` | Public | Login with userId + password |
| GET | `/api/users/profile` | Auth | Get own profile |
| GET | `/api/users` | Admin | List all users |
| GET | `/api/users/:userId` | Admin | Get user by integer userId |
| PATCH | `/api/users/:userId` | Admin | Update user role / isActive |
| GET | `/api/products` | Auth | List / search products |
| GET | `/api/products/:productId` | Auth | Get product by integer productId |
| POST | `/api/products` | Admin | Create a book or movie |
| PATCH | `/api/products/:productId` | Admin | Update a product |
| DELETE | `/api/products/:productId` | Admin | Delete a product |
| GET | `/api/memberships` | Admin | List memberships (filterable) |
| GET | `/api/memberships/:membershipId` | Admin | Get membership by integer ID |
| POST | `/api/memberships` | Admin | Create a membership |
| PATCH | `/api/memberships/:membershipId` | Admin | Update a membership |
| DELETE | `/api/memberships/:membershipId` | Admin | Delete a membership |
| POST | `/api/issues` | Admin | Create an issue request (Pending) |
| GET | `/api/issues` | Admin | List all issues (filterable) |
| GET | `/api/issues/overdue` | Admin | List all overdue issues |
| GET | `/api/issues/:issueId` | Admin | Get issue details |
| PATCH | `/api/issues/:issueId/approve` | Admin | Approve issue (Pending -> Active) |
| PATCH | `/api/issues/:issueId/reject` | Admin | Reject issue (Pending -> Rejected) |
| PATCH | `/api/issues/:issueId/return` | Admin | Return item (Active -> Returned) |
| PATCH | `/api/issues/:issueId/fine-paid` | Admin | Mark fine as paid |
