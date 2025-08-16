# Email Verification System

This document describes the comprehensive email verification system implemented in the todo-server application.

## Overview

The email verification system ensures that users verify their email addresses before gaining access to the application. This adds an extra layer of security and helps maintain data integrity.

## Features

### 🔐 **Security Features**
- **6-digit verification codes** generated using cryptographically secure random numbers
- **15-minute expiration** for verification codes
- **Rate limiting** protection against brute force attacks
- **Secure token generation** for password resets and refresh tokens

### 📧 **Email Templates**
- **Professional HTML emails** with responsive design
- **Branded styling** with consistent color scheme
- **Security warnings** and best practices included
- **Mobile-friendly** responsive design

### 🚀 **User Experience**
- **Immediate feedback** after signup
- **Resend verification** functionality
- **Clear error messages** for expired/invalid codes
- **Welcome emails** after successful verification

## Architecture

### Service Structure
```
src/services/
├── code-generator/          # Secure code generation service
│   ├── code-generator.service.ts
│   └── index.ts
├── email/                   # Professional email service
│   ├── email.service.ts
│   └── index.ts
└── jwt/                     # JWT authentication service
    ├── jwt.service.ts
    ├── jwt.strategy.ts
    ├── jwt-auth.guard.ts
    └── index.ts
```

### Database Schema
```prisma
model User {
  id                    String   @id @default(cuid())
  name                  String
  email                 String   @unique
  password              String
  isEmailVerified       Boolean  @default(false)    // New field
  verificationCode      String?                     // New field
  verificationCodeExpiry DateTime?                  // New field
  refreshToken          String?
  resetToken            String?
  resetTokenExpiry      DateTime?
  createdAt             DateTime @default(now())
  updatedAt             DateTime @updatedAt
  todos                 Todo[]
}
```

## API Endpoints

### 1. User Registration
```http
POST /user/signup
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securePassword123"
}
```

**Response:**
```json
{
  "message": "Account created successfully. Please check your email for verification code.",
  "userId": "clx1234567890abcdef"
}
```

### 2. Email Verification
```http
POST /user/verify-email
Content-Type: application/json

{
  "email": "john@example.com",
  "verificationCode": "123456"
}
```

**Response:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "a1b2c3d4e5f6...",
  "user": {
    "id": "clx1234567890abcdef",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

### 3. Resend Verification Code
```http
POST /user/resend-verification
Content-Type: application/json

{
  "email": "john@example.com"
}
```

**Response:**
```json
{
  "message": "New verification code has been sent to your email."
}
```

### 4. User Login (Email Verification Required)
```http
POST /user/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "securePassword123"
}
```

**Note:** Login will fail if email is not verified.

## Email Templates

### 1. Verification Email
- **Subject:** "Email Verification - Verify Your Account"
- **Content:** 6-digit verification code with security instructions
- **Expiry:** 15 minutes
- **Security:** Includes security warnings and best practices

### 2. Verification Success Email
- **Subject:** "Email Verified Successfully!"
- **Content:** Confirmation of successful verification
- **Next Steps:** Guidance on what to do next

### 3. Welcome Email
- **Subject:** "Welcome to Our App!"
- **Content:** Welcome message with feature highlights
- **Sent:** After successful verification

### 4. Password Reset Email
- **Subject:** "Password Reset Request"
- **Content:** Secure reset link with expiry information
- **Security:** Includes security warnings

## Security Considerations

### 🔒 **Code Generation**
- Uses Node.js `crypto.randomInt()` for cryptographically secure random numbers
- 6-digit codes provide 900,000 possible combinations
- 15-minute expiration prevents long-term code exposure

### 🛡️ **Rate Limiting**
- Implement rate limiting on verification endpoints
- Prevent brute force attacks on verification codes
- Monitor for suspicious activity patterns

### 🔐 **Token Security**
- Refresh tokens are 64-character hexadecimal strings
- Reset tokens are 32-character hexadecimal strings
- All tokens have appropriate expiration times

### 📧 **Email Security**
- No sensitive information in email subjects
- Generic messages to prevent user enumeration
- Secure email transport (Gmail SMTP)

## Error Handling

### Common Error Scenarios
1. **Invalid Verification Code**
   - Error: "Invalid verification code"
   - Solution: Check email and re-enter code

2. **Expired Verification Code**
   - Error: "Verification code has expired. Please request a new one."
   - Solution: Use resend verification endpoint

3. **Email Already Verified**
   - Error: "Email is already verified"
   - Solution: Proceed to login

4. **Login Without Verification**
   - Error: "Please verify your email before logging in"
   - Solution: Complete email verification first

## Testing

### Unit Tests
- All services have comprehensive test coverage
- Mock implementations for external dependencies
- Error scenarios are properly tested

### Integration Tests
- API endpoints are tested end-to-end
- Database operations are verified
- Email sending is mocked for testing

## Configuration

### Environment Variables
```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/mydb"

# JWT
JWT_SECRET="your-super-secret-jwt-key"

# Email (Gmail)
GMAIL_USER="your-email@gmail.com"
GMAIL_APP_PASSWORD="your-app-specific-password"
```

### Email Configuration
- **Service:** Gmail SMTP
- **Port:** 587 (TLS)
- **Authentication:** OAuth2 or App-specific passwords
- **Rate Limiting:** Gmail's standard limits apply

## Deployment Considerations

### Database Migration
```bash
# Generate Prisma client with new schema
npx prisma generate

# Run database migration (if using migrations)
npx prisma migrate dev --name add_email_verification
```

### Email Service
- Ensure Gmail credentials are properly configured
- Monitor email sending quotas and limits
- Set up email delivery monitoring

### Security
- Use environment variables for sensitive configuration
- Implement proper logging and monitoring
- Set up rate limiting in production

## Monitoring and Logging

### Key Metrics to Monitor
- Email verification success rates
- Failed verification attempts
- Email delivery success rates
- API endpoint response times

### Logging
- All verification attempts are logged
- Email sending operations are tracked
- Security events are recorded
- User actions are audited

## Future Enhancements

### Potential Improvements
1. **SMS Verification** - Add phone number verification
2. **2FA Integration** - Implement two-factor authentication
3. **Social Login** - Add OAuth providers
4. **Advanced Rate Limiting** - Implement IP-based rate limiting
5. **Email Templates** - Add more customization options
6. **Analytics** - Track user verification patterns

## Support and Troubleshooting

### Common Issues
1. **Email Not Received**
   - Check spam folder
   - Verify email address is correct
   - Check Gmail sending limits

2. **Verification Code Expired**
   - Use resend verification endpoint
   - Codes expire after 15 minutes

3. **Database Connection Issues**
   - Verify DATABASE_URL configuration
   - Check PostgreSQL service status
   - Ensure proper database permissions

### Getting Help
- Check application logs for detailed error messages
- Verify all environment variables are set correctly
- Test email configuration independently
- Review database schema and migrations
