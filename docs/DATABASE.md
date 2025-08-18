# Database Documentation

This document provides comprehensive information about the database schema, relationships, migrations, and database-related operations for the Todo Server.

## Database Overview

The Todo Server uses **PostgreSQL** as the primary database with **Prisma ORM** for type-safe database operations, migrations, and schema management.

## Technology Stack

- **Database**: PostgreSQL 12+
- **ORM**: Prisma 6.x
- **Migration Tool**: Prisma Migrate
- **Client**: Prisma Client
- **Connection Pooling**: Built-in Prisma connection pooling

## Database Schema

### User Model

The `User` model represents application users with authentication and profile information.

```prisma
model User {
  id                     String    @id @default(cuid())
  name                   String
  email                  String    @unique
  password               String
  refreshToken           String?
  createdAt              DateTime  @default(now())
  updatedAt              DateTime  @updatedAt
  isEmailVerified        Boolean   @default(false)
  verificationCode       String?
  verificationCodeExpiry DateTime?
  resetCode              String?
  resetCodeExpiry        DateTime?
  todos                  Todo[]

  @@map("users")
}
```

#### Field Descriptions

| Field | Type | Description | Constraints |
|-------|------|-------------|-------------|
| `id` | String | Unique identifier | Primary key, auto-generated CUID |
| `name` | String | User's full name | Required, 2-50 characters |
| `email` | String | User's email address | Required, unique, valid email format |
| `password` | String | Hashed password | Required, bcrypt hashed |
| `refreshToken` | String? | JWT refresh token | Optional, for session management |
| `createdAt` | DateTime | Account creation timestamp | Auto-generated |
| `updatedAt` | DateTime | Last update timestamp | Auto-updated |
| `isEmailVerified` | Boolean | Email verification status | Default: false |
| `verificationCode` | String? | Email verification code | Optional, 6-digit code |
| `verificationCodeExpiry` | DateTime? | Verification code expiry | Optional, 15 minutes from generation |
| `resetCode` | String? | Password reset code | Optional, 6-digit code |
| `resetCodeExpiry` | DateTime? | Reset code expiry | Optional, 15 minutes from generation |

### Todo Model

The `Todo` model represents individual todo items with various attributes for organization and prioritization.

```prisma
model Todo {
  id          String   @id @default(cuid())
  description String
  dueDate     DateTime @map("due_date")
  completed   Boolean  @default(false)
  isPinned    Boolean  @default(false) @map("is_pinned")
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  userId      String
  priority    Int
  title       String   @db.VarChar(255)
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@map("todos")
}
```

#### Field Descriptions

| Field | Type | Description | Constraints |
|-------|------|-------------|-------------|
| `id` | String | Unique identifier | Primary key, auto-generated CUID |
| `title` | String | Todo title | Required, max 255 characters |
| `description` | String | Detailed description | Required, max 1000 characters |
| `dueDate` | DateTime | Due date and time | Required, future date validation |
| `completed` | Boolean | Completion status | Default: false |
| `isPinned` | Boolean | Pinned status | Default: false |
| `priority` | Int | Priority level | Required, 1-5 (1=lowest, 5=highest) |
| `createdAt` | DateTime | Creation timestamp | Auto-generated |
| `updatedAt` | DateTime | Last update timestamp | Auto-updated |
| `userId` | String | User reference | Required, foreign key to User.id |
| `user` | User | User relationship | Relation to User model |

## Database Relationships

### One-to-Many: User → Todos

- **User** can have multiple **Todos**
- **Todo** belongs to exactly one **User**
- **Cascade Delete**: When a user is deleted, all their todos are automatically deleted

```prisma
// User side
todos Todo[]

// Todo side
user User @relation(fields: [userId], references: [id], onDelete: Cascade)
```

## Database Constraints

### Primary Keys
- `User.id`: CUID format (e.g., `clx1234567890abcdef`)
- `Todo.id`: CUID format (e.g., `clx1234567890abcdef`)

### Unique Constraints
- `User.email`: Ensures no duplicate email addresses

### Foreign Key Constraints
- `Todo.userId` → `User.id`: Ensures referential integrity

### Check Constraints
- `Todo.priority`: Must be between 1 and 5
- `Todo.dueDate`: Must be a valid date (enforced at application level)

## Database Indexes

Prisma automatically creates indexes for:
- Primary keys (`id` fields)
- Unique fields (`email`)
- Foreign keys (`userId`)

### Recommended Custom Indexes

```sql
-- For efficient todo filtering and sorting
CREATE INDEX idx_todos_user_priority ON todos(user_id, priority);
CREATE INDEX idx_todos_user_completed ON todos(user_id, completed);
CREATE INDEX idx_todos_user_due_date ON todos(user_id, due_date);
CREATE INDEX idx_todos_user_pinned ON todos(user_id, is_pinned);

-- For search functionality
CREATE INDEX idx_todos_title_description ON todos USING gin(to_tsvector('english', title || ' ' || description));

-- For email verification and password reset
CREATE INDEX idx_users_verification_code ON users(verification_code);
CREATE INDEX idx_users_reset_code ON users(reset_code);
```

## Database Migrations

### Migration Commands

```bash
# Create a new migration
npx prisma migrate dev --name <migration_name>

# Apply migrations to production
npx prisma migrate deploy

# Reset database (development only)
npx prisma migrate reset

# View migration history
npx prisma migrate status

# Generate Prisma client after schema changes
npx prisma generate
```

### Migration Best Practices

1. **Always backup** before running migrations in production
2. **Test migrations** in development/staging first
3. **Use descriptive names** for migrations
4. **Review generated SQL** before applying
5. **Run migrations** during low-traffic periods

## Environment Configuration

### Database Connection

```env
# PostgreSQL connection string
DATABASE_URL="postgresql://username:password@localhost:5432/todo_db"

# Connection pool settings (optional)
DATABASE_POOL_MIN=2
DATABASE_POOL_MAX=10
```

### Connection String Format

```
postgresql://[username]:[password]@[host]:[port]/[database]?[parameters]
```

**Examples:**
```env
# Local development
DATABASE_URL="postgresql://postgres:password@localhost:5432/todo_dev"

# Production with SSL
DATABASE_URL="postgresql://user:pass@prod-host:5432/todo_prod?sslmode=require"

# With connection pool settings
DATABASE_URL="postgresql://user:pass@host:5432/db?connection_limit=10&pool_timeout=20"
```

## Database Operations

### Prisma Client Usage

```typescript
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Create user
const user = await prisma.user.create({
  data: {
    name: 'John Doe',
    email: 'john@example.com',
    password: hashedPassword,
  },
});

// Create todo with user relation
const todo = await prisma.todo.create({
  data: {
    title: 'Buy groceries',
    description: 'Milk, bread, eggs',
    dueDate: new Date('2024-01-20'),
    priority: 3,
    userId: user.id,
  },
});

// Query with relations
const userWithTodos = await prisma.user.findUnique({
  where: { id: userId },
  include: {
    todos: {
      orderBy: { dueDate: 'asc' },
      where: { completed: false },
    },
  },
});
```

### Transaction Support

```typescript
// Atomic operations
const result = await prisma.$transaction(async (tx) => {
  const user = await tx.user.create({
    data: { name: 'John', email: 'john@example.com', password: 'hash' },
  });
  
  const todo = await tx.todo.create({
    data: {
      title: 'Welcome todo',
      description: 'Welcome to the app!',
      dueDate: new Date(),
      priority: 1,
      userId: user.id,
    },
  });
  
  return { user, todo };
});
```

## Performance Optimization

### Query Optimization

1. **Selective Field Loading**
```typescript
// Only select needed fields
const users = await prisma.user.findMany({
  select: {
    id: true,
    name: true,
    email: true,
    _count: { select: { todos: true } },
  },
});
```

2. **Efficient Filtering**
```typescript
// Use compound filters
const todos = await prisma.todo.findMany({
  where: {
    userId,
    completed: false,
    dueDate: { gte: new Date() },
    priority: { gte: 3 },
  },
  orderBy: { dueDate: 'asc' },
  take: 20,
});
```

3. **Pagination with Cursor**
```typescript
// Efficient pagination for large datasets
const todos = await prisma.todo.findMany({
  where: { userId },
  take: 20,
  cursor: { id: lastTodoId },
  orderBy: { id: 'asc' },
});
```

### Connection Pooling

Prisma automatically manages connection pooling:

```typescript
// Prisma client configuration
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
  // Connection pool settings
  log: ['query', 'info', 'warn', 'error'],
});
```

## Backup and Recovery

### Backup Strategies

1. **Automated Backups**
```bash
# Create backup
pg_dump -h localhost -U username -d todo_db > backup_$(date +%Y%m%d_%H%M%S).sql

# Compressed backup
pg_dump -h localhost -U username -d todo_db | gzip > backup_$(date +%Y%m%d_%H%M%S).sql.gz
```

2. **Point-in-Time Recovery**
```bash
# Enable WAL archiving
wal_level = replica
archive_mode = on
archive_command = 'cp %p /path/to/archive/%f'
```

### Recovery Procedures

```bash
# Restore from backup
psql -h localhost -U username -d todo_db < backup_file.sql

# Restore compressed backup
gunzip -c backup_file.sql.gz | psql -h localhost -U username -d todo_db
```

## Monitoring and Maintenance

### Database Health Checks

```sql
-- Check table sizes
SELECT 
  schemaname,
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size
FROM pg_tables 
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;

-- Check index usage
SELECT 
  schemaname,
  tablename,
  indexname,
  idx_scan,
  idx_tup_read,
  idx_tup_fetch
FROM pg_stat_user_indexes
ORDER BY idx_scan DESC;

-- Check slow queries
SELECT 
  query,
  calls,
  total_time,
  mean_time,
  rows
FROM pg_stat_statements
ORDER BY mean_time DESC
LIMIT 10;
```

### Regular Maintenance

```sql
-- Update table statistics
ANALYZE users;
ANALYZE todos;

-- Vacuum tables (PostgreSQL 13+)
VACUUM (ANALYZE) users;
VACUUM (ANALYZE) todos;

-- Reindex if needed
REINDEX TABLE users;
REINDEX TABLE todos;
```

## Security Considerations

### Data Protection

1. **Password Hashing**: All passwords are hashed using bcrypt
2. **SQL Injection Prevention**: Prisma provides parameterized queries
3. **Access Control**: Database user has minimal required privileges
4. **Encryption**: Enable SSL/TLS for database connections

### Database User Permissions

```sql
-- Create application user with minimal privileges
CREATE USER todo_app WITH PASSWORD 'secure_password';

-- Grant necessary permissions
GRANT CONNECT ON DATABASE todo_db TO todo_app;
GRANT USAGE ON SCHEMA public TO todo_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO todo_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO todo_app;

-- Revoke unnecessary permissions
REVOKE CREATE ON SCHEMA public FROM todo_app;
REVOKE DROP ON SCHEMA public FROM todo_app;
```

## Troubleshooting

### Common Issues

1. **Connection Timeout**
```env
# Increase connection timeout
DATABASE_URL="postgresql://user:pass@host:5432/db?connect_timeout=30"
```

2. **Connection Pool Exhaustion**
```typescript
// Monitor connection usage
prisma.$on('query', (e) => {
  console.log('Query: ' + e.query);
  console.log('Duration: ' + e.duration + 'ms');
});
```

3. **Migration Failures**
```bash
# Check migration status
npx prisma migrate status

# Reset if needed (development only)
npx prisma migrate reset

# Manual migration
npx prisma db push
```

### Performance Issues

1. **Slow Queries**: Use `EXPLAIN ANALYZE` to analyze query plans
2. **Missing Indexes**: Monitor slow query logs and add appropriate indexes
3. **Connection Issues**: Check connection pool settings and database load

## Future Enhancements

### Planned Features

1. **Soft Deletes**: Add `deletedAt` field for data recovery
2. **Audit Logging**: Track all data changes
3. **Multi-tenancy**: Support for multiple organizations
4. **Real-time Sync**: WebSocket support for live updates
5. **Advanced Search**: Full-text search with Elasticsearch integration
