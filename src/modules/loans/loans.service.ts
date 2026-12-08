import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { BooksService } from '../books/books.service.js';
import { MembersService } from '../members/members.service.js';

/**
 * Kontrak data untuk entitas Peminjaman Buku (Loan).
 * returnDate bernilai null selama buku belum dikembalikan (status aktif).
 */
export interface Loan {
  id: number;
  bookId: number;
  memberId: number;
  loanDate: string;
  returnDate: string | null;
}

/**
 * DTO untuk payload pembuatan peminjaman buku baru.
 */
export interface CreateLoanDto {
  bookId: number;
  memberId: number;
}

/**
 * Batas maksimal buku yang boleh dipinjam secara aktif oleh satu anggota sekaligus.
 */
const MAX_ACTIVE_LOANS_PER_MEMBER = 3;

/**
 * Service yang mengelola transaksi peminjaman dan pengembalian buku.
 * Berkomunikasi dengan domain Books dan Members melalui Dependency Injection
 * lintas modul (singleton instance dari BooksModule dan MembersModule).
 */
@Injectable()
export class LoansService {
  private readonly logger = new Logger(LoansService.name);
  private loans: Loan[] = [];

  constructor(
    private readonly booksService: BooksService,
    private readonly membersService: MembersService,
  ) {}

  /**
   * Mengambil seluruh riwayat peminjaman (aktif maupun yang sudah dikembalikan).
   */
  findAll(): Loan[] {
    this.logger.log(
      `Mengambil seluruh data peminjaman (total: ${this.loans.length})`,
    );
    return this.loans;
  }

  /**
   * Mencari satu data peminjaman berdasarkan ID.
   * Melempar NotFoundException (HTTP 404) apabila data tidak ditemukan.
   */
  findOne(id: number): Loan {
    const loan = this.loans.find((item) => item.id === id);
    if (!loan) {
      this.logger.warn(`Data peminjaman dengan id ${id} tidak ditemukan`);
      throw new NotFoundException(
        `Data peminjaman dengan id ${id} tidak ditemukan`,
      );
    }
    return loan;
  }

  /**
   * Mengambil daftar peminjaman aktif (returnDate === null) milik anggota tertentu.
   * Memvalidasi terlebih dahulu bahwa anggota terdaftar melalui MembersService.
   */
  findActiveByMember(memberId: number): Loan[] {
    const member = this.membersService.findOne(memberId);
    const activeLoans = this.loans.filter(
      (loan) => loan.memberId === memberId && loan.returnDate === null,
    );

    this.logger.log(
      `Mengambil peminjaman aktif anggota [${member.id}] ${member.name}: ${activeLoans.length} buku`,
    );
    return activeLoans;
  }

  /**
   * Membuat transaksi peminjaman buku baru dengan validasi berlapis:
   * 1. Validasi format bookId & memberId (bilangan bulat > 0)
   * 2. Validasi keberadaan anggota via MembersService (404 jika tidak ada)
   * 3. Validasi keberadaan buku via BooksService (404 jika tidak ada)
   * 4. Validasi batas maksimal 3 peminjaman aktif per anggota (400 jika penuh)
   * 5. Validasi ketersediaan stok buku > 0 & pengurangan stok via BooksService (400 jika habis)
   */
  create(data: CreateLoanDto): Loan {
    if (!data || typeof data !== 'object') {
      throw new BadRequestException(
        'Body request peminjaman harus berupa objek JSON',
      );
    }

    const { bookId, memberId } = data;

    if (
      typeof bookId !== 'number' ||
      !Number.isInteger(bookId) ||
      bookId <= 0 ||
      typeof memberId !== 'number' ||
      !Number.isInteger(memberId) ||
      memberId <= 0
    ) {
      throw new BadRequestException(
        'Field bookId dan memberId harus berupa bilangan bulat > 0',
      );
    }

    // Validasi keberadaan anggota dan buku lewat service lintas modul (propagate 404)
    const member = this.membersService.findOne(memberId);
    const book = this.booksService.findOne(bookId);

    // Validasi fitur nilai plus: maksimal 3 buku aktif per anggota
    const activeLoansCount = this.loans.filter(
      (loan) => loan.memberId === memberId && loan.returnDate === null,
    ).length;

    if (activeLoansCount >= MAX_ACTIVE_LOANS_PER_MEMBER) {
      this.logger.warn(
        `Peminjaman ditolak: anggota [${member.id}] ${member.name} sudah meminjam ${activeLoansCount} buku aktif`,
      );
      throw new BadRequestException(
        `Anggota "${member.name}" telah mencapai batas maksimal peminjaman aktif (${MAX_ACTIVE_LOANS_PER_MEMBER} buku)`,
      );
    }

    // Validasi stok > 0 dan kurangi stok buku secara terenkapsulasi di BooksService
    this.booksService.decrementStock(book.id);

    const nextId =
      this.loans.length > 0 ? Math.max(...this.loans.map((l) => l.id)) + 1 : 1;

    const newLoan: Loan = {
      id: nextId,
      bookId: book.id,
      memberId: member.id,
      loanDate: new Date().toISOString(),
      returnDate: null,
    };

    this.loans.push(newLoan);
    this.logger.log(
      `Peminjaman berhasil [#${newLoan.id}]: anggota "${member.name}" meminjam buku "${book.title}"`,
    );
    return newLoan;
  }

  /**
   * Memproses pengembalian buku (return):
   * - Memastikan data peminjaman ada (404 jika tidak ditemukan)
   * - Memastikan peminjaman belum pernah dikembalikan sebelumnya (400 jika sudah)
   * - Mengisi returnDate dengan waktu saat ini
   * - Menambahkan kembali stok buku melalui BooksService.incrementStock()
   */
  returnBook(loanId: number): Loan {
    const loan = this.findOne(loanId);

    if (loan.returnDate !== null) {
      this.logger.warn(
        `Pengembalian ditolak: peminjaman #${loanId} sudah dikembalikan sebelumnya`,
      );
      throw new BadRequestException(
        `Peminjaman dengan id ${loanId} sudah dikembalikan pada ${loan.returnDate}`,
      );
    }

    loan.returnDate = new Date().toISOString();
    const updatedBook = this.booksService.incrementStock(loan.bookId);

    this.logger.log(
      `Pengembalian berhasil [#${loan.id}]: buku "${updatedBook.title}" dikembalikan (stok kini: ${updatedBook.stock})`,
    );
    return loan;
  }
}
