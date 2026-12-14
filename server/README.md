# Dahlia API

REST API untuk Dahlia Digital Wedding Invitation. Stack: Node.js 24+, Express 5, PostgreSQL, Prisma 6.

## Persiapan

1. Pastikan PostgreSQL berjalan dan buat database kosong bernama `dahlia_db`.
2. Salin `.env.example` menjadi `.env`, lalu sesuaikan `DATABASE_URL`, `JWT_SECRET`, dan `CLIENT_URL`.
3. Jalankan:

```bash
npm install
npx prisma generate
npx prisma migrate dev --name init
```

4. (Opsional) Atur `ADMIN_NAME`, `ADMIN_EMAIL`, dan `ADMIN_PASSWORD` di `.env`, kemudian jalankan `node prisma/seed.js`.
5. Jalankan API:

```bash
npm run dev
```

Health check: `GET http://localhost:5000/api/health`.

## Endpoint

| Method | Endpoint | Akses |
|---|---|---|
| POST | /api/auth/register | Publik |
| POST | /api/auth/login | Publik |
| GET | /api/auth/me | Login |
| GET | /api/templates | Publik |
| GET | /api/templates/:slug | Publik |
| POST | /api/templates | Admin |
| PATCH, DELETE | /api/templates/:id | Admin |
| POST | /api/orders | Login |
| GET | /api/orders/mine | Login |
| GET | /api/orders | Admin |
| GET | /api/orders/payment-instructions | Publik, metode pembayaran aktif |
| GET | /api/orders/:id | Pemilik/Admin |
| POST | /api/orders/:id/payment-submission | Pemilik, konfirmasi transfer manual |
| PATCH | /api/orders/:id/payment-status | Admin, verifikasi PAID/REJECTED |
| PATCH | /api/orders/:id/status | Admin |
| GET | /api/invitations/mine | Login |
| GET | /api/invitations/public/:slug | Publik, hanya undangan terbit |
| GET, PATCH | /api/invitations/:id | Pemilik |
| PATCH | /api/invitations/:id/publish | Pemilik |
| GET, POST | /api/guests/:invitationId | Pemilik |
| PATCH, DELETE | /api/guests/:invitationId/:guestId | Pemilik |
| GET, POST | /api/rsvp/:slug | Publik, hanya undangan terbit |

Endpoint terlindungi menggunakan `Authorization: Bearer <token>`. Kepemilikan undangan diperiksa di server, bukan hanya di frontend.

## Catatan

- Pembayaran tahap ini menggunakan transfer bank/QRIS manual. Isi `PAYMENT_BANK_NAME`, `PAYMENT_ACCOUNT_NAME`, `PAYMENT_ACCOUNT_NUMBER`, atau `PAYMENT_QRIS_IMAGE_URL` di `.env` berdasarkan rekening/QRIS resmi Dahlia.
- Pelanggan mengirim referensi transaksi; admin wajib mencocokkan dana yang benar-benar masuk sebelum menandai PAID. Tidak ada auto-verification atau klaim bukti transfer otomatis.
- Undangan yang terhubung ke pesanan hanya dapat diterbitkan setelah `paymentStatus=PAID`.
- Upload gambar saat ini belum memakai object storage. Simpan URL aset pada data template/undangan; siapkan layanan object storage sebelum menerima upload produksi.
- Untuk deployment, gunakan HTTPS, secret yang kuat, backup PostgreSQL, dan batasi akses admin.
- Data demo browser lama di localStorage tidak otomatis dipindahkan ke PostgreSQL.