import { PartialType } from '@nestjs/swagger';
import { CreateTodoDto } from './create-todo.dto';

export class UpdateTodoDto extends PartialType(CreateTodoDto) {
  title?: string;
  description?: string;
  priority?: number;
  dueDate?: string;
  completed?: boolean;
  isPinned?: boolean;
}
