import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { randomInt } from 'crypto';

@Injectable()
export class CodeGeneratorService {
  /**
   * Generates a secure 6-digit verification code
   * @returns A 6-digit string code
   */
  generateVerificationCode(): string {
    try {
      // Generate a random 6-digit number between 100000 and 999999
      const code = randomInt(100000, 1000000);
      return code.toString();
    } catch (error) {
      console.error('Error generating verification code:', error);
      throw new InternalServerErrorException(
        'Failed to generate verification code',
      );
    }
  }

  /**
   * Generates a secure 6-digit reset code for password reset
   * @returns A 6-digit string code
   */
  generateResetCode(): string {
    try {
      // Generate a random 6-digit number between 100000 and 999999
      const code = randomInt(100000, 1000000);
      return code.toString();
    } catch (error) {
      console.error('Error generating reset code:', error);
      throw new InternalServerErrorException('Failed to generate reset code');
    }
  }

  /**
   * Generates a secure reset token for password reset
   * @returns A 32-character hexadecimal string
   */
  generateResetToken(): string {
    try {
      // Use a safe range that won't exceed Node.js crypto limits
      const maxSafeValue = 281474976710655;
      return randomInt(0, maxSafeValue).toString(16).padStart(32, '0');
    } catch (error) {
      console.error('Error generating reset token:', error);
      throw new InternalServerErrorException('Failed to generate reset token');
    }
  }

  /**
   * Generates a secure refresh token
   * @returns A 64-character hexadecimal string
   */
  generateRefreshToken(): string {
    try {
      // Use a safe range that won't exceed Node.js crypto limits
      // Maximum safe value for randomInt is 2^48 - 1 (281474976710655)
      const maxSafeValue = 281474976710655;
      return randomInt(0, maxSafeValue).toString(16).padStart(64, '0');
    } catch (error) {
      console.error('Error generating refresh token:', error);
      throw new InternalServerErrorException(
        'Failed to generate refresh token',
      );
    }
  }

  /**
   * Calculates the expiry time for verification codes (15 minutes)
   * @returns Date object representing expiry time
   */
  getVerificationCodeExpiry(): Date {
    const expiry = new Date();
    expiry.setMinutes(expiry.getMinutes() + 15); // 15 minutes expiry
    return expiry;
  }

  /**
   * Calculates the expiry time for reset codes (15 minutes)
   * @returns Date object representing expiry time
   */
  getResetCodeExpiry(): Date {
    const expiry = new Date();
    expiry.setMinutes(expiry.getMinutes() + 15); // 15 minutes expiry
    return expiry;
  }

  /**
   * Calculates the expiry time for reset tokens (1 hour)
   * @returns Date object representing expiry time
   */
  getResetTokenExpiry(): Date {
    const expiry = new Date();
    expiry.setHours(expiry.getHours() + 1); // 1 hour expiry
    return expiry;
  }

  /**
   * Validates if a verification code is expired
   * @param expiryDate The expiry date to check
   * @returns True if expired, false if still valid
   */
  isCodeExpired(expiryDate: Date): boolean {
    return new Date() > expiryDate;
  }
}
