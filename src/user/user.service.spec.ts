import { Test, TestingModule } from '@nestjs/testing';
import { UserService } from './user.service';
import { PrismaService } from '../prisma.service';
import { EmailService } from '../services/email';
import { CustomJwtService } from '../services/jwt';
import { CodeGeneratorService } from '../services/code-generator';
import { UnauthorizedException } from '@nestjs/common';
import { RefreshTokenDto } from './dto/refresh-token.dto';

describe('UserService', () => {
  let service: UserService;
  let prismaService: PrismaService;
  let customJwtService: CustomJwtService;
  let codeGeneratorService: CodeGeneratorService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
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

    service = module.get<UserService>(UserService);
    prismaService = module.get<PrismaService>(PrismaService);
    customJwtService = module.get<CustomJwtService>(CustomJwtService);
    codeGeneratorService =
      module.get<CodeGeneratorService>(CodeGeneratorService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('refreshToken', () => {
    it('should throw UnauthorizedException when email does not match refresh token', async () => {
      const refreshTokenDto: RefreshTokenDto = {
        refreshToken: 'valid-refresh-token',
        email: 'wrong@email.com',
      };

      const mockUser = {
        id: 'user-id',
        email: 'correct@email.com',
        name: 'Test User',
        refreshToken: 'valid-refresh-token',
      };

      jest
        .spyOn(prismaService.user, 'findFirst')
        .mockResolvedValue(mockUser as any);

      await expect(service.refreshToken(refreshTokenDto)).rejects.toThrow(
        UnauthorizedException,
      );
      await expect(service.refreshToken(refreshTokenDto)).rejects.toThrow(
        'Email does not match refresh token',
      );
    });
  });
});
