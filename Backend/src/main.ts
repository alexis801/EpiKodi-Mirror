import { NestFactory } from '@nestjs/core';
import { AppModule, BackendShutdownService } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.get(BackendShutdownService).setCloseHandler(() => app.close());
  app.enableShutdownHooks();
  app.enableCors({
    origin: [
      /^http:\/\/(localhost|127\.0\.0\.1):(5174|1420)$/,
      'tauri://localhost',
      'https://tauri.localhost',
    ],
  });
  await app.listen(Number(process.env.PORT ?? 8080), '127.0.0.1');
}

void bootstrap().catch((error: unknown) => {
  console.error('Vidora backend failed to start', error);
  process.exitCode = 1;
});
