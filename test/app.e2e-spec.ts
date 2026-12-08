import { Test, type TestingModule } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

describe('Sistem Perpustakaan Digital (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('GET / mengembalikan Hello World!', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  describe('BooksModule (/books)', () => {
    it('GET /books mengembalikan daftar buku awal', async () => {
      const res = await request(app.getHttpServer()).get('/books').expect(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBe(4);
    });

    it('GET /books/:id mengembalikan detail buku, 404 jika tidak ada, dan 400 jika bukan angka', async () => {
      const ok = await request(app.getHttpServer()).get('/books/1').expect(200);
      expect(ok.body.title).toBe('Clean Architecture');

      await request(app.getHttpServer()).get('/books/999').expect(404);
      await request(app.getHttpServer()).get('/books/abc').expect(400);
    });

    it('POST /books menambah buku baru dan menolak input tidak valid', async () => {
      const created = await request(app.getHttpServer())
        .post('/books')
        .send({
          title: 'Refactoring',
          author: 'Martin Fowler',
          isbn: '978-0134757599',
          stock: 4,
        })
        .expect(201);

      expect(created.body.id).toBe(5);
      expect(created.body.title).toBe('Refactoring');

      await request(app.getHttpServer())
        .post('/books')
        .send({
          title: 'Stok Negatif',
          author: 'Tester',
          isbn: '978-0000000001',
          stock: -1,
        })
        .expect(400);
    });
  });

  describe('MembersModule (/members)', () => {
    it('GET /members mengembalikan daftar anggota awal', async () => {
      const res = await request(app.getHttpServer())
        .get('/members')
        .expect(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBe(3);
    });

    it('GET /members/:id mengembalikan detail anggota, 404 jika tidak ada, dan 400 jika bukan angka', async () => {
      const ok = await request(app.getHttpServer())
        .get('/members/1')
        .expect(200);
      expect(ok.body.name).toBe('Andi Wijaya');

      await request(app.getHttpServer()).get('/members/999').expect(404);
      await request(app.getHttpServer()).get('/members/abc').expect(400);
    });

    it('POST /members mendaftarkan anggota baru dan menolak memberType tidak valid', async () => {
      const created = await request(app.getHttpServer())
        .post('/members')
        .send({
          name: 'Citra Lestari',
          email: 'citra@perpustakaan.id',
          memberType: 'student',
        })
        .expect(201);

      expect(created.body.id).toBe(4);
      expect(created.body.name).toBe('Citra Lestari');

      await request(app.getHttpServer())
        .post('/members')
        .send({
          name: 'Invalid Role',
          email: 'invalid@perpustakaan.id',
          memberType: 'vip',
        })
        .expect(400);
    });
  });

  describe('LoansModule (/loans) — DI Lintas Modul & Fitur Nilai Plus', () => {
    it('berhasil meminjam buku, mengurangi stok, menampilkan pinjaman aktif, dan mengembalikan buku (stok kembali)', async () => {
      // Pinjam buku id 1 (stok awal 3) oleh anggota id 1
      const loanRes = await request(app.getHttpServer())
        .post('/loans')
        .send({ bookId: 1, memberId: 1 })
        .expect(201);

      expect(loanRes.body.id).toBe(1);
      expect(loanRes.body.returnDate).toBeNull();

      // Verifikasi stok buku id 1 berkurang dari 3 -> 2
      const bookAfterLoan = await request(app.getHttpServer())
        .get('/books/1')
        .expect(200);
      expect(bookAfterLoan.body.stock).toBe(2);

      // Verifikasi endpoint peminjaman aktif per member
      const activeRes = await request(app.getHttpServer())
        .get('/loans/member/1/active')
        .expect(200);
      expect(activeRes.body.length).toBe(1);

      // Kembalikan buku (PATCH /loans/1/return)
      const returnRes = await request(app.getHttpServer())
        .patch('/loans/1/return')
        .expect(200);
      expect(returnRes.body.returnDate).not.toBeNull();

      // Verifikasi stok buku id 1 bertambah kembali 2 -> 3
      const bookAfterReturn = await request(app.getHttpServer())
        .get('/books/1')
        .expect(200);
      expect(bookAfterReturn.body.stock).toBe(3);

      // Verifikasi peminjaman aktif member 1 kini 0
      const activeAfterReturn = await request(app.getHttpServer())
        .get('/loans/member/1/active')
        .expect(200);
      expect(activeAfterReturn.body.length).toBe(0);

      // Tolak pengembalian ganda (400)
      await request(app.getHttpServer()).patch('/loans/1/return').expect(400);
    });

    it('menolak peminjaman jika member tidak ada (404), buku tidak ada (404), atau stok habis (400)', async () => {
      await request(app.getHttpServer())
        .post('/loans')
        .send({ bookId: 1, memberId: 999 })
        .expect(404);

      await request(app.getHttpServer())
        .post('/loans')
        .send({ bookId: 999, memberId: 1 })
        .expect(404);

      // Buku id 4 stok = 0
      await request(app.getHttpServer())
        .post('/loans')
        .send({ bookId: 4, memberId: 1 })
        .expect(400);
    });

    it('menolak peminjaman ke-4 jika anggota sudah memiliki 3 peminjaman aktif (400)', async () => {
      await request(app.getHttpServer())
        .post('/loans')
        .send({ bookId: 1, memberId: 1 })
        .expect(201);
      await request(app.getHttpServer())
        .post('/loans')
        .send({ bookId: 2, memberId: 1 })
        .expect(201);
      await request(app.getHttpServer())
        .post('/loans')
        .send({ bookId: 3, memberId: 1 })
        .expect(201);

      // Peminjaman ke-4 harus ditolak dengan 400 Bad Request
      const fourthLoan = await request(app.getHttpServer())
        .post('/loans')
        .send({ bookId: 1, memberId: 1 })
        .expect(400);

      expect(fourthLoan.body.message).toContain('batas maksimal');
    });
  });
});
