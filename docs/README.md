# Todo Server

A robust, production-ready REST API server built with NestJS for managing todo items with advanced features including user authentication, email verification, and comprehensive logging.

## 🚀 Features

- **User Management**: Complete user registration, authentication, and profile management
- **Todo Management**: CRUD operations for todo items with advanced filtering and pagination
- **Authentication & Authorization**: JWT-based authentication with refresh token support
- **Email Verification**: Secure email verification system for new user accounts
- **Password Reset**: Secure password reset functionality via email
- **Advanced Filtering**: Comprehensive todo filtering by priority, status, dates, and more
- **Comprehensive Logging**: Structured logging with different levels and formats
- **Error Handling**: Global exception handling with detailed error responses
- **Database**: PostgreSQL with Prisma ORM for type-safe database operations
- **Testing**: Comprehensive test suite with Jest
- **API Documentation**: Swagger/OpenAPI documentation

## 🏗️ Architecture

This project follows a modular architecture using NestJS:

```
src/
├── app/                 # Main application module
├── user/               # User management module
├── todos/              # Todo management module
├── services/           # Shared services
│   ├── jwt/           # JWT authentication
│   ├── email/         # Email services
│   ├── logger/        # Logging services
│   └── code-generator/ # Code generation utilities
└── middleware/         # Global middleware
```

## 🛠️ Tech Stack

- **Framework**: NestJS 11.x
- **Language**: TypeScript 5.x
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT with Passport.js
- **Email**: Nodemailer
- **Validation**: Class-validator & class-transformer
- **Testing**: Jest
- **Code Quality**: ESLint, Prettier

## 📋 Prerequisites

- Node.js 18+ 
- PostgreSQL 12+
- npm or yarn

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd todo-server
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Setup

Create a `.env` file in the root directory:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/todo_db"

# JWT
JWT_SECRET="your-super-secret-jwt-key"
JWT_REFRESH_SECRET="your-super-secret-refresh-key"
JWT_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"

# Email (Gmail example)
EMAIL_HOST="smtp.gmail.com"
EMAIL_PORT=587
EMAIL_USER="your-email@gmail.com"
EMAIL_PASS="your-app-password"
EMAIL_FROM="your-email@gmail.com"

# Server
PORT=3000
NODE_ENV=development
```

### 4. Database Setup

```bash
# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate dev

# Seed database (optional)
npx prisma db seed
```

### 5. Start the Application

```bash
# Development mode
npm run start:dev

# Production mode
npm run build
npm run start:prod
```

The server will be available at `http://localhost:3000`

## 📚 API Documentation

Once the server is running, you can access the interactive API documentation at:

- **Swagger UI**: `http://localhost:3000/api`
- **OpenAPI JSON**: `http://localhost:3000/api-json`

## 🧪 Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov

# Test in watch mode
npm run test:watch
```

## 📁 Project Structure

```
todo-server/
├── docs/               # Documentation files
├── prisma/            # Database schema and migrations
├── scripts/           # Utility scripts
├── src/               # Source code
│   ├── app/          # Main application
│   ├── user/         # User management
│   ├── todos/        # Todo management
│   └── services/     # Shared services
├── test/              # Test files
└── package.json       # Dependencies and scripts
```

## 🔧 Available Scripts

- `npm run build` - Build the application
- `npm run start` - Start the application
- `npm run start:dev` - Start in development mode with hot reload
- `npm run start:debug` - Start in debug mode
- `npm run start:prod` - Start in production mode
- `npm run test` - Run unit tests
- `npm run test:e2e` - Run end-to-end tests
- `npm run test:cov` - Run tests with coverage
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier

## 🌐 API Endpoints

### Authentication
- `POST /auth/signup` - User registration
- `POST /auth/login` - User login
- `POST /auth/refresh` - Refresh access token
- `POST /auth/logout` - User logout

### User Management
- `GET /user/profile` - Get user profile
- `PUT /user/profile` - Update user profile
- `POST /user/forgot-password` - Request password reset
- `POST /user/reset-password` - Reset password
- `POST /user/verify-email` - Verify email address

### Todo Management
- `GET /todos` - Get todos with filtering and pagination
- `POST /todos` - Create new todo
- `GET /todos/:id` - Get specific todo
- `PUT /todos/:id` - Update todo
- `DELETE /todos/:id` - Delete todo
- `PATCH /todos/:id/toggle` - Toggle todo completion
- `PATCH /todos/:id/pin` - Pin/unpin todo

## 🔐 Authentication

The API uses JWT (JSON Web Tokens) for authentication:

1. **Login/Signup**: Receive access and refresh tokens
2. **Protected Routes**: Include `Authorization: Bearer <token>` header
3. **Token Refresh**: Use refresh token to get new access token
4. **Automatic Logout**: Refresh tokens are invalidated on logout

## 📧 Email Features

- **Email Verification**: Required for new accounts
- **Password Reset**: Secure password reset via email
- **Configurable**: Support for multiple email providers

## 📊 Logging

Comprehensive logging system with:
- Request/response logging
- Error tracking
- Performance monitoring
- Structured log format
- Configurable log levels

## 🚨 Error Handling

Global exception handling with:
- Structured error responses
- HTTP status codes
- Detailed error messages
- Request ID tracking

## 🔒 Security Features

- Password hashing with bcrypt
- JWT token validation
- CORS configuration
- Input validation and sanitization
- Rate limiting (configurable)

## 📈 Performance

- Database connection pooling
- Efficient query optimization
- Response caching (configurable)
- Async/await patterns

## 🚀 Deployment

### Docker (Recommended)

```bash
# Build image
docker build -t todo-server .

# Run container
docker run -p 3000:3000 --env-file .env todo-server
```

### Manual Deployment

1. Build the application: `npm run build`
2. Set production environment variables
3. Start with PM2 or similar process manager
4. Configure reverse proxy (nginx/Apache)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation in the `docs/` folder
- Review the API documentation at `/api`

## 🔄 Changelog

See [CHANGELOG.md](CHANGELOG.md) for detailed version history and updates.
