import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { PrismaService } from '../prisma.service';
import { EmailService } from '../services/email';
import { CustomJwtService, JwtStrategy } from '../services/jwt';
import { CodeGeneratorService } from '../services/code-generator';
import { PassportModule } from '@nestjs/passport';

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET') || 'your-secret-key',
        signOptions: { expiresIn: '15m' },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [UserController],
  providers: [
    UserService,
    PrismaService,
    EmailService,
    CustomJwtService,
    JwtStrategy,
    CodeGeneratorService,
  ],
  exports: [UserService, CustomJwtService, JwtStrategy],
})
export class UserModule {}
