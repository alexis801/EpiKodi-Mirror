import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';

//* Modules import
import { AuthModule } from './auth/auth.module.js';
import { AboutModule } from './about/about.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    AuthModule,
    AboutModule
  ]
})
export class AppModule { }
