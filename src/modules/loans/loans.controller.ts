import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import {
  LoansService,
  type CreateLoanDto,
  type Loan,
} from './loans.service.js';

/**
 * Controller untuk menangani HTTP request pada domain Peminjaman (/loans).
 * Mendukung pencatatan peminjaman, daftar peminjaman aktif per anggota,
 * serta pengembalian buku.
 */
@Controller('loans')
export class LoansController {
  constructor(private readonly loansService: LoansService) {}

  /**
   * GET /loans
   * Mengembalikan seluruh data peminjaman buku.
   */
  @Get()
  findAll(): Loan[] {
    return this.loansService.findAll();
  }

  /**
   * GET /loans/member/:memberId/active
   * Mengembalikan daftar peminjaman aktif (belum dikembalikan) untuk anggota tertentu.
   */
  @Get('member/:memberId/active')
  findActiveByMember(
    @Param('memberId', ParseIntPipe) memberId: number,
  ): Loan[] {
    return this.loansService.findActiveByMember(memberId);
  }

  /**
   * GET /loans/:id
   * Mengembalikan detail satu transaksi peminjaman berdasarkan ID.
   */
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Loan {
    return this.loansService.findOne(id);
  }

  /**
   * POST /loans
   * Membuat transaksi peminjaman buku baru.
   */
  @Post()
  create(@Body() createLoanDto: CreateLoanDto): Loan {
    return this.loansService.create(createLoanDto);
  }

  /**
   * PATCH /loans/:id/return
   * Menandai buku telah dikembalikan dan mengembalikan stok buku.
   */
  @Patch(':id/return')
  returnBook(@Param('id', ParseIntPipe) id: number): Loan {
    return this.loansService.returnBook(id);
  }
}
