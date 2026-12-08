import { Injectable } from '@nestjs/common';

/**
 * Root service bawaan aplikasi NestJS.
 */
@Injectable()
export class AppService {
  getHello(): string {
    return 'Hello World!';
  }
}
