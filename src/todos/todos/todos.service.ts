import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { CreateTodoDto } from './dto/create-todo.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';
import { PrismaService } from '../../prisma.service';
import { FilterTodoDto, TodoSortField } from './dto/filter-todo.dto';
import { Todo } from './entities/todo.entity';

@Injectable()
export class TodosService {
  private readonly logger = new Logger(TodosService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(createTodoDto: CreateTodoDto, userId: string): Promise<Todo> {
    const result = await (this.prisma as any).todo.create({
      data: {
        ...createTodoDto,
        dueDate: new Date(createTodoDto.dueDate),
        user: {
          connect: { id: userId },
        },
      },
    });

    return result;
  }

  async findAll(filterDto: FilterTodoDto, userId: string): Promise<Todo[]> {
    const { completed, sortBy = TodoSortField.DUE_DATE } = filterDto;

    return await (this.prisma as any).todo.findMany({
      where: {
        userId,
        ...(completed !== undefined && { completed }),
      },
      orderBy: [
        { priority: 'desc' },      // Primary: Order by priority (highest first)
        { dueDate: 'asc' },        // Secondary: Order by due date (earliest first)
        { createdAt: 'asc' }       // Tertiary: Order by creation time for consistency
      ],
    });
  }

  private async findOne(id: string, userId: string): Promise<Todo> {
    const todo = await (this.prisma as any).todo.findUnique({
      where: { id },
    });

    if (!todo) {
      throw new NotFoundException(`Todo with ID ${id} not found`);
    }

    if (todo.userId !== userId) {
      throw new ForbiddenException(
        'You do not have permission to access this todo',
      );
    }

    return todo;
  }

  async update(
    id: string,
    updateTodoDto: UpdateTodoDto,
    userId: string,
  ): Promise<Todo> {
    await this.findOne(id, userId);

    return await (this.prisma as any).todo.update({
      where: { id },
      data: {
        ...updateTodoDto,
        ...(updateTodoDto.dueDate && { dueDate: new Date(updateTodoDto.dueDate) }),
      },
    });
  }

  async remove(
    id: string,
    userId: string,
  ): Promise<{ success: boolean; message: string }> {
    await this.findOne(id, userId);

    await (this.prisma as any).todo.delete({
      where: { id },
    });

    return { success: true, message: 'Todo deleted successfully' };
  }
}
