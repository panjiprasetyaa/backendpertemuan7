import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';

/**
 * Kontrak data untuk entitas Buku di Sistem Perpustakaan Digital.
 */
export interface Book {
  id: number;
  title: string;
  author: string;
  isbn: string;
  stock: number;
}

/**
 * DTO (Data Transfer Object) untuk payload penambahan buku baru.
 */
export type CreateBookDto = Omit<Book, 'id'>;

/**
 * Service yang mengelola data dan logika bisnis domain Buku (in-memory).
 * Diekspor oleh BooksModule agar dapat di-inject oleh modul lain (seperti LoansModule).
 */
@Injectable()
export class BooksService {
  private readonly logger = new Logger(BooksService.name);

  // Penyimpanan data sementara di memori (in-memory) dengan data awal (seed)
  private books: Book[] = [
    {
      id: 1,
      title: 'Clean Architecture',
      author: 'Robert C. Martin',
      isbn: '978-0134494166',
      stock: 3,
    },
    {
      id: 2,
      title: 'Designing Data-Intensive Applications',
      author: 'Martin Kleppmann',
      isbn: '978-1449373320',
      stock: 2,
    },
    {
      id: 3,
      title: 'Domain-Driven Design',
      author: 'Eric Evans',
      isbn: '978-0321125215',
      stock: 1,
    },
    {
      id: 4,
      title: 'Building Microservices',
      author: 'Sam Newman',
      isbn: '978-1492034025',
      stock: 0,
    },
  ];

  /**
   * Mengambil seluruh daftar buku yang tersedia di perpustakaan.
   */
  findAll(): Book[] {
    this.logger.log(`Mengambil seluruh data buku (total: ${this.books.length})`);
    return this.books;
  }

  /**
   * Mencari satu buku berdasarkan ID.
   * Melempar NotFoundException (HTTP 404) apabila buku tidak ditemukan.
   */
  findOne(id: number): Book {
    const book = this.books.find((item) => item.id === id);
    if (!book) {
      this.logger.warn(`Buku dengan id ${id} tidak ditemukan`);
      throw new NotFoundException(`Buku dengan id ${id} tidak ditemukan`);
    }
    return book;
  }

  /**
   * Menambahkan buku baru ke penyimpanan in-memory setelah validasi input.
   * Melempar BadRequestException (HTTP 400) bila data tidak valid atau ISBN duplikat.
   */
  create(data: CreateBookDto): Book {
    if (!data || typeof data !== 'object') {
      throw new BadRequestException('Body request buku harus berupa objek JSON');
    }

    const title = typeof data.title === 'string' ? data.title.trim() : '';
    const author = typeof data.author === 'string' ? data.author.trim() : '';
    const isbn = typeof data.isbn === 'string' ? data.isbn.trim() : '';

    if (!title || !author || !isbn) {
      throw new BadRequestException(
        'Field title, author, dan isbn wajib diisi dan tidak boleh kosong',
      );
    }

    if (
      typeof data.stock !== 'number' ||
      !Number.isInteger(data.stock) ||
      data.stock < 0
    ) {
      throw new BadRequestException(
        'Field stock harus berupa bilangan bulat >= 0',
      );
    }

    const duplicateIsbn = this.books.find((item) => item.isbn === isbn);
    if (duplicateIsbn) {
      throw new BadRequestException(
        `Buku dengan ISBN ${isbn} sudah terdaftar`,
      );
    }

    const nextId =
      this.books.length > 0 ? Math.max(...this.books.map((b) => b.id)) + 1 : 1;

    const newBook: Book = {
      id: nextId,
      title,
      author,
      isbn,
      stock: data.stock,
    };

    this.books.push(newBook);
    this.logger.log(
      `Buku baru ditambahkan: [${newBook.id}] "${newBook.title}" (stok: ${newBook.stock})`,
    );
    return newBook;
  }

  /**
   * Mengurangi stok buku sebanyak 1 saat terjadi peminjaman.
   * Menjaga enkapsulasi domain agar perubahan stok hanya melalui BooksService.
   */
  decrementStock(id: number): Book {
    const book = this.findOne(id);
    if (book.stock <= 0) {
      this.logger.warn(
        `Gagal mengurangi stok: buku [${book.id}] "${book.title}" stok habis (0)`,
      );
      throw new BadRequestException(
        `Stok buku "${book.title}" sedang habis (tersedia: 0)`,
      );
    }

    book.stock -= 1;
    this.logger.log(
      `Stok buku [${book.id}] "${book.title}" berkurang menjadi ${book.stock}`,
    );
    return book;
  }

  /**
   * Menambah stok buku sebanyak 1 saat buku dikembalikan (return).
   */
  incrementStock(id: number): Book {
    const book = this.findOne(id);
    book.stock += 1;
    this.logger.log(
      `Stok buku [${book.id}] "${book.title}" bertambah menjadi ${book.stock}`,
    );
    return book;
  }
}
