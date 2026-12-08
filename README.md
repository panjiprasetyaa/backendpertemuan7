# Sistem Perpustakaan Digital — Backend (NestJS Modular Monolith)

Backend REST API **Sistem Perpustakaan Digital** berbasis **NestJS + TypeScript** dengan pendekatan arsitektur **Modular Monolith** untuk Tugas Praktikum Pertemuan ke-7 Mata Kuliah **Backend Development (DT199)**.

## Fitur Utama & Nilai Plus

### Fitur Wajib
- **BooksModule (`/books`)**: Manajemen data buku in-memory (`GET /books`, `GET /books/:id`, `POST /books`) dengan kontrak interface `Book` dan enkapsulasi `exports: [BooksService]`.
- **MembersModule (`/members`)**: Manajemen data anggota in-memory (`GET /members`, `GET /members/:id`, `POST /members`) dengan kontrak interface `Member` dan enkapsulasi `exports: [MembersService]`.
- **LoansModule (`/loans`)**: Manajemen transaksi peminjaman (`GET /loans`, `GET /loans/:id`, `POST /loans`) dengan **Dependency Injection lintas modul** (mengimpor `BooksModule` dan `MembersModule`).
- **Validasi & Error Handling HTTP**:
  - `ParseIntPipe` (HTTP `400`) untuk parameter ID non-numerik.
  - `NotFoundException` (HTTP `404`) untuk data buku, anggota, atau peminjaman yang tidak ditemukan.
  - `BadRequestException` (HTTP `400`) untuk pelanggaran aturan bisnis atau input tidak valid.

### Fitur Tambahan (Nilai Plus)
1. **Pengembalian Buku (`PATCH /loans/:id/return`)**: Mencatat `returnDate`, menolak pengembalian ganda (`400`), dan otomatis mengembalikan stok buku (`+1`) melalui `BooksService.incrementStock()`.
2. **Daftar Peminjaman Aktif per Anggota (`GET /loans/member/:memberId/active`)**: Menampilkan seluruh pinjaman aktif (`returnDate === null`) milik anggota tertentu.
3. **Batas Maksimal 3 Buku Aktif**: Menolak peminjaman baru (`400 Bad Request`) apabila anggota sudah meminjam 3 buku aktif sekaligus.
4. **Logging Terstruktur dengan NestJS `Logger`**: Seluruh operasi utama dan peringatan validasi pada `BooksService`, `MembersService`, `LoansService`, dan `Bootstrap` tercatat melalui NestJS `Logger`.

---

## Arsitektur Modular

```mermaid
flowchart TD
    AppModule["AppModule (Root)"]
    AppModule --> BooksModule["BooksModule<br/>(exports: BooksService)"]
    AppModule --> MembersModule["MembersModule<br/>(exports: MembersService)"]
    AppModule --> LoansModule["LoansModule<br/>(imports: BooksModule, MembersModule)"]

    LoansModule -. "DI: BooksService" .-> BooksModule
    LoansModule -. "DI: MembersService" .-> MembersModule
```

### Struktur Direktori `src/`

```text
src/
├── main.ts                          # Entry point & NestJS Logger bootstrap
├── app.module.ts                    # Root module (imports: Books, Members, Loans)
├── app.controller.ts                # Health-check route GET /
├── app.service.ts                   # Service bawaan root
└── modules/
    ├── books/
    │   ├── books.module.ts          # exports: [BooksService]
    │   ├── books.controller.ts      # GET /books, GET /books/:id, POST /books
    │   └── books.service.ts         # Interface Book, CRUD in-memory, manajemen stok
    ├── members/
    │   ├── members.module.ts        # exports: [MembersService]
    │   ├── members.controller.ts    # GET /members, GET /members/:id, POST /members
    │   └── members.service.ts       # Interface Member, CRUD in-memory
    └── loans/
        ├── loans.module.ts          # imports: [BooksModule, MembersModule]
        ├── loans.controller.ts      # GET /loans, active loans, POST /loans, PATCH return
        └── loans.service.ts         # Interface Loan, DI lintas modul, validasi & return
```

---

## Menjalankan Proyek

### Prasyarat
- Node.js `20.x LTS` atau lebih baru
- NPM `10.x` atau lebih baru

### Instalasi & Menjalankan Server
```bash
npm install
npm run start:dev
```
Server berjalan secara default di `http://localhost:3000`.

### Build, Lint, dan Pengujian Otomatis
```bash
# Kompilasi TypeScript
npm run build

# Pemeriksaan kualitas kode (oxlint)
npm run lint

# Unit test
npm test

# End-to-End (E2E) test seluruh endpoint & validasi
npm run test:e2e
```

---

## Ringkasan Endpoint API

| Modul | Method | Endpoint | Deskripsi | Status Sukses |
| :--- | :--- | :--- | :--- | :--- |
| Root | `GET` | `/` | Health check server | `200 OK` |
| Books | `GET` | `/books` | Mengambil seluruh daftar buku | `200 OK` |
| Books | `GET` | `/books/:id` | Mengambil detail buku berdasarkan ID | `200 OK` |
| Books | `POST` | `/books` | Menambahkan buku baru | `201 Created` |
| Members | `GET` | `/members` | Mengambil seluruh daftar anggota | `200 OK` |
| Members | `GET` | `/members/:id` | Mengambil detail anggota berdasarkan ID | `200 OK` |
| Members | `POST` | `/members` | Mendaftarkan anggota baru | `201 Created` |
| Loans | `GET` | `/loans` | Mengambil seluruh riwayat peminjaman | `200 OK` |
| Loans | `GET` | `/loans/:id` | Mengambil detail satu peminjaman | `200 OK` |
| Loans | `GET` | `/loans/member/:memberId/active` | Daftar peminjaman aktif milik anggota | `200 OK` |
| Loans | `POST` | `/loans` | Membuat peminjaman buku baru (stok `-1`) | `201 Created` |
| Loans | `PATCH` | `/loans/:id/return` | Mengembalikan buku (stok `+1`) | `200 OK` |
