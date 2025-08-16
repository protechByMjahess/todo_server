import { Module } from '@nestjs/common';
import { TodosService } from './todos.service';
import { TodosController } from './todos.controller';
import { PrismaService } from '../../prisma.service';
import { CustomJwtService } from '../../user/jwt.service';
import { JwtStrategy } from '../../user/jwt.strategy';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [ConfigModule],
  controllers: [TodosController],
  providers: [TodosService, PrismaService, CustomJwtService, JwtStrategy],
})
export class TodosModule {}