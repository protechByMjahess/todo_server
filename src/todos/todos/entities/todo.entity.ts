import { ApiProperty } from '@nestjs/swagger';

export class Todo {
  @ApiProperty({ description: 'The unique identifier of the todo item' })
  id: string;

  @ApiProperty({ description: 'The title of the todo item' })
  title: string;

  @ApiProperty({ description: 'The description of the todo item' })
  description: string;

  @ApiProperty({
    description:
      'The priority level of the todo item (1: Low, 2: Medium, 3: High)',
    minimum: 1,
    maximum: 3,
  })
  priority: number;

  @ApiProperty({ description: 'The due date of the todo item' })
  dueDate: Date;

  @ApiProperty({ description: 'Whether the todo item is completed' })
  completed: boolean;

  @ApiProperty({ description: 'Whether the todo item is pinned' })
  isPinned: boolean;

  @ApiProperty({ description: 'The creation timestamp of the todo item' })
  createdAt: Date;

  @ApiProperty({ description: 'The last update timestamp of the todo item' })
  updatedAt: Date;

  @ApiProperty({ description: 'The ID of the user who owns this todo item' })
  userId: string;
}
