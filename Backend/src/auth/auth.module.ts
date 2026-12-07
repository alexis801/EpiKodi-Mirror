import { Module, type Provider } from '@nestjs/common';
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

const oauthProviders: Provider[] = [];

if (process.env['GOOGLE_CLIENT_ID'] && process.env['GOOGLE_CLIENT_SECRET']) {
  oauthProviders.push(GoogleStrategy);
}
if (process.env['GITHUB_CLIENT_ID'] && process.env['GITHUB_CLIENT_SECRET']) {
  oauthProviders.push(GithubStrategy);
}
if (process.env['MICROSOFT_CLIENT_ID'] && process.env['MICROSOFT_CLIENT_SECRET']) {
  oauthProviders.push(MicrosoftStrategy);
}

@Module({
    imports: [
        PassportModule,
        ConfigModule,

        JwtModule.registerAsync({
          global: true,
          useFactory: () => ({
            secret: process.env['JWT_SECRET'],
          }),
        }),
    ],
    controllers: [AuthController],
    providers: [AuthService, ...oauthProviders],
})
export class AuthModule {}
