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
});
