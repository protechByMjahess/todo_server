import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { SignupDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { VerifyEmailDto } from './dto/verify-email.dto';
import { AuthResponseDto } from './dto/auth-response.dto';
import { EmailService } from '../services/email';
import { CustomJwtService } from '../services/jwt';
import { CodeGeneratorService } from '../services/code-generator';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UserService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly emailService: EmailService,
    private readonly customJwtService: CustomJwtService,
    private readonly codeGeneratorService: CodeGeneratorService,
  ) {}

  async signup(
    signupDto: SignupDto,
  ): Promise<{ message: string; userId: string }> {
    // Check if user with email already exists
    const existingUser = await this.prisma.user.findUnique({
      where: { email: signupDto.email },
    });

    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(signupDto.password, 10);

    // Generate verification code and expiry
    const verificationCode =
      this.codeGeneratorService.generateVerificationCode();
    const verificationCodeExpiry =
      this.codeGeneratorService.getVerificationCodeExpiry();

    // Create the user (unverified)
    const user = await this.prisma.user.create({
      data: {
        name: signupDto.name,
        email: signupDto.email,
        password: hashedPassword,
        verificationCode,
        verificationCodeExpiry,
        isEmailVerified: false,
      },
    });

    // Send verification email
    await this.emailService.sendVerificationEmail(
      user.email,
      user.name,
      verificationCode,
    );

    return {
      message:
        'Account created successfully. Please check your email for verification code.',
      userId: user.id,
    };
  }

  async verifyEmail(verifyEmailDto: VerifyEmailDto): Promise<AuthResponseDto> {
    try {
      // Find user by email
      const user = await this.prisma.user.findUnique({
        where: { email: verifyEmailDto.email },
      });

      if (!user) {
        throw new NotFoundException('User not found');
      }

      // Validate user properties
      const { isEmailVerified, verificationCode, verificationCodeExpiry } =
        user;

      if (isEmailVerified) {
        throw new BadRequestException('Email is already verified');
      }

      // Check if verification code exists and matches
      if (!verificationCode) {
        throw new BadRequestException(
          'No verification code found. Please request a new one.',
        );
      }

      if (verificationCode !== verifyEmailDto.verificationCode) {
        throw new BadRequestException('Invalid verification code');
      }

      // Check if verification code is expired
      if (
        verificationCodeExpiry &&
        this.codeGeneratorService.isCodeExpired(verificationCodeExpiry)
      ) {
        throw new BadRequestException(
          'Verification code has expired. Please request a new one.',
        );
      }

      // Mark email as verified and clear verification code
      const updatedUser = await this.prisma.user.update({
        where: { id: user.id },
        data: {
          isEmailVerified: true,
          verificationCode: null,
          verificationCodeExpiry: null,
        },
      });

      // Generate tokens
      const accessToken = this.customJwtService.generateAccessToken(
        updatedUser.id,
        updatedUser.email,
      );
      const refreshToken = this.codeGeneratorService.generateRefreshToken();

      // Update refresh token in database
      await this.prisma.user.update({
        where: { id: updatedUser.id },
        data: { refreshToken },
      });

      const result = {
        user: updatedUser,
        accessToken,
        refreshToken,
      };

      // Send emails asynchronously without blocking the response
      // Use try-catch to prevent email failures from crashing the verification process
      void this.sendVerificationEmailsAsync(
        result.user.email,
        result.user.name,
      );

      return {
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
        user: {
          id: result.user.id,
          name: result.user.name,
          email: result.user.email,
        },
      };
    } catch (error) {
      // Re-throw known exceptions
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }

      // Log unexpected errors and throw a generic error
      console.error('Unexpected error in verifyEmail:', error);
      throw new BadRequestException(
        'An error occurred during email verification. Please try again.',
      );
    }
  }

  /**
   * Sends verification success and welcome emails asynchronously
   * This method runs in the background and doesn't block the main verification flow
   */
  private async sendVerificationEmailsAsync(
    email: string,
    name: string,
  ): Promise<void> {
    try {
      // Send verification success email
      await this.emailService.sendVerificationSuccessEmail(email, name);

      // Send welcome email
      await this.emailService.sendWelcomeEmail(email, name);
    } catch (error) {
      // Log email errors but don't throw - emails are not critical for verification
      console.error('Failed to send verification emails:', error);
      // Optionally, you could implement a retry mechanism or queue system here
    }
  }

  async resendVerificationCode(email: string): Promise<{ message: string }> {
    // Find user by email
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      // Don't reveal if user exists or not for security
      return {
        message:
          'If an account with that email exists, a new verification code has been sent.',
      };
    }

    if (user.isEmailVerified) {
      throw new BadRequestException('Email is already verified');
    }

    // Generate new verification code and expiry
    const verificationCode =
      this.codeGeneratorService.generateVerificationCode();
    const verificationCodeExpiry =
      this.codeGeneratorService.getVerificationCodeExpiry();

    // Update user with new verification code
    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        verificationCode,
        verificationCodeExpiry,
      },
    });

    // Send new verification email
    await this.emailService.sendVerificationEmail(
      user.email,
      user.name,
      verificationCode,
    );

    return { message: 'New verification code has been sent to your email.' };
  }

  async login(loginDto: LoginDto): Promise<AuthResponseDto> {
    // Find user by email
    const user = await this.prisma.user.findUnique({
      where: { email: loginDto.email },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Check if email is verified
    if (!user.isEmailVerified) {
      throw new UnauthorizedException(
        'Please verify your email before logging in',
      );
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(
      loginDto.password,
      user.password,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Generate new tokens
    const accessToken = this.customJwtService.generateAccessToken(
      user.id,
      user.email,
    );
    const refreshToken = this.codeGeneratorService.generateRefreshToken();

    // Update refresh token in database
    await this.prisma.user.update({
      where: { id: user.id },
      data: { refreshToken },
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    };
  }

  async refreshToken(
    refreshTokenDto: RefreshTokenDto,
  ): Promise<AuthResponseDto> {
    // Find user by refresh token
    const user = await this.prisma.user.findFirst({
      where: { refreshToken: refreshTokenDto.refreshToken },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    // Validate that the email matches the user associated with the refresh token
    if (user.email !== refreshTokenDto.email) {
      throw new UnauthorizedException('Email does not match refresh token');
    }

    // Generate new tokens
    const accessToken = this.customJwtService.generateAccessToken(
      user.id,
      user.email,
    );
    const newRefreshToken = this.codeGeneratorService.generateRefreshToken();

    // Update refresh token in database
    await this.prisma.user.update({
      where: { id: user.id },
      data: { refreshToken: newRefreshToken },
    });

    return {
      accessToken,
      refreshToken: newRefreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    };
  }

  async forgotPassword(
    forgotPasswordDto: ForgotPasswordDto,
  ): Promise<{ message: string }> {
    try {
      // Validate email format (already done by DTO, but double-check)
      if (!forgotPasswordDto.email || !forgotPasswordDto.email.trim()) {
        throw new BadRequestException('Email is required');
      }

      // Find user by email
      const user = await this.prisma.user.findUnique({
        where: { email: forgotPasswordDto.email.trim().toLowerCase() },
      });

      if (!user) {
        // Don't reveal if user exists or not for security
        return {
          message:
            'If an account with that email exists, a password reset code has been sent.',
        };
      }

      // Check if user is verified (optional security measure)
      if (!user.isEmailVerified) {
        return {
          message:
            'If an account with that email exists, a password reset code has been sent.',
        };
      }

      // Generate reset code and expiry
      const resetCode = this.codeGeneratorService.generateResetCode();
      const resetCodeExpiry = this.codeGeneratorService.getResetCodeExpiry();

      // Update user with reset code
      await this.prisma.user.update({
        where: { email: forgotPasswordDto.email.trim().toLowerCase() },
        data: {
          resetCode,
          resetCodeExpiry,
        },
      });

      // Send password reset email
      await this.emailService.sendPasswordResetEmail(
        forgotPasswordDto.email.trim().toLowerCase(),
        resetCode,
      );

      return {
        message:
          'If an account with that email exists, a password reset code has been sent.',
      };
    } catch (error) {
      // Log the error for debugging but don't expose it to the user
      console.error('Error in forgotPassword:', error);

      // Return a generic message for security
      return {
        message:
          'If an account with that email exists, a password reset code has been sent.',
      };
    }
  }

  async resetPassword(
    resetPasswordDto: ResetPasswordDto,
  ): Promise<{ message: string }> {
    try {
      // Validate input
      if (!resetPasswordDto.resetCode || !resetPasswordDto.newPassword) {
        throw new BadRequestException(
          'Reset code and new password are required',
        );
      }

      // Validate password strength (optional enhancement)
      if (resetPasswordDto.newPassword.length < 6) {
        throw new BadRequestException(
          'Password must be at least 6 characters long',
        );
      }

      // Find user by reset code
      const user = await this.prisma.user.findFirst({
        where: {
          resetCode: resetPasswordDto.resetCode,
          resetCodeExpiry: {
            gt: new Date(),
          },
        },
      });

      if (!user) {
        throw new BadRequestException('Invalid or expired reset code');
      }

      // Hash new password
      const hashedPassword = await bcrypt.hash(
        resetPasswordDto.newPassword,
        10,
      );

      // Update user password and clear reset code
      await this.prisma.user.update({
        where: { id: user.id },
        data: {
          password: hashedPassword,
          resetCode: null,
          resetCodeExpiry: null,
        },
      });

      return { message: 'Password has been reset successfully' };
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      console.error('Error in resetPassword:', error);
      throw new BadRequestException(
        'Failed to reset password. Please try again.',
      );
    }
  }

  async logout(userId: string): Promise<{ message: string }> {
    try {
      // Check if user exists and has a refresh token
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, refreshToken: true },
      });

      if (!user) {
        throw new NotFoundException('User not found');
      }

      // Check if user is already logged out (no refresh token)
      if (!user.refreshToken) {
        return { message: 'User is already logged out' };
      }

      // Clear refresh token
      await this.prisma.user.update({
        where: { id: userId },
        data: { refreshToken: null },
      });

      return { message: 'Logged out successfully' };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      console.error('Error in logout:', error);
      throw new BadRequestException('Failed to logout. Please try again.');
    }
  }
}
