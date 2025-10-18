import { NestFactory } from '@nestjs/core';
import { NotificationsModule } from './notifications.module';
import { ConfigService } from '@nestjs/config';
import { NotificationsEnvKeys } from './notifications-env-keys.enum';
import { Transport } from '@nestjs/microservices';
import { Logger } from 'nestjs-pino';

async function bootstrap() {
  const app = await NestFactory.create(NotificationsModule);
  const configService = app.get(ConfigService);
  const port = Number(configService.get<string>(NotificationsEnvKeys.PORT));
  app.connectMicroservice({
    transport: Transport.TCP,
    options: {
      host: '0.0.0.0',
      port: port,
    },
  });
  const logger = app.get(Logger);
  app.useLogger(logger);

  await app.startAllMicroservices();
  logger.log(`🚀 Notifications service running on port ${port}`);
}
bootstrap();
