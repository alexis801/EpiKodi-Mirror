import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class MicrosoftOAuthGuard extends AuthGuard('microsoft')  {
  constructor(private configService: ConfigService) {
    super({
      accessType: 'offline',
    });
  }
}
