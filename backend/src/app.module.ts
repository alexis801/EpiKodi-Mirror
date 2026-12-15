import {
  Controller,
  Get,
  Headers,
  Injectable,
  Module,
  Post,
  UnauthorizedException,
} from '@nestjs/common';

@Injectable()
export class BackendShutdownService {
  private closeApplication?: () => Promise<void>;

  setCloseHandler(handler: () => Promise<void>) {
    this.closeApplication = handler;
  }

  scheduleShutdown() {
    setTimeout(() => {
      void this.closeApplication?.();
    }, 150);
  }
}

@Controller()
class AppController {
  constructor(private readonly shutdownService: BackendShutdownService) {}

  @Get('api/health')
  health() {
    return { status: 'ok' };
  }

  @Post('internal/shutdown')
  shutdown(@Headers('authorization') authorization?: string) {
    const expectedToken = process.env.VIDORA_SHUTDOWN_TOKEN;
    if (!expectedToken || authorization !== `Bearer ${expectedToken}`) {
      throw new UnauthorizedException();
    }

    this.shutdownService.scheduleShutdown();
    return { status: 'shutting-down' };
  }
}

@Module({ controllers: [AppController], providers: [BackendShutdownService] })
export class AppModule {}
