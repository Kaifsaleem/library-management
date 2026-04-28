# Library Management System — API Documentation

## Base URL

```
http://localhost:3000/api
```

## Authentication

The API uses JWT (JSON Web Tokens). Include the token in every protected request:

```
Authorization: Bearer <your-jwt-token>
```

Tokens are returned on both **signup** and **login**.

---

## Roles

| Role | Assigned | Permissions |
|---|---|---|
| `admin` | First registered user automatically | Full access to all modules |
| `user` | All subsequent signups | Read-only access to products; own profile |

---

## 1. Authentication

### 1.1 Register a New User

```
POST /users/signup
```

> Only `name` and `password` are required. The very first user ever registered becomes `admin`. All others become `user`.

**Request Body:**

```json
{
  "name": "John Doe",
  "password": "password123"
}
```

**Response (201 Created):**

```json
{
  "status": "success",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "data": {
    "user": {
      "userId": 1,
      "name": "John Doe",
      "isActive": true,
      "role": "admin",
      "createdAt": "2024-01-01T10:15:23.456Z"
    }
  }
}
```

> ⚠️ **Save your `userId`** — it is required to log in.

---

### 1.2 Login

```
POST /users/login
```

**Request Body:**

```json
{
  "userId": 1,
  "password": "password123"
}
```

**Response (200 OK):**

```json
{
  "status": "success",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "data": {
    "user": {
      "userId": 1,
      "name": "John Doe",
      "isActive": true,
      "role": "admin",
      "createdAt": "2024-01-01T10:15:23.456Z"
    }
  }
}
```

---

## 2. User Management

### 2.1 Get Own Profile

```
GET /users/profile
```

**Headers:** `Authorization: Bearer <token>`

**Response (200 OK):**

```json
{
  "status": "success",
  "data": {
    "user": {
      "userId": 2,
      "name": "Jane Doe",
      "isActive": true,
      "role": "user",
      "createdAt": "2024-01-02T09:00:00.000Z"
    }
  }
}
```

---

### 2.2 Get All Users *(Admin only)*

```
GET /users
```

**Headers:** `Authorization: Bearer <admin-token>`

**Response (200 OK):**

```json
{
  "status": "success",
  "results": 2,
  "data": {
    "users": [
      {
        "userId": 1,  
        "name": "John Doe",
        "isActive": true,
        "role": "admin",
        "createdAt": "2024-01-01T10:15:23.456Z"
      },
      {
        "userId": 2,
        "name": "Jane Doe",
        "isActive": true,
        "role": "user",
        "createdAt": "2024-01-02T09:00:00.000Z"
      }
    ]
  }
}
```

---

### 2.3 Get User by userId *(Admin only)*

```
GET /users/:userId
```

**Headers:** `Authorization: Bearer <admin-token>`

**Response (200 OK):**

```json
{
  "status": "success",
  "data": {
    "user": {
      "userId": 2,
      "name": "Jane Doe",
      "isActive": true,
      "role": "user",
      "createdAt": "2024-01-02T09:00:00.000Z"
    }
  }
}
```

---

### 2.4 Update a User *(Admin only)*

```
PATCH /users/:userId
```

**Headers:** `Authorization: Bearer <admin-token>`

**Request Body** (at least one field required):

```json
{
  "isActive": false,
  "role": "admin"
}
```

**Response (200 OK):**

```json
{
  "status": "success",
  "data": {
    "user": {
      "userId": 2,
      "isActive": false,
      "role": "admin",
      "createdAt": "2024-01-02T09:00:00.000Z"
    }
  }
}
```

---

## 3. Product Module (Books & Movies)

### Schema

| Field | Type | Required | Notes |
|---|---|---|---|
| `productId` | Integer | Auto | Auto-incremented integer ID |
| `name` | String | ✅ | Title of the book or movie |
| `authorName` | String | ✅ | Author (book) or director (movie) |
| `category` | String | ✅ | Genre / category |
| `status` | String | — | `Available`, `Issued`, `Lost` (default: `Available`) |
| `cost` | Number | ✅ | Cost in INR |
| `procurementDate` | Date | ✅ | Date the item was procured |
| `isBook` | Boolean | ✅* | True if this is a book |
| `isMovie` | Boolean | ✅* | True if this is a movie |

> *Exactly one of `isBook` or `isMovie` must be `true`.

---

### 3.1 List / Search Products *(Authenticated)*

```
GET /products
```

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**

| Param | Type | Description |
|---|---|---|
| `search` | string | Searches `name`, `authorName`, `category` (case-insensitive) |
| `category` | string | Filter by category (partial match) |
| `isBook` | boolean | `true` to list only books |
| `isMovie` | boolean | `true` to list only movies |
| `status` | string | `Available`, `Issued`, or `Lost` |

**Example:**

```
GET /products?search=gatsby&isBook=true
GET /products?isMovie=true&status=Available
```

**Response (200 OK):**

```json
{
  "status": "success",
  "results": 1,
  "data": {
    "products": [
      {
        "productId": 1,
        "name": "The Great Gatsby",
        "authorName": "F. Scott Fitzgerald",
        "category": "Fiction",
        "status": "Available",
        "cost": 299,
        "procurementDate": "2024-01-15T00:00:00.000Z",
        "isBook": true,
        "isMovie": false
      }
    ]
  }
}
```

---

### 3.2 Get Product by productId *(Authenticated)*

```
GET /products/:productId
```

**Headers:** `Authorization: Bearer <token>`

**Response (200 OK):**

```json
{
  "status": "success",
  "data": {
    "product": {
      "productId": 1,
      "name": "The Great Gatsby",
      "authorName": "F. Scott Fitzgerald",
      "category": "Fiction",
      "status": "Available",
      "cost": 299,
      "procurementDate": "2024-01-15T00:00:00.000Z",
      "isBook": true,
      "isMovie": false
    }
  }
}
```

---

### 3.3 Create a Product *(Admin only)*

```
POST /products
```

**Headers:** `Authorization: Bearer <admin-token>`

**Request Body:**

```json
{
  "name": "Inception",
  "authorName": "Christopher Nolan",
  "category": "Sci-Fi",
  "status": "Available",
  "cost": 499,
  "procurementDate": "2024-03-01",
  "isBook": false,
  "isMovie": true
}
```

**Response (201 Created):**

```json
{
  "status": "success",
  "data": {
    "product": {
      "productId": 2,
      "name": "Inception",
      "authorName": "Christopher Nolan",
      "category": "Sci-Fi",
      "status": "Available",
      "cost": 499,
      "procurementDate": "2024-03-01T00:00:00.000Z",
      "isBook": false,
      "isMovie": true
    }
  }
}
```

---

### 3.4 Update a Product *(Admin only)*

```
PATCH /products/:productId
```

**Headers:** `Authorization: Bearer <admin-token>`

**Request Body** (any updatable fields):

```json
{
  "status": "Issued",
  "cost": 350
}
```

**Response (200 OK):**

```json
{
  "status": "success",
  "data": {
    "product": {
      "productId": 1,
      "name": "The Great Gatsby",
      "authorName": "F. Scott Fitzgerald",
      "category": "Fiction",
      "status": "Issued",
      "cost": 350,
      "procurementDate": "2024-01-15T00:00:00.000Z",
      "isBook": true,
      "isMovie": false
    }
  }
}
```

---

### 3.5 Delete a Product *(Admin only)*

```
DELETE /products/:productId
```

**Headers:** `Authorization: Bearer <admin-token>`

**Response (200 OK):**

```json
{
  "status": "success",
  "message": "Product deleted successfully"
}
```

---

## 4. Membership Module

> All membership endpoints require **admin** access.

### Schema

| Field | Type | Required | Notes |
|---|---|---|---|
| `membershipId` | Integer | Auto | Auto-incremented integer ID |
| `memberName` | String | ✅ | Full name of the member |
| `contactNumber` | String | ✅ | 10-digit mobile number |
| `contactAddress` | String | ✅ | Residential address |
| `aadharCardNo` | String | ✅ | 12-digit Aadhar number (unique) |
| `startDate` | Date | ✅ | Membership start date |
| `endDate` | Date | ✅ | Membership end date (must be after startDate) |
| `status` | String | — | `Active` or `Inactive` (default: `Active`) |
| `amountPending` | Number | — | Outstanding fine (default: `0`) |

---

### 4.1 List All Memberships *(Admin only)*

```
GET /memberships
```

**Headers:** `Authorization: Bearer <admin-token>`

**Query Parameters:**

| Param | Type | Description |
|---|---|---|
| `status` | string | `Active` or `Inactive` |
| `memberName` | string | Partial name search (case-insensitive) |

**Example:**

```
GET /memberships?status=Active&memberName=Rahul
```

**Response (200 OK):**

```json
{
  "status": "success",
  "results": 1,
  "data": {
    "memberships": [
      {
        "membershipId": 1,
        "memberName": "Rahul Sharma",
        "contactNumber": "9876543210",
        "contactAddress": "123, MG Road, Mumbai - 400001",
        "aadharCardNo": "123456789012",
        "startDate": "2024-01-01T00:00:00.000Z",
        "endDate": "2025-01-01T00:00:00.000Z",
        "status": "Active",
        "amountPending": 0
      }
    ]
  }
}
```

---

### 4.2 Get Membership by membershipId *(Admin only)*

```
GET /memberships/:membershipId
```

**Headers:** `Authorization: Bearer <admin-token>`

**Response (200 OK):**

```json
{
  "status": "success",
  "data": {
    "membership": {
      "membershipId": 1,
      "memberName": "Rahul Sharma",
      "contactNumber": "9876543210",
      "contactAddress": "123, MG Road, Mumbai - 400001",
      "aadharCardNo": "123456789012",
      "startDate": "2024-01-01T00:00:00.000Z",
      "endDate": "2025-01-01T00:00:00.000Z",
      "status": "Active",
      "amountPending": 0
    }
  }
}
```

---

### 4.3 Create a Membership *(Admin only)*

```
POST /memberships
```

**Headers:** `Authorization: Bearer <admin-token>`

**Request Body:**

```json
{
  "memberName": "Priya Patel",
  "contactNumber": "9123456780",
  "contactAddress": "45, Park Street, Kolkata - 700016",
  "aadharCardNo": "987654321098",
  "startDate": "2024-04-01",
  "endDate": "2025-04-01",
  "status": "Active",
  "amountPending": 0
}
```

**Response (201 Created):**

```json
{
  "status": "success",
  "data": {
    "membership": {
      "membershipId": 2,
      "memberName": "Priya Patel",
      "contactNumber": "9123456780",
      "contactAddress": "45, Park Street, Kolkata - 700016",
      "aadharCardNo": "987654321098",
      "startDate": "2024-04-01T00:00:00.000Z",
      "endDate": "2025-04-01T00:00:00.000Z",
      "status": "Active",
      "amountPending": 0
    }
  }
}
```

---

### 4.4 Update a Membership *(Admin only)*

```
PATCH /memberships/:membershipId
```

**Headers:** `Authorization: Bearer <admin-token>`

**Request Body** (any updatable fields):

```json
{
  "status": "Inactive",
  "amountPending": 150
}
```

**Response (200 OK):**

```json
{
  "status": "success",
  "data": {
    "membership": {
      "membershipId": 2,
      "memberName": "Priya Patel",
      "contactNumber": "9123456780",
      "contactAddress": "45, Park Street, Kolkata - 700016",
      "aadharCardNo": "987654321098",
      "startDate": "2024-04-01T00:00:00.000Z",
      "endDate": "2025-04-01T00:00:00.000Z",
      "status": "Inactive",
      "amountPending": 150
    }
  }
}
```

---

### 4.5 Delete a Membership *(Admin only)*

```
DELETE /memberships/:membershipId
```

**Headers:** `Authorization: Bearer <admin-token>`

**Response (200 OK):**

```json
{
  "status": "success",
  "message": "Membership deleted successfully"
}
```

---

## 5. Issue Module (Borrowing)

> All issue endpoints require **admin** access.

### 5.1 Create an Issue Request

```
POST /issues
```

Creates a `Pending` issue request for a member.

**Request Body:**

```json
{
  "membershipId": 1,
  "productId": 3,
  "finePerDay": 5,
  "remarks": "Member requested this book"
}
```

**Response (201 Created):**

```json
{
  "status": "success",
  "data": {
    "issue": {
      "issueId": 1,
      "membershipId": 1,
      "productId": 3,
      "status": "Pending",
      "requestDate": "2024-04-01T09:00:00.000Z",
      "finePerDay": 5,
      "fineAmount": 0,
      "finePaid": false
    }
  }
}
```

---

### 5.2 Approve an Issue

```
PATCH /issues/:issueId/approve
```

Approves a `Pending` request. Transitions status to `Active`, sets `issueDate` and `dueDate`, and marks the product as `Issued`.

**Request Body:**

```json
{
  "dueDate": "2024-04-15"
}
```

**Response (200 OK):**

```json
{
  "status": "success",
  "message": "Issue approved. \"The Great Gatsby\" is now issued to membershipId 1.",
  "data": {
    "issue": {
      "issueId": 1,
      "status": "Active",
      "issueDate": "2024-04-01T10:00:00.000Z",
      "dueDate": "2024-04-15T00:00:00.000Z",
      "issuedBy": 1
    }
  }
}
```

---

### 5.3 Return an Item

```
PATCH /issues/:issueId/return
```

Marks the item as `Returned`. Automatically calculates fine if late and adds it to the member's `amountPending`.

**Response (200 OK):**

```json
{
  "status": "success",
  "message": "Book returned 2 day(s) late. Fine: ₹10 added to membership.",
  "data": {
    "issue": {
      "issueId": 1,
      "status": "Returned",
      "returnDate": "2024-04-17T11:00:00.000Z",
      "fineAmount": 10
    },
    "overdueDays": 2,
    "fineAmount": 10
  }
}
```

---

### 5.4 List Issues (Filterable)

```
GET /issues
```

**Query Parameters:** `status`, `membershipId`, `productId`, `overdue` (boolean).

**Example:** `GET /issues?status=Active&overdue=true`

---

### 5.5 List Overdue Issues

```
GET /issues/overdue
```

Shortcut to list all `Active` issues that are past their `dueDate`.

---

### 5.6 Mark Fine Paid

```
PATCH /issues/:issueId/fine-paid
```

Marks the fine as collected and deducts the amount from `membership.amountPending`.

---

## Error Responses

### 400 Validation Error

```json
{
  "status": "fail",
  "message": "Validation error",
  "errors": {
    "contactNumber": "Contact number must be exactly 10 digits",
    "aadharCardNo": "Aadhar card number must be exactly 12 digits"
  }
}
```

### 401 Unauthorized

```json
{
  "status": "fail",
  "message": "You are not logged in. Please log in to get access"
}
```

### 403 Forbidden

```json
{
  "status": "fail",
  "message": "You do not have permission to perform this action"
}
```

### 404 Not Found

```json
{
  "status": "fail",
  "message": "No product found with productId 99"
}
```

### 500 Server Error

```json
{
  "status": "error",
  "message": "Something went wrong"
}
```

---

## Interactive API Documentation

Live Swagger UI (requires server running):

```
http://localhost:3000/api-docs
```
