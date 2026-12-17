# PERFORMANCE.md - Audit Lighthouse Day 38 (MarketPlace)

Penulis: M. Erfan. Tanggal audit: 17 Desember 2026 (16:10-16:16 UTC).

## Ringkasan

- Situs yang diaudit: https://assignmentday30marketplacemerfan.netlify.app/ (Beranda).
- Metrik target: **LCP**. Perbaikan: gambar kartu produk pertama dimuat `eager` dengan `fetchpriority=high`.
- Hasil tiga run sesuai tugas: median LCP **memburuk** dari 4024 ms menjadi 4657 ms (+633 ms, +15,7 %). Median dari 10 run tambahan membaik dari 4617 ms ke 4236 ms (-381 ms), tetapi rentang kedua kondisi tumpang tindih lebar (3420-5538 ms vs 2747-5304 ms).
- Kesimpulan: **perbaikan ini tidak terbukti menurunkan LCP secara andal** pada audit ini. Perbaikan mengubah satu temuan Lighthouse (`loading=lazy` pada gambar LCP kini lulus), tetapi waktu *resource load delay* yang tersisa tidak berubah berarti (lihat bagian 3).

## 1. Kondisi awal dan pengaturan audit

| Item | Nilai |
|---|---|
| Route | `/` (Beranda). URL: https://assignmentday30marketplacemerfan.netlify.app/ |
| Aksi pengguna | Tamu (belum login) membuka Beranda (cold load), menunggu daftar produk tampil |
| Commit awal | `f0fb2db` (baseline). Ini juga versi yang sedang live di Netlify. Bundle live `index-DM76pDDL.js` masih berisi `loading:"lazy"` tanpa `fetchPriority` pada kartu produk |
| Commit akhir | `a9c054f` (perbaikan). `9b0f9c2` hanya menambah dokumen |
| Data dan sesi | API live yang sama (20 produk, 4 kategori). Tamu, tanpa token, profil Chrome baru di setiap run |
| Browser | Google Chrome 158.0.8127.108, `--headless=new` |
| Lighthouse | 13.8.0, mode **Navigation**, kategori Performance, Accessibility, SEO |
| Perangkat | Emulasi mobile Moto G Power 412x823, DPR 1,75. Simulated throttling: RTT 150 ms, 1638 Kbps, CPU 4x. Host: Windows 11, Intel Core i7-1355U, 32 GB RAM |

### Cara versi "before" dan "after" diaudit

Saya tidak punya akses deploy Netlify dari sini, jadi versi perbaikan belum live. Karena itu:

- **before-1..3**: URL live Netlify (commit `f0fb2db`).
- **after-1..3**: build commit `a9c054f` disajikan dari `http://localhost:4302/` (gzip aktif, seperti Netlify). Permintaan `/api/*` dan `/robots.txt` diteruskan ke situs live, jadi data dan hasil robots.txt sama.
- **control-1..3** (tambahan): build `f0fb2db` pada server lokal yang sama (`http://localhost:4301/`). Ini pembanding yang adil untuk `after`, karena host dan jalur jaringannya sama.

Kedua versi lokal dan versi live berbeda host, sehingga perbandingan before(live) dengan after(lokal) mencampur efek perbaikan dan efek host. Pembanding control menjawab hal itu.

## 2. Masalah yang dipilih dan perbaikannya

**Bukti (Lighthouse, `before-1`):** insight "LCP request discovery" gagal. Elemen LCP adalah
`<img alt="Mens Casual Premium Slim Fit T-Shirts" loading="lazy" src="https://fakestoreapi.com/img/71-3HjGNDUL._AC_SY879._SX._UX._SY._UY_t.png">`.
Tiga checklist gagal: `fetchpriority=high` belum dipakai, request tidak ditemukan di dokumen awal, dan gambar LCP memakai `loading=lazy`. Pada "LCP breakdown" `before-1`, *resource load delay* 1485 ms adalah bagian terbesar (TTFB 436 ms, load duration 708 ms, render delay 31 ms). Sumbernya `src/components/ProductCard.jsx`, yang memberi `loading="lazy"` ke semua gambar kartu. Bukti: `screenshots/before-1-lcp-discovery-insight.jpg` dan `before-1-lcp-breakdown-insight.jpg`.

**Perbaikan (commit `a9c054f`):**

- `src/components/ProductCard.jsx`: prop baru `priority`. Jika true, gambar memakai `loading="eager"` dan `fetchPriority="high"`. Kartu lain tetap `lazy`.
- `src/pages/Home.jsx`: mengirim `priority={i < 2}` ke dua kartu pertama (yang terlihat di viewport mobile).

```diff
-export default function ProductCard({ product }) {
+export default function ProductCard({ product, priority = false }) {
-          <img src={product.image} alt={product.title} loading="lazy" className={styles.image} />
+          <img
+            src={product.image}
+            alt={product.title}
+            loading={priority ? 'eager' : 'lazy'}
+            fetchPriority={priority ? 'high' : 'auto'}
+            className={styles.image}
+          />
-          {products.map((p) => (
-            <ProductCard key={p.id} product={p} />
+          {products.map((p, i) => (
+            <ProductCard key={p.id} product={p} priority={i < 2} />
```

Diff lengkap: `git diff f0fb2db a9c054f -- src` (gambar: `screenshots/langkah2-git-log-dan-diff.jpg`).

**Mengapa ini diharapkan membantu:** gambar `lazy` baru diminta setelah browser menghitung layout dan berprioritas rendah. `eager` + `fetchpriority=high` memulai unduhan lebih awal dengan prioritas tinggi, sehingga *resource load delay* LCP seharusnya turun.

## 3. Hasil

### Enam run dan median (n = 3 per kondisi)

| Run | Versi | Performance | Accessibility | SEO | LCP (ms) | CLS (tanpa satuan) | TBT (ms) | Waktu (UTC) |
|---|---|---|---|---|---|---|---|---|
| before-1 | `f0fb2db` live | 82 | 95 | 91 | 4859 | 0.000 | 2 | 16:10:29 |
| before-2 | `f0fb2db` live | 87 | 95 | 91 | 4024 | 0.003 | 48 | 16:10:58 |
| before-3 | `f0fb2db` live | 87 | 95 | 91 | 4021 | 0.001 | 5 | 16:11:25 |
| after-1 | `a9c054f` lokal | 83 | 95 | 91 | 4657 | 0.012 | 17 | 16:10:40 |
| after-2 | `a9c054f` lokal | 96 | 95 | 91 | 2747 | 0.014 | 0 | 16:11:08 |
| after-3 | `a9c054f` lokal | 83 | 95 | 91 | 4743 | 0.000 | 61 | 16:11:34 |

| Metrik | Median awal | Median akhir | Selisih (akhir - awal) |
|---|---|---|---|
| LCP | 4024 ms | 4657 ms | **+633 ms (+15,7 %, lebih buruk)** |
| CLS | 0.001 | 0.012 | +0.011 (keduanya jauh di bawah ambang 0,1) |
| TBT | 5 ms | 17 ms | +12 ms |

### Variasi: 10 run per kondisi (tambahan)

Karena tiga run terlalu sedikit, saya menambah run 4-10 (JSON di `performance-evidence/lighthouse-extra/`, tanpa HTML).

| Kondisi (n=10) | Median LCP | Rentang LCP | Median TBT | Median CLS |
|---|---|---|---|---|
| before (live, `f0fb2db`) | 4617 ms | 3420-5538 ms | 134 ms | 0.001 |
| control (lokal, `f0fb2db`) | 4724 ms | 3211-5558 ms | 32 ms | 0.012 |
| after (lokal, `a9c054f`) | 4236 ms | 2747-5304 ms | 61 ms | 0.000 |

Pada n=10, after vs control (host sama) turun 488 ms, dan after vs before turun 381 ms. Namun rentangnya tumpang tindih lebar dan hanya 1 dari 3 run utama yang memberi LCP di bawah 3 detik, jadi selisih ini bisa saja variasi. Pada n=3 arahnya justru terbalik. Selisih TBT (dari 0 sampai ~900 ms antar run identik) menunjukkan beban CPU host berubah-ubah, bukan efek kode.

### Penjelasan LCP breakdown (run 1-3)

| Run | Resource load delay | Resource load duration | Checklist `eagerlyLoaded` |
|---|---|---|---|
| before-1/2/3 | 1485 / 899 / 522 ms | 708 / 315 / 334 ms | gagal |
| control-1/2/3 | 550 / 495 / 478 ms | 346 / 859 / 714 ms | gagal |
| after-1/2/3 | 509 / 481 / 503 ms | 350 / 339 / 668 ms | **lulus** |

Dibanding control (host sama), *resource load delay* after hampir sama (sekitar 480-510 ms). Jadi perbaikan mengubah atribut gambar, tetapi tidak memperpendek keterlambatan utama. Penyebabnya, URL gambar baru diketahui setelah JavaScript memanggil `/api/products` (SPA tanpa SSR). Insight "request discoverable in initial document" tetap gagal, dan `fetchpriority=high` tetap ditandai gagal oleh Lighthouse walaupun atribut ada di DOM (lihat `after-1-lcp-discovery-insight.jpg`). Perbaikan lanjutan yang lebih besar: preload gambar LCP atau SSR/prerender. Itu di luar satu perbaikan ini.

### Uji fungsi, aksesibilitas, SEO (hasil aktual)

| Pemeriksaan | Before (live) | After |
|---|---|---|
| Alur: buka Beranda | "20 produk ditemukan" | sama |
| Alur: cari `jacket` | "4 produk ditemukan", URL `/?q=jacket` | sama |
| Alur: klik kartu sebagai tamu | diarahkan ke `/login` | sama |
| Aksesibilitas: urutan Tab | logo, Light, Dark, Buka menu, Cari produk, kartu pertama | sama |
| Aksesibilitas: gambar | 49 gambar, 1 `alt=""`, 0 tanpa alt | sama |
| Skor Accessibility | 95 | 95 |
| Temuan Accessibility | `color-contrast`, `heading-order`, `label-content-name-mismatch` | sama |
| SEO | title `MarketPlace`, `lang="id"`, viewport ada, meta description **tidak ada** | sama |
| Skor SEO | 91 | 91 |

Hasil: alur pengguna lulus, tidak ada regresi aksesibilitas atau SEO. Temuan lama (kontras warna, urutan heading, meta description) belum diperbaiki.

### Dampak dan tradeoff

- Metrik target LCP tidak membaik secara meyakinkan. Pada tiga run resmi LCP memburuk 633 ms. Pada 10 run membaik 381 ms, dalam rentang variasi.
- Dua gambar PNG (sekitar 240-270 KB masing-masing) kini diunduh dengan prioritas tinggi. Itu mengurangi bandwidth awal untuk JS/CSS, tetapi efeknya kecil karena hanya dua gambar yang memang terlihat.
- CLS after sedikit lebih besar (0.012 vs 0.001). Selisih ini jauh di bawah ambang 0,1 dan juga muncul di control lokal (0.012), jadi kemungkinan berasal dari server lokal, bukan dari perbaikan. Saya belum menelusuri penyebab pastinya.
- Before/after dijalankan berselang-seling (before, after, control) agar perubahan beban CPU host terbagi rata. Benchmark Index Lighthouse berkisar 3347-3505 di semua run.

## 4. Bukti dan langkah reproduksi

### Bukti audit (laporan Lighthouse)

| Label | HTML | JSON | Screenshot |
|---|---|---|---|
| before-1 | `performance-evidence/lighthouse/before-1.report.html` | `.json` | `screenshots/before-1-ringkasan.jpg`, `-accessibility`, `-seo`, `-lcp-discovery-insight`, `-lcp-breakdown-insight`, `-runtime-settings` |
| before-2 | `lighthouse/before-2.report.html` | `.json` | `screenshots/before-2-ringkasan.jpg` |
| before-3 | `lighthouse/before-3.report.html` | `.json` | `screenshots/before-3-ringkasan.jpg` |
| after-1 | `lighthouse/after-1.report.html` | `.json` | `screenshots/after-1-ringkasan.jpg`, `-accessibility`, `-seo`, `-lcp-discovery-insight`, `-lcp-breakdown-insight`, `-runtime-settings` |
| after-2 | `lighthouse/after-2.report.html` | `.json` | `screenshots/after-2-ringkasan.jpg` |
| after-3 | `lighthouse/after-3.report.html` | `.json` | `screenshots/after-3-ringkasan.jpg` |

Laporan control-1..3 ada di folder `lighthouse/` juga. Semua screenshot berformat JPEG di `performance-evidence/screenshots/`. Screenshot tambahan: `before|after-flow-1-home`, `before|after-flow-2-search-jacket`, `before|after-a11y-focus`, dan `langkah1-kondisi-awal`, `langkah2-git-log-dan-diff`, `langkah3-tabel-enam-hasil`, `langkah3-uji-fungsi-a11y-seo`.

Semua screenshot dibuat dari laporan Lighthouse (`.report.html`) yang tersimpan, dengan banner label di atasnya.

### Langkah reproduksi

Versi before (live):

1. Jalankan Lighthouse (Navigation, Mobile, Performance + Accessibility + SEO) terhadap https://assignmentday30marketplacemerfan.netlify.app/ di Chrome 158 dengan profil baru, tiga kali.

Versi after (lokal, build `a9c054f`, API diteruskan ke situs live):

```powershell
git worktree add --detach C:\lh2\after a9c054f
# hubungkan node_modules proyek ke worktree, lalu:
cd C:\lh2\after; npx vite build
# sajikan dist/ pada port 4302 dengan proxy /api dan /robots.txt ke URL live, lalu buka http://localhost:4302/
```

Untuk menjalankan project penuh secara lokal (API lokal): `npm install`, `npm run server` (port 4000), lalu `npm run build` dan `npm run preview`, buka `/`.

Versi live saat ini masih `f0fb2db`. Setelah `a9c054f` di-deploy ke Netlify, jalankan ulang tiga audit pada URL live untuk membandingkan dalam kondisi yang sepenuhnya sama.
