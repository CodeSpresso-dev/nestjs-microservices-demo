import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { Logger } from 'nestjs-pino';
import { ReservationEnvKeys } from './reservation-env-keys.enum';
import { ReservationModule } from './reservation.module';
import cookieParser from 'cookie-parser';

async function bootstrap() {
  const app = await NestFactory.create(ReservationModule);
  const configService = app.get(ConfigService);
  app.use(cookieParser());
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
    }),
  );
  const logger = app.get(Logger);
  app.useLogger(logger);
  const port = Number(configService.get(ReservationEnvKeys.PORT));
  await app.listen(port);
  logger.log(`🚀 Reservation service running on port ${port}`);
}
bootstrap();
