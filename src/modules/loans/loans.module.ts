import { Module } from '@nestjs/common';
import { BooksModule } from '../books/books.module.js';
import { MembersModule } from '../members/members.module.js';
import { LoansController } from './loans.controller.js';
import { LoansService } from './loans.service.js';

/**
 * Feature module untuk domain Peminjaman (Loans).
 * Mengimpor BooksModule dan MembersModule agar LoansService dapat
 * menyuntik (inject) BooksService dan MembersService via Dependency Injection.
 */
@Module({
  imports: [BooksModule, MembersModule],
  controllers: [LoansController],
  providers: [LoansService],
})
export class LoansModule {}
