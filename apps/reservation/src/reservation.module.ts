import {
  AUTH_SERVICE,
  DatabaseModule,
  LoggerModule,
  PAYMENTS_SERVICE,
} from '@app/common';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ClientsModule, Transport } from '@nestjs/microservices';
import * as Joi from 'joi';
import {
  ReservationDocument,
  ReservationSchema,
} from './models/reservation.schema';
import { ReservationEnvKeys } from './reservation-env-keys.enum';
import { ReservationController } from './reservation.controller';
import { ReservationRepository } from './reservation.respository';
import { ReservationService } from './reservation.service';

@Module({
  imports: [
    DatabaseModule,
    DatabaseModule.forFeature([
      { name: ReservationDocument.name, schema: ReservationSchema },
    ]),
    LoggerModule,
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: './apps/reservation/.env',
      validationSchema: Joi.object({
        [ReservationEnvKeys.MONGODB_URI]: Joi.string().required(),
        [ReservationEnvKeys.PORT]: Joi.number().required(),
        [ReservationEnvKeys.AUTH_HOST]: Joi.string().required(),
        [ReservationEnvKeys.AUTH_PORT]: Joi.number().required(),
        [ReservationEnvKeys.PAYMENT_HOST]: Joi.string().required(),
        [ReservationEnvKeys.PAYMENT_PORT]: Joi.number().required(),
      }),
    }),
    ClientsModule.registerAsync([
      {
        name: AUTH_SERVICE,
        useFactory: (configService: ConfigService) => ({
          transport: Transport.TCP,
          options: {
            host: AUTH_SERVICE,
            // host: configService.get(ReservationEnvKeys.AUTH_HOST),
            port: configService.get(ReservationEnvKeys.AUTH_PORT),
          },
        }),
        inject: [ConfigService],
      },
      {
        name: PAYMENTS_SERVICE,
        useFactory: (configService: ConfigService) => ({
          transport: Transport.TCP,
          options: {
            host: PAYMENTS_SERVICE,
            // host: configService.get(ReservationEnvKeys.PAYMENT_HOST),
            port: configService.get(ReservationEnvKeys.PAYMENT_PORT),
          },
        }),
        inject: [ConfigService],
      },
    ]),
  ],
  controllers: [ReservationController],
  providers: [ReservationService, ReservationRepository],
})
export class ReservationModule {}
