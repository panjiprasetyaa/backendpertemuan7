import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';
import {
  BooksService,
  type Book,
  type CreateBookDto,
} from './books.service.js';

/**
 * Controller untuk menangani HTTP request pada domain Buku (/books).
 * Menggunakan Dependency Injection untuk menerima instance BooksService.
 */
@Controller('books')
export class BooksController {
  constructor(private readonly booksService: BooksService) {}

  /**
   * GET /books
   * Mengembalikan seluruh daftar buku.
   */
  @Get()
  findAll(): Book[] {
    return this.booksService.findAll();
  }

  /**
   * GET /books/:id
   * Mengembalikan detail satu buku berdasarkan ID (otomatis validasi numerik via ParseIntPipe).
   */
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Book {
    return this.booksService.findOne(id);
  }

  /**
   * POST /books
   * Menambahkan data buku baru ke sistem perpustakaan.
   */
  @Post()
  create(@Body() createBookDto: CreateBookDto): Book {
    return this.booksService.create(createBookDto);
  }
}
