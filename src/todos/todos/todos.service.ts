import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  Logger,
  BadRequestException,
} from '@nestjs/common';
import { CreateTodoDto } from './dto/create-todo.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';
import { PrismaService } from '../../prisma.service';
import { FilterTodoDto } from './dto/filter-todo.dto';
import { Todo } from './entities/todo.entity';
import { PaginatedResponseDto, PaginationMetaDto } from './dto/pagination-response.dto';

@Injectable()
export class TodosService {
  private readonly logger = new Logger(TodosService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(createTodoDto: CreateTodoDto, userId: string): Promise<Todo> {
    try {
      const result = await this.prisma.todo.create({
        data: {
          ...createTodoDto,
          dueDate: new Date(createTodoDto.dueDate),
          user: {
            connect: { id: userId },
          },
        },
      });

      return result;
    } catch (error) {
      this.logger.error(`Failed to create todo: ${error.message}`, error.stack);
      throw new BadRequestException('Failed to create todo. Please try again.');
    }
  }

  async findAll(filterDto: FilterTodoDto, userId: string): Promise<PaginatedResponseDto<Todo>> {
    try {
      const { completed, sortBy, page = 1, limit = 10 } = filterDto;

      // Validate pagination parameters
      if (page < 1 || limit < 1 || limit > 100) {
        throw new BadRequestException('Invalid pagination parameters');
      }

      // Calculate skip value for pagination
      const skip = (page - 1) * limit;

      // Build where clause
      const whereClause = {
        userId,
        ...(completed !== undefined && { completed }),
      };

      // Build orderBy clause based on sortBy
      let orderBy: any[] = [];
      switch (sortBy) {
        case 'priority':
          orderBy = [
            { priority: 'desc' },
            { dueDate: 'asc' },
            { createdAt: 'asc' },
          ];
          break;
        case 'dueDate':
          orderBy = [
            { dueDate: 'asc' },
            { priority: 'desc' },
            { createdAt: 'asc' },
          ];
          break;
        case 'createdAt':
          orderBy = [
            { createdAt: 'desc' },
            { priority: 'desc' },
            { dueDate: 'asc' },
          ];
          break;
        default:
          orderBy = [
            { priority: 'desc' },
            { dueDate: 'asc' },
            { createdAt: 'asc' },
          ];
      }

      // Execute queries in parallel for better performance
      const [todos, total] = await Promise.all([
        this.prisma.todo.findMany({
          where: whereClause,
          orderBy,
          skip,
          take: limit,
        }),
        this.prisma.todo.count({
          where: whereClause,
        }),
      ]);

      // Calculate pagination metadata
      const totalPages = Math.ceil(total / limit);
      const hasNextPage = page < totalPages;
      const hasPrevPage = page > 1;

      const meta: PaginationMetaDto = {
        page,
        limit,
        total,
        totalPages,
        hasNextPage,
        hasPrevPage,
      };

      return {
        data: todos,
        meta,
      };
    } catch (error) {
      this.logger.error(`Failed to fetch todos: ${error.message}`, error.stack);
      
      // Re-throw BadRequestException as is
      if (error instanceof BadRequestException) {
        throw error;
      }
      
      // Handle other errors gracefully
      throw new BadRequestException('Failed to fetch todos. Please try again.');
    }
  }

  private async findOne(id: string, userId: string): Promise<Todo> {
    const todo = await this.prisma.todo.findUnique({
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

    return await this.prisma.todo.update({
      where: { id },
      data: {
        ...updateTodoDto,
        ...(updateTodoDto.dueDate && {
          dueDate: new Date(updateTodoDto.dueDate),
        }),
      },
    });
  }

  async remove(
    id: string,
    userId: string,
  ): Promise<{ success: boolean; message: string }> {
    await this.findOne(id, userId);

    await this.prisma.todo.delete({
      where: { id },
    });

    return { success: true, message: 'Todo deleted successfully' };
  }
}
