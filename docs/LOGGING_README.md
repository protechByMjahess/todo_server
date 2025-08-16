# Logging System Documentation

## Overview
This NestJS application includes a comprehensive logging system that automatically logs all HTTP requests and responses. The system is designed to be robust and prevent server crashes while providing detailed logging information.

## Features

### 1. Request Logging
- Logs every incoming HTTP request
- Shows request URL, method, and body
- Uses blue color coding for easy identification
- Controlled by `ENABLE_LOGGING` environment variable

### 2. Response Logging
- Logs every HTTP response
- Shows response status code, URL, method, and body
- Uses green color for successful responses (2xx status codes)
- Uses red color for error responses (4xx, 5xx status codes)
- Automatically masks sensitive fields like passwords and tokens

### 3. Error Handling
- Global exception filter catches all unhandled errors
- Prevents server crashes from unhandled exceptions
- Logs detailed error information including stack traces
- Maintains request context for debugging

## Configuration

### Environment Variables
```bash
# Enable/disable logging (default: true)
ENABLE_LOGGING=true

# Log level (default: info)
LOG_LEVEL=info
```

### Sensitive Fields
The following fields are automatically masked in logs:
- `password`
- `token`
- `datatohide`

## Implementation Details

### Files Structure
```
src/services/logger/
├── logger.service.ts          # Main logging middleware
├── global-exception.filter.ts # Global error handler
└── index.ts                  # Exports
```

### Middleware Integration
The logging middleware is applied globally in `main.ts`:
```typescript
// Apply logging middleware globally
const loggerService = new LoggerService();
app.use(loggerService.use.bind(loggerService));

// Apply global exception filter
app.useGlobalFilters(new GlobalExceptionFilter());
```

## Usage Examples

### Request Log Example
```
New Request
===============================================
Request URL: /api/users (Request Method: POST) 
===============================================

Request Body: {
  "email": "user@example.com",
  "password": "securepassword"
}
===============================================
```

### Success Response Log Example
```
Success (Status Code: 200) 
===============================================
Response URL: /api/users (Request Method: POST) 
===============================================

Response Body: {
  "id": "123",
  "email": "user@example.com",
  "message": "User created successfully"
}
===============================================
```

### Error Response Log Example
```
Error (Status Code: 400) 
===============================================
Response URL: /api/users (Request Method: POST) 
===============================================

Response Body: {
  "message": "Validation failed",
  "errors": ["Email is required"]
}
===============================================
```

## Error Prevention Features

1. **Try-catch blocks** around all logging operations
2. **Parameter validation** before processing
3. **Graceful fallbacks** when logging fails
4. **Global exception filter** for unhandled errors
5. **Safe JSON parsing** with error handling
6. **Null/undefined checks** for all object properties

## Customization

### Adding New Sensitive Fields
Edit `logger.service.ts` and add new fields to the `sensitiveFields` array:
```typescript
const sensitiveFields = ['datatohide', 'password', 'token', 'newSensitiveField'];
```

### Modifying Log Format
Edit the `logger` object methods in `logger.service.ts` to change the log output format.

### Disabling Logging
Set `ENABLE_LOGGING=false` in your `.env` file or remove the environment variable.

## Performance Considerations

- Logging is asynchronous and non-blocking
- Sensitive field masking is efficient
- JSON parsing errors are handled gracefully
- Middleware has minimal impact on request processing

## Troubleshooting

### Logs Not Appearing
1. Check `ENABLE_LOGGING` environment variable
2. Verify console output is not redirected
3. Check for any TypeScript compilation errors

### Server Crashes
1. Ensure global exception filter is properly configured
2. Check for unhandled promise rejections
3. Verify all middleware is properly bound

### Memory Issues
1. Monitor log output size
2. Consider implementing log rotation for production
3. Review sensitive field masking logic
