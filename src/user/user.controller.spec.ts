import { Test, TestingModule } from '@nestjs/testing';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { PrismaService } from '../prisma.service';
import { EmailService } from '../services/email';
import { CustomJwtService } from '../services/jwt';
import { CodeGeneratorService } from '../services/code-generator';

describe('UserController', () => {
  let controller: UserController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UserController],
      providers: [
        UserService,
        {
          provide: PrismaService,
          useValue: {
            user: {
              findUnique: jest.fn(),
              create: jest.fn(),
              update: jest.fn(),
              findFirst: jest.fn(),
            },
          },
        },
        {
          provide: EmailService,
          useValue: {
            sendWelcomeEmail: jest.fn(),
            sendPasswordResetEmail: jest.fn(),
            sendVerificationEmail: jest.fn(),
            sendVerificationSuccessEmail: jest.fn(),
          },
        },
        {
          provide: CustomJwtService,
          useValue: {
            generateAccessToken: jest.fn(),
            verifyAccessToken: jest.fn(),
          },
        },
        {
          provide: CodeGeneratorService,
          useValue: {
            generateVerificationCode: jest.fn(),
            generateRefreshToken: jest.fn(),
            generateResetToken: jest.fn(),
            getVerificationCodeExpiry: jest.fn(),
            getResetTokenExpiry: jest.fn(),
            isCodeExpired: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<UserController>(UserController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
