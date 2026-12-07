import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';

//* Modules import
import { AuthModule } from './auth/auth.module.js';

export const { ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    AuthModule,
  ]
})
export class AppModule { }
