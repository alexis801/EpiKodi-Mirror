import { Injectable, HttpStatus, HttpException } from '@nestjs/common';
import { SignUpDto } from './dto/signUp.dto.js';
import { SignInDto } from './dto/signIn.dto.js';
import { db } from "../prisma/db.js";
import bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
    constructor(private jwtService: JwtService) {}

    //* ______________ PASSWORD AUTHENTIFICATION ______________

    async signUp(SignupData: SignUpDto) {
      const isEmailUsed = await db.orm.public.User.where({
        email: SignupData.email
      }).first();

      if (isEmailUsed) {
        throw new HttpException('Email already in use.', HttpStatus.FORBIDDEN);
      }

      const saltOrRounds = 10;
      const hashedPassword = await bcrypt.hash(SignupData.password, saltOrRounds);
      const role = await db.orm.public.Role.where({
        name: 'user',
      }).first();

      if (!role) {
        throw new HttpException('Default role not found.',
            HttpStatus.INTERNAL_SERVER_ERROR
        );
      }

        await db.orm.public.User.create({
            username: SignupData.name,
            email: SignupData.email,
            password_hashed: hashedPassword,
            role_id: role.id,
            updated_at: new Date().toISOString(),
        });
    };

    async signIn(SignInData: SignInDto) {
      const {email, password} = SignInData;
      const user = await db.orm.public.User.where({
        email: email
      }).first();

      if (!user) {
        throw new HttpException('Email not registered.', HttpStatus.FORBIDDEN);
      }

      if (!user.password_hashed) {
        throw new HttpException(
          'This account does not use password authentication.',
          HttpStatus.FORBIDDEN,
        );
      }

      const passwordMatch = await bcrypt.compare(password, user.password_hashed);
      if (!passwordMatch) {
        throw new HttpException('Wrong password.', HttpStatus.FORBIDDEN);
      }

      const role = await db.orm.public.Role.where({
        id: user.role_id
      }).first();

      if (!role) {
        throw new HttpException('Role not found.',
          HttpStatus.INTERNAL_SERVER_ERROR
        );
      }

      return this.generateToken(
        user.id,
        user.username,
        role.name
      );
    }

    //* ______________ OAUTH2 AUTHENTIFICATION ______________

    async oauthLogin(req: any) {
      if (!req.user) {
        throw new HttpException(
          'No user from OAuth provider',
          HttpStatus.UNAUTHORIZED,
        );
      }

      const {
        email,
        username,
      } = req.user;

      let user = await db.orm.public.User.where({
        email,
      }).first();

      if (!user) {
        const role = await db.orm.public.Role.where({
          name: 'user',
        }).first();

        if (!role) {
          throw new HttpException(
            'Default role not found',
            HttpStatus.INTERNAL_SERVER_ERROR,
          );
        }

        user = await db.orm.public.User.create({
          email,
          username: username ?? email,
          password_hashed: null,
          role_id: role.id,
        });
      }

      const role = await db.orm.public.Role.where({
        id: user.role_id,
      }).first();

      if (!role) {
        throw new HttpException(
          'Role not found',
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }

      return this.generateToken(
        user.id,
        user.username,
        role.name,
      );
    }
    //* ______________ GET USER INFORMATION ______________

    async getMe(userId: bigint) {
      const user = await db.orm.public.User.where({
        id: userId,
      }).select(
        "id",
        "email",
        "username",
        "created_at",
        "role_id"
      ).first();

      if (!user) {
        throw new HttpException(
          'User not found.',
          HttpStatus.NOT_FOUND
        );
      }

      const role = await db.orm.public.Role.where({
        id: user.role_id
      }).first();

      if (!role) {
        throw new HttpException('Role not found.',
          HttpStatus.INTERNAL_SERVER_ERROR
        );
      }

      return {
        id: user.id.toString(),
        email: user.email,
        username: user.username,
        created_at: user.created_at,
        role: role.name,
      };
    }

    //* ______________ GENERATE BEARER TOKEN ______________

    async generateToken(sub: bigint, name: string, role: string) {
      return this.jwtService.signAsync(
        { sub: sub.toString(), name, role },
        { expiresIn: '1h' },
      );
    }

}
