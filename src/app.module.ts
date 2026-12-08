import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { BooksModule } from './modules/books/books.module.js';
import { MembersModule } from './modules/members/members.module.js';

/**
 * Root module aplikasi Sistem Perpustakaan Digital.
 * Seluruh feature module (BooksModule, MembersModule, LoansModule)
 * didaftarkan di properti imports berikut.
 */
@Module({
  imports: [BooksModule, MembersModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
