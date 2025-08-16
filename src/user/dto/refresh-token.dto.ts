import { IsNotEmpty, IsString, IsEmail } from 'class-validator';

export class RefreshTokenDto {
  @IsNotEmpty()
  @IsString()
  refreshToken: string;

  @IsNotEmpty()
  @IsEmail()
  email: string;
}
