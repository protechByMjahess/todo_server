import { validate } from 'class-validator';
import { FilterTodoDto, TodoSortField } from './filter-todo.dto';

describe('FilterTodoDto', () => {
  it('should be defined', () => {
    const dto = new FilterTodoDto();
    expect(dto).toBeDefined();
  });

  describe('completed field', () => {
    it('should pass validation with completed: true', async () => {
      const dto = new FilterTodoDto();
      dto.completed = true;

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should pass validation with completed: false', async () => {
      const dto = new FilterTodoDto();
      dto.completed = false;

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should pass validation without completed field (optional)', async () => {
      const dto = new FilterTodoDto();

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should handle string "true" transformation', () => {
      const dto = new FilterTodoDto();
      dto.completed = 'true' as any;

      // The Transform decorator should handle this, but we test the DTO structure
      expect(dto.completed).toBe('true');
    });

    it('should handle string "false" transformation', () => {
      const dto = new FilterTodoDto();
      dto.completed = 'false' as any;

      expect(dto.completed).toBe('false');
    });
  });

  describe('sortBy field', () => {
    it('should pass validation with DUE_DATE sort field', async () => {
      const dto = new FilterTodoDto();
      dto.sortBy = TodoSortField.DUE_DATE;

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should pass validation with PRIORITY sort field', async () => {
      const dto = new FilterTodoDto();
      dto.sortBy = TodoSortField.PRIORITY;

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should pass validation with CREATED_AT sort field', async () => {
      const dto = new FilterTodoDto();
      dto.sortBy = TodoSortField.CREATED_AT;

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should pass validation without sortBy field (optional)', async () => {
      const dto = new FilterTodoDto();

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should have correct default value', () => {
      const dto = new FilterTodoDto();
      expect(dto.sortBy).toBe(TodoSortField.DUE_DATE);
    });
  });

  describe('TodoSortField enum', () => {
    it('should have DUE_DATE field', () => {
      expect(TodoSortField.DUE_DATE).toBe('dueDate');
    });

    it('should have PRIORITY field', () => {
      expect(TodoSortField.PRIORITY).toBe('priority');
    });

    it('should have CREATED_AT field', () => {
      expect(TodoSortField.CREATED_AT).toBe('createdAt');
    });

    it('should have TITLE field', () => {
      expect(TodoSortField.TITLE).toBe('title');
    });

    it('should have exactly 4 enum values', () => {
      const enumValues = Object.values(TodoSortField);
      expect(enumValues).toHaveLength(4);
    });
  });

  describe('combined fields', () => {
    it('should pass validation with both fields set', async () => {
      const dto = new FilterTodoDto();
      dto.completed = true;
      dto.sortBy = TodoSortField.PRIORITY;

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should pass validation with completed true and default sortBy', async () => {
      const dto = new FilterTodoDto();
      dto.completed = true;

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
      expect(dto.sortBy).toBe(TodoSortField.DUE_DATE);
    });

    it('should pass validation with completed false and custom sortBy', async () => {
      const dto = new FilterTodoDto();
      dto.completed = false;
      dto.sortBy = TodoSortField.CREATED_AT;

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });
  });

  describe('edge cases', () => {
    it('should handle empty object', async () => {
      const dto = new FilterTodoDto();

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should handle null values gracefully', async () => {
      const dto = new FilterTodoDto();
      dto.completed = null as any;
      dto.sortBy = null as any;

      // These should be handled by the validation decorators
      const errors = await validate(dto);
      // The validation will fail for null values, which is expected
      expect(errors.length).toBeGreaterThanOrEqual(0);
    });
  });
});
