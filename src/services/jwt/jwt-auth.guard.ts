import {
  Injectable,
  ExecutionContext,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { CustomJwtService } from './jwt.service';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  private readonly logger = new Logger(JwtAuthGuard.name);

  constructor(private jwtService: CustomJwtService) {
    super();
  }

  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers?.authorization;

    this.logger.debug(
      `Auth header: ${authHeader ? '***PRESENT***' : '***MISSING***'}`,
    );

    if (!authHeader) {
      this.logger.error('No Authorization header found');
      throw new UnauthorizedException('Authorization header is required');
    }

    if (typeof authHeader === 'string' && !authHeader.startsWith('Bearer ')) {
      this.logger.error(
        'Invalid Authorization header format. Expected: Bearer <token>',
      );
      throw new UnauthorizedException('Invalid Authorization header format');
    }

    return super.canActivate(context);
  }

  handleRequest(err: any, user: any) {
    if (err) {
      this.logger.error(
        `JWT authentication error: ${err instanceof Error ? err.message : String(err)}`,
      );
      throw err;
    }

    if (!user) {
      this.logger.error('No user found in JWT payload');
      throw new UnauthorizedException('Invalid or expired token');
    }

    this.logger.debug(`User authenticated: ${user.email}`);
    return user;
  }
}
