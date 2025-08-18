# Testing Documentation

This document provides comprehensive information about the testing strategy, test types, and best practices for the Todo Server.

## Overview

The Todo Server implements a comprehensive testing strategy using Jest as the primary testing framework. The testing approach covers unit tests, integration tests, and end-to-end tests to ensure code quality and reliability.

## Testing Strategy

### Testing Pyramid

```
    /\
   /  \     E2E Tests (Few, High-level)
  /____\    
 /      \   Integration Tests (Some, Medium-level)
/________\  Unit Tests (Many, Low-level)
```

### Test Coverage Goals

- **Unit Tests**: 90%+ coverage
- **Integration Tests**: 80%+ coverage
- **E2E Tests**: Critical user flows
- **Overall Coverage**: 85%+ combined

## Testing Framework

### Jest Configuration

```javascript
// jest.config.js
module.exports = {
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: 'src',
  testRegex: '.*\\.spec\\.ts$',
  transform: {
    '^.+\\.(t|j)s$': 'ts-jest',
  },
  collectCoverageFrom: [
    '**/*.(t|j)s',
    '!**/*.spec.ts',
    '!**/*.test.ts',
    '!**/main.ts',
    '!**/index.ts',
  ],
  coverageDirectory: '../coverage',
  testEnvironment: 'node',
  setupFilesAfterEnv: ['<rootDir>/test/setup.ts'],
  moduleNameMapping: {
    '^@/(.*)$': '<rootDir>/$1',
  },
};
```

### E2E Testing Configuration

```javascript
// test/jest-e2e.json
{
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: '.',
  testEnvironment: 'node',
  testRegex: '.e2e-spec.ts$',
  transform: {
    '^.+\\.(t|j)s$': 'ts-jest',
  },
  moduleNameMapping: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
};
```

## Test Types

### 1. Unit Tests

Unit tests focus on testing individual functions, methods, or classes in isolation.

#### Example: User Service Unit Test

```typescript
// src/user/user.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { UserService } from './user.service';
import { PrismaService } from '../prisma.service';
import { JwtService } from '@nestjs/jwt';
import { EmailService } from '../services/email';
import * as bcrypt from 'bcrypt';

describe('UserService', () => {
  let service: UserService;
  let prismaService: PrismaService;
  let jwtService: JwtService;
  let emailService: EmailService;

  const mockPrismaService = {
    user: {
      create: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };

  const mockJwtService = {
    sign: jest.fn(),
    verify: jest.fn(),
  };

  const mockEmailService = {
    sendVerificationEmail: jest.fn(),
    sendPasswordResetEmail: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: JwtService, useValue: mockJwtService },
        { provide: EmailService, useValue: mockEmailService },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
    prismaService = module.get<PrismaService>(PrismaService);
    jwtService = module.get<JwtService>(JwtService);
    emailService = module.get<EmailService>(EmailService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('createUser', () => {
    it('should create a new user successfully', async () => {
      const createUserDto = {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'SecurePass123!',
      };

      const hashedPassword = 'hashedPassword123';
      const mockUser = {
        id: 'user123',
        name: createUserDto.name,
        email: createUserDto.email,
        password: hashedPassword,
        isEmailVerified: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      jest.spyOn(bcrypt, 'hash').mockResolvedValue(hashedPassword as never);
      mockPrismaService.user.create.mockResolvedValue(mockUser);
      mockEmailService.sendVerificationEmail.mockResolvedValue(undefined);

      const result = await service.createUser(createUserDto);

      expect(bcrypt.hash).toHaveBeenCalledWith(createUserDto.password, 12);
      expect(mockPrismaService.user.create).toHaveBeenCalledWith({
        data: {
          name: createUserDto.name,
          email: createUserDto.email,
          password: hashedPassword,
        },
      });
      expect(mockEmailService.sendVerificationEmail).toHaveBeenCalledWith(
        mockUser.email,
        expect.any(String),
      );
      expect(result).toEqual(mockUser);
    });

    it('should throw error if email already exists', async () => {
      const createUserDto = {
        name: 'John Doe',
        email: 'existing@example.com',
        password: 'SecurePass123!',
      };

      mockPrismaService.user.create.mockRejectedValue(
        new Error('Unique constraint failed'),
      );

      await expect(service.createUser(createUserDto)).rejects.toThrow(
        'Unique constraint failed',
      );
    });

    it('should validate password strength', async () => {
      const createUserDto = {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'weak',
      };

      await expect(service.createUser(createUserDto)).rejects.toThrow(
        'Password does not meet requirements',
      );
    });
  });

  describe('validateUser', () => {
    it('should return user if credentials are valid', async () => {
      const email = 'john@example.com';
      const password = 'SecurePass123!';
      const hashedPassword = 'hashedPassword123';

      const mockUser = {
        id: 'user123',
        email,
        password: hashedPassword,
        isEmailVerified: true,
      };

      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);
      jest.spyOn(bcrypt, 'compare').mockResolvedValue(true as never);

      const result = await service.validateUser(email, password);

      expect(mockPrismaService.user.findUnique).toHaveBeenCalledWith({
        where: { email },
      });
      expect(bcrypt.compare).toHaveBeenCalledWith(password, hashedPassword);
      expect(result).toEqual(mockUser);
    });

    it('should return null if user not found', async () => {
      const email = 'nonexistent@example.com';
      const password = 'SecurePass123!';

      mockPrismaService.user.findUnique.mockResolvedValue(null);

      const result = await service.validateUser(email, password);

      expect(result).toBeNull();
    });

    it('should return null if password is incorrect', async () => {
      const email = 'john@example.com';
      const password = 'WrongPass123!';
      const hashedPassword = 'hashedPassword123';

      const mockUser = {
        id: 'user123',
        email,
        password: hashedPassword,
        isEmailVerified: true,
      };

      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);
      jest.spyOn(bcrypt, 'compare').mockResolvedValue(false as never);

      const result = await service.validateUser(email, password);

      expect(result).toBeNull();
    });
  });
});
```

#### Example: Todo Controller Unit Test

```typescript
// src/todos/todos.controller.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { TodosController } from './todos.controller';
import { TodosService } from './todos.service';
import { CreateTodoDto, UpdateTodoDto } from './dto';
import { JwtAuthGuard } from '../services/jwt';

describe('TodosController', () => {
  let controller: TodosController;
  let service: TodosService;

  const mockTodosService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
    toggleCompletion: jest.fn(),
    togglePin: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TodosController],
      providers: [
        { provide: TodosService, useValue: mockTodosService },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<TodosController>(TodosController);
    service = module.get<TodosService>(TodosService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new todo', async () => {
      const createTodoDto: CreateTodoDto = {
        title: 'Test Todo',
        description: 'Test Description',
        dueDate: new Date('2024-01-20'),
        priority: 3,
      };

      const mockTodo = {
        id: 'todo123',
        ...createTodoDto,
        completed: false,
        isPinned: false,
        createdAt: new Date(),
        updatedAt: new Date(),
        userId: 'user123',
      };

      mockTodosService.create.mockResolvedValue(mockTodo);

      const result = await controller.create(createTodoDto, { user: { sub: 'user123' } });

      expect(service.create).toHaveBeenCalledWith(createTodoDto, 'user123');
      expect(result).toEqual({
        success: true,
        data: { todo: mockTodo },
        message: 'Todo created successfully',
        timestamp: expect.any(String),
      });
    });
  });

  describe('findAll', () => {
    it('should return paginated todos', async () => {
      const mockTodos = [
        {
          id: 'todo1',
          title: 'Todo 1',
          description: 'Description 1',
          dueDate: new Date('2024-01-20'),
          completed: false,
          isPinned: false,
          priority: 3,
          createdAt: new Date(),
          updatedAt: new Date(),
          userId: 'user123',
        },
      ];

      const mockPagination = {
        page: 1,
        limit: 10,
        total: 1,
        totalPages: 1,
        hasNext: false,
        hasPrev: false,
      };

      mockTodosService.findAll.mockResolvedValue({
        todos: mockTodos,
        pagination: mockPagination,
      });

      const result = await controller.findAll(
        { page: 1, limit: 10 },
        { user: { sub: 'user123' } },
      );

      expect(service.findAll).toHaveBeenCalledWith(
        { page: 1, limit: 10 },
        'user123',
      );
      expect(result).toEqual({
        success: true,
        data: { todos: mockTodos, pagination: mockPagination },
        message: 'Todos retrieved successfully',
        timestamp: expect.any(String),
      });
    });
  });
});
```

### 2. Integration Tests

Integration tests verify that different parts of the application work together correctly.

#### Example: User Module Integration Test

```typescript
// src/user/user.service.integration.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { UserService } from './user.service';
import { UserModule } from './user.module';
import { PrismaService } from '../prisma.service';
import { JwtService } from '@nestjs/jwt';
import { EmailService } from '../services/email';
import { ConfigModule } from '@nestjs/config';

describe('UserService Integration', () => {
  let module: TestingModule;
  let userService: UserService;
  let prismaService: PrismaService;

  beforeAll(async () => {
    module = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          envFilePath: '.env.test',
        }),
        UserModule,
      ],
    }).compile();

    userService = module.get<UserService>(UserService);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  afterAll(async () => {
    await module.close();
  });

  beforeEach(async () => {
    // Clean up database before each test
    await prismaService.user.deleteMany();
  });

  describe('User CRUD Operations', () => {
    it('should create, read, update, and delete a user', async () => {
      // Create user
      const createUserDto = {
        name: 'Integration Test User',
        email: 'integration@test.com',
        password: 'SecurePass123!',
      };

      const createdUser = await userService.createUser(createUserDto);
      expect(createdUser).toBeDefined();
      expect(createdUser.email).toBe(createUserDto.email);
      expect(createdUser.isEmailVerified).toBe(false);

      // Read user
      const foundUser = await userService.findByEmail(createUserDto.email);
      expect(foundUser).toBeDefined();
      expect(foundUser.id).toBe(createdUser.id);

      // Update user
      const updateUserDto = { name: 'Updated Name' };
      const updatedUser = await userService.updateUser(createdUser.id, updateUserDto);
      expect(updatedUser.name).toBe(updateUserDto.name);

      // Delete user
      await userService.deleteUser(createdUser.id);
      const deletedUser = await userService.findByEmail(createUserDto.email);
      expect(deletedUser).toBeNull();
    });
  });

  describe('Email Verification Flow', () => {
    it('should handle complete email verification flow', async () => {
      // Create user
      const createUserDto = {
        name: 'Verification Test User',
        email: 'verification@test.com',
        password: 'SecurePass123!',
      };

      const user = await userService.createUser(createUserDto);
      expect(user.isEmailVerified).toBe(false);

      // Get verification code from database
      const userWithCode = await prismaService.user.findUnique({
        where: { id: user.id },
      });
      expect(userWithCode.verificationCode).toBeDefined();

      // Verify email
      const verifiedUser = await userService.verifyEmail(
        user.email,
        userWithCode.verificationCode,
      );
      expect(verifiedUser.isEmailVerified).toBe(true);
    });
  });
});
```

### 3. End-to-End Tests

E2E tests verify the complete application flow from the user's perspective.

#### Example: Authentication E2E Test

```typescript
// test/auth.e2e-spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma.service';

describe('Authentication (e2e)', () => {
  let app: INestApplication;
  let prismaService: PrismaService;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    prismaService = moduleFixture.get<PrismaService>(PrismaService);
  });

  beforeEach(async () => {
    // Clean up database before each test
    await prismaService.user.deleteMany();
  });

  afterAll(async () => {
    await prismaService.user.deleteMany();
    await app.close();
  });

  describe('/auth/signup (POST)', () => {
    it('should create a new user account', async () => {
      const signupData = {
        name: 'E2E Test User',
        email: 'e2e@test.com',
        password: 'SecurePass123!',
      };

      const response = await request(app.getHttpServer())
        .post('/auth/signup')
        .send(signupData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe(signupData.email);
      expect(response.body.data.user.isEmailVerified).toBe(false);

      // Verify user was created in database
      const user = await prismaService.user.findUnique({
        where: { email: signupData.email },
      });
      expect(user).toBeDefined();
      expect(user.name).toBe(signupData.name);
    });

    it('should reject duplicate email', async () => {
      const signupData = {
        name: 'First User',
        email: 'duplicate@test.com',
        password: 'SecurePass123!',
      };

      // Create first user
      await request(app.getHttpServer())
        .post('/auth/signup')
        .send(signupData)
        .expect(201);

      // Try to create second user with same email
      const response = await request(app.getHttpServer())
        .post('/auth/signup')
        .send(signupData)
        .expect(409);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('CONFLICT');
    });

    it('should validate password requirements', async () => {
      const signupData = {
        name: 'Weak Password User',
        email: 'weak@test.com',
        password: 'weak',
      };

      const response = await request(app.getHttpServer())
        .post('/auth/signup')
        .send(signupData)
        .expect(422);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('/auth/login (POST)', () => {
    it('should authenticate valid user credentials', async () => {
      // Create user first
      const signupData = {
        name: 'Login Test User',
        email: 'login@test.com',
        password: 'SecurePass123!',
      };

      await request(app.getHttpServer())
        .post('/auth/signup')
        .send(signupData)
        .expect(201);

      // Verify email to enable login
      const user = await prismaService.user.findUnique({
        where: { email: signupData.email },
      });
      await prismaService.user.update({
        where: { id: user.id },
        data: { isEmailVerified: true },
      });

      // Attempt login
      const loginData = {
        email: signupData.email,
        password: signupData.password,
      };

      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send(loginData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.accessToken).toBeDefined();
      expect(response.body.data.refreshToken).toBeDefined();
      expect(response.body.data.user.email).toBe(signupData.email);
    });

    it('should reject invalid credentials', async () => {
      const loginData = {
        email: 'nonexistent@test.com',
        password: 'WrongPass123!',
      };

      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send(loginData)
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('INVALID_CREDENTIALS');
    });
  });

  describe('/auth/refresh (POST)', () => {
    it('should refresh access token with valid refresh token', async () => {
      // Create and login user
      const signupData = {
        name: 'Refresh Test User',
        email: 'refresh@test.com',
        password: 'SecurePass123!',
      };

      await request(app.getHttpServer())
        .post('/auth/signup')
        .send(signupData)
        .expect(201);

      const user = await prismaService.user.findUnique({
        where: { email: signupData.email },
      });
      await prismaService.user.update({
        where: { id: user.id },
        data: { isEmailVerified: true },
      });

      const loginResponse = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: signupData.email,
          password: signupData.password,
        })
        .expect(200);

      const refreshToken = loginResponse.body.data.refreshToken;

      // Refresh token
      const refreshResponse = await request(app.getHttpServer())
        .post('/auth/refresh')
        .send({ refreshToken })
        .expect(200);

      expect(refreshResponse.body.success).toBe(true);
      expect(refreshResponse.body.data.accessToken).toBeDefined();
      expect(refreshResponse.body.data.accessToken).not.toBe(
        loginResponse.body.data.accessToken,
      );
    });
  });
});
```

#### Example: Todo Management E2E Test

```typescript
// test/todos.e2e-spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma.service';

describe('Todo Management (e2e)', () => {
  let app: INestApplication;
  let prismaService: PrismaService;
  let accessToken: string;
  let userId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    prismaService = moduleFixture.get<PrismaService>(PrismaService);
  });

  beforeEach(async () => {
    // Clean up database
    await prismaService.todo.deleteMany();
    await prismaService.user.deleteMany();

    // Create test user and get access token
    const signupData = {
      name: 'Todo Test User',
      email: 'todo@test.com',
      password: 'SecurePass123!',
    };

    await request(app.getHttpServer())
      .post('/auth/signup')
      .send(signupData)
      .expect(201);

    const user = await prismaService.user.findUnique({
      where: { email: signupData.email },
    });
    userId = user.id;

    // Verify email and login
    await prismaService.user.update({
      where: { id: userId },
      data: { isEmailVerified: true },
    });

    const loginResponse = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: signupData.email,
        password: signupData.password,
      })
      .expect(200);

    accessToken = loginResponse.body.data.accessToken;
  });

  afterAll(async () => {
    await prismaService.todo.deleteMany();
    await prismaService.user.deleteMany();
    await app.close();
  });

  describe('/todos (POST)', () => {
    it('should create a new todo', async () => {
      const todoData = {
        title: 'E2E Test Todo',
        description: 'This is a test todo for E2E testing',
        dueDate: new Date('2024-01-20').toISOString(),
        priority: 3,
      };

      const response = await request(app.getHttpServer())
        .post('/todos')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(todoData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.todo.title).toBe(todoData.title);
      expect(response.body.data.todo.userId).toBe(userId);

      // Verify todo was created in database
      const todo = await prismaService.todo.findFirst({
        where: { title: todoData.title },
      });
      expect(todo).toBeDefined();
      expect(todo.userId).toBe(userId);
    });

    it('should validate todo data', async () => {
      const invalidTodoData = {
        title: '', // Empty title
        description: 'Valid description',
        dueDate: new Date('2024-01-20').toISOString(),
        priority: 6, // Invalid priority
      };

      const response = await request(app.getHttpServer())
        .post('/todos')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(invalidTodoData)
        .expect(422);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('/todos (GET)', () => {
    it('should return user todos with pagination', async () => {
      // Create multiple todos
      const todos = [
        {
          title: 'Todo 1',
          description: 'Description 1',
          dueDate: new Date('2024-01-20'),
          priority: 3,
          userId,
        },
        {
          title: 'Todo 2',
          description: 'Description 2',
          dueDate: new Date('2024-01-21'),
          priority: 2,
          userId,
        },
      ];

      await prismaService.todo.createMany({ data: todos });

      const response = await request(app.getHttpServer())
        .get('/todos?page=1&limit=10')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.todos).toHaveLength(2);
      expect(response.body.data.pagination.total).toBe(2);
    });

    it('should filter todos by priority', async () => {
      // Create todos with different priorities
      const todos = [
        {
          title: 'High Priority',
          description: 'High priority todo',
          dueDate: new Date('2024-01-20'),
          priority: 5,
          userId,
        },
        {
          title: 'Low Priority',
          description: 'Low priority todo',
          dueDate: new Date('2024-01-21'),
          priority: 1,
          userId,
        },
      ];

      await prismaService.todo.createMany({ data: todos });

      const response = await request(app.getHttpServer())
        .get('/todos?priority=5')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.todos).toHaveLength(1);
      expect(response.body.data.todos[0].priority).toBe(5);
    });
  });

  describe('/todos/:id (PUT)', () => {
    it('should update existing todo', async () => {
      // Create todo
      const todo = await prismaService.todo.create({
        data: {
          title: 'Original Title',
          description: 'Original description',
          dueDate: new Date('2024-01-20'),
          priority: 3,
          userId,
        },
      });

      const updateData = {
        title: 'Updated Title',
        description: 'Updated description',
        priority: 4,
      };

      const response = await request(app.getHttpServer())
        .put(`/todos/${todo.id}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.todo.title).toBe(updateData.title);
      expect(response.body.data.todo.priority).toBe(updateData.priority);

      // Verify update in database
      const updatedTodo = await prismaService.todo.findUnique({
        where: { id: todo.id },
      });
      expect(updatedTodo.title).toBe(updateData.title);
    });
  });

  describe('/todos/:id/toggle (PATCH)', () => {
    it('should toggle todo completion status', async () => {
      // Create incomplete todo
      const todo = await prismaService.todo.create({
        data: {
          title: 'Toggle Test Todo',
          description: 'Test description',
          dueDate: new Date('2024-01-20'),
          priority: 3,
          completed: false,
          userId,
        },
      });

      // Toggle to completed
      const response = await request(app.getHttpServer())
        .patch(`/todos/${todo.id}/toggle`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.todo.completed).toBe(true);

      // Toggle back to incomplete
      const toggleResponse = await request(app.getHttpServer())
        .patch(`/todos/${todo.id}/toggle`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(toggleResponse.body.data.todo.completed).toBe(false);
    });
  });
});
```

## Test Utilities and Helpers

### Test Database Setup

```typescript
// test/utils/test-database.ts
import { PrismaService } from '../../src/prisma.service';

export class TestDatabase {
  constructor(private prisma: PrismaService) {}

  async cleanUp() {
    // Clean up in reverse order of dependencies
    await this.prisma.todo.deleteMany();
    await this.prisma.user.deleteMany();
  }

  async createTestUser(data: {
    name: string;
    email: string;
    password: string;
    isEmailVerified?: boolean;
  }) {
    return this.prisma.user.create({
      data: {
        ...data,
        password: await this.hashPassword(data.password),
        isEmailVerified: data.isEmailVerified ?? false,
      },
    });
  }

  async createTestTodo(data: {
    title: string;
    description: string;
    dueDate: Date;
    priority: number;
    userId: string;
    completed?: boolean;
    isPinned?: boolean;
  }) {
    return this.prisma.todo.create({
      data: {
        ...data,
        completed: data.completed ?? false,
        isPinned: data.isPinned ?? false,
      },
    });
  }

  private async hashPassword(password: string): Promise<string> {
    const bcrypt = require('bcrypt');
    return bcrypt.hash(password, 12);
  }
}
```

### Mock Factories

```typescript
// test/factories/user.factory.ts
export class UserFactory {
  static create(overrides: Partial<any> = {}) {
    return {
      id: 'user123',
      name: 'Test User',
      email: 'test@example.com',
      password: 'hashedPassword123',
      isEmailVerified: false,
      createdAt: new Date(),
      updatedAt: new Date(),
      ...overrides,
    };
  }

  static createVerified(overrides: Partial<any> = {}) {
    return this.create({
      isEmailVerified: true,
      ...overrides,
    });
  }
}

// test/factories/todo.factory.ts
export class TodoFactory {
  static create(overrides: Partial<any> = {}) {
    return {
      id: 'todo123',
      title: 'Test Todo',
      description: 'Test Description',
      dueDate: new Date('2024-01-20'),
      completed: false,
      isPinned: false,
      priority: 3,
      createdAt: new Date(),
      updatedAt: new Date(),
      userId: 'user123',
      ...overrides,
    };
  }

  static createCompleted(overrides: Partial<any> = {}) {
    return this.create({
      completed: true,
      ...overrides,
    });
  }

  static createPinned(overrides: Partial<any> = {}) {
    return this.create({
      isPinned: true,
      ...overrides,
    });
  }
}
```

## Testing Best Practices

### 1. Test Organization

- **Group related tests** using `describe` blocks
- **Use descriptive test names** that explain the expected behavior
- **Follow AAA pattern**: Arrange, Act, Assert
- **Keep tests independent** - no shared state between tests

### 2. Mocking Strategy

- **Mock external dependencies** (databases, APIs, services)
- **Use realistic mock data** that represents real scenarios
- **Verify mock interactions** to ensure proper integration
- **Avoid over-mocking** - test the actual logic, not mocks

### 3. Test Data Management

- **Use factories** for creating test data
- **Clean up after each test** to prevent test interference
- **Use unique identifiers** to avoid conflicts
- **Test edge cases** with boundary values

### 4. Assertion Best Practices

- **Test one thing at a time** - single assertion per test
- **Use specific assertions** rather than generic ones
- **Test both positive and negative cases**
- **Verify error conditions** and edge cases

## Running Tests

### Test Commands

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:cov

# Run specific test file
npm test -- todos.service.spec.ts

# Run tests matching pattern
npm test -- --testNamePattern="create.*todo"

# Run tests in specific directory
npm test -- src/todos

# Run E2E tests
npm run test:e2e

# Run tests with verbose output
npm test -- --verbose
```

### Coverage Reports

```bash
# Generate coverage report
npm run test:cov

# Open coverage report in browser
open coverage/lcov-report/index.html

# Generate coverage report in different formats
npm test -- --coverage --coverageReporters=text --coverageReporters=lcov
```

### Debugging Tests

```bash
# Run tests in debug mode
npm run test:debug

# Run specific test with debugging
node --inspect-brk node_modules/.bin/jest --runInBand --testNamePattern="specific test name"

# Use console.log for debugging (remove in production)
console.log('Debug info:', variable);
```

## Continuous Integration

### GitHub Actions Example

```yaml
# .github/workflows/test.yml
name: Tests

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest

    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_PASSWORD: postgres
          POSTGRES_DB: todo_test
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5

    steps:
    - uses: actions/checkout@v3
    
    - name: Use Node.js 18
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        cache: 'npm'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Generate Prisma client
      run: npx prisma generate
    
    - name: Run database migrations
      run: npx prisma migrate deploy
      env:
        DATABASE_URL: postgresql://postgres:postgres@localhost:5432/todo_test
    
    - name: Run tests
      run: npm test
      env:
        DATABASE_URL: postgresql://postgres:postgres@localhost:5432/todo_test
        NODE_ENV: test
    
    - name: Run E2E tests
      run: npm run test:e2e
      env:
        DATABASE_URL: postgresql://postgres:postgres@localhost:5432/todo_test
        NODE_ENV: test
    
    - name: Upload coverage reports
      uses: codecov/codecov-action@v3
      with:
        file: ./coverage/lcov.info
```

## Performance Testing

### Load Testing with Artillery

```yaml
# test/load/load-test.yml
config:
  target: 'http://localhost:3000'
  phases:
    - duration: 60
      arrivalRate: 10
      name: "Warm up"
    - duration: 300
      arrivalRate: 50
      name: "Sustained load"
    - duration: 60
      arrivalRate: 100
      name: "Peak load"
  defaults:
    headers:
      Content-Type: 'application/json'

scenarios:
  - name: "User registration flow"
    weight: 30
    flow:
      - post:
          url: "/auth/signup"
          json:
            name: "Load Test User {{ $randomString() }}"
            email: "loadtest{{ $randomString() }}@example.com"
            password: "SecurePass123!"

  - name: "Todo CRUD operations"
    weight: 70
    flow:
      - post:
          url: "/auth/login"
          json:
            email: "existing@example.com"
            password: "SecurePass123!"
          capture:
            - json: "$.data.accessToken"
              as: "token"
      - get:
          url: "/todos"
          headers:
            Authorization: "Bearer {{ token }}"
      - post:
          url: "/todos"
          headers:
            Authorization: "Bearer {{ token }}"
          json:
            title: "Load Test Todo"
            description: "Created during load test"
            dueDate: "2024-01-20T00:00:00.000Z"
            priority: 3
```

### Run Load Tests

```bash
# Install Artillery
npm install -g artillery

# Run load test
artillery run test/load/load-test.yml

# Generate HTML report
artillery run --output report.json test/load/load-test.yml
artillery report report.json
```

## Security Testing

### Security Test Examples

```typescript
// test/security/security.spec.ts
describe('Security Tests', () => {
  it('should not expose sensitive information in error messages', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'nonexistent@example.com',
        password: 'wrongpassword',
      })
      .expect(401);

    // Should not reveal if user exists
    expect(response.body.error.message).not.toContain('User not found');
    expect(response.body.error.message).not.toContain('nonexistent@example.com');
  });

  it('should validate JWT token properly', async () => {
    const invalidToken = 'invalid.jwt.token';

    const response = await request(app.getHttpServer())
      .get('/todos')
      .set('Authorization', `Bearer ${invalidToken}`)
      .expect(401);

    expect(response.body.error.code).toBe('UNAUTHORIZED');
  });

  it('should prevent SQL injection attempts', async () => {
    const maliciousInput = "'; DROP TABLE users; --";

    const response = await request(app.getHttpServer())
      .post('/todos')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        title: maliciousInput,
        description: 'Malicious description',
        dueDate: new Date('2024-01-20').toISOString(),
        priority: 3,
      })
      .expect(422);

    // Should reject malicious input
    expect(response.body.success).toBe(false);
  });
});
```

This comprehensive testing documentation ensures your Todo Server has robust test coverage and follows testing best practices for maintainable, reliable code.
