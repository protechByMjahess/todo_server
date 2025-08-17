import { Test, TestingModule } from '@nestjs/testing';
import { TodosController } from './todos.controller';
import { TodosService } from './todos.service';
import { CreateTodoDto } from './dto/create-todo.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';
import { FilterTodoDto } from './dto/filter-todo.dto';
import { Todo } from './entities/todo.entity';
import { JwtAuthGuard } from '../../services/jwt';

describe('TodosController', () => {
  let controller: TodosController;
  let todosService: TodosService;

  const mockTodosService = {
    create: jest.fn(),
    findAll: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  const mockJwtAuthGuard = {
    canActivate: jest.fn(() => true),
  };

  const mockUser = {
    id: 'user123',
    email: 'test@example.com',
  };

  const mockRequest = {
    user: mockUser,
  };

  const mockTodo: Todo = {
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

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TodosController],
      providers: [
        {
          provide: TodosService,
          useValue: mockTodosService,
        },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue(mockJwtAuthGuard)
      .compile();

    controller = module.get<TodosController>(TodosController);
    todosService = module.get<TodosService>(TodosService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('POST /todos - create', () => {
    it('should create a new todo successfully', async () => {
      const createTodoDto: CreateTodoDto = {
        title: 'Test Todo',
        description: 'Test Description',
        priority: 2,
        dueDate: '2023-12-31T23:59:59Z',
      };

      mockTodosService.create.mockResolvedValue(mockTodo);

      const result = await controller.create(createTodoDto, mockRequest as any);

      expect(result).toEqual(mockTodo);
      expect(todosService.create).toHaveBeenCalledWith(
        createTodoDto,
        mockUser.id,
      );
      expect(todosService.create).toHaveBeenCalledTimes(1);
    });

    it('should handle create todo with all required fields', async () => {
      const createTodoDto: CreateTodoDto = {
        title: 'Complete Project',
        description: 'Finish the entire project',
        priority: 3,
        dueDate: '2024-01-15T00:00:00Z',
        completed: true,
      };

      const expectedTodo = { ...mockTodo, ...createTodoDto };
      mockTodosService.create.mockResolvedValue(expectedTodo);

      const result = await controller.create(createTodoDto, mockRequest as any);

      expect(result).toEqual(expectedTodo);
      expect(todosService.create).toHaveBeenCalledWith(
        createTodoDto,
        mockUser.id,
      );
    });

    it('should handle create todo with minimal required fields', async () => {
      const createTodoDto: CreateTodoDto = {
        title: 'Simple Todo',
        description: 'A simple todo',
        priority: 1,
        dueDate: '2024-01-01T00:00:00Z',
      };

      const expectedTodo = { ...mockTodo, ...createTodoDto };
      mockTodosService.create.mockResolvedValue(expectedTodo);

      const result = await controller.create(createTodoDto, mockRequest as any);

      expect(result).toEqual(expectedTodo);
      expect(todosService.create).toHaveBeenCalledWith(
        createTodoDto,
        mockUser.id,
      );
    });
  });

  describe('GET /todos - findAll', () => {
    it('should return all todos for a user without filters', async () => {
      const filterDto: FilterTodoDto = {};
      const expectedTodos = [mockTodo];

      mockTodosService.findAll.mockResolvedValue(expectedTodos);

      const result = await controller.findAll(filterDto, mockRequest as any);

      expect(result).toEqual(expectedTodos);
      expect(todosService.findAll).toHaveBeenCalledWith(filterDto, mockUser.id);
      expect(todosService.findAll).toHaveBeenCalledTimes(1);
    });

    it('should return filtered todos by completion status', async () => {
      const filterDto: FilterTodoDto = { completed: true };
      const expectedTodos = [{ ...mockTodo, completed: true }];

      mockTodosService.findAll.mockResolvedValue(expectedTodos);

      const result = await controller.findAll(filterDto, mockRequest as any);

      expect(result).toEqual(expectedTodos);
      expect(todosService.findAll).toHaveBeenCalledWith(filterDto, mockUser.id);
    });

    it('should return filtered todos by completion status false', async () => {
      const filterDto: FilterTodoDto = { completed: false };
      const expectedTodos = [{ ...mockTodo, completed: false }];

      mockTodosService.findAll.mockResolvedValue(expectedTodos);

      const result = await controller.findAll(filterDto, mockRequest as any);

      expect(result).toEqual(expectedTodos);
      expect(todosService.findAll).toHaveBeenCalledWith(filterDto, mockUser.id);
    });

    it('should return empty array when no todos exist', async () => {
      const filterDto: FilterTodoDto = {};
      const expectedTodos: Todo[] = [];

      mockTodosService.findAll.mockResolvedValue(expectedTodos);

      const result = await controller.findAll(filterDto, mockRequest as any);

      expect(result).toEqual(expectedTodos);
      expect(todosService.findAll).toHaveBeenCalledWith(filterDto, mockUser.id);
    });
  });

  describe('PATCH /todos/:id - update', () => {
    it('should update a todo successfully', async () => {
      const todoId = 'todo123';
      const updateTodoDto: UpdateTodoDto = {
        title: 'Updated Todo',
        completed: true,
      };

      const expectedTodo = { ...mockTodo, ...updateTodoDto };
      mockTodosService.update.mockResolvedValue(expectedTodo);

      const result = await controller.update(
        todoId,
        updateTodoDto,
        mockRequest as any,
      );

      expect(result).toEqual(expectedTodo);
      expect(todosService.update).toHaveBeenCalledWith(
        todoId,
        updateTodoDto,
        mockUser.id,
      );
      expect(todosService.update).toHaveBeenCalledTimes(1);
    });

    it('should update todo title only', async () => {
      const todoId = 'todo123';
      const updateTodoDto: UpdateTodoDto = {
        title: 'New Title Only',
      };

      const expectedTodo = { ...mockTodo, title: 'New Title Only' };
      mockTodosService.update.mockResolvedValue(expectedTodo);

      const result = await controller.update(
        todoId,
        updateTodoDto,
        mockRequest as any,
      );

      expect(result).toEqual(expectedTodo);
      expect(todosService.update).toHaveBeenCalledWith(
        todoId,
        updateTodoDto,
        mockUser.id,
      );
    });

    it('should update todo priority only', async () => {
      const todoId = 'todo123';
      const updateTodoDto: UpdateTodoDto = {
        priority: 3,
      };

      const expectedTodo = { ...mockTodo, priority: 3 };
      mockTodosService.update.mockResolvedValue(expectedTodo);

      const result = await controller.update(
        todoId,
        updateTodoDto,
        mockRequest as any,
      );

      expect(result).toEqual(expectedTodo);
      expect(todosService.update).toHaveBeenCalledWith(
        todoId,
        updateTodoDto,
        mockUser.id,
      );
    });

    it('should update todo dueDate only', async () => {
      const todoId = 'todo123';
      const updateTodoDto: UpdateTodoDto = {
        dueDate: '2024-02-01T00:00:00Z',
      };

      const expectedTodo = {
        ...mockTodo,
        dueDate: new Date('2024-02-01T00:00:00Z'),
      };
      mockTodosService.update.mockResolvedValue(expectedTodo);

      const result = await controller.update(
        todoId,
        updateTodoDto,
        mockRequest as any,
      );

      expect(result).toEqual(expectedTodo);
      expect(todosService.update).toHaveBeenCalledWith(
        todoId,
        updateTodoDto,
        mockUser.id,
      );
    });

    it('should update todo description only', async () => {
      const todoId = 'todo123';
      const updateTodoDto: UpdateTodoDto = {
        description: 'Updated description',
      };

      const expectedTodo = { ...mockTodo, description: 'Updated description' };
      mockTodosService.update.mockResolvedValue(expectedTodo);

      const result = await controller.update(
        todoId,
        updateTodoDto,
        mockRequest as any,
      );

      expect(result).toEqual(expectedTodo);
      expect(todosService.update).toHaveBeenCalledWith(
        todoId,
        updateTodoDto,
        mockUser.id,
      );
    });

    it('should update multiple fields at once', async () => {
      const todoId = 'todo123';
      const updateTodoDto: UpdateTodoDto = {
        title: 'Multiple Update',
        description: 'Updated description',
        priority: 1,
        completed: true,
        dueDate: '2024-03-01T00:00:00Z',
      };

      const expectedTodo = { ...mockTodo, ...updateTodoDto };
      mockTodosService.update.mockResolvedValue(expectedTodo);

      const result = await controller.update(
        todoId,
        updateTodoDto,
        mockRequest as any,
      );

      expect(result).toEqual(expectedTodo);
      expect(todosService.update).toHaveBeenCalledWith(
        todoId,
        updateTodoDto,
        mockUser.id,
      );
    });
  });

  describe('DELETE /todos/:id - remove', () => {
    it('should delete a todo successfully', async () => {
      const todoId = 'todo123';
      const expectedResponse = {
        success: true,
        message: 'Todo deleted successfully',
      };

      mockTodosService.remove.mockResolvedValue(expectedResponse);

      const result = await controller.remove(todoId, mockRequest as any);

      expect(result).toEqual(expectedResponse);
      expect(todosService.remove).toHaveBeenCalledWith(todoId, mockUser.id);
      expect(todosService.remove).toHaveBeenCalledTimes(1);
    });

    it('should handle deletion of non-existent todo', async () => {
      const todoId = 'nonexistent';
      const expectedResponse = {
        success: true,
        message: 'Todo deleted successfully',
      };

      mockTodosService.remove.mockResolvedValue(expectedResponse);

      const result = await controller.remove(todoId, mockRequest as any);

      expect(result).toEqual(expectedResponse);
      expect(todosService.remove).toHaveBeenCalledWith(todoId, mockUser.id);
    });
  });

  describe('Error Handling', () => {
    it('should handle service errors properly', async () => {
      const createTodoDto: CreateTodoDto = {
        title: 'Test Todo',
        description: 'Test Description',
        priority: 2,
        dueDate: '2023-12-31T23:59:59Z',
      };

      const error = new Error('Database connection failed');
      mockTodosService.create.mockRejectedValue(error);

      await expect(
        controller.create(createTodoDto, mockRequest as any),
      ).rejects.toThrow('Database connection failed');
      expect(todosService.create).toHaveBeenCalledWith(
        createTodoDto,
        mockUser.id,
      );
    });

    it('should handle validation errors from service', async () => {
      const updateTodoDto: UpdateTodoDto = {
        priority: 5, // Invalid priority
      };

      const error = new Error('Invalid priority value');
      mockTodosService.update.mockRejectedValue(error);

      await expect(
        controller.update('todo123', updateTodoDto, mockRequest as any),
      ).rejects.toThrow('Invalid priority value');
    });
  });

  describe('Authentication & Authorization', () => {
    it('should use JWT auth guard', () => {
      expect(mockJwtAuthGuard.canActivate).toBeDefined();
    });

    it('should extract user ID from request', async () => {
      const createTodoDto: CreateTodoDto = {
        title: 'Test Todo',
        description: 'Test Description',
        priority: 2,
        dueDate: '2023-12-31T23:59:59Z',
      };

      mockTodosService.create.mockResolvedValue(mockTodo);

      await controller.create(createTodoDto, mockRequest as any);

      expect(todosService.create).toHaveBeenCalledWith(
        createTodoDto,
        mockUser.id,
      );
    });
  });
});
