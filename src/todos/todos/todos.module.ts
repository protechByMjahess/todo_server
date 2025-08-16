import { Module } from '@nestjs/common';
import { TodosService } from './todos.service';
import { TodosController } from './todos.controller';
import { PrismaService } from '../../prisma.service';
import { UserModule } from '../../user/user.module';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [ConfigModule, UserModule],
  controllers: [TodosController],
  providers: [TodosService, PrismaService],
})
export class TodosModule {}
