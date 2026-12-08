import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';
import {
  MembersService,
  type CreateMemberDto,
  type Member,
} from './members.service.js';

/**
 * Controller untuk menangani HTTP request pada domain Anggota (/members).
 * Menggunakan Dependency Injection untuk menerima instance MembersService.
 */
@Controller('members')
export class MembersController {
  constructor(private readonly membersService: MembersService) {}

  /**
   * GET /members
   * Mengembalikan seluruh daftar anggota perpustakaan.
   */
  @Get()
  findAll(): Member[] {
    return this.membersService.findAll();
  }

  /**
   * GET /members/:id
   * Mengembalikan detail satu anggota berdasarkan ID.
   */
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Member {
    return this.membersService.findOne(id);
  }

  /**
   * POST /members
   * Mendaftarkan anggota perpustakaan baru.
   */
  @Post()
  create(@Body() createMemberDto: CreateMemberDto): Member {
    return this.membersService.create(createMemberDto);
  }
}
