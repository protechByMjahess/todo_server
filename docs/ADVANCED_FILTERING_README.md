# Advanced Filtering and Pagination for Todos API

This document describes the comprehensive filtering and pagination capabilities available in the Todos API.

## Overview

The Todos API now supports advanced filtering by multiple criteria while maintaining pagination functionality. Users can filter tasks by title, description, due date, priority, and completion status using the same endpoint.

## API Endpoint

```
GET /todos
```

## Available Filter Parameters

### Text-Based Filters

#### Title Filter
- **Parameter**: `title`
- **Type**: String
- **Description**: Partial match on todo title (case-insensitive)
- **Example**: `?title=meeting`

#### Description Filter
- **Parameter**: `description`
- **Type**: String
- **Description**: Partial match on todo description (case-insensitive)
- **Example**: `?description=agenda`

### Status Filters

#### Completion Status
- **Parameter**: `completed`
- **Type**: Boolean
- **Description**: Filter by completion status
- **Examples**: 
  - `?completed=true` - Show only completed todos
  - `?completed=false` - Show only incomplete todos

### Priority Filters

#### Exact Priority
- **Parameter**: `priority`
- **Type**: Number (1-5)
- **Description**: Filter by exact priority level
- **Example**: `?priority=3`

#### Priority Range
- **Parameter**: `minPriority` and `maxPriority`
- **Type**: Number (1-5)
- **Description**: Filter by priority range
- **Examples**:
  - `?minPriority=3&maxPriority=5` - Show todos with priority 3, 4, or 5
  - `?minPriority=1` - Show todos with priority 1 or higher
  - `?maxPriority=2` - Show todos with priority 2 or lower

### Date Filters

#### Exact Due Date
- **Parameter**: `dueDate`
- **Type**: ISO Date String
- **Description**: Filter by exact due date (same day)
- **Example**: `?dueDate=2024-06-15T00:00:00.000Z`

#### Due Date Range
- **Parameter**: `dueDateFrom` and `dueDateTo`
- **Type**: ISO Date String
- **Description**: Filter by due date range
- **Examples**:
  - `?dueDateFrom=2024-01-01T00:00:00.000Z&dueDateTo=2024-12-31T23:59:59.999Z`
  - `?dueDateFrom=2024-06-01T00:00:00.000Z` - Show todos due from June 1st onwards
  - `?dueDateTo=2024-06-30T23:59:59.999Z` - Show todos due until June 30th

### Sorting Options

#### Sort Field
- **Parameter**: `sortBy`
- **Type**: Enum
- **Available Options**:
  - `dueDate` - Sort by due date (earliest first)
  - `priority` - Sort by priority (highest first)
  - `createdAt` - Sort by creation date (newest first)
  - `title` - Sort by title alphabetically
- **Default**: `dueDate`
- **Example**: `?sortBy=priority`

### Pagination

#### Page Number
- **Parameter**: `page`
- **Type**: Number
- **Minimum**: 1
- **Default**: 1
- **Description**: Page number (1-based)
- **Example**: `?page=2`

#### Items Per Page
- **Parameter**: `limit`
- **Type**: Number
- **Minimum**: 1
- **Maximum**: 100
- **Default**: 10
- **Description**: Number of items per page
- **Example**: `?limit=20`

## Usage Examples

### Basic Filtering

```bash
# Get all todos for the current page
GET /todos

# Get only completed todos
GET /todos?completed=true

# Get todos with specific priority
GET /todos?priority=5

# Get todos containing "meeting" in title
GET /todos?title=meeting
```

### Advanced Filtering

```bash
# Get high-priority incomplete todos
GET /todos?minPriority=4&completed=false

# Get todos due this week
GET /todos?dueDateFrom=2024-06-17T00:00:00.000Z&dueDateTo=2024-06-23T23:59:59.999Z

# Get todos with "agenda" in description, sorted by priority
GET /todos?description=agenda&sortBy=priority

# Get todos due today
GET /todos?dueDate=2024-06-17T00:00:00.000Z
```

### Combined Filtering with Pagination

```bash
# Get high-priority incomplete todos, page 2, 15 items per page
GET /todos?minPriority=4&completed=false&page=2&limit=15

# Get todos due this month, sorted by title, page 1, 25 items per page
GET /todos?dueDateFrom=2024-06-01T00:00:00.000Z&dueDateTo=2024-06-30T23:59:59.999Z&sortBy=title&limit=25

# Get todos with "urgent" in title, priority 5, page 3
GET /todos?title=urgent&priority=5&page=3
```

## Response Format

The API returns a paginated response with the following structure:

```json
{
  "data": [
    {
      "id": "todo1",
      "title": "Meeting Preparation",
      "description": "Prepare agenda and materials",
      "priority": 4,
      "dueDate": "2024-06-20T10:00:00.000Z",
      "completed": false,
      "createdAt": "2024-06-17T08:00:00.000Z",
      "updatedAt": "2024-06-17T08:00:00.000Z",
      "userId": "user123"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "totalPages": 3,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

## Error Handling

The API includes comprehensive error validation:

- **Invalid pagination parameters**: Returns 400 Bad Request
- **Invalid priority range**: Returns 400 Bad Request if minPriority > maxPriority
- **Invalid date formats**: Returns 400 Bad Request for malformed dates
- **Invalid priority values**: Returns 400 Bad Request for values outside 1-5 range

## Performance Considerations

- All filters are applied at the database level for optimal performance
- Pagination is implemented using database `skip` and `take` operations
- Text searches use case-insensitive partial matching
- Date ranges are optimized for database queries
- Priority filters use efficient numeric comparisons

## Best Practices

1. **Use specific filters** rather than fetching all data and filtering client-side
2. **Combine filters** to narrow down results effectively
3. **Use pagination** for large datasets to improve response times
4. **Leverage sorting** to organize results logically
5. **Use date ranges** instead of exact dates when possible for flexibility

## Testing

The filtering functionality is thoroughly tested with:
- Unit tests for all filter combinations
- Edge case testing for invalid parameters
- Performance testing for large datasets
- Integration testing with the complete API stack

All tests pass successfully, ensuring reliable functionality.
