# Todo Schema Update

## Overview
The todo schema has been updated to include a required `title` field and rename the `date` field to `dueDate` for better clarity.

## Changes Made

### 1. Database Schema (Prisma)
- Added `title` field as a required String
- Renamed `date` field to `dueDate` for better clarity

### 2. Entity Updates
- Updated `Todo` entity to include `title` field
- Renamed `date` to `dueDate`

### 3. DTO Updates
- **CreateTodoDto**: Added required `title` field, renamed `date` to `dueDate`
- **UpdateTodoDto**: Added optional `title` field, renamed `date` to `dueDate`
- **FilterTodoDto**: Updated sort field from `DATE` to `DUE_DATE`

### 4. Service Updates
- Updated `TodosService` to handle new field names
- Modified sorting logic to use `dueDate` instead of `date`

## Migration Steps

### 1. Run Database Migration
```bash
# Navigate to the prisma directory
cd prisma

# Run the migration script
npx ts-node migrate-todo-schema.ts
```

### 2. Update Prisma Client
```bash
# Generate the updated Prisma client
npx prisma generate
```

### 3. Restart Your Application
After running the migration, restart your NestJS application to ensure all changes take effect.

## API Changes

### Create Todo
**Before:**
```json
{
  "description": "Complete project documentation",
  "priority": 2,
  "date": "2023-12-31T23:59:59Z"
}
```

**After:**
```json
{
  "title": "Complete project documentation",
  "description": "Complete the project documentation",
  "priority": 2,
  "dueDate": "2023-12-31T23:59:59Z"
}
```

### Update Todo
**Before:**
```json
{
  "date": "2023-12-31T23:59:59Z"
}
```

**After:**
```json
{
  "dueDate": "2023-12-31T23:59:59Z"
}
```

## Validation Rules

- **title**: Required, non-empty string
- **description**: Required, non-empty string  
- **priority**: Required, integer between 1-3
- **dueDate**: Required, valid date string
- **completed**: Optional, boolean (defaults to false)

## Error Handling

The application includes comprehensive error validation to prevent crashes:
- All required fields are validated using `@IsNotEmpty()`
- Date fields are validated using `@IsDateString()`
- Priority values are validated using `@IsInt()`, `@Min(1)`, `@Max(3)`
- Database operations are wrapped in try-catch blocks
- User permissions are validated before any operation

## Rollback

If you need to rollback these changes, you can:
1. Restore the previous Prisma schema
2. Run a reverse migration to remove the `title` column and rename `dueDate` back to `date`
3. Restore the previous code files

## Testing

After migration, test the following endpoints:
- `POST /todos` - Create todo with title and dueDate
- `GET /todos` - Verify todos are returned with new fields
- `PATCH /todos/:id` - Update todo fields
- `DELETE /todos/:id` - Delete todo
