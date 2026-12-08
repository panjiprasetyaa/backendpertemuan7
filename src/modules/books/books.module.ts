import { Module } from '@nestjs/common';
import { BooksController } from './books.controller.js';
import { BooksService } from './books.service.js';

/**
 * Feature module untuk domain Buku (Books).
 * Mengekspor BooksService agar dapat digunakan oleh LoansModule melalui Dependency Injection.
 */
@Module({
  controllers: [BooksController],
  providers: [BooksService],
  exports: [BooksService],
})
export class BooksModule {}
