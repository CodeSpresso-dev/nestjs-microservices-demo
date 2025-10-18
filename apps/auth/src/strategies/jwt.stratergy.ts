import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AuthEnvKeys } from '../auth-env-keys.enum';
import { UsersService } from '../users/users.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly configService: ConfigService,
    private readonly usersService: UsersService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (request: any) => {
          const recivedToken =
            request?.cookies?.Authentication ||
            request?.Authentication ||
            request?.headers.authentication;
          console.log(`Extracted token is \n{${recivedToken}}`);
          console.log(
            `JWT_SECRET is \n{${configService.get(AuthEnvKeys.JWT_SECRET)!}}`,
          );
          return recivedToken;
        },
      ]),
      secretOrKey: configService.get(AuthEnvKeys.JWT_SECRET)!,
    });
  }
  // async validate({ userId }: TokenPayload) {
  //   console.log('✅ Validate called with payload:', userId);
  //   return this.usersService.getUser({ _id: userId });
  // }
  async validate() {
    console.log('✅ Validate called with payload:');
    return true;
  }
}
