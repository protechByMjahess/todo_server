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
import { FilterTodoDto, TodoSortField } from './dto/filter-todo.dto';
import { Todo } from './entities/todo.entity';
import {
  PaginatedResponseDto,
  PaginationMetaDto,
} from './dto/pagination-response.dto';

@Injectable()
export class TodosService {
  private readonly logger = new Logger(TodosService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(createTodoDto: CreateTodoDto, userId: string): Promise<Todo> {
    try {
      // If trying to create a pinned todo, check if user already has 3 pinned todos
      if (createTodoDto.isPinned === true) {
        const pinnedCount = await this.prisma.todo.count({
          where: {
            userId,
            isPinned: true,
          },
        });

        if (pinnedCount >= 3) {
          throw new BadRequestException(
            'You can only pin a maximum of 3 todos',
          );
        }
      }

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

  async findAll(
    filterDto: FilterTodoDto,
    userId: string,
  ): Promise<PaginatedResponseDto<Todo>> {
    try {
      const {
        title,
        description,
        completed,
        priority,
        minPriority,
        maxPriority,
        dueDate,
        dueDateFrom,
        dueDateTo,
        sortBy,
        page = 1,
        limit = 10,
      } = filterDto;

      // Validate pagination parameters
      if (page < 1 || limit < 1 || limit > 100) {
        throw new BadRequestException('Invalid pagination parameters');
      }

      // Validate priority range if both min and max are provided
      if (
        minPriority !== undefined &&
        maxPriority !== undefined &&
        minPriority > maxPriority
      ) {
        throw new BadRequestException(
          'Min priority cannot be greater than max priority',
        );
      }

      // Calculate skip value for pagination
      const skip = (page - 1) * limit;

      // Build where clause
      const whereClause: any = {
        userId,
      };

      // Add title filter (case-insensitive partial match)
      if (title) {
        whereClause.title = {
          contains: title,
          mode: 'insensitive',
        };
      }

      // Add description filter (case-insensitive partial match)
      if (description) {
        whereClause.description = {
          contains: description,
          mode: 'insensitive',
        };
      }

      // Add completion status filter
      if (completed !== undefined) {
        whereClause.completed = completed;
      }

      // Add priority filters
      if (priority !== undefined) {
        whereClause.priority = priority;
      } else {
        if (minPriority !== undefined || maxPriority !== undefined) {
          whereClause.priority = {};
          if (minPriority !== undefined) {
            whereClause.priority.gte = minPriority;
          }
          if (maxPriority !== undefined) {
            whereClause.priority.lte = maxPriority;
          }
        }
      }

      // Add due date filters
      if (dueDate) {
        // Exact date match (same day)
        const date = new Date(dueDate);
        const startOfDay = new Date(
          date.getFullYear(),
          date.getMonth(),
          date.getDate(),
        );
        const endOfDay = new Date(
          date.getFullYear(),
          date.getMonth(),
          date.getDate(),
          23,
          59,
          59,
          999,
        );

        whereClause.dueDate = {
          gte: startOfDay,
          lte: endOfDay,
        };
      } else {
        if (dueDateFrom || dueDateTo) {
          whereClause.dueDate = {};
          if (dueDateFrom) {
            whereClause.dueDate.gte = new Date(dueDateFrom);
          }
          if (dueDateTo) {
            whereClause.dueDate.lte = new Date(dueDateTo);
          }
        }
      }

      // Build orderBy clause based on sortBy
      const orderBy: any[] = [];

      // Always put pinned todos first
      orderBy.push({ isPinned: 'desc' });

      switch (sortBy) {
        case TodoSortField.PRIORITY:
          orderBy.push(
            { priority: 'desc' },
            { dueDate: 'asc' },
            { createdAt: 'asc' },
          );
          break;
        case TodoSortField.DUE_DATE:
          orderBy.push(
            { dueDate: 'asc' },
            { priority: 'desc' },
            { createdAt: 'asc' },
          );
          break;
        case TodoSortField.CREATED_AT:
          orderBy.push(
            { createdAt: 'desc' },
            { priority: 'desc' },
            { dueDate: 'asc' },
          );
          break;
        case TodoSortField.TITLE:
          orderBy.push(
            { title: 'asc' },
            { priority: 'desc' },
            { dueDate: 'asc' },
          );
          break;
        default:
          orderBy.push(
            { priority: 'desc' },
            { dueDate: 'asc' },
            { createdAt: 'asc' },
          );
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

    // If trying to pin a todo, check if user already has 3 pinned todos
    if (updateTodoDto.isPinned === true) {
      const pinnedCount = await this.prisma.todo.count({
        where: {
          userId,
          isPinned: true,
          id: { not: id }, // Exclude current todo from count
        },
      });

      if (pinnedCount >= 3) {
        throw new BadRequestException('You can only pin a maximum of 3 todos');
      }
    }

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
