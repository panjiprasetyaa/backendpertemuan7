import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';

/**
 * Root module aplikasi Sistem Perpustakaan Digital.
 * Seluruh feature module (BooksModule, MembersModule, LoansModule)
 * didaftarkan di properti imports berikut.
 */
@Module({
  imports: [],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
