import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule } from '@nestjs/config';

//* Authenticator
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';

//* OAuth2 Strategy
import { GoogleStrategy } from './strategy/google.strategy.js';
import { GithubStrategy } from './strategy/github.strategy.js';
    import { MicrosoftStrategy } from './strategy/microsoft.strategy.js';

@Module({
    imports: [
        PassportModule,
        ConfigModule,

        JwtModule.register({
          global: true,
          secret: process.env['JWT_SECRET'],
        }),
    ],
    controllers: [AuthController],
    providers: [AuthService, GoogleStrategy, GithubStrategy, MicrosoftStrategy],
})
export class AuthModule {}
