import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';

/**
 * Jenis keanggotaan yang valid pada Sistem Perpustakaan Digital.
 */
export type MemberType = 'regular' | 'student' | 'premium';

const VALID_MEMBER_TYPES: MemberType[] = ['regular', 'student', 'premium'];

/**
 * Kontrak data untuk entitas Anggota Perpustakaan (Member).
 */
export interface Member {
  id: number;
  name: string;
  email: string;
  memberType: MemberType;
}

/**
 * DTO untuk payload pendaftaran anggota baru.
 */
export type CreateMemberDto = Omit<Member, 'id'>;

/**
 * Service yang mengelola data dan logika bisnis domain Anggota (in-memory).
 * Diekspor oleh MembersModule agar dapat di-inject oleh LoansModule.
 */
@Injectable()
export class MembersService {
  private readonly logger = new Logger(MembersService.name);

  // Penyimpanan data sementara di memori dengan data awal (seed)
  private members: Member[] = [
    {
      id: 1,
      name: 'Andi Wijaya',
      email: 'andi@perpustakaan.id',
      memberType: 'student',
    },
    {
      id: 2,
      name: 'Siti Rahmawati',
      email: 'siti@perpustakaan.id',
      memberType: 'regular',
    },
    {
      id: 3,
      name: 'Budi Santoso',
      email: 'budi@perpustakaan.id',
      memberType: 'premium',
    },
  ];

  /**
   * Mengambil seluruh daftar anggota perpustakaan.
   */
  findAll(): Member[] {
    this.logger.log(
      `Mengambil seluruh data anggota (total: ${this.members.length})`,
    );
    return this.members;
  }

  /**
   * Mencari satu anggota berdasarkan ID.
   * Melempar NotFoundException (HTTP 404) apabila anggota tidak ditemukan.
   */
  findOne(id: number): Member {
    const member = this.members.find((item) => item.id === id);
    if (!member) {
      this.logger.warn(`Anggota dengan id ${id} tidak ditemukan`);
      throw new NotFoundException(`Anggota dengan id ${id} tidak ditemukan`);
    }
    return member;
  }

  /**
   * Mendaftarkan anggota baru ke penyimpanan in-memory setelah validasi input.
   * Melempar BadRequestException (HTTP 400) jika data tidak valid atau email duplikat.
   */
  create(data: CreateMemberDto): Member {
    if (!data || typeof data !== 'object') {
      throw new BadRequestException(
        'Body request anggota harus berupa objek JSON',
      );
    }

    const name = typeof data.name === 'string' ? data.name.trim() : '';
    const email =
      typeof data.email === 'string' ? data.email.trim().toLowerCase() : '';
    const memberType = data.memberType;

    if (!name || !email) {
      throw new BadRequestException(
        'Field name dan email wajib diisi dan tidak boleh kosong',
      );
    }

    if (!email.includes('@') || !email.includes('.')) {
      throw new BadRequestException('Format email tidak valid');
    }

    if (!VALID_MEMBER_TYPES.includes(memberType)) {
      throw new BadRequestException(
        `memberType tidak valid. Pilihan yang tersedia: ${VALID_MEMBER_TYPES.join(', ')}`,
      );
    }

    const duplicateEmail = this.members.find((item) => item.email === email);
    if (duplicateEmail) {
      throw new BadRequestException(`Email ${email} sudah terdaftar`);
    }

    const nextId =
      this.members.length > 0
        ? Math.max(...this.members.map((m) => m.id)) + 1
        : 1;

    const newMember: Member = {
      id: nextId,
      name,
      email,
      memberType,
    };

    this.members.push(newMember);
    this.logger.log(
      `Anggota baru terdaftar: [${newMember.id}] ${newMember.name} (${newMember.memberType})`,
    );
    return newMember;
  }
}
