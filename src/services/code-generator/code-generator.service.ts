import { Injectable } from '@nestjs/common';
import { randomInt } from 'crypto';

@Injectable()
export class CodeGeneratorService {
  /**
   * Generates a secure 6-digit verification code
   * @returns A 6-digit string code
   */
  generateVerificationCode(): string {
    // Generate a random 6-digit number between 100000 and 999999
    const code = randomInt(100000, 1000000);
    return code.toString();
  }

  /**
   * Generates a secure reset token for password reset
   * @returns A 32-character hexadecimal string
   */
  generateResetToken(): string {
    return randomInt(0, Number.MAX_SAFE_INTEGER).toString(16).padStart(32, '0');
  }

  /**
   * Generates a secure refresh token
   * @returns A 64-character hexadecimal string
   */
  generateRefreshToken(): string {
    return randomInt(0, Number.MAX_SAFE_INTEGER).toString(16).padStart(64, '0');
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
