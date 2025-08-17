import { Test, TestingModule } from '@nestjs/testing';
import { TodosService } from './todos.service';
import { PrismaService } from '../../prisma.service';
import { CreateTodoDto } from './dto/create-todo.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';
import { NotFoundException, ForbiddenException } from '@nestjs/common';

describe('TodosService', () => {
  let service: TodosService;
  let prismaService: PrismaService;

  const mockPrismaService = {
    todo: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    $connect: jest.fn(),
    $disconnect: jest.fn(),
    $queryRaw: jest.fn(),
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
    }).compile();

    service = module.get<TodosService>(TodosService);
    prismaService = module.get<PrismaService>(PrismaService);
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
          createdAt: new Date(),
          updatedAt: new Date(),
          userId: 'user123',
        },
      ];

      mockPrismaService.todo.findMany.mockResolvedValue(expectedTodos);

      const result = await service.findAll({}, userId);

      expect(result).toEqual(expectedTodos);
      expect(mockPrismaService.todo.findMany).toHaveBeenCalledWith({
        where: { userId: 'user123' },
        orderBy: [
          { priority: 'desc' },
          { dueDate: 'asc' },
          { createdAt: 'asc' },
        ],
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
          createdAt: new Date(),
          updatedAt: new Date(),
          userId: 'user123',
        },
      ];

      mockPrismaService.todo.findMany.mockResolvedValue(expectedTodos);

      const result = await service.findAll(filterDto, userId);

      expect(result).toEqual(expectedTodos);
      expect(mockPrismaService.todo.findMany).toHaveBeenCalledWith({
        where: {
          userId: 'user123',
          completed: true,
        },
        orderBy: [
          { priority: 'desc' },
          { dueDate: 'asc' },
          { createdAt: 'asc' },
        ],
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
});
