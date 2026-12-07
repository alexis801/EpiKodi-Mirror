import { Controller, Post, Get, Req, Body, UseGuards } from '@nestjs/common';
import type { Request as ExpressRequest } from 'express';
import { AuthService } from './auth.service.js';

//* Dtos
import { SignUpDto } from './dto/signUp.dto.js';
import { SignInDto } from './dto/signIn.dto.js';

//* Guards
import { JwtAuthGuard } from './guards/jwt-auth.guard.js';
import { GoogleOAuthGuard } from './guards/google-oauth.guard.js';
import { GithubOAuthGuard } from './guards/github-oauth.guard.js';
import { MicrosoftOAuthGuard } from './guards/microsoft-oauth.guard.js';

interface AuthenticatedRequest extends ExpressRequest {
  user: {
    sub: string;
  };
}

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {}

    //* ______________ PASSWORD AUTHENTIFICATION ______________

    @Post('register')
    async signUp(@Body() signupData: SignUpDto) {
        return this.authService.signUp(signupData);
    }

    @Post('login')
    async signIn(@Body() signInData: SignInDto) {
        return this.authService.signIn(signInData);
    }

    //* ______________ OAUTH2 AUTHENTIFICATION ______________

    //! GOOGLE
    @Get('google')
    @UseGuards(GoogleOAuthGuard)
    async googleAuth() {}

    @Get('google-redirect')
    @UseGuards(GoogleOAuthGuard)
    googleAuthRedirect(@Req() req: ExpressRequest) {
      return this.authService.oauthLogin(req);
    }

    //! GITHUB
    @Get('github')
    @UseGuards(GithubOAuthGuard)
    githubAuth() {}

    @Get('github-redirect')
    @UseGuards(GithubOAuthGuard)
    githubAuthRedirect(@Req() req: ExpressRequest) {
      return this.authService.oauthLogin(req);
    }

    //! MICROSOFT
    @Get('microsoft')
    @UseGuards(MicrosoftOAuthGuard)
    microsoftAuth() {}

    @Get('microsoft-redirect')
    @UseGuards(MicrosoftOAuthGuard)
    microsoftAuthRedirect(@Req() req: ExpressRequest) {
      return this.authService.oauthLogin(req);
    }

    //* ______________ GET USER INFORMATION ______________

    @Get('me')
    @UseGuards(JwtAuthGuard)
    getMe(@Req() req: AuthenticatedRequest) {
      return this.authService.getMe(BigInt(req.user.sub));
    }

}
