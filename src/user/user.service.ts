import { Injectable, NotFoundException, ConflictException, BadRequestException, UnauthorizedException } from '@nestjs/common';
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

  async signup(signupDto: SignupDto): Promise<{ message: string; userId: string }> {
    try {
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
      const verificationCode = this.codeGeneratorService.generateVerificationCode();
      const verificationCodeExpiry = this.codeGeneratorService.getVerificationCodeExpiry();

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
      await this.emailService.sendVerificationEmail(user.email, user.name, verificationCode);

      return {
        message: 'Account created successfully. Please check your email for verification code.',
        userId: user.id,
      };
    } catch (error) {
      if (error instanceof ConflictException) {
        throw error;
      }
      throw new BadRequestException('Failed to create user');
    }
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

      if (user.isEmailVerified) {
        throw new BadRequestException('Email is already verified');
      }

      // Check if verification code matches
      if (user.verificationCode !== verifyEmailDto.verificationCode) {
        throw new BadRequestException('Invalid verification code');
      }

      // Check if verification code is expired
      if (this.codeGeneratorService.isCodeExpired(user.verificationCodeExpiry!)) {
        throw new BadRequestException('Verification code has expired. Please request a new one.');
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
      const accessToken = this.customJwtService.generateAccessToken(updatedUser.id, updatedUser.email);
      const refreshToken = this.codeGeneratorService.generateRefreshToken();

      // Update refresh token in database
      await this.prisma.user.update({
        where: { id: updatedUser.id },
        data: { refreshToken },
      });

      // Send verification success email
      await this.emailService.sendVerificationSuccessEmail(updatedUser.email, updatedUser.name);

      // Send welcome email
      await this.emailService.sendWelcomeEmail(updatedUser.email, updatedUser.name);

      return {
        accessToken,
        refreshToken,
        user: {
          id: updatedUser.id,
          name: updatedUser.name,
          email: updatedUser.email,
        },
      };
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException('Failed to verify email');
    }
  }

  async resendVerificationCode(email: string): Promise<{ message: string }> {
    try {
      // Find user by email
      const user = await this.prisma.user.findUnique({
        where: { email },
      });

      if (!user) {
        // Don't reveal if user exists or not for security
        return { message: 'If an account with that email exists, a new verification code has been sent.' };
      }

      if (user.isEmailVerified) {
        throw new BadRequestException('Email is already verified');
      }

      // Generate new verification code and expiry
      const verificationCode = this.codeGeneratorService.generateVerificationCode();
      const verificationCodeExpiry = this.codeGeneratorService.getVerificationCodeExpiry();

      // Update user with new verification code
      await this.prisma.user.update({
        where: { id: user.id },
        data: {
          verificationCode,
          verificationCodeExpiry,
        },
      });

      // Send new verification email
      await this.emailService.sendVerificationEmail(user.email, user.name, verificationCode);

      return { message: 'New verification code has been sent to your email.' };
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException('Failed to resend verification code');
    }
  }

  async login(loginDto: LoginDto): Promise<AuthResponseDto> {
    try {
      // Find user by email
      const user = await this.prisma.user.findUnique({
        where: { email: loginDto.email },
      });

      if (!user) {
        throw new UnauthorizedException('Invalid credentials');
      }

      // Check if email is verified
      if (!user.isEmailVerified) {
        throw new UnauthorizedException('Please verify your email before logging in');
      }

      // Verify password
      const isPasswordValid = await bcrypt.compare(loginDto.password, user.password);
      if (!isPasswordValid) {
        throw new UnauthorizedException('Invalid credentials');
      }

      // Generate new tokens
      const accessToken = this.customJwtService.generateAccessToken(user.id, user.email);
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
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new BadRequestException('Failed to login');
    }
  }

  async refreshToken(refreshTokenDto: RefreshTokenDto): Promise<AuthResponseDto> {
    try {
      // Find user by refresh token
      const user = await this.prisma.user.findFirst({
        where: { refreshToken: refreshTokenDto.refreshToken },
      });

      if (!user) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      // Generate new tokens
      const accessToken = this.customJwtService.generateAccessToken(user.id, user.email);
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
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new BadRequestException('Failed to refresh token');
    }
  }

  async forgotPassword(forgotPasswordDto: ForgotPasswordDto): Promise<{ message: string }> {
    try {
      // Find user by email
      const user = await this.prisma.user.findUnique({
        where: { email: forgotPasswordDto.email },
      });

      if (!user) {
        // Don't reveal if user exists or not for security
      }

      // Generate reset token and expiry
      const resetToken = this.codeGeneratorService.generateResetToken();
      const resetTokenExpiry = this.codeGeneratorService.getResetTokenExpiry();

      // Update user with reset token
      await this.prisma.user.update({
        where: { email: forgotPasswordDto.email },
        data: {
          resetToken,
          resetTokenExpiry,
        },
      });

      // Send password reset email
      await this.emailService.sendPasswordResetEmail(forgotPasswordDto.email, resetToken);

      return { message: 'If an account with that email exists, a password reset link has been sent.' };
    } catch (error) {
      throw new BadRequestException('Failed to process password reset request');
    }
  }

  async resetPassword(resetPasswordDto: ResetPasswordDto): Promise<{ message: string }> {
    try {
      // Find user by reset token
      const user = await this.prisma.user.findFirst({
        where: {
          resetToken: resetPasswordDto.token,
          resetTokenExpiry: {
            gt: new Date(),
          },
        },
      });

      if (!user) {
        throw new BadRequestException('Invalid or expired reset token');
      }

      // Hash new password
      const hashedPassword = await bcrypt.hash(resetPasswordDto.newPassword, 10);

      // Update user password and clear reset token
      await this.prisma.user.update({
        where: { id: user.id },
        data: {
          password: hashedPassword,
          resetToken: null,
          resetTokenExpiry: null,
        },
      });

      return { message: 'Password has been reset successfully' };
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException('Failed to reset password');
    }
  }

  async logout(userId: string): Promise<{ message: string }> {
    try {
      // Clear refresh token
      await this.prisma.user.update({
        where: { id: userId },
        data: { refreshToken: null },
      });

      return { message: 'Logged out successfully' };
    } catch (error) {
      throw new BadRequestException('Failed to logout');
    }
  }
}
