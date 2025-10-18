import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { Logger } from 'nestjs-pino';
import { AuthEnvKeys } from './auth-env-keys.enum';
import { AuthModule } from './auth.module';
import cookieParser from 'cookie-parser';
import { Transport } from '@nestjs/microservices';
import { options } from 'joi';

async function bootstrap() {
  const app = await NestFactory.create(AuthModule);
  const configService = app.get(ConfigService);
  app.connectMicroservice({
    transport: Transport.TCP,
    options: {
      host: '0.0.0.0',
      port: configService.get(AuthEnvKeys.TCP_PORT),
    },
  });
  app.use(cookieParser());
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
    }),
  );
  const logger = app.get(Logger);
  app.useLogger(logger);

  await app.startAllMicroservices();
  const port = Number(configService.get(AuthEnvKeys.HTTP_PORT));
  await app.listen(port);
  logger.log(`🚀 Authentication service running on port ${port}`);
}
bootstrap();
