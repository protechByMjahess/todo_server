# API Documentation

This document provides comprehensive information about the Todo Server API endpoints, including request/response formats, authentication, and error handling.

## Base URL

```
Development: http://localhost:3000
Production: https://your-domain.com
```

## Authentication

All protected endpoints require a valid JWT token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## Response Format

All API responses follow a consistent format:

### Success Response
```json
{
  "success": true,
  "data": { ... },
  "message": "Operation completed successfully",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### Error Response
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "details": [
      {
        "field": "email",
        "message": "Email must be a valid email address"
      }
    ]
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

## HTTP Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `422` - Validation Error
- `500` - Internal Server Error

## Authentication Endpoints

### User Registration

**POST** `/auth/signup`

Creates a new user account. Email verification is required before the account becomes active.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john.doe@example.com",
  "password": "SecurePassword123!"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "clx1234567890abcdef",
      "name": "John Doe",
      "email": "john.doe@example.com",
      "isEmailVerified": false,
      "createdAt": "2024-01-15T10:30:00.000Z"
    },
    "message": "Account created successfully. Please check your email for verification."
  },
  "message": "User registered successfully",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

**Validation Rules:**
- `name`: Required, 2-50 characters
- `email`: Required, valid email format, unique
- `password`: Required, 8+ characters, must contain uppercase, lowercase, number, and special character

### User Login

**POST** `/auth/login`

Authenticates a user and returns access and refresh tokens.

**Request Body:**
```json
{
  "email": "john.doe@example.com",
  "password": "SecurePassword123!"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "clx1234567890abcdef",
      "name": "John Doe",
      "email": "john.doe@example.com",
      "isEmailVerified": true
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresIn": 900
  },
  "message": "Login successful",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### Refresh Token

**POST** `/auth/refresh`

Refreshes an expired access token using a valid refresh token.

**Request Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresIn": 900
  },
  "message": "Token refreshed successfully",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### User Logout

**POST** `/auth/logout`

Invalidates the current refresh token, effectively logging out the user.

**Headers:**
```
Authorization: Bearer <access-token>
```

**Response (200):**
```json
{
  "success": true,
  "data": null,
  "message": "Logged out successfully",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

## User Management Endpoints

### Get User Profile

**GET** `/user/profile`

Retrieves the current user's profile information.

**Headers:**
```
Authorization: Bearer <access-token>
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "clx1234567890abcdef",
      "name": "John Doe",
      "email": "john.doe@example.com",
      "isEmailVerified": true,
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  },
  "message": "Profile retrieved successfully",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### Update User Profile

**PUT** `/user/profile`

Updates the current user's profile information.

**Headers:**
```
Authorization: Bearer <access-token>
```

**Request Body:**
```json
{
  "name": "John Smith",
  "email": "john.smith@example.com"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "clx1234567890abcdef",
      "name": "John Smith",
      "email": "john.smith@example.com",
      "isEmailVerified": false,
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:35:00.000Z"
    }
  },
  "message": "Profile updated successfully",
  "timestamp": "2024-01-15T10:35:00.000Z"
}
```

**Note:** Changing email requires re-verification.

### Forgot Password

**POST** `/user/forgot-password`

Sends a password reset code to the user's email address.

**Request Body:**
```json
{
  "email": "john.doe@example.com"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": null,
  "message": "Password reset code sent to your email",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### Reset Password

**POST** `/user/reset-password`

Resets the user's password using the reset code from email.

**Request Body:**
```json
{
  "email": "john.doe@example.com",
  "resetCode": "123456",
  "newPassword": "NewSecurePassword123!"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": null,
  "message": "Password reset successfully",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### Verify Email

**POST** `/user/verify-email`

Verifies the user's email address using the verification code.

**Request Body:**
```json
{
  "email": "john.doe@example.com",
  "verificationCode": "123456"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "clx1234567890abcdef",
      "name": "John Doe",
      "email": "john.doe@example.com",
      "isEmailVerified": true
    }
  },
  "message": "Email verified successfully",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

## Todo Management Endpoints

### Get Todos

**GET** `/todos`

Retrieves todos with advanced filtering, sorting, and pagination.

**Headers:**
```
Authorization: Bearer <access-token>
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10, max: 100)
- `search` (optional): Search in title and description
- `priority` (optional): Filter by priority (1-5)
- `completed` (optional): Filter by completion status (true/false)
- `isPinned` (optional): Filter by pinned status (true/false)
- `dueDateFrom` (optional): Filter todos due after this date (ISO string)
- `dueDateTo` (optional): Filter todos due before this date (ISO string)
- `sortBy` (optional): Sort field (title, dueDate, priority, createdAt)
- `sortOrder` (optional): Sort order (asc/desc, default: desc)

**Example Request:**
```
GET /todos?page=1&limit=20&priority=3&completed=false&sortBy=dueDate&sortOrder=asc
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "todos": [
      {
        "id": "clx1234567890abcdef",
        "title": "Complete project documentation",
        "description": "Write comprehensive API documentation",
        "dueDate": "2024-01-20T23:59:59.000Z",
        "completed": false,
        "isPinned": true,
        "priority": 3,
        "createdAt": "2024-01-15T10:30:00.000Z",
        "updatedAt": "2024-01-15T10:30:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 1,
      "totalPages": 1,
      "hasNext": false,
      "hasPrev": false
    }
  },
  "message": "Todos retrieved successfully",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### Create Todo

**POST** `/todos`

Creates a new todo item.

**Headers:**
```
Authorization: Bearer <access-token>
```

**Request Body:**
```json
{
  "title": "Buy groceries",
  "description": "Milk, bread, eggs, and vegetables",
  "dueDate": "2024-01-16T18:00:00.000Z",
  "priority": 2
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "todo": {
      "id": "clx1234567890abcdef",
      "title": "Buy groceries",
      "description": "Milk, bread, eggs, and vegetables",
      "dueDate": "2024-01-16T18:00:00.000Z",
      "completed": false,
      "isPinned": false,
      "priority": 2,
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  },
  "message": "Todo created successfully",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

**Validation Rules:**
- `title`: Required, 1-255 characters
- `description`: Required, 1-1000 characters
- `dueDate`: Required, valid future date
- `priority`: Required, integer 1-5 (1=lowest, 5=highest)

### Get Todo by ID

**GET** `/todos/:id`

Retrieves a specific todo by its ID.

**Headers:**
```
Authorization: Bearer <access-token>
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "todo": {
      "id": "clx1234567890abcdef",
      "title": "Buy groceries",
      "description": "Milk, bread, eggs, and vegetables",
      "dueDate": "2024-01-16T18:00:00.000Z",
      "completed": false,
      "isPinned": false,
      "priority": 2,
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  },
  "message": "Todo retrieved successfully",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### Update Todo

**PUT** `/todos/:id`

Updates an existing todo item.

**Headers:**
```
Authorization: Bearer <access-token>
```

**Request Body:**
```json
{
  "title": "Buy groceries and household items",
  "description": "Milk, bread, eggs, vegetables, and cleaning supplies",
  "dueDate": "2024-01-17T18:00:00.000Z",
  "priority": 3
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "todo": {
      "id": "clx1234567890abcdef",
      "title": "Buy groceries and household items",
      "description": "Milk, bread, eggs, vegetables, and cleaning supplies",
      "dueDate": "2024-01-17T18:00:00.000Z",
      "completed": false,
      "isPinned": false,
      "priority": 3,
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:35:00.000Z"
    }
  },
  "message": "Todo updated successfully",
  "timestamp": "2024-01-15T10:35:00.000Z"
}
```

### Delete Todo

**DELETE** `/todos/:id`

Deletes a todo item.

**Headers:**
```
Authorization: Bearer <access-token>
```

**Response (200):**
```json
{
  "success": true,
  "data": null,
  "message": "Todo deleted successfully",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### Toggle Todo Completion

**PATCH** `/todos/:id/toggle`

Toggles the completion status of a todo.

**Headers:**
```
Authorization: Bearer <access-token>
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "todo": {
      "id": "clx1234567890abcdef",
      "title": "Buy groceries",
      "description": "Milk, bread, eggs, and vegetables",
      "dueDate": "2024-01-16T18:00:00.000Z",
      "completed": true,
      "isPinned": false,
      "priority": 2,
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:40:00.000Z"
    }
  },
  "message": "Todo completion status updated",
  "timestamp": "2024-01-15T10:40:00.000Z"
}
```

### Pin/Unpin Todo

**PATCH** `/todos/:id/pin`

Toggles the pinned status of a todo.

**Headers:**
```
Authorization: Bearer <access-token>
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "todo": {
      "id": "clx1234567890abcdef",
      "title": "Buy groceries",
      "description": "Milk, bread, eggs, and vegetables",
      "dueDate": "2024-01-16T18:00:00.000Z",
      "completed": false,
      "isPinned": true,
      "priority": 2,
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:45:00.000Z"
    }
  },
  "message": "Todo pin status updated",
  "timestamp": "2024-01-15T10:45:00.000Z"
}
```

## Error Codes

| Code | Description | HTTP Status |
|------|-------------|-------------|
| `VALIDATION_ERROR` | Request validation failed | 422 |
| `UNAUTHORIZED` | Authentication required | 401 |
| `FORBIDDEN` | Insufficient permissions | 403 |
| `NOT_FOUND` | Resource not found | 404 |
| `CONFLICT` | Resource conflict (e.g., duplicate email) | 409 |
| `INVALID_CREDENTIALS` | Invalid login credentials | 401 |
| `EMAIL_NOT_VERIFIED` | Email verification required | 403 |
| `INVALID_TOKEN` | Invalid or expired token | 401 |
| `RATE_LIMIT_EXCEEDED` | Too many requests | 429 |
| `INTERNAL_ERROR` | Server internal error | 500 |

## Rate Limiting

API endpoints are rate-limited to prevent abuse:
- Authentication endpoints: 5 requests per minute
- Other endpoints: 100 requests per minute

Rate limit headers are included in responses:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1642233600
```

## Pagination

Paginated responses include pagination metadata:
```json
{
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8,
    "hasNext": true,
    "hasPrev": false
  }
}
```

## Filtering Examples

### Filter by Priority and Status
```
GET /todos?priority=3&completed=false
```

### Search with Date Range
```
GET /todos?search=meeting&dueDateFrom=2024-01-01&dueDateTo=2024-01-31
```

### Sort by Due Date (Ascending)
```
GET /todos?sortBy=dueDate&sortOrder=asc
```

### Get Pinned Todos Only
```
GET /todos?isPinned=true
```

## WebSocket Events (Future)

Planned WebSocket support for real-time updates:
- Todo creation/update/deletion notifications
- Due date reminders
- Collaborative todo sharing

## SDKs and Libraries

Official SDKs and libraries are planned for:
- JavaScript/TypeScript
- Python
- Java
- .NET
- Mobile SDKs (iOS/Android)
