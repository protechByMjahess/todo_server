import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEnum,
  IsOptional,
  IsInt,
  Min,
  Max,
  IsString,
  IsDateString,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';

export enum TodoSortField {
  DUE_DATE = 'dueDate',
  PRIORITY = 'priority',
  CREATED_AT = 'createdAt',
  TITLE = 'title',
}

export class FilterTodoDto {
  @ApiProperty({
    description: 'Filter todos by title (partial match)',
    required: false,
    example: 'meeting',
  })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiProperty({
    description: 'Filter todos by description (partial match)',
    required: false,
    example: 'prepare agenda',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'Filter todos by completion status',
    required: false,
    example: false,
  })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value as boolean;
  })
  completed?: boolean;

  @ApiProperty({
    description: 'Filter todos by minimum priority (1-5)',
    required: false,
    minimum: 1,
    maximum: 5,
    example: 3,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Min priority must be an integer' })
  @Min(1, { message: 'Min priority must be at least 1' })
  @Max(5, { message: 'Min priority cannot exceed 5' })
  minPriority?: number;

  @ApiProperty({
    description: 'Filter todos by maximum priority (1-5)',
    required: false,
    minimum: 1,
    maximum: 5,
    example: 5,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Max priority must be an integer' })
  @Min(1, { message: 'Max priority must be at least 1' })
  @Max(5, { message: 'Max priority cannot exceed 5' })
  maxPriority?: number;

  @ApiProperty({
    description: 'Filter todos by exact priority (1-5)',
    required: false,
    minimum: 1,
    maximum: 5,
    example: 4,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Priority must be an integer' })
  @Min(1, { message: 'Priority must be at least 1' })
  @Max(5, { message: 'Priority cannot exceed 5' })
  priority?: number;

  @ApiProperty({
    description: 'Filter todos by due date from (ISO date string)',
    required: false,
    example: '2024-01-01T00:00:00.000Z',
  })
  @IsOptional()
  @IsDateString()
  dueDateFrom?: string;

  @ApiProperty({
    description: 'Filter todos by due date to (ISO date string)',
    required: false,
    example: '2024-12-31T23:59:59.999Z',
  })
  @IsOptional()
  @IsDateString()
  dueDateTo?: string;

  @ApiProperty({
    description: 'Filter todos by due date (exact match, ISO date string)',
    required: false,
    example: '2024-06-15T00:00:00.000Z',
  })
  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @ApiProperty({
    description: 'Field to sort by',
    required: false,
    enum: TodoSortField,
    default: TodoSortField.DUE_DATE,
  })
  @IsOptional()
  @IsEnum(TodoSortField)
  sortBy?: TodoSortField = TodoSortField.DUE_DATE;

  @ApiProperty({
    description: 'Page number (1-based)',
    required: false,
    minimum: 1,
    default: 1,
    example: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Page must be an integer' })
  @Min(1, { message: 'Page must be at least 1' })
  page?: number = 1;

  @ApiProperty({
    description: 'Number of items per page',
    required: false,
    minimum: 1,
    maximum: 100,
    default: 10,
    example: 10,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Limit must be an integer' })
  @Min(1, { message: 'Limit must be at least 1' })
  @Max(100, { message: 'Limit cannot exceed 100' })
  limit?: number = 10;
}
