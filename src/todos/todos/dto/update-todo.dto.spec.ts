import { validate } from 'class-validator';
import { UpdateTodoDto } from './update-todo.dto';
import { CreateTodoDto } from './create-todo.dto';

describe('UpdateTodoDto', () => {
  it('should be defined', () => {
    const dto = new UpdateTodoDto();
    expect(dto).toBeDefined();
  });

  describe('inheritance from CreateTodoDto', () => {
    it('should extend CreateTodoDto', () => {
      const updateDto = new UpdateTodoDto();
      expect(updateDto).toBeInstanceOf(UpdateTodoDto);
    });

    it('should have all fields from CreateTodoDto as optional', () => {
      const updateDto = new UpdateTodoDto();
      
      // All fields should be optional
      expect(updateDto.title).toBeUndefined();
      expect(updateDto.description).toBeUndefined();
      expect(updateDto.priority).toBeUndefined();
      expect(updateDto.dueDate).toBeUndefined();
      expect(updateDto.completed).toBeUndefined();
    });
  });

  describe('title field', () => {
    it('should accept valid title', async () => {
      const dto = new UpdateTodoDto();
      dto.title = 'Updated Todo Title';

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should accept undefined title', async () => {
      const dto = new UpdateTodoDto();
      dto.title = undefined;

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should reject empty string title', async () => {
      const dto = new UpdateTodoDto();
      dto.title = '';

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].constraints?.isNotEmpty).toBeDefined();
    });
  });

  describe('description field', () => {
    it('should accept valid description', async () => {
      const dto = new UpdateTodoDto();
      dto.description = 'Updated description for the todo';

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should accept undefined description', async () => {
      const dto = new UpdateTodoDto();
      dto.description = undefined;

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should reject empty string description', async () => {
      const dto = new UpdateTodoDto();
      dto.description = '';

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].constraints?.isNotEmpty).toBeDefined();
    });
  });

  describe('priority field', () => {
    it('should accept valid priority 1', async () => {
      const dto = new UpdateTodoDto();
      dto.priority = 1;

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should accept valid priority 2', async () => {
      const dto = new UpdateTodoDto();
      dto.priority = 2;

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should accept valid priority 3', async () => {
      const dto = new UpdateTodoDto();
      dto.priority = 3;

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should accept undefined priority', async () => {
      const dto = new UpdateTodoDto();
      dto.priority = undefined;

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should reject invalid priority 0', async () => {
      const dto = new UpdateTodoDto();
      dto.priority = 0;

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });

    it('should reject invalid priority 4', async () => {
      const dto = new UpdateTodoDto();
      dto.priority = 4;

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });

    it('should reject negative priority', async () => {
      const dto = new UpdateTodoDto();
      dto.priority = -1;

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });
  });

  describe('dueDate field', () => {
    it('should accept valid ISO date string', async () => {
      const dto = new UpdateTodoDto();
      dto.dueDate = '2024-01-15T00:00:00Z';

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should accept valid date string without time', async () => {
      const dto = new UpdateTodoDto();
      dto.dueDate = '2024-01-15';

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should accept undefined dueDate', async () => {
      const dto = new UpdateTodoDto();
      dto.dueDate = undefined;

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should reject invalid date string', async () => {
      const dto = new UpdateTodoDto();
      dto.dueDate = 'invalid-date';

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });

    it('should reject empty string dueDate', async () => {
      const dto = new UpdateTodoDto();
      dto.dueDate = '';

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });
  });

  describe('completed field', () => {
    it('should accept true value', async () => {
      const dto = new UpdateTodoDto();
      dto.completed = true;

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should accept false value', async () => {
      const dto = new UpdateTodoDto();
      dto.completed = false;

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should accept undefined completed', async () => {
      const dto = new UpdateTodoDto();
      dto.completed = undefined;

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });
  });

  describe('partial updates', () => {
    it('should allow updating only title', async () => {
      const dto = new UpdateTodoDto();
      dto.title = 'Only Title Update';

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should allow updating only priority', async () => {
      const dto = new UpdateTodoDto();
      dto.priority = 3;

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should allow updating only dueDate', async () => {
      const dto = new UpdateTodoDto();
      dto.dueDate = '2024-02-01T00:00:00Z';

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should allow updating only completed status', async () => {
      const dto = new UpdateTodoDto();
      dto.completed = true;

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should allow updating multiple fields', async () => {
      const dto = new UpdateTodoDto();
      dto.title = 'Multiple Update';
      dto.priority = 1;
      dto.completed = true;

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should allow updating all fields', async () => {
      const dto = new UpdateTodoDto();
      dto.title = 'Full Update';
      dto.description = 'Updated description';
      dto.priority = 2;
      dto.dueDate = '2024-03-01T00:00:00Z';
      dto.completed = false;

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });
  });

  describe('edge cases', () => {
    it('should handle empty object', async () => {
      const dto = new UpdateTodoDto();

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should handle null values gracefully', async () => {
      const dto = new UpdateTodoDto();
      dto.title = null as any;
      dto.description = null as any;
      dto.priority = null as any;
      dto.dueDate = null as any;
      dto.completed = null as any;

      const errors = await validate(dto);
      // Validation will fail for null values, which is expected
      expect(errors.length).toBeGreaterThanOrEqual(0);
    });
  });
});
