import {
  Injectable,
  OnModuleInit,
  OnModuleDestroy,
  Logger,
} from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);

  async onModuleInit() {
    try {
      await this.$connect();
      this.logger.log('✅ PostgreSQL database connected successfully');

      // Test the connection with a simple query
      await this.$queryRaw`SELECT 1`;
      this.logger.log('✅ Database connection verified with test query');
    } catch (error) {
      this.logger.error(
        '❌ Failed to connect to PostgreSQL database:',
        error instanceof Error ? error.message : String(error),
      );
      throw error;
    }
  }

  async onModuleDestroy() {
    try {
      await this.$disconnect();
      this.logger.log('✅ PostgreSQL database disconnected successfully');
    } catch (error) {
      this.logger.error(
        '❌ Error disconnecting from database:',
        error instanceof Error ? error.message : String(error),
      );
    }
  }
}
