import { Test, TestingModule } from '@nestjs/testing';
import { TodosService } from './todos.service';
import { PrismaService } from '../../prisma.service';
import { CreateTodoDto } from './dto/create-todo.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';
import { NotFoundException, ForbiddenException } from '@nestjs/common';
import { FilterTodoDto, TodoSortField } from './dto/filter-todo.dto';
import { BadRequestException } from '@nestjs/common';

describe('TodosService', () => {
  let service: TodosService;

  const mockPrismaService = {
    todo: {
      create: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    $connect: jest.fn(),
    $disconnect: jest.fn(),
    $queryRaw: jest.fn(),
  };

  const mockLogger = {
    error: jest.fn(),
    warn: jest.fn(),
    log: jest.fn(),
    debug: jest.fn(),
    verbose: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TodosService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    })
      .setLogger(mockLogger)
      .compile();

    service = module.get<TodosService>(TodosService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a todo with required fields', async () => {
      const createTodoDto: CreateTodoDto = {
        title: 'Test Todo',
        description: 'Test Description',
        priority: 2,
        dueDate: '2023-12-31T23:59:59Z',
      };

      const userId = 'user123';
      const expectedTodo = {
        id: 'todo123',
        title: 'Test Todo',
        description: 'Test Description',
        priority: 2,
        dueDate: new Date('2023-12-31T23:59:59Z'),
        completed: false,
        isPinned: false,
        createdAt: new Date(),
        updatedAt: new Date(),
        userId: 'user123',
      };

      mockPrismaService.todo.create.mockResolvedValue(expectedTodo);

      const result = await service.create(createTodoDto, userId);

      expect(result).toEqual(expectedTodo);
      expect(mockPrismaService.todo.create).toHaveBeenCalledWith({
        data: {
          ...createTodoDto,
          dueDate: new Date(createTodoDto.dueDate),
          user: {
            connect: { id: userId },
          },
        },
      });
    });
  });

  describe('findAll', () => {
    it('should return todos for a user', async () => {
      const userId = 'user123';
      const expectedTodos = [
        {
          id: 'todo1',
          title: 'Todo 1',
          description: 'Description 1',
          priority: 3,
          dueDate: new Date(),
          completed: false,
          isPinned: false,
          createdAt: new Date(),
          updatedAt: new Date(),
          userId: 'user123',
        },
      ];

      mockPrismaService.todo.findMany.mockResolvedValue(expectedTodos);
      mockPrismaService.todo.count.mockResolvedValue(1);

      const result = await service.findAll({}, userId);

      expect(result.data).toEqual(expectedTodos);
      expect(result.meta.page).toBe(1);
      expect(result.meta.limit).toBe(10);
      expect(result.meta.total).toBe(1);
      expect(result.meta.totalPages).toBe(1);
      expect(result.meta.hasNextPage).toBe(false);
      expect(result.meta.hasPrevPage).toBe(false);
      expect(mockPrismaService.todo.findMany).toHaveBeenCalledWith({
        where: { userId: 'user123' },
        orderBy: [
          { isPinned: 'desc' },
          { priority: 'desc' },
          { dueDate: 'asc' },
          { createdAt: 'asc' },
        ],
        skip: 0,
        take: 10,
      });
      expect(mockPrismaService.todo.count).toHaveBeenCalledWith({
        where: { userId: 'user123' },
      });
    });

    it('should filter by completed status when provided', async () => {
      const userId = 'user123';
      const filterDto = { completed: true };
      const expectedTodos = [
        {
          id: 'todo1',
          title: 'Completed Todo',
          description: 'Description 1',
          priority: 3,
          dueDate: new Date(),
          completed: true,
          isPinned: false,
          createdAt: new Date(),
          updatedAt: new Date(),
          userId: 'user123',
        },
      ];

      mockPrismaService.todo.findMany.mockResolvedValue(expectedTodos);
      mockPrismaService.todo.count.mockResolvedValue(1);

      const result = await service.findAll(filterDto, userId);

      expect(result.data).toEqual(expectedTodos);
      expect(result.meta.page).toBe(1);
      expect(result.meta.limit).toBe(10);
      expect(result.meta.total).toBe(1);
      expect(result.meta.totalPages).toBe(1);
      expect(result.meta.hasNextPage).toBe(false);
      expect(result.meta.hasPrevPage).toBe(false);
      expect(mockPrismaService.todo.findMany).toHaveBeenCalledWith({
        where: {
          userId: 'user123',
          completed: true,
        },
        orderBy: [
          { isPinned: 'desc' },
          { priority: 'desc' },
          { dueDate: 'asc' },
          { createdAt: 'asc' },
        ],
        skip: 0,
        take: 10,
      });
      expect(mockPrismaService.todo.count).toHaveBeenCalledWith({
        where: {
          userId: 'user123',
          completed: true,
        },
      });
    });
  });

  describe('findOne', () => {
    it('should throw NotFoundException when todo not found', async () => {
      const todoId = 'nonexistent';
      const userId = 'user123';

      mockPrismaService.todo.findUnique.mockResolvedValue(null);

      await expect(service['findOne'](todoId, userId)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw ForbiddenException when user does not own todo', async () => {
      const todoId = 'todo123';
      const userId = 'user123';
      const todo = {
        id: 'todo123',
        userId: 'differentUser',
        title: 'Test Todo',
        description: 'Test Description',
        priority: 2,
        dueDate: new Date(),
        completed: false,
        isPinned: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrismaService.todo.findUnique.mockResolvedValue(todo);

      await expect(service['findOne'](todoId, userId)).rejects.toThrow(
        ForbiddenException,
      );
    });
  });

  describe('update', () => {
    it('should update a todo successfully', async () => {
      const todoId = 'todo123';
      const userId = 'user123';
      const updateTodoDto: UpdateTodoDto = {
        title: 'Updated Todo',
        completed: true,
      };

      const existingTodo = {
        id: todoId,
        userId,
        title: 'Original Todo',
        description: 'Original Description',
        priority: 2,
        dueDate: new Date(),
        completed: false,
        isPinned: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const updatedTodo = {
        ...existingTodo,
        ...updateTodoDto,
        updatedAt: new Date(),
      };

      mockPrismaService.todo.findUnique.mockResolvedValue(existingTodo);
      mockPrismaService.todo.update.mockResolvedValue(updatedTodo);

      const result = await service.update(todoId, updateTodoDto, userId);

      expect(result).toEqual(updatedTodo);
      expect(mockPrismaService.todo.update).toHaveBeenCalledWith({
        where: { id: todoId },
        data: updateTodoDto,
      });
    });

    it('should pin a todo successfully when user has less than 3 pinned todos', async () => {
      const todoId = 'todo123';
      const userId = 'user123';
      const updateTodoDto: UpdateTodoDto = {
        isPinned: true,
      };

      const existingTodo = {
        id: todoId,
        userId,
        title: 'Original Todo',
        description: 'Original Description',
        priority: 2,
        dueDate: new Date(),
        completed: false,
        isPinned: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const updatedTodo = {
        ...existingTodo,
        ...updateTodoDto,
        updatedAt: new Date(),
      };

      // Mock that user only has 1 pinned todo (excluding current one)
      mockPrismaService.todo.count.mockResolvedValue(1);
      mockPrismaService.todo.findUnique.mockResolvedValue(existingTodo);
      mockPrismaService.todo.update.mockResolvedValue(updatedTodo);

      const result = await service.update(todoId, updateTodoDto, userId);

      expect(result).toEqual(updatedTodo);
      expect(mockPrismaService.todo.count).toHaveBeenCalledWith({
        where: {
          userId,
          isPinned: true,
          id: { not: todoId },
        },
      });
      expect(mockPrismaService.todo.update).toHaveBeenCalledWith({
        where: { id: todoId },
        data: updateTodoDto,
      });
    });

    it('should throw BadRequestException when trying to pin more than 3 todos', async () => {
      const todoId = 'todo123';
      const userId = 'user123';
      const updateTodoDto: UpdateTodoDto = {
        isPinned: true,
      };

      const existingTodo = {
        id: todoId,
        userId,
        title: 'Original Todo',
        description: 'Original Description',
        priority: 2,
        dueDate: new Date(),
        completed: false,
        isPinned: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Mock that user already has 3 pinned todos
      mockPrismaService.todo.count.mockResolvedValue(3);
      mockPrismaService.todo.findUnique.mockResolvedValue(existingTodo);

      await expect(
        service.update(todoId, updateTodoDto, userId),
      ).rejects.toThrow(BadRequestException);
      expect(mockPrismaService.todo.count).toHaveBeenCalledWith({
        where: {
          userId,
          isPinned: true,
          id: { not: todoId },
        },
      });
    });
  });

  describe('remove', () => {
    it('should remove a todo successfully', async () => {
      const todoId = 'todo123';
      const userId = 'user123';

      const existingTodo = {
        id: todoId,
        userId,
        title: 'Todo to Delete',
        description: 'Description',
        priority: 2,
        dueDate: new Date(),
        completed: false,
        isPinned: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrismaService.todo.findUnique.mockResolvedValue(existingTodo);
      mockPrismaService.todo.delete.mockResolvedValue(existingTodo);

      const result = await service.remove(todoId, userId);

      expect(result).toEqual({
        success: true,
        message: 'Todo deleted successfully',
      });
      expect(mockPrismaService.todo.delete).toHaveBeenCalledWith({
        where: { id: todoId },
      });
    });
  });

  describe('findAll with pagination', () => {
    it('should return paginated todos with correct metadata', async () => {
      const mockTodos = [
        {
          id: '1',
          title: 'Todo 1',
          description: 'Description 1',
          priority: 1,
          dueDate: new Date(),
          completed: false,
          isPinned: false,
          userId: 'user1',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: '2',
          title: 'Todo 2',
          description: 'Description 2',
          priority: 2,
          dueDate: new Date(),
          completed: false,
          isPinned: false,
          userId: 'user1',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      const mockTotal = 25;

      mockPrismaService.todo.findMany.mockResolvedValue(mockTodos);
      mockPrismaService.todo.count.mockResolvedValue(mockTotal);

      const filterDto: FilterTodoDto = {
        page: 2,
        limit: 10,
        completed: false,
        sortBy: TodoSortField.PRIORITY,
      };

      const result = await service.findAll(filterDto, 'user1');

      expect(result.data).toEqual(mockTodos);
      expect(result.meta.page).toBe(2);
      expect(result.meta.limit).toBe(10);
      expect(result.meta.total).toBe(25);
      expect(result.meta.totalPages).toBe(3);
      expect(result.meta.hasNextPage).toBe(true);
      expect(result.meta.hasPrevPage).toBe(true);

      expect(mockPrismaService.todo.findMany).toHaveBeenCalledWith({
        where: { userId: 'user1', completed: false },
        orderBy: [
          { isPinned: 'desc' },
          { priority: 'desc' },
          { dueDate: 'asc' },
          { createdAt: 'asc' },
        ],
        skip: 10,
        take: 10,
      });

      expect(mockPrismaService.todo.count).toHaveBeenCalledWith({
        where: { userId: 'user1', completed: false },
      });
    });

    it('should throw BadRequestException for invalid pagination parameters', async () => {
      const filterDto: FilterTodoDto = {
        page: 0,
        limit: 5,
      };

      await expect(service.findAll(filterDto, 'user1')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should use default pagination values when not provided', async () => {
      const mockTodos = [
        {
          id: '1',
          title: 'Todo 1',
          description: 'Description 1',
          priority: 1,
          dueDate: new Date(),
          completed: false,
          userId: 'user1',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockPrismaService.todo.findMany.mockResolvedValue(mockTodos);
      mockPrismaService.todo.count.mockResolvedValue(1);

      const filterDto: FilterTodoDto = {};

      const result = await service.findAll(filterDto, 'user1');

      expect(result.meta.page).toBe(1);
      expect(result.meta.limit).toBe(10);
      expect(result.meta.totalPages).toBe(1);
      expect(result.meta.hasNextPage).toBe(false);
      expect(result.meta.hasPrevPage).toBe(false);
    });
  });

  describe('findAll with advanced filtering', () => {
    it('should filter by title with case-insensitive partial match', async () => {
      const mockTodos = [
        {
          id: '1',
          title: 'Team meeting agenda',
          description: 'Description 1',
          priority: 1,
          dueDate: new Date(),
          completed: false,
          isPinned: false,
          userId: 'user1',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockPrismaService.todo.findMany.mockResolvedValue(mockTodos);
      mockPrismaService.todo.count.mockResolvedValue(1);

      const filterDto: FilterTodoDto = { title: 'meeting' };

      const result = await service.findAll(filterDto, 'user1');

      expect(result.data).toEqual(mockTodos);
      expect(mockPrismaService.todo.findMany).toHaveBeenCalledWith({
        where: {
          userId: 'user1',
          title: { contains: 'meeting', mode: 'insensitive' },
        },
        orderBy: [
          { isPinned: 'desc' },
          { priority: 'desc' },
          { dueDate: 'asc' },
          { createdAt: 'asc' },
        ],
        skip: 0,
        take: 10,
      });
    });

    it('should filter by description with case-insensitive partial match', async () => {
      const mockTodos = [
        {
          id: '1',
          title: 'Todo 1',
          description: 'Prepare agenda for meeting',
          priority: 1,
          dueDate: new Date(),
          completed: false,
          isPinned: false,
          userId: 'user1',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockPrismaService.todo.findMany.mockResolvedValue(mockTodos);
      mockPrismaService.todo.count.mockResolvedValue(1);

      const filterDto: FilterTodoDto = { description: 'agenda' };

      const result = await service.findAll(filterDto, 'user1');

      expect(result.data).toEqual(mockTodos);
      expect(mockPrismaService.todo.findMany).toHaveBeenCalledWith({
        where: {
          userId: 'user1',
          description: { contains: 'agenda', mode: 'insensitive' },
        },
        orderBy: [
          { isPinned: 'desc' },
          { priority: 'desc' },
          { dueDate: 'asc' },
          { createdAt: 'asc' },
        ],
        skip: 0,
        take: 10,
      });
    });

    it('should filter by priority range', async () => {
      const mockTodos = [
        {
          id: '1',
          title: 'High Priority Todo',
          description: 'Description 1',
          priority: 4,
          dueDate: new Date(),
          completed: false,
          userId: 'user1',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: '2',
          title: 'Medium Priority Todo',
          description: 'Description 2',
          priority: 3,
          dueDate: new Date(),
          completed: false,
          userId: 'user1',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockPrismaService.todo.findMany.mockResolvedValue(mockTodos);
      mockPrismaService.todo.count.mockResolvedValue(2);

      const filterDto: FilterTodoDto = { minPriority: 3, maxPriority: 4 };

      const result = await service.findAll(filterDto, 'user1');

      expect(result.data).toEqual(mockTodos);
      expect(mockPrismaService.todo.findMany).toHaveBeenCalledWith({
        where: {
          userId: 'user1',
          priority: { gte: 3, lte: 4 },
        },
        orderBy: [
          { isPinned: 'desc' },
          { priority: 'desc' },
          { dueDate: 'asc' },
          { createdAt: 'asc' },
        ],
        skip: 0,
        take: 10,
      });
    });

    it('should filter by exact priority', async () => {
      const mockTodos = [
        {
          id: '1',
          title: 'High Priority Todo',
          description: 'Description 1',
          priority: 5,
          dueDate: new Date(),
          completed: false,
          userId: 'user1',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockPrismaService.todo.findMany.mockResolvedValue(mockTodos);
      mockPrismaService.todo.count.mockResolvedValue(1);

      const filterDto: FilterTodoDto = { priority: 5 };

      const result = await service.findAll(filterDto, 'user1');

      expect(result.data).toEqual(mockTodos);
      expect(mockPrismaService.todo.findMany).toHaveBeenCalledWith({
        where: {
          userId: 'user1',
          priority: 5,
        },
        orderBy: [
          { isPinned: 'desc' },
          { priority: 'desc' },
          { dueDate: 'asc' },
          { createdAt: 'asc' },
        ],
        skip: 0,
        take: 10,
      });
    });

    it('should filter by due date range', async () => {
      const mockTodos = [
        {
          id: '1',
          title: 'Todo 1',
          description: 'Description 1',
          priority: 1,
          dueDate: new Date('2024-06-15'),
          completed: false,
          userId: 'user1',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockPrismaService.todo.findMany.mockResolvedValue(mockTodos);
      mockPrismaService.todo.count.mockResolvedValue(1);

      const filterDto: FilterTodoDto = {
        dueDateFrom: '2024-06-01T00:00:00.000Z',
        dueDateTo: '2024-06-30T23:59:59.999Z',
      };

      const result = await service.findAll(filterDto, 'user1');

      expect(result.data).toEqual(mockTodos);
      expect(mockPrismaService.todo.findMany).toHaveBeenCalledWith({
        where: {
          userId: 'user1',
          dueDate: {
            gte: new Date('2024-06-01T00:00:00.000Z'),
            lte: new Date('2024-06-30T23:59:59.999Z'),
          },
        },
        orderBy: [
          { isPinned: 'desc' },
          { priority: 'desc' },
          { dueDate: 'asc' },
          { createdAt: 'asc' },
        ],
        skip: 0,
        take: 10,
      });
    });

    it('should filter by exact due date', async () => {
      const mockTodos = [
        {
          id: '1',
          title: 'Todo 1',
          description: 'Description 1',
          priority: 1,
          dueDate: new Date('2024-06-15'),
          completed: false,
          userId: 'user1',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockPrismaService.todo.findMany.mockResolvedValue(mockTodos);
      mockPrismaService.todo.count.mockResolvedValue(1);

      const filterDto: FilterTodoDto = { dueDate: '2024-06-15T00:00:00.000Z' };

      const result = await service.findAll(filterDto, 'user1');

      expect(result.data).toEqual(mockTodos);
      expect(mockPrismaService.todo.findMany).toHaveBeenCalledWith({
        where: {
          userId: 'user1',
          dueDate: {
            gte: expect.any(Date),
            lte: expect.any(Date),
          },
        },
        orderBy: [
          { isPinned: 'desc' },
          { priority: 'desc' },
          { dueDate: 'asc' },
          { createdAt: 'asc' },
        ],
        skip: 0,
        take: 10,
      });
    });

    it('should throw BadRequestException for invalid priority range', async () => {
      const filterDto: FilterTodoDto = {
        minPriority: 4,
        maxPriority: 2,
      };

      await expect(service.findAll(filterDto, 'user1')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should sort by title when specified', async () => {
      const mockTodos = [
        {
          id: '1',
          title: 'A Todo',
          description: 'Description 1',
          priority: 1,
          dueDate: new Date(),
          completed: false,
          isPinned: false,
          userId: 'user1',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: '2',
          title: 'B Todo',
          description: 'Description 2',
          priority: 2,
          dueDate: new Date(),
          completed: false,
          isPinned: false,
          userId: 'user1',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockPrismaService.todo.findMany.mockResolvedValue(mockTodos);
      mockPrismaService.todo.count.mockResolvedValue(2);

      const filterDto: FilterTodoDto = { sortBy: TodoSortField.TITLE };

      const result = await service.findAll(filterDto, 'user1');

      expect(result.data).toEqual(mockTodos);
      expect(mockPrismaService.todo.findMany).toHaveBeenCalledWith({
        where: { userId: 'user1' },
        orderBy: [
          { isPinned: 'desc' },
          { title: 'asc' },
          { priority: 'desc' },
          { dueDate: 'asc' },
        ],
        skip: 0,
        take: 10,
      });
    });
  });
});
