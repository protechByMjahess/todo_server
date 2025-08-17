import {
  IsNotEmpty,
  IsString,
  MinLength,
  MaxLength,
  Matches,
} from 'class-validator';

export class ResetPasswordDto {
  @IsNotEmpty({ message: 'Reset code is required' })
  @IsString({ message: 'Reset code must be a string' })
  @MinLength(6, { message: 'Reset code must be exactly 6 digits' })
  @MaxLength(6, { message: 'Reset code must be exactly 6 digits' })
  @Matches(/^\d{6}$/, { message: 'Reset code must be exactly 6 digits (0-9)' })
  resetCode: string;

  @IsNotEmpty({ message: 'New password is required' })
  @IsString({ message: 'New password must be a string' })
  @MinLength(6, { message: 'New password must be at least 6 characters long' })
  newPassword: string;
}
