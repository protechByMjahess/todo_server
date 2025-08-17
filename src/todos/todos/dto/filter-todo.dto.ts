import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsEnum, IsOptional } from 'class-validator';
import { Transform } from 'class-transformer';

export enum TodoSortField {
  DUE_DATE = 'dueDate',
  PRIORITY = 'priority',
  CREATED_AT = 'createdAt',
}

export class FilterTodoDto {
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
    return value;
  })
  completed?: boolean;

  @ApiProperty({
    description: 'Field to sort by',
    required: false,
    enum: TodoSortField,
    default: TodoSortField.DUE_DATE,
  })
  @IsOptional()
  @IsEnum(TodoSortField)
  sortBy?: TodoSortField = TodoSortField.DUE_DATE;
}
