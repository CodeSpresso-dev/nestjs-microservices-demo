import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { UsersModule } from './users/users.module';
import { LoggerModule } from '@app/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import * as Joi from 'joi';
import { AuthEnvKeys } from './auth-env-keys.enum';
import { LocalStrategy } from './strategies/local.strategy';
import { JwtStrategy } from './strategies/jwt.stratergy';
import { PassportModule } from '@nestjs/passport';

@Module({
  imports: [
    PassportModule,
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: './apps/auth/.env',
      validationSchema: Joi.object({
        [AuthEnvKeys.MONGODB_URI]: Joi.string().required(),
        [AuthEnvKeys.JWT_SECRET]: Joi.string().required(),
        [AuthEnvKeys.JWT_EXPIRATION]: Joi.string().required(),
        [AuthEnvKeys.HTTP_PORT]: Joi.number().required(),
        [AuthEnvKeys.TCP_PORT]: Joi.number().required(),
      }),
    }),
    UsersModule,
    LoggerModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configservice: ConfigService) => ({
        secret: configservice.get<string>(AuthEnvKeys.JWT_SECRET),
        signOptions: {
          expiresIn: `${configservice.get(AuthEnvKeys.JWT_EXPIRATION)}`,
        },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, LocalStrategy, JwtStrategy],
  exports: [AuthService],
})
export class AuthModule {}
