import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-microsoft';

@Injectable()
export class MicrosoftStrategy extends PassportStrategy(
  Strategy,
  'microsoft',
) {
  constructor() {
    super({
      clientID: process.env['MICROSOFT_CLIENT_ID']!,
      clientSecret: process.env['MICROSOFT_CLIENT_SECRET']!,
      callbackURL: 'http://localhost:8080/auth/microsoft-redirect',
      scope: ['user.read'],
      tenant: 'common',
    });
  }

  async validate(
    accessToken: string,
    refreshToken: string,
    profile: any,
  ) {
    return {
      provider: 'microsoft',
      providerAccountId: profile.id,
      email: profile.emails?.[0]?.value,
      username: profile.name?.givenName,
      accessToken,
      refreshToken,
    };
  }
}
