# Product Requirements Document (PRD): MiniShop

**Produk:** MiniShop — Product Catalog & Cart  
**Tech Stack:** React (SPA) · Laravel REST API (PHP) · PostgreSQL  
**Target Timeline:** 1 Hari (MVP hingga Live Deployment)  
**Mata Uang:** IDR (tanpa diskon, pajak, dan ongkos kirim)  
**Status Dokumen:** Final (Semua Open Questions telah dikunci)

---

## 1. Problem Statement

**Siapa yang dirugikan dan kenapa:**
1. **Pemilik/Admin Toko Ritel Mikro:** Mengelola katalog, foto produk, stok, dan catatan pesanan secara manual (chat/spreadsheet) menyebabkan kesalahan hitung total belanja, *overselling* (barang terjual padahal stok sudah habis), dan hilangnya riwayat transaksi ketika produk dihapus atau harga berubah.
2. **Pembeli:** Tidak memiliki visibilitas stok secara *real-time*, kesulitan mencari dan menyaring produk berdasarkan kategori, harus menghitung ulang total belanja secara manual, serta kehilangan daftar belanja saat halaman di-refresh sebelum menyelesaikan pesanan.

---

## 2. Target User & 2 Persona

### Target User
1. **Pembeli (Customer):** Pengguna akhir yang menelusuri katalog, mengelola keranjang belanja, dan membuat pesanan.
2. **Admin Toko:** Pengelola internal yang mengatur master produk (termasuk upload gambar dan stok) serta memantau daftar pesanan masuk.

### Persona 1: Rina — Pembeli (26 tahun, Karyawan Swasta)
- **Perilaku:** Berbelanja cepat melalui browser HP atau laptop di sela waktu kerja.
- **Kebutuhan:** Mencari produk spesifik, melihat harga IDR dan sisa stok secara instan, serta memastikan item di keranjang tidak hilang bila tab browser tidak sengaja di-refresh.
- **Frustrasi utama:** Sudah memilih banyak barang tetapi keranjang kosong saat refresh, atau pesanan gagal mendadak karena stok ternyata sudah dibeli orang lain.

### Persona 2: Budi — Admin Toko (32 tahun, Pemilik Toko Ritel)
- **Perilaku:** Mengelola puluhan SKU sendiri; rutin menambah produk baru beserta fotonya, memperbarui stok/harga, dan mengecek pesanan masuk setiap hari.
- **Kebutuhan:** Panel admin terproteksi login untuk CRUD produk dengan cepat, memastikan stok tidak pernah minus akibat pembeli bersamaan, dan melihat detail setiap pesanan tanpa takut data order lama rusak jika suatu produk dihentikan penjualannya.
- **Frustrasi utama:** Stok minus karena transaksi paralel dan riwayat order berantakan ketika produk lama dihapus dari katalog.

---

## 3. Goals dan Non-Goals

### Goals (MVP — 1 Hari)
1. Menghadirkan alur belanja *end-to-end* dengan guest browsing & cart, serta proteksi autentikasi saat checkout dan pada seluruh panel Admin.
2. Menjamin konsistensi stok di PostgreSQL pada skenario transaksi bersamaan (*race condition prevention*).
3. Menyediakan panel Admin (terproteksi role) untuk CRUD produk lengkap dengan **upload file gambar persisten**, **soft delete**, serta melihat daftar dan detail order.
4. Merilis aplikasi secara live (React di Vercel, Laravel + PostgreSQL di Railway) lengkap dengan seeder 5–10 produk awal, `README.md`, dan `AI_USAGE.md`.

### Non-Goals
1. Integrasi *payment gateway* (pembayaran online, VA, e-wallet).
2. Perhitungan ongkos kirim, integrasi ekspedisi, kode promo/diskon, maupun pajak (PPN).
3. Sinkronisasi keranjang ke database lintas perangkat (cart cukup di client-side `localStorage` hingga checkout).
4. Fitur varian produk (ukuran/warna), wishlist, ulasan pembeli, dan multi-toko/marketplace.
5. Notifikasi email/WhatsApp otomatis pasca-checkout.
6. UI manajemen CRUD kategori dan perubahan status order oleh Admin (masuk v2).

---

## 4. User Stories

### Autentikasi
- **US-01:** Sebagai pengguna, saya ingin mendaftar dan login menggunakan email dan password supaya identitas transaksi dan akses fitur terlindungi sesuai peran.

### Pembeli (Katalog, Cart, Checkout)
- **US-02:** Sebagai Pembeli, saya ingin melihat daftar produk (gambar, nama, harga IDR, deskripsi singkat, kategori, stok) supaya saya bisa memilih barang dengan informasi lengkap.
- **US-03:** Sebagai Pembeli, saya ingin mencari produk berdasarkan nama dan memfilter berdasarkan kategori supaya saya cepat menemukan produk yang diinginkan.
- **US-04:** Sebagai Pembeli, saya ingin membuka halaman atau modal detail produk supaya saya dapat memeriksa deskripsi dan stok sebelum menambahkannya ke cart.
- **US-05:** Sebagai Pembeli, saya ingin menambah item, mengubah quantity, dan menghapus item di cart dengan validasi batas stok serta kalkulasi total otomatis supaya rincian belanja saya selalu valid.
- **US-06:** Sebagai Pembeli, saya ingin isi cart tersimpan otomatis di `localStorage` supaya keranjang tidak hilang saat halaman di-refresh maupun saat saya diarahkan login sebelum checkout.
- **US-07:** Sebagai Pembeli, saya ingin mengisi data pengiriman dan melakukan checkout untuk membuat record order, mengurangi stok otomatis, dan melihat halaman konfirmasi ringkasan order supaya pembelian saya tercatat resmi.

### Admin
- **US-08:** Sebagai Admin, saya ingin menambah, mengedit, dan menghapus produk (termasuk mengunggah file gambar) supaya katalog selalu mutakhir tanpa merusak histori order lama.
- **US-09:** Sebagai Admin, saya ingin melihat daftar seluruh order beserta detail item, info penerima, dan nominalnya supaya saya dapat memantau transaksi yang masuk.

---

## 5. Daftar Fitur: MVP vs v2 vs Nanti

| Kategori | MVP (Wajib 1 Hari + Live) | v2 (Iterasi Berikutnya) | Nanti (Long-Term) |
| :--- | :--- | :--- | :--- |
| **Auth & Role** | Register Pembeli, Login, Logout, Token Auth (Laravel Sanctum), proteksi route Admin vs Pembeli | Reset password, edit profil pengguna | OAuth (Google login), multi-admin granular permissions |
| **Katalog** | List responsif, search by name, filter by `category_id` (`GET /api/categories`), detail produk (halaman/modal), badge stok habis | Server-side pagination, sorting (harga/terbaru), debounce search | Varian produk (SKU), wishlist, rating & ulasan |
| **Admin Produk** | CRUD produk, upload file gambar (single image, S3/Cloudinary di prod & `public` di lokal), **soft delete** produk | CRUD kategori terpisah, restore produk ter-soft-delete | Bulk import/export CSV, multi-image gallery |
| **Cart** | Client-side state + `localStorage` (`minishop_cart_v1`), add/update/remove, auto total IDR, validasi qty ≤ stok | Re-validasi stok otomatis saat halaman cart dibuka | Cart sync di database lintas perangkat |
| **Checkout & Order** | Guest cart → login redirect, form penerima (`recipient_name`, `phone`, `shipping_address`), atomic checkout (`DB transaction` + `lockForUpdate`), status default `'placed'`, halaman konfirmasi "Order Berhasil", Admin List Order & Detail | Riwayat "My Orders" untuk Pembeli, update status order oleh Admin (`processed`/`completed`/`cancelled` + restock) | Payment gateway, kalkulasi ongkir, diskon/kupon, pajak |
| **Infra & Docs** | PostgreSQL migration + seeder (4–5 kategori, 5–10 produk, akun demo), Live Deployment (Vercel + Railway), `README.md`, `AI_USAGE.md` | Automated E2E tests, CI/CD pipeline, error monitoring (Sentry) | Multi-region CDN, analytics dashboard |

---

## 6. Functional Requirement Detail per Fitur MVP

### F1: Autentikasi & Otorisasi
- **Register:** Input `name`, `email` (unik), `password` (min. 8 karakter), `password_confirmation`. Akun baru otomatis memiliki role `customer`.
- **Login:** Input `email` dan `password`. Mengembalikan token API (Laravel Sanctum) + objek user (`id`, `name`, `email`, `role`).
- **Otorisasi:**
  - Endpoint `/api/admin/*` wajib memeriksa autentikasi (`401`) dan role `admin` (`403` jika `customer`).
  - Endpoint `POST /api/orders` (checkout) wajib terautentikasi (`401`).
  - **Guest Browsing & Cart:** Pengunjung tanpa login bebas mengakses katalog, detail produk, dan mengisi cart di `localStorage`. Jika guest menekan "Checkout", frontend mengarahkan ke `/login?redirect=/cart` tanpa menghapus isi `localStorage`, lalu mengembalikan ke `/cart` setelah login berhasil.

### F2: Product Catalog & Kategori (Public)
- `GET /api/categories`: Mengembalikan daftar kategori hasil seeder untuk dropdown filter katalog dan form produk Admin.
- `GET /api/products?search=...&category_id=...`: Menampilkan hanya produk aktif (`deleted_at IS NULL`), mendukung pencarian nama (`ILIKE` di PostgreSQL, *case-insensitive*) dan filter `category_id` secara terpisah maupun bersamaan.
- Data tampil per kartu: gambar produk, nama, kategori, deskripsi singkat, harga format IDR (`Rp 150.000`), sisa stok (tampilkan badge "Habis" jika `stock === 0`).
- **Detail Produk:** Menampilkan seluruh informasi produk + kontrol quantity dan tombol "Tambah ke Keranjang" (nonaktif jika `stock === 0`).

### F3: Admin — Kelola Produk (CRUD, Upload Gambar, Soft Delete)
- **Keputusan Desain — Soft Delete (Wajib):** Gunakan **Soft Delete** (`deleted_at`), bukan *hard delete*.
  - *Alasan:* Menghapus fisik baris di `products` akan melanggar *foreign key* pada `order_items` atau menghilangkan jejak transaksi historis. Dengan soft delete, produk hilang dari katalog publik dan diblokir saat checkout, sementara histori order tetap utuh 100%.
- **Create & Update Produk:**
  - Validasi backend: `name` (required, string, max 255), `category_id` (required, exists di `categories.id`), `short_description` (required, string), `price` (required, integer, `>= 0`), `stock` (required, integer, `>= 0`).
  - **Upload File Gambar:** Multipart form-data (`image`). Format diizinkan: `jpg`, `jpeg`, `png`, `webp`; ukuran maks 2 MB. Wajib saat Create; opsional saat Update (jika tidak diisi, pertahankan gambar lama).
  - **Abstraksi Storage:** Backend menyimpan file melalui Laravel `FILESYSTEM_DISK` (`public` disk di lokal, S3-compatible / Cloudinary di production) dan menyimpan URL/path hasil upload ke kolom `image_path` agar gambar tetap persisten di production.
- **Delete Produk:** `DELETE /api/admin/products/{id}` mengisi timestamp `deleted_at`.

### F4: Cart (Client-Side State + `localStorage`)
- State cart dikelola di React Context/State dan otomatis disinkronkan ke `localStorage` menggunakan satu key global per browser (`minishop_cart_v1`).
- **Operasi:**
  - *Add to Cart:* Tambah item dengan `qty = 1` (atau qty pilihan di modal detail). Jika produk sudah ada di cart, tambahkan qty-nya dengan batas maksimal `stock`.
  - *Update Qty:* Tombol `-` / `+` atau input angka; wajib memenuhi `1 <= qty <= product.stock`.
  - *Remove Item:* Menghapus item dari cart.
- **Kalkulasi:** `subtotal_item = price * qty`; `total = SUM(subtotal_item)` dalam IDR (integer tanpa desimal). Tidak ada diskon, pajak, maupun ongkir.

### F5: Checkout & Penanganan Race Condition Stok
- **Payload `POST /api/orders`:**
  ```json
  {
    "recipient_name": "Rina",
    "phone": "081234567890",
    "shipping_address": "Jl. Sudirman No. 10, Jakarta",
    "items": [
      { "product_id": 1, "quantity": 2 }
    ]
  }
  ```
- **Validasi Input:** `recipient_name` (required, string, max 255 — pre-fill di UI dari `user.name`), `phone` (required, string, max 30), `shipping_address` (required, string), `items` (required, array, min 1).
- **Aturan Keamanan & Integritas Backend:**
  - Harga dan total **wajib** dihitung ulang di server dari tabel `products` (payload harga dari client diabaikan).
  - **Mekanisme Anti-Race Condition:**
    1. Urutkan `product_id` secara menaik (`ASC`) sebelum mengunci baris untuk mencegah *deadlock*.
    2. Jalankan dalam `DB::transaction()`.
    3. Ambil produk dengan *pessimistic row lock*: `Product::whereIn('id', $ids)->whereNull('deleted_at')->lockForUpdate()->get()`.
    4. Validasi tiap item: produk ditemukan (tidak ter-soft-delete), `quantity >= 1`, dan `product.stock >= quantity`. Jika ada satu item tidak valid/stok kurang, batalkan seluruh transaksi (*rollback*) dan kembalikan `422 Unprocessable Entity` berisi detail item & sisa stok aktual.
    5. Kurangi stok (`stock = stock - quantity`), simpan record `orders` (`status = 'placed'`) dan `order_items` (termasuk *snapshot* `product_name_snapshot` & `unit_price_snapshot`).
    6. Commit transaksi dan kembalikan `201 Created` beserta ringkasan order.
- **Konfirmasi Sukses:** Frontend mengosongkan cart (State + `localStorage`) dan menampilkan halaman/tampilan **"Order Berhasil"** berisi nomor order, tanggal, info penerima, daftar item, dan total IDR.

### F6: Admin — List Order & Detail
- `GET /api/admin/orders`: Daftar seluruh order terurut terbaru (`created_at DESC`) menampilkan `order_number`, tanggal, nama/email pembeli, `recipient_name`, `status` (`'placed'`), jumlah item, dan `total_amount` (IDR).
- `GET /api/admin/orders/{id}`: Detail order menampilkan info pembeli, info pengiriman (`recipient_name`, `phone`, `shipping_address`), status, dan daftar `order_items` berdasarkan snapshot harga dan nama produk saat checkout dilakukan.

### F7: Seeder, Deployment & Dokumentasi
- **Seeder PostgreSQL:** 1 akun `admin`, 1 akun `customer`, 4–5 `categories`, dan 5–10 produk dummy siap pakai agar katalog langsung terisi setelah `migrate:fresh --seed`.
- **Deployment:** Frontend React (Vite) live di **Vercel**; Backend Laravel + PostgreSQL live di **Railway** dengan konfigurasi CORS, HTTPS, dan environment variables production.
- **Dokumentasi:**
  - `README.md`: overview singkat, tech stack & alasan pemilihan, cara menjalankan lokal, tabel endpoint API + contoh request/response, dan *known limitations*.
  - `AI_USAGE.md`: daftar AI tools yang dipakai serta 1–2 contoh prompt krusial (misalnya logic kalkulasi cart atau pengurangan stok atomik saat checkout).

---

## 7. Sketsa Data Model (PostgreSQL)

```text
users (1) ──────< (N) orders (1) ──────< (N) order_items (N) >────── (1) products (N) >────── (1) categories
```

1. **`users`**
   - `id` (`BIGSERIAL`, PK)
   - `name` (`VARCHAR(255)`, NOT NULL)
   - `email` (`VARCHAR(255)`, UNIQUE, NOT NULL)
   - `password` (`VARCHAR(255)`, NOT NULL)
   - `role` (`VARCHAR(20)`, NOT NULL, DEFAULT `'customer'`) — nilai: `'admin'` | `'customer'`
   - `created_at`, `updated_at` (`TIMESTAMP`)

2. **`categories`**
   - `id` (`BIGSERIAL`, PK)
   - `name` (`VARCHAR(100)`, UNIQUE, NOT NULL)
   - `slug` (`VARCHAR(100)`, UNIQUE, NOT NULL)
   - `created_at`, `updated_at` (`TIMESTAMP`)

3. **`products`**
   - `id` (`BIGSERIAL`, PK)
   - `category_id` (`BIGINT`, FK → `categories.id` ON DELETE RESTRICT, NOT NULL, INDEX)
   - `name` (`VARCHAR(255)`, NOT NULL)
   - `short_description` (`TEXT`, NOT NULL)
   - `price` (`BIGINT`, NOT NULL, `CHECK (price >= 0)`) — *IDR integer*
   - `stock` (`INTEGER`, NOT NULL, `CHECK (stock >= 0)`)
   - `image_path` (`VARCHAR(500)`, NOT NULL)
   - `deleted_at` (`TIMESTAMP`, NULL) — *Soft Delete*
   - `created_at`, `updated_at` (`TIMESTAMP`)

4. **`orders`**
   - `id` (`BIGSERIAL`, PK)
   - `order_number` (`VARCHAR(50)`, UNIQUE, NOT NULL)
   - `user_id` (`BIGINT`, FK → `users.id` ON DELETE RESTRICT, NOT NULL)
   - `recipient_name` (`VARCHAR(255)`, NOT NULL)
   - `phone` (`VARCHAR(30)`, NOT NULL)
   - `shipping_address` (`TEXT`, NOT NULL)
   - `status` (`VARCHAR(30)`, NOT NULL, DEFAULT `'placed'`)
   - `total_amount` (`BIGINT`, NOT NULL, `CHECK (total_amount >= 0)`)
   - `created_at`, `updated_at` (`TIMESTAMP`)

5. **`order_items`**
   - `id` (`BIGSERIAL`, PK)
   - `order_id` (`BIGINT`, FK → `orders.id` ON DELETE CASCADE, NOT NULL)
   - `product_id` (`BIGINT`, FK → `products.id` ON DELETE RESTRICT, NOT NULL)
   - `product_name_snapshot` (`VARCHAR(255)`, NOT NULL)
   - `unit_price_snapshot` (`BIGINT`, NOT NULL)
   - `quantity` (`INTEGER`, NOT NULL, `CHECK (quantity >= 1)`)
   - `subtotal` (`BIGINT`, NOT NULL)
   - `created_at`, `updated_at` (`TIMESTAMP`)

---

## 8. Edge Case dan Failure State

| Skenario | Kondisi Kegagalan | Perilaku yang Diharapkan |
| :--- | :--- | :--- |
| **Checkout Konkuren (*Race Condition*)** | Dua user menekan Checkout bersamaan untuk stok terakhir (`stock = 1`). | `lockForUpdate()` menserialisasi akses baris produk. Request pertama sukses (`201`, stok menjadi `0`); request kedua di-rollback (`422`) dengan pesan stok tidak mencukupi + angka stok terbaru. |
| **Data Cart `localStorage` Stale** | Produk di cart sudah di-soft-delete Admin, harganya diubah, atau stoknya berkurang sebelum user checkout. | Backend menolak checkout item yang terhapus/stok kurang (`422`), frontend menampilkan rincian item bermasalah tanpa menghapus seluruh cart; harga selalu mengikuti harga DB terbaru saat checkout. |
| **Data `localStorage` Korup** | JSON di `localStorage` rusak atau dimodifikasi manual oleh user. | Parsing dibungkus `try-catch` dengan validasi skema minimal; jika invalid, reset cart ke `[]` agar aplikasi tidak crash. |
| **Upload Gambar Gagal** | Format file selain `jpg/png/webp`, ukuran `> 2 MB`, atau gagal tulis ke storage. | Backend mengembalikan `422` sebelum record DB dibuat. Saat Update produk, file gambar lama hanya dihapus setelah record DB baru sukses tersimpan. |
| **Guest / Token Kedaluwarsa Saat Checkout** | User belum login atau token `401` saat menekan tombol Checkout. | Jangan hapus isi cart di `localStorage`; arahkan ke `/login?redirect=/cart` lalu kembalikan ke `/cart` setelah login berhasil. |
| **Double Click / Network Retry** | User menekan tombol Checkout atau Simpan Produk berkali-kali saat koneksi lambat. | Disable tombol & tampilkan loading state selama request aktif (`isSubmitting`). |
| **Database Error di Tengah Checkout** | Insert `order_items` gagal setelah stok dikurangi. | `DB::transaction()` melakukan *rollback* penuh sehingga stok tidak pernah berkurang tanpa record order. |

---

## 9. Success Metrics & Definition of Done

### Definition of Done (Release Gate 1 Hari)
1. **Database & Seeder:** Migration PostgreSQL berjalan bersih (`migrate:fresh --seed`) menghasilkan 1 akun `admin`, 1 akun `customer`, 4–5 `categories`, dan 5–10 `products` aktif.
2. **Core Flows Teruji End-to-End:**
   - Guest dapat search, filter kategori, lihat detail produk, kelola cart, dan cart tetap ada setelah refresh browser.
   - Guest yang klik Checkout diarahkan login lalu kembali ke `/cart` tanpa kehilangan item, mengisi data penerima, dan menyelesaikan order hingga halaman **"Order Berhasil"** serta cart kosong.
   - Dua request checkout paralel pada stok `1` menghasilkan tepat `1` sukses (`201`), `1` penolakan (`422`), dan `stock = 0` (tidak pernah `< 0`).
   - Admin dapat login, upload gambar produk baru, edit produk, melakukan soft delete produk, dan melihat list/detail order (termasuk order milik produk yang sudah di-soft-delete).
3. **Production Live:** React live di **Vercel** terhubung via HTTPS/CORS ke Laravel API + PostgreSQL di **Railway**, dengan upload gambar persisten berfungsi normal.
4. **Deliverables Lengkap:** Link repository + live URL, `README.md`, dan `AI_USAGE.md`.

### Metrik Produk (Pasca-Rilis)
- **Cart-to-Order Conversion Rate:** Persentase sesi dengan item di cart yang berhasil menyelesaikan checkout.
- **Checkout Stock-Conflict Rate:** Persentase percobaan checkout yang ditolak akibat perubahan stok/race condition.
- **Server Error Rate (`5xx`):** Target `0%` pada endpoint katalog, CRUD produk, dan checkout.

---

## 10. Open Questions (Resolved / Locked Decisions)

Seluruh poin ambigu dari brief awal telah diputuskan sebagai berikut:

| No | Pertanyaan | Keputusan Final | Alasan |
| :--- | :--- | :--- | :--- |
| **1** | Pembeli wajib login sejak awal atau saat checkout? | **Guest browsing & cart; wajib login saat Checkout** (redirect `/login?redirect=/cart`). | Meminimalkan *friction* jelajah produk sambil tetap mengikat order ke akun terautentikasi. |
| **2** | Penyimpanan file upload di production (*ephemeral filesystem*)? | **Laravel `Storage` (`public` di lokal, S3-compatible / Cloudinary di production).** | Mencegah gambar produk hilang saat container di-redeploy atau restart. |
| **3** | Kategori produk berupa string atau tabel relasional? | **Tabel `categories` terpisah + Seeder (tanpa UI CRUD kategori di MVP).** | Menghindari typo nama kategori dan membuat filter lebih akurat dengan effort minimal. |
| **4** | Data tambahan pada form Checkout? | **Wajib `recipient_name` (pre-fill dari user), `phone`, dan `shipping_address`.** | Admin membutuhkan tujuan pengiriman di Detail Order tanpa menambah kompleksitas ongkir. |
| **5** | Apakah Order punya status yang bisa diubah Admin? | **Status tunggal default `'placed'` (read-only di MVP).** | Menjaga scope 1 hari tanpa logika *cancel & restock*; manajemen status masuk v2. |
| **6** | Key `localStorage` cart dipisah per akun atau global? | **Satu key global per browser (`minishop_cart_v1`).** | Mendukung transisi mulus Guest → Login → Checkout tanpa logika *cart merge*. |
| **7** | Platform deployment spesifik? | **Frontend React (Vite) di Vercel · Backend Laravel + PostgreSQL di Railway.** | Setup tercepat dalam 1 hari dengan PostgreSQL terkelola dan HTTPS otomatis. |
