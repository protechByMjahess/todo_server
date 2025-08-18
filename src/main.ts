import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { LoggerService } from './services/logger';
import { GlobalExceptionFilter } from './services/logger/global-exception.filter';
import * as express from 'express';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Enable CORS
  app.enableCors();

  // Add body parsing middleware BEFORE the logger middleware
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Only apply global exception filter and logging middleware when not in test environment
  if (process.env.NODE_ENV !== 'test') {
    // Apply global exception filter
    app.useGlobalFilters(new GlobalExceptionFilter());

    // Apply logging middleware globally (AFTER body parsing)
    const loggerService = new LoggerService();
    app.use(loggerService.use.bind(loggerService));
  }

  await app.listen(process.env.PORT ?? 3000);
  console.log(
    `🚀 Application is running on: http://localhost:${process.env.PORT ?? 3000}`,
  );
}
bootstrap();
