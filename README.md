# 📚 Library Management System

A comprehensive Library Management System built with the MERN stack (MongoDB, Express, React, Node.js). This application allows for efficient tracking of books, movies, memberships, and borrowing transactions.

---

## ✨ Features

### 🔐 Authentication & Authorization
- **JWT-Based Auth**: Secure login and registration using JSON Web Tokens.
- **Role-Based Access Control**:
  - **Admin**: Full access to manage products, memberships, and transactions.
  - **User**: Search products and view their own profile.
- **Auto-Admin**: The very first default user at time of starting backend server is automatically granted Admin privileges. You can login with User ID: 1 and password: password123

### 📦 Product Management
- **Books & Movies**: Unified system to manage both types of media.
- **Search & Filter**: Search by name, author/director, or category. Filter by availability and type.
- **Inventory Tracking**: Manage procurement dates, costs, and current status (`Available`, `Issued`, `Lost`).

### 👥 Membership Management
- **Member Profiles**: Detailed tracking of member contact info, address, and Aadhar details.
- **Validity Tracking**: Automatic start and end date management for memberships.
- **Fine Management**: Track outstanding fines directly on the member profile.

### 🔄 Transaction (Issue) Module
- **Issue Requests**: Streamlined process for members to request items.
- **Approval Workflow**: Admin-controlled approval for issuing products.
- **Automatic Fine Calculation**: Fines are automatically calculated based on due dates when items are returned.
- **Overdue Tracking**: Easy identification of overdue items and pending fines.

---

## 🛠️ Tech Stack

### Backend
- **Node.js & Express**: High-performance server environment.
- **MongoDB & Mongoose**: Flexible NoSQL database with schema validation.
- **JWT**: Secure stateless authentication.
- **Swagger/OpenAPI**: Interactive API documentation.

### Frontend
- **React 19**: Modern UI library with the latest features.
- **Vite**: Ultra-fast build tool and development server.
- **Tailwind CSS 4**: Utility-first styling for a premium look.
- **Shadcn UI**: High-quality, accessible UI components.
- **TanStack Query**: Powerful data fetching and state management.
- **Sonner**: Sleek toast notifications.

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (Local or Atlas)
- npm or yarn

### 1. Clone the Repository
```bash
git clone <repository-url>
cd library-management
```

### 2. Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend-api
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file from the example:
   ```bash
   cp .env.example .env
   ```
4. Configure your environment variables in `.env`:
   ```env
   PORT=3000
   DB_URI=mongodb://localhost:27017/library_db
   JWT_SECRET=your_secret_key
   JWT_EXPIRES_IN=90d
   ```
5. Start the development server:
   ```bash
   npm run dev
   ```

### 3. Frontend Setup
1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file:
   ```bash
   touch .env
   ```
4. Add the API URL to `.env`:
   ```env
   VITE_API_URL=http://localhost:3000/api
   ```
5. Start the development server:
   ```bash
   npm run dev
   ```

---

## 📖 API Documentation

Once the backend is running, you can access the interactive Swagger documentation at:
`http://localhost:3000/api-docs`

Detailed manual documentation is also available in `backend-api/API_DOCUMENTATION.md`.

---

## 📂 Project Structure

```text
library-management/
├── backend-api/          # Express API, Models, Controllers, Routes
│   ├── config/           # Database & App configuration
│   ├── models/           # Mongoose schemas
│   ├── routes/           # API endpoints
│   └── tests/            # Unit & Integration tests
└── frontend/             # React Application (Vite)
    ├── src/
    │   ├── components/   # Reusable UI components
    │   ├── hooks/        # Custom React hooks & TanStack queries
    │   ├── pages/        # Application views
    │   └── lib/          # Utilities & API client
```

---

## 📜 Scripts

### Backend (`/backend-api`)
- `npm start`: Run in production mode.
- `npm run dev`: Run with nodemon for development.
- `npm test`: Run the test suite.

### Frontend (`/frontend`)
- `npm run dev`: Start the Vite dev server.
- `npm run build`: Build for production.
- `npm run lint`: Run ESLint.
