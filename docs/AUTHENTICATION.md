# Authentication & Security Documentation

This document provides comprehensive information about the authentication system, security measures, and best practices implemented in the Todo Server.

## Overview

The Todo Server implements a robust, production-ready authentication system using JWT (JSON Web Tokens) with refresh token rotation, email verification, and comprehensive security measures.

## Authentication Architecture

### JWT-Based Authentication

The system uses a dual-token approach:
- **Access Token**: Short-lived (15 minutes) for API requests
- **Refresh Token**: Long-lived (7 days) for token renewal

```
User Login → Access Token + Refresh Token
    ↓
API Requests → Access Token (Authorization header)
    ↓
Token Expiry → Refresh Token → New Access Token
    ↓
Refresh Token Expiry → Re-authentication required
```

### Security Flow

1. **Registration**: User signs up → Email verification required
2. **Login**: Credentials validated → Tokens issued
3. **API Access**: Access token in Authorization header
4. **Token Refresh**: Automatic renewal using refresh token
5. **Logout**: Refresh token invalidated

## JWT Implementation

### Token Structure

#### Access Token Payload
```json
{
  "sub": "user_id",
  "email": "user@example.com",
  "iat": 1642233600,
  "exp": 1642234500,
  "type": "access"
}
```

#### Refresh Token Payload
```json
{
  "sub": "user_id",
  "jti": "unique_token_id",
  "iat": 1642233600,
  "exp": 1642237920,
  "type": "refresh"
}
```

### Token Configuration

```typescript
// JWT configuration
const jwtConfig = {
  access: {
    secret: process.env.JWT_SECRET,
    expiresIn: '15m',
    algorithm: 'HS256'
  },
  refresh: {
    secret: process.env.JWT_REFRESH_SECRET,
    expiresIn: '7d',
    algorithm: 'HS256'
  }
};
```

### Environment Variables

```env
# JWT Configuration
JWT_SECRET="your-super-secret-jwt-key-256-bits"
JWT_REFRESH_SECRET="your-super-secret-refresh-key-256-bits"
JWT_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"

# Security
BCRYPT_ROUNDS=12
SESSION_SECRET="your-session-secret"
```

## Password Security

### Password Hashing

All passwords are hashed using bcrypt with configurable salt rounds:

```typescript
import * as bcrypt from 'bcrypt';

// Hash password
const hashedPassword = await bcrypt.hash(password, 12);

// Verify password
const isValid = await bcrypt.compare(password, hashedPassword);
```

### Password Requirements

- **Minimum Length**: 8 characters
- **Complexity**: Must contain:
  - Uppercase letter (A-Z)
  - Lowercase letter (a-z)
  - Number (0-9)
  - Special character (!@#$%^&*)
- **Common Passwords**: Blocked
- **History**: Prevent reuse of recent passwords

### Password Validation

```typescript
// Password strength validation
const validatePassword = (password: string): boolean => {
  const minLength = 8;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumbers = /\d/.test(password);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  
  return password.length >= minLength && 
         hasUpperCase && 
         hasLowerCase && 
         hasNumbers && 
         hasSpecialChar;
};
```

## Email Verification System

### Verification Flow

1. **User Registration**: Account created with `isEmailVerified: false`
2. **Verification Code**: 6-digit code generated and sent via email
3. **Code Expiry**: 15-minute expiration for security
4. **Verification**: User enters code → Account activated
5. **Re-verification**: Required if email is changed

### Verification Code Generation

```typescript
// Generate 6-digit verification code
const generateVerificationCode = (): string => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Set expiry (15 minutes from now)
const setVerificationExpiry = (): Date => {
  return new Date(Date.now() + 15 * 60 * 1000);
};
```

### Email Verification Endpoint

```typescript
@Post('verify-email')
async verifyEmail(@Body() verifyEmailDto: VerifyEmailDto) {
  const { email, verificationCode } = verifyEmailDto;
  
  const user = await this.userService.verifyEmail(email, verificationCode);
  
  return {
    success: true,
    data: { user },
    message: 'Email verified successfully'
  };
}
```

## Password Reset System

### Reset Flow

1. **Request Reset**: User requests password reset via email
2. **Reset Code**: 6-digit code generated and sent
3. **Code Expiry**: 15-minute expiration
4. **Password Reset**: User enters code + new password
5. **Security**: Old refresh tokens invalidated

### Reset Code Generation

```typescript
// Generate reset code and set expiry
const generateResetCode = async (user: User): Promise<void> => {
  const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
  const resetCodeExpiry = new Date(Date.now() + 15 * 60 * 1000);
  
  await this.prisma.user.update({
    where: { id: user.id },
    data: { resetCode, resetCodeExpiry }
  });
};
```

### Password Reset Endpoint

```typescript
@Post('reset-password')
async resetPassword(@Body() resetPasswordDto: ResetPasswordDto) {
  const { email, resetCode, newPassword } = resetPasswordDto;
  
  await this.userService.resetPassword(email, resetCode, newPassword);
  
  return {
    success: true,
    data: null,
    message: 'Password reset successfully'
  };
}
```

## Session Management

### Refresh Token Rotation

For security, refresh tokens are rotated on each use:

```typescript
// Rotate refresh token
const rotateRefreshToken = async (userId: string): Promise<string> => {
  const newRefreshToken = this.jwtService.sign(
    { sub: userId, type: 'refresh' },
    { secret: process.env.JWT_REFRESH_SECRET, expiresIn: '7d' }
  );
  
  await this.prisma.user.update({
    where: { id: userId },
    data: { refreshToken: newRefreshToken }
  });
  
  return newRefreshToken;
};
```

### Token Invalidation

On logout, the refresh token is immediately invalidated:

```typescript
@Post('logout')
@UseGuards(JwtAuthGuard)
async logout(@Request() req) {
  const userId = req.user.sub;
  
  // Invalidate refresh token
  await this.prisma.user.update({
    where: { id: userId },
    data: { refreshToken: null }
  });
  
  return {
    success: true,
    data: null,
    message: 'Logged out successfully'
  };
}
```

## Security Middleware

### JWT Authentication Guard

```typescript
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  canActivate(context: ExecutionContext) {
    return super.canActivate(context);
  }
  
  handleRequest(err: any, user: any, info: any) {
    if (err || !user) {
      throw new UnauthorizedException('Invalid or expired token');
    }
    return user;
  }
}
```

### JWT Strategy

```typescript
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET,
    });
  }

  async validate(payload: any) {
    return {
      sub: payload.sub,
      email: payload.email,
      type: payload.type
    };
  }
}
```

## Rate Limiting

### Implementation

Rate limiting is implemented to prevent abuse:

```typescript
// Rate limiting configuration
const rateLimitConfig = {
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP',
  standardHeaders: true,
  legacyHeaders: false,
};
```

### Endpoint-Specific Limits

- **Authentication endpoints**: 5 requests per minute
- **API endpoints**: 100 requests per minute
- **Password reset**: 3 requests per hour

## Input Validation & Sanitization

### DTO Validation

All inputs are validated using class-validator:

```typescript
export class CreateUserDto {
  @IsString()
  @Length(2, 50)
  @IsNotEmpty()
  name: string;

  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @MinLength(8)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, {
    message: 'Password must contain uppercase, lowercase, number and special character'
  })
  password: string;
}
```

### XSS Prevention

Input sanitization prevents XSS attacks:

```typescript
import { Transform } from 'class-transformer';

export class CreateTodoDto {
  @IsString()
  @Length(1, 255)
  @Transform(({ value }) => value.trim())
  @IsNotEmpty()
  title: string;

  @IsString()
  @Length(1, 1000)
  @Transform(({ value }) => value.trim())
  @IsNotEmpty()
  description: string;
}
```

## CORS Configuration

### CORS Settings

```typescript
// CORS configuration
app.enableCors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
  maxAge: 86400, // 24 hours
});
```

### Environment Configuration

```env
# CORS Configuration
ALLOWED_ORIGINS="http://localhost:3000,https://yourdomain.com"
```

## Security Headers

### Helmet Integration

Security headers are automatically added:

```typescript
import helmet from 'helmet';

// Security headers
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
    },
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
}));
```

### Security Headers Applied

- **X-Content-Type-Options**: nosniff
- **X-Frame-Options**: DENY
- **X-XSS-Protection**: 1; mode=block
- **Strict-Transport-Security**: max-age=31536000; includeSubDomains
- **Content-Security-Policy**: Restricts resource loading

## Error Handling

### Security-Conscious Error Messages

Error messages don't leak sensitive information:

```typescript
// Good - Generic error message
throw new UnauthorizedException('Invalid credentials');

// Bad - Specific error message
throw new UnauthorizedException('User not found with email john@example.com');
```

### Error Response Format

```typescript
// Standardized error response
{
  "success": false,
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Authentication required",
    "details": []
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

## Audit Logging

### Security Events Logged

- User registration and login attempts
- Password changes and resets
- Email verification attempts
- Failed authentication attempts
- Token refresh operations

### Log Format

```typescript
// Security event logging
const logSecurityEvent = (event: string, userId: string, details: any) => {
  logger.log({
    level: 'info',
    message: `Security Event: ${event}`,
    userId,
    details,
    timestamp: new Date().toISOString(),
    ip: req.ip,
    userAgent: req.headers['user-agent']
  });
};
```

## Testing Security

### Security Test Cases

```typescript
describe('Authentication Security', () => {
  it('should reject weak passwords', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/signup')
      .send({
        name: 'Test User',
        email: 'test@example.com',
        password: 'weak'
      });
    
    expect(response.status).toBe(422);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('should rate limit authentication attempts', async () => {
    // Make multiple requests
    for (let i = 0; i < 6; i++) {
      await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email: 'test@example.com', password: 'wrong' });
    }
    
    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'test@example.com', password: 'wrong' });
    
    expect(response.status).toBe(429);
  });
});
```

## Production Security Checklist

### Pre-Deployment

- [ ] Strong JWT secrets (256+ bits)
- [ ] HTTPS enabled
- [ ] Environment variables secured
- [ ] Database connections encrypted
- [ ] Rate limiting configured
- [ ] Security headers enabled
- [ ] Input validation active
- [ ] Error logging configured

### Runtime Monitoring

- [ ] Failed authentication attempts
- [ ] Unusual login patterns
- [ ] Token refresh frequency
- [ ] Password reset attempts
- [ ] API rate limit violations
- [ ] Security event alerts

### Regular Security Tasks

- [ ] JWT secret rotation
- [ ] Security dependency updates
- [ ] Security audit reviews
- [ ] Penetration testing
- [ ] Security training updates

## Security Best Practices

### For Developers

1. **Never log sensitive data** (passwords, tokens, PII)
2. **Use parameterized queries** (Prisma handles this)
3. **Validate all inputs** at API boundaries
4. **Implement proper error handling** without information leakage
5. **Use HTTPS in production** with proper SSL configuration

### For Administrators

1. **Regular security updates** for dependencies
2. **Monitor security logs** for suspicious activity
3. **Implement least privilege** for database users
4. **Regular security audits** and penetration testing
5. **Backup and recovery** procedures tested

### For Users

1. **Strong, unique passwords** for each service
2. **Enable 2FA** when available
3. **Regular password updates**
4. **Secure email access** (email verification depends on this)
5. **Report suspicious activity** immediately

## Future Security Enhancements

### Planned Features

1. **Two-Factor Authentication (2FA)**
   - TOTP (Time-based One-Time Password)
   - SMS-based verification
   - Hardware security keys

2. **Advanced Threat Detection**
   - Behavioral analysis
   - Machine learning-based anomaly detection
   - Real-time threat intelligence

3. **Enhanced Encryption**
   - Field-level encryption
   - End-to-end encryption for sensitive data
   - Quantum-resistant algorithms

4. **Compliance Features**
   - GDPR compliance tools
   - Data retention policies
   - Audit trail management
   - Privacy impact assessments
