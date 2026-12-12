# Dahlia - Digital Wedding Invitation

Dahlia adalah aplikasi undangan pernikahan digital berbasis React yang menyediakan katalog template, pemesanan, editor konten undangan, dan pengelolaan tamu.

## 1. Frontend

| Teknologi | Fungsi |
|---|---|
| **React 19** | Membangun antarmuka dan komponen website |
| **Vite 8** | Menjalankan development server dan build project |
| **JavaScript (ES6+)** | Mengatur logika aplikasi |
| **CSS3** | Mengatur tampilan, layout, dan responsive design |
| **React Router DOM** | Mengatur navigasi antarhalaman |
| **Lucide React** | Menyediakan ikon antarmuka |
| **ESLint** | Memeriksa kualitas dan potensi kesalahan kode |

## 2. Backend

Backend sudah tersedia pada folder `server/` dan menyediakan REST API untuk autentikasi, template, pesanan, undangan, daftar tamu, serta RSVP.

| Teknologi | Fungsi |
|---|---|
| **Node.js** | Runtime JavaScript |
| **Express.js** | Menyediakan REST API dan backend server |
| **PostgreSQL** | Menyimpan data aplikasi |
| **Prisma ORM** | Menghubungkan aplikasi dengan database |

## 3. Fitur Pendukung

| Teknologi | Fungsi |
|---|---|
| **PWA** | Website dapat dipasang seperti aplikasi |
| **WhatsApp Link** | Membagikan tautan undangan personal |
| **Google Maps / Waze** | Navigasi ke lokasi acara |
| **Google Calendar** | Menyimpan jadwal pernikahan |
| **BroadcastChannel** | Simulasi pembaruan preview dan RSVP antar-tab pada prototype |

## Alur Demo Frontend

1. Pilih desain dari katalog, lalu isi data pemesanan.
2. Lengkapi undangan di `/editor`; data prototype tersimpan di browser.
3. Kelola, impor, ubah, dan bagikan tamu di `/guests`.
4. Lihat preview desktop/mobile di `/preview`, lalu terbitkan undangan.
5. Buka tautan `/i/:slug?to=Nama%20Tamu` untuk melihat undangan dan menguji RSVP.

Autentikasi, penyimpanan lintas perangkat, template, pesanan, undangan, daftar tamu, dan RSVP menggunakan backend setelah database dikonfigurasi. Payment gateway dan penyimpanan gambar cloud belum diintegrasikan.

## Menjalankan Project

```bash
npm install
npm run dev
```
