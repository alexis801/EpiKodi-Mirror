import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, Profile } from 'passport-github2';

@Injectable()
export class GithubStrategy extends PassportStrategy(
  Strategy,
  'github',
) {
  constructor() {
    super({
      clientID: process.env['GITHUB_CLIENT_ID']!,
      clientSecret: process.env['GITHUB_CLIENT_SECRET']!,
      callbackURL: 'http://localhost:8080/auth/github-redirect',
      scope: ['user:email'],
    });
  }

  async validate(
    accessToken: string,
    refreshToken: string,
    profile: any,
  ) {
    return {
      provider: 'github',
      providerAccountId: profile.id,
      email: profile.emails?.[0]?.value,
      username: profile.name?.givenName,
      accessToken,
      refreshToken,
    };
  }
}