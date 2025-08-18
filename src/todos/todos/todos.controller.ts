import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
  Query,
  HttpStatus,
  HttpException,
} from '@nestjs/common';
import { TodosService } from './todos.service';
import { CreateTodoDto } from './dto/create-todo.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';
import { FilterTodoDto } from './dto/filter-todo.dto';
import { JwtAuthGuard } from '../../services/jwt';
import { Todo } from './entities/todo.entity';
import { PaginatedResponseDto } from './dto/pagination-response.dto';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';

@ApiTags('todos')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('todos')
export class TodosController {
  constructor(private readonly todosService: TodosService) {}

  @Post()
  @ApiOperation({
    summary: 'Create a new todo',
  })
  @ApiResponse({
    status: 201,
    description: 'Todo created successfully.',
    type: Todo,
  })
  @ApiResponse({ status: 400, description: 'Bad request.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  async create(@Body() createTodoDto: CreateTodoDto, @Request() req) {
    try {
      return await this.todosService.create(createTodoDto, req.user.id);
    } catch (error) {
      throw new HttpException(
        error.message || 'Failed to create todo',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get()
  @ApiOperation({
    summary:
      'Get all todos for the logged-in user with optional filtering and pagination',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number (1-based)',
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Number of items per page (max 100)',
    example: 10,
  })
  @ApiQuery({
    name: 'title',
    required: false,
    type: String,
    description: 'Filter by title (partial match)',
    example: 'meeting',
  })
  @ApiQuery({
    name: 'description',
    required: false,
    type: String,
    description: 'Filter by description (partial match)',
    example: 'prepare agenda',
  })
  @ApiQuery({
    name: 'completed',
    required: false,
    type: Boolean,
    description: 'Filter by completion status',
    example: false,
  })
  @ApiQuery({
    name: 'priority',
    required: false,
    type: Number,
    description: 'Filter by exact priority (1-5)',
    example: 3,
  })
  @ApiQuery({
    name: 'minPriority',
    required: false,
    type: Number,
    description: 'Filter by minimum priority (1-5)',
    example: 2,
  })
  @ApiQuery({
    name: 'maxPriority',
    required: false,
    type: Number,
    description: 'Filter by maximum priority (1-5)',
    example: 4,
  })
  @ApiQuery({
    name: 'dueDate',
    required: false,
    type: String,
    description: 'Filter by exact due date (ISO date)',
    example: '2024-06-15T00:00:00.000Z',
  })
  @ApiQuery({
    name: 'dueDateFrom',
    required: false,
    type: String,
    description: 'Filter by due date from (ISO date)',
    example: '2024-01-01T00:00:00.000Z',
  })
  @ApiQuery({
    name: 'dueDateTo',
    required: false,
    type: String,
    description: 'Filter by due date to (ISO date)',
    example: '2024-12-31T23:59:59.999Z',
  })
  @ApiQuery({
    name: 'sortBy',
    required: false,
    enum: ['dueDate', 'priority', 'createdAt', 'title'],
    description: 'Sort field',
    example: 'dueDate',
  })
  @ApiResponse({
    status: 200,
    description: 'Return paginated todos for the user.',
    type: PaginatedResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - invalid pagination parameters.',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  async findAll(@Query() filterDto: FilterTodoDto, @Request() req) {
    try {
      return await this.todosService.findAll(filterDto, req.user.id);
    } catch (error) {
      throw new HttpException(
        error.message || 'Failed to fetch todos',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a todo item' })
  @ApiResponse({
    status: 200,
    description: 'The todo has been successfully updated.',
    type: Todo,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  @ApiResponse({ status: 404, description: 'Todo not found.' })
  update(
    @Param('id') id: string,
    @Body() updateTodoDto: UpdateTodoDto,
    @Request() req,
  ) {
    return this.todosService.update(id, updateTodoDto, req.user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a todo item' })
  @ApiResponse({
    status: 200,
    description: 'The todo has been successfully deleted.',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  @ApiResponse({ status: 404, description: 'Todo not found.' })
  remove(@Param('id') id: string, @Request() req) {
    return this.todosService.remove(id, req.user.id);
  }
}
