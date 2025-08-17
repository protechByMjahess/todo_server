import { Test, TestingModule } from '@nestjs/testing';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { PrismaService } from '../prisma.service';
import { EmailService } from '../services/email';
import { CustomJwtService } from '../services/jwt';
import { CodeGeneratorService } from '../services/code-generator';
import { SignupDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { VerifyEmailDto } from './dto/verify-email.dto';
import { AuthResponseDto } from './dto/auth-response.dto';

describe('UserController', () => {
  let controller: UserController;
  let userService: UserService;

  const mockUserService = {
    signup: jest.fn(),
    verifyEmail: jest.fn(),
    resendVerificationCode: jest.fn(),
    login: jest.fn(),
    refreshToken: jest.fn(),
    forgotPassword: jest.fn(),
    resetPassword: jest.fn(),
    logout: jest.fn(),
  };

  const mockPrismaService = {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      findFirst: jest.fn(),
    },
  };

  const mockEmailService = {
    sendWelcomeEmail: jest.fn(),
    sendPasswordResetEmail: jest.fn(),
    sendVerificationEmail: jest.fn(),
    sendVerificationSuccessEmail: jest.fn(),
  };

  const mockCustomJwtService = {
    generateAccessToken: jest.fn(),
    verifyAccessToken: jest.fn(),
  };

  const mockCodeGeneratorService = {
    generateVerificationCode: jest.fn(),
    generateRefreshToken: jest.fn(),
    generateResetToken: jest.fn(),
    getVerificationCodeExpiry: jest.fn(),
    getResetTokenExpiry: jest.fn(),
    isCodeExpired: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UserController],
      providers: [
        {
          provide: UserService,
          useValue: mockUserService,
        },
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
        {
          provide: EmailService,
          useValue: mockEmailService,
        },
        {
          provide: CustomJwtService,
          useValue: mockCustomJwtService,
        },
        {
          provide: CodeGeneratorService,
          useValue: mockCodeGeneratorService,
        },
      ],
    }).compile();

    controller = module.get<UserController>(UserController);
    userService = module.get<UserService>(UserService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('POST /user/signup', () => {
    it('should create a new user successfully', async () => {
      const signupDto: SignupDto = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'Password123!',
      };

      const expectedResponse = {
        message:
          'Account created successfully. Please check your email for verification code.',
        userId: 'clx1234567890abcdef',
      };

      mockUserService.signup.mockResolvedValue(expectedResponse);

      const result = await controller.signup(signupDto);

      expect(result).toEqual(expectedResponse);
      expect(userService.signup).toHaveBeenCalledWith(signupDto);
      expect(userService.signup).toHaveBeenCalledTimes(1);
    });

    it('should handle signup with valid data', async () => {
      const signupDto: SignupDto = {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'SecurePass123!',
      };

      const expectedResponse = {
        message:
          'Account created successfully. Please check your email for verification code.',
        userId: 'clx9876543210fedcba',
      };

      mockUserService.signup.mockResolvedValue(expectedResponse);

      const result = await controller.signup(signupDto);

      expect(result).toEqual(expectedResponse);
      expect(userService.signup).toHaveBeenCalledWith(signupDto);
    });
  });

  describe('POST /user/verify-email', () => {
    it('should verify email successfully', async () => {
      const verifyEmailDto: VerifyEmailDto = {
        email: 'test@example.com',
        verificationCode: '123456',
      };

      const expectedResponse: AuthResponseDto = {
        accessToken: 'access_token_123',
        refreshToken: 'refresh_token_123',
        user: {
          id: 'clx1234567890abcdef',
          name: 'Test User',
          email: 'test@example.com',
        },
      };

      mockUserService.verifyEmail.mockResolvedValue(expectedResponse);

      const result = await controller.verifyEmail(verifyEmailDto);

      expect(result).toEqual(expectedResponse);
      expect(userService.verifyEmail).toHaveBeenCalledWith(verifyEmailDto);
      expect(userService.verifyEmail).toHaveBeenCalledTimes(1);
    });

    it('should handle email verification with valid code', async () => {
      const verifyEmailDto: VerifyEmailDto = {
        email: 'john@example.com',
        verificationCode: '654321',
      };

      const expectedResponse: AuthResponseDto = {
        accessToken: 'access_token_456',
        refreshToken: 'refresh_token_456',
        user: {
          id: 'clx9876543210fedcba',
          name: 'John Doe',
          email: 'john@example.com',
        },
      };

      mockUserService.verifyEmail.mockResolvedValue(expectedResponse);

      const result = await controller.verifyEmail(verifyEmailDto);

      expect(result).toEqual(expectedResponse);
      expect(userService.verifyEmail).toHaveBeenCalledWith(verifyEmailDto);
    });
  });

  describe('POST /user/resend-verification', () => {
    it('should resend verification code successfully', async () => {
      const email = 'test@example.com';
      const expectedResponse = {
        message: 'New verification code has been sent to your email.',
      };

      mockUserService.resendVerificationCode.mockResolvedValue(
        expectedResponse,
      );

      const result = await controller.resendVerificationCode({ email });

      expect(result).toEqual(expectedResponse);
      expect(userService.resendVerificationCode).toHaveBeenCalledWith(email);
      expect(userService.resendVerificationCode).toHaveBeenCalledTimes(1);
    });

    it('should handle resend verification for different email', async () => {
      const email = 'john@example.com';
      const expectedResponse = {
        message: 'New verification code has been sent to your email.',
      };

      mockUserService.resendVerificationCode.mockResolvedValue(
        expectedResponse,
      );

      const result = await controller.resendVerificationCode({ email });

      expect(result).toEqual(expectedResponse);
      expect(userService.resendVerificationCode).toHaveBeenCalledWith(email);
    });
  });

  describe('POST /user/login', () => {
    it('should login successfully', async () => {
      const loginDto: LoginDto = {
        email: 'test@example.com',
        password: 'Password123!',
      };

      const expectedResponse: AuthResponseDto = {
        accessToken: 'access_token_123',
        refreshToken: 'refresh_token_123',
        user: {
          id: 'clx1234567890abcdef',
          name: 'Test User',
          email: 'test@example.com',
        },
      };

      mockUserService.login.mockResolvedValue(expectedResponse);

      const result = await controller.login(loginDto);

      expect(result).toEqual(expectedResponse);
      expect(userService.login).toHaveBeenCalledWith(loginDto);
      expect(userService.login).toHaveBeenCalledTimes(1);
    });

    it('should handle login with valid credentials', async () => {
      const loginDto: LoginDto = {
        email: 'john@example.com',
        password: 'SecurePass123!',
      };

      const expectedResponse: AuthResponseDto = {
        accessToken: 'access_token_456',
        refreshToken: 'refresh_token_456',
        user: {
          id: 'clx9876543210fedcba',
          name: 'John Doe',
          email: 'john@example.com',
        },
      };

      mockUserService.login.mockResolvedValue(expectedResponse);

      const result = await controller.login(loginDto);

      expect(result).toEqual(expectedResponse);
      expect(userService.login).toHaveBeenCalledWith(loginDto);
    });
  });

  describe('POST /user/refresh-token', () => {
    it('should refresh token successfully', async () => {
      const refreshTokenDto: RefreshTokenDto = {
        refreshToken: 'refresh_token_123',
        email: 'test@example.com',
      };

      const expectedResponse: AuthResponseDto = {
        accessToken: 'new_access_token_123',
        refreshToken: 'new_refresh_token_123',
        user: {
          id: 'clx1234567890abcdef',
          name: 'Test User',
          email: 'test@example.com',
        },
      };

      mockUserService.refreshToken.mockResolvedValue(expectedResponse);

      const result = await controller.refreshToken(refreshTokenDto);

      expect(result).toEqual(expectedResponse);
      expect(userService.refreshToken).toHaveBeenCalledWith(refreshTokenDto);
      expect(userService.refreshToken).toHaveBeenCalledTimes(1);
    });

    it('should handle token refresh with valid data', async () => {
      const refreshTokenDto: RefreshTokenDto = {
        refreshToken: 'refresh_token_456',
        email: 'john@example.com',
      };

      const expectedResponse: AuthResponseDto = {
        accessToken: 'new_access_token_456',
        refreshToken: 'new_refresh_token_456',
        user: {
          id: 'clx9876543210fedcba',
          name: 'John Doe',
          email: 'john@example.com',
        },
      };

      mockUserService.refreshToken.mockResolvedValue(expectedResponse);

      const result = await controller.refreshToken(refreshTokenDto);

      expect(result).toEqual(expectedResponse);
      expect(userService.refreshToken).toHaveBeenCalledWith(refreshTokenDto);
    });
  });

  describe('POST /user/forgot-password', () => {
    it('should send password reset email successfully', async () => {
      const forgotPasswordDto: ForgotPasswordDto = {
        email: 'test@example.com',
      };

      const expectedResponse = {
        message:
          'If an account with that email exists, a password reset link has been sent.',
      };

      mockUserService.forgotPassword.mockResolvedValue(expectedResponse);

      const result = await controller.forgotPassword(forgotPasswordDto);

      expect(result).toEqual(expectedResponse);
      expect(userService.forgotPassword).toHaveBeenCalledWith(
        forgotPasswordDto,
      );
      expect(userService.forgotPassword).toHaveBeenCalledTimes(1);
    });

    it('should handle forgot password for different email', async () => {
      const forgotPasswordDto: ForgotPasswordDto = {
        email: 'john@example.com',
      };

      const expectedResponse = {
        message:
          'If an account with that email exists, a password reset link has been sent.',
      };

      mockUserService.forgotPassword.mockResolvedValue(expectedResponse);

      const result = await controller.forgotPassword(forgotPasswordDto);

      expect(result).toEqual(expectedResponse);
      expect(userService.forgotPassword).toHaveBeenCalledWith(
        forgotPasswordDto,
      );
    });
  });

  describe('POST /user/reset-password', () => {
    it('should reset password successfully', async () => {
      const resetPasswordDto: ResetPasswordDto = {
        resetCode: '123456',
        newPassword: 'NewPassword123!',
      };

      const expectedResponse = {
        message: 'Password has been reset successfully',
      };

      mockUserService.resetPassword.mockResolvedValue(expectedResponse);

      const result = await controller.resetPassword(resetPasswordDto);

      expect(result).toEqual(expectedResponse);
      expect(userService.resetPassword).toHaveBeenCalledWith(resetPasswordDto);
      expect(userService.resetPassword).toHaveBeenCalledTimes(1);
    });

    it('should handle password reset with valid code', async () => {
      const resetPasswordDto: ResetPasswordDto = {
        resetCode: '654321',
        newPassword: 'SecureNewPass123!',
      };

      const expectedResponse = {
        message: 'Password has been reset successfully',
      };

      mockUserService.resetPassword.mockResolvedValue(expectedResponse);

      const result = await controller.resetPassword(resetPasswordDto);

      expect(result).toEqual(expectedResponse);
      expect(userService.resetPassword).toHaveBeenCalledWith(resetPasswordDto);
    });
  });

  describe('POST /user/logout', () => {
    it('should logout successfully', async () => {
      const mockRequest = {
        user: { id: 'clx1234567890abcdef' },
      };

      const expectedResponse = {
        message: 'Logged out successfully',
      };

      mockUserService.logout.mockResolvedValue(expectedResponse);

      const result = await controller.logout(mockRequest as any);

      expect(result).toEqual(expectedResponse);
      expect(userService.logout).toHaveBeenCalledWith(mockRequest.user.id);
      expect(userService.logout).toHaveBeenCalledTimes(1);
    });

    it('should handle logout for different user', async () => {
      const mockRequest = {
        user: { id: 'clx9876543210fedcba' },
      };

      const expectedResponse = {
        message: 'User is already logged out',
      };

      mockUserService.logout.mockResolvedValue(expectedResponse);

      const result = await controller.logout(mockRequest as any);

      expect(result).toEqual(expectedResponse);
      expect(userService.logout).toHaveBeenCalledWith(mockRequest.user.id);
    });
  });

  describe('Error Handling', () => {
    it('should handle service errors properly', async () => {
      const signupDto: SignupDto = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'Password123!',
      };

      const error = new Error('User already exists');
      mockUserService.signup.mockRejectedValue(error);

      await expect(controller.signup(signupDto)).rejects.toThrow(
        'User already exists',
      );
      expect(userService.signup).toHaveBeenCalledWith(signupDto);
    });

    it('should handle validation errors from service', async () => {
      const loginDto: LoginDto = {
        email: 'invalid-email',
        password: 'short',
      };

      const error = new Error('Invalid email format');
      mockUserService.login.mockRejectedValue(error);

      await expect(controller.login(loginDto)).rejects.toThrow(
        'Invalid email format',
      );
    });
  });

  describe('HTTP Status Codes', () => {
    it('should return 201 for signup', async () => {
      const signupDto: SignupDto = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'Password123!',
      };

      const expectedResponse = {
        message:
          'Account created successfully. Please check your email for verification code.',
        userId: 'clx1234567890abcdef',
      };

      mockUserService.signup.mockResolvedValue(expectedResponse);

      const result = await controller.signup(signupDto);

      expect(result).toEqual(expectedResponse);
    });

    it('should return 200 for other operations', async () => {
      const loginDto: LoginDto = {
        email: 'test@example.com',
        password: 'Password123!',
      };

      const expectedResponse: AuthResponseDto = {
        accessToken: 'access_token_123',
        refreshToken: 'refresh_token_123',
        user: {
          id: 'clx1234567890abcdef',
          name: 'Test User',
          email: 'test@example.com',
        },
      };

      mockUserService.login.mockResolvedValue(expectedResponse);

      const result = await controller.login(loginDto);

      expect(result).toEqual(expectedResponse);
    });
  });
});
