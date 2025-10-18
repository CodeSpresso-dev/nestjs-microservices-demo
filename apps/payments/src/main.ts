import { NestFactory } from '@nestjs/core';
import { PaymentsModule } from './payments.module';
import { Transport } from '@nestjs/microservices';
import { ConfigService } from '@nestjs/config';
import { PaymentsEnvKeys } from './payments-env-keys.enum';
import { Logger } from 'nestjs-pino';

async function bootstrap() {
  const app = await NestFactory.create(PaymentsModule);
  const configService = app.get(ConfigService);
  const port = Number(configService.get<string>(PaymentsEnvKeys.PORT));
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
  logger.log(`🚀 Payments service running on port ${port}`);
}
bootstrap();
