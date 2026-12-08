import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service.js';

/**
 * Root controller untuk endpoint health-check dasar (GET /).
 */
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  /**
   * GET /
   * Mengembalikan pesan sambutan bahwa server aktif.
   */
  @Get()
  getHello(): string {
    return this.appService.getHello();
  }
}
