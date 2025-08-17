import { validate } from 'class-validator';
import { CreateTodoDto } from './create-todo.dto';

describe('CreateTodoDto', () => {
  it('should pass validation with valid data', async () => {
    const dto = new CreateTodoDto();
    dto.title = 'Test Todo';
    dto.description = 'Test Description';
    dto.priority = 2;
    dto.dueDate = '2023-12-31T23:59:59Z';

    const errors = await validate(dto);
    expect(errors).toHaveLength(0);
  });

  it('should fail validation without title', async () => {
    const dto = new CreateTodoDto();
    dto.description = 'Test Description';
    dto.priority = 2;
    dto.dueDate = '2023-12-31T23:59:59Z';

    const errors = await validate(dto);
    expect(errors).toHaveLength(1);
    expect(errors[0].constraints?.isNotEmpty).toBeDefined();
  });

  it('should fail validation without description', async () => {
    const dto = new CreateTodoDto();
    dto.title = 'Test Todo';
    dto.priority = 2;
    dto.dueDate = '2023-12-31T23:59:59Z';

    const errors = await validate(dto);
    expect(errors).toHaveLength(1);
    expect(errors[0].constraints?.isNotEmpty).toBeDefined();
  });

  it('should fail validation without priority', async () => {
    const dto = new CreateTodoDto();
    dto.title = 'Test Todo';
    dto.description = 'Test Description';
    dto.dueDate = '2023-12-31T23:59:59Z';

    const errors = await validate(dto);
    expect(errors).toHaveLength(1);
    expect(errors[0].constraints?.isInt).toBeDefined();
  });

  it('should fail validation without dueDate', async () => {
    const dto = new CreateTodoDto();
    dto.title = 'Test Todo';
    dto.description = 'Test Description';
    dto.priority = 2;

    const errors = await validate(dto);
    expect(errors).toHaveLength(1);
    expect(errors[0].constraints?.isDateString).toBeDefined();
  });

  it('should fail validation with invalid priority range', async () => {
    const dto = new CreateTodoDto();
    dto.title = 'Test Todo';
    dto.description = 'Test Description';
    dto.priority = 5; // Invalid priority
    dto.dueDate = '2023-12-31T23:59:59Z';

    const errors = await validate(dto);
    expect(errors).toHaveLength(1);
    expect(errors[0].constraints?.max).toBeDefined();
  });

  it('should pass validation with completed field (optional)', async () => {
    const dto = new CreateTodoDto();
    dto.title = 'Test Todo';
    dto.description = 'Test Description';
    dto.priority = 2;
    dto.dueDate = '2023-12-31T23:59:59Z';
    dto.completed = true;

    const errors = await validate(dto);
    expect(errors).toHaveLength(0);
  });
});
