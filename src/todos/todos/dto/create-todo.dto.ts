import {
  IsBoolean,
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsOptional,
  Max,
  Min,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateTodoDto {
  @ApiProperty({
    description: 'The title of the todo item',
    example: 'Complete project documentation',
  })
  @IsNotEmpty()
  title: string;

  @ApiProperty({
    description: 'The description of the todo item',
    example: 'Complete the project documentation',
  })
  @IsNotEmpty()
  description: string;

  @ApiProperty({
    description:
      'The priority level of the todo item (1: Low, 2: Medium, 3: High)',
    example: 2,
    minimum: 1,
    maximum: 3,
  })
  @IsInt()
  @Min(1)
  @Max(3)
  priority: number;

  @ApiProperty({
    description: 'The due date of the todo item',
    example: '2023-12-31T23:59:59Z',
  })
  @IsDateString()
  dueDate: string;

  @ApiProperty({
    description: 'Whether the todo item is completed',
    example: false,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  completed?: boolean;

  @ApiProperty({
    description: 'Whether the todo item is pinned',
    example: false,
    required: false,
    default: false,
  })
  @IsBoolean()
  @IsOptional()
  isPinned?: boolean;
}
