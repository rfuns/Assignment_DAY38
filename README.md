# Deployment (sesuai Assignment Day 35)
https://assignmentday30marketplacemerfan.netlify.app/

# MarketPlace (Sesuai dengan Assignment Day 30)

Aplikasi marketplace berbasis dengan database JSON lokal.
Data awal (produk & user) diambil dari [FakeStoreAPI](https://fakestoreapi.com/docs) dan disimpan ke database lokal `server/db.json`.

**Repository:** [https://github.com/rfuns/Assignment.Day30.MarketPlace---Final.git]

## Persiapan Awal Menjalankan

```bash
npm install
npm run seed   # opsional: membuat ulang server/db.json dari FakeStoreAPI (db.json sudah disertakan)
npm run dev    # API di http://localhost:4000, web di http://localhost:5173
```

Akun demo (dari data seed):

| Peran   | Username    | Password     |
| ------- | ----------- | ------------ |
| Pembeli | `Erfan-beli` | `erf4N$` |
| Seller  | `Erfan-jual` | `Erf4n@` |

Seller pertama kali bisa juga dibuat lewat halaman **Daftar** (pilih "Seller").

## Deploy di Netlify

Netlify membantu utk melakukan Deploy. Pertama yang dilakukan adalah membuat akun di Netlify  

## Fitur utama

- Daftar produk, detail produk, filter kategori, pencarian, dan pengurutan. Semuanya diproses lewat `GET /products/search`.
- **Pagination** di Beranda (ada 8 produk per halaman, tersimpan di URL `?page=`).
- Login & register, disimpan di `localStorage`.
- **Protected routes**: `/users` dan `/users/:id` (wajib mela=kukan login), `/seller` (wajib untuk login juga sebagai seller). Akses tanpa login akan dialihkan ke `/login` lalu kembali ke halaman tujuan (terakhir yang dibuka) setelah berhasil login.
- Dashboard seller: tambah, ubah, dan hapus produk (POST/PUT/DELETE tersimpan ke database).

## Database & Endpoint

Database lokal: `server/db.json` (dibuat oleh `server/seed.js`). Semua endpoint berada di bawah `/api`.

### Endpoint FakeStoreAPI

| Method | Path | Keterangan | Auth |
| ------ | ---- | ---------- | ---- |
| GET | `/products` | Daftar produk | - |
| GET | `/products/:id` | Detail produk | - |
| GET | `/products/search` | Filter + urut + pagination (`category`, `q`, `sort`, `page`, `limit`) | - |
| GET | `/products/categories` | Daftar kategori | - |
| GET | `/products/category/:name` | Produk per kategori | - |
| POST | `/products` | Tambah produk | Seller |
| PUT | `/products/:id` | Ubah produk | Seller |
| DELETE | `/products/:id` | Hapus produk | Seller |
| GET | `/users` | Daftar user/pembeli | Password |
| POST | `/auth/login` | Login, mengembalikan Password | - |

### Endpoint Register / Login / Users

| Skenario | Request | Respons |
| -------- | ------- | ------- |
| REGISTER - SUCCESSFUL | `POST /register` `{ "email", "password" }` | `201` `{ id, token, user }` |
| REGISTER - UNSUCCESSFUL | `POST /register` tanpa `password` (atau email/username sudah dipakai) | `400` `{ "error": "Missing password" }` |
| LOGIN - SUCCESSFUL | `POST /login` `{ "username" atau "email", "password" }` | `200` `{ token, user }` |
| LOGIN - UNSUCCESSFUL | `POST /login` password salah / user tidak ada / tanpa password | `400` `{ "error": "..." }` |
| LIST USERS (token) | `GET /users?page=1&per_page=6` | `200` `{ page, per_page, total, total_pages, data: [...] }`, tanpa token `401` |
| SINGLE USER (token) | `GET /users/:id` | `200` `{ data: {...} }`, tidak ada `404`, tanpa token `401` |

Catatan: `POST /auth/login` dan `POST /login` memakai handler yang sama, begitu juga `/register` dan `/auth/register`.

## Fitur tambahan di luar requirement

- Keranjang belanja (tersimpan di `localStorage`) dapat melakukan ubah jumlah, hapus, dan checkout simulasi.
- Pencarian produk, pengurutan (harga/rating), dan filter kategori yang tersimpan di URL.
- Role seller/pembeli dengan pembatasan akses di backend (403) maupun frontend.
- Auto logout jika Password tidak valid/kedaluwarsa.
- Password di-hash (scrypt)
- Perubahan produk dari dashboard seller benar-benar tersimpan di database (berbeda dengan FakeStoreAPI asli yang hanya simulasi).
- Halaman 404, loading spinner, dan pesan error di setiap proses.

## Ada Tambahan Review berdasarkan Day 36 - 02 Desember 2026
- Saat pertama kali masuk web seharusnya yang aktif hanya category aja yang sekarang ini yang search juga ikut harusnya tidak dan jika nti dipilih search baru aktif.
- Yang penambahan product baru dari seller jika tidak ada gambar seharusnya tidak bisa di add krn akan mengecewakan pembeli.
- Jika belum login seharusnya tidak bisa menambah keranjang atau bisa nambah ke keranjang tp saat checkout maka harus dilarikan/diarahkan ke login dahulu jika belum daftar maka daftar dulu.
- Mode Dark dan Light dibuatkan sejajar.
- Urutan utk sort product dibuat sesuai dengan line chart atau garis makin ke kanan makin mahal dari sisi harga dan makin tinggi dari rating.
- Logo MarketPlace rata kanan, tombol Masuk dan Daftar rata kiri dekat dengan pilihan Light dan Dark (Rata paling Kanan)
