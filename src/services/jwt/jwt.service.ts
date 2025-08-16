import { Injectable } from '@nestjs/common';
import { JwtService as NestJwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class CustomJwtService {
  constructor(
    private readonly jwtService: NestJwtService,
    private readonly configService: ConfigService,
  ) {}

  /**
   * Generates an access token for authenticated users
   * @param userId User's unique identifier
   * @param email User's email address
   * @returns JWT access token string
   */
  generateAccessToken(userId: string, email: string): string {
    return this.jwtService.sign(
      { sub: userId, email },
      { expiresIn: '15m' }
    );
  }

  /**
   * Verifies an access token and returns the payload
   * @param token JWT token to verify
   * @returns Decoded token payload or null if invalid
   */
  verifyAccessToken(token: string): any {
    try {
      return this.jwtService.verify(token);
    } catch (error) {
      return null;
    }
  }

  /**
   * Gets the JWT secret from configuration
   * @returns JWT secret string
   */
  getJwtSecret(): string {
    return this.configService.get<string>('JWT_SECRET') || 'your-secret-key';
  }
}
