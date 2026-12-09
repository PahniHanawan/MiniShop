# MiniShop — Product Catalog & Cart

- **Live Web (Vercel):** https://mini-shop-lilac-mu.vercel.app
- **Live API (Railway):** https://minishop-production-6f02d139.up.railway.app/api/health
- **Repository:** https://github.com/PahniHanawan/MiniShop
- **Dokumentasi Terkait:** [AI_USAGE.md](./AI_USAGE.md) · [PRD.md](./PRD.md) · [DESIGN_BRIEF.md](./DESIGN_BRIEF.md)

---

## 1. Overview Singkat Aplikasi

**MiniShop** adalah aplikasi e-commerce ritel mikro *end-to-end* yang mencakup:
- **Product Catalog:** Daftar produk responsif, pencarian berdasarkan nama, filter kategori, dan halaman detail produk.
- **Cart & Checkout:** Keranjang belanja persisten di `localStorage`, kalkulasi total otomatis dalam IDR, validasi quantity terhadap stok, serta checkout atomik dengan pengurangan stok anti-*race condition* dan halaman konfirmasi **"Order Berhasil"**.
- **Autentikasi & Admin Panel:** Login/Register berbasis token (Laravel Sanctum) dengan proteksi role untuk CRUD produk (termasuk upload file gambar & *soft delete*) serta daftar dan detail order.

### Akun Demo Pengujian

**A. Live Server (`https://mini-shop-lilac-mu.vercel.app`):**
| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@minishop.test` | `Password123` |
| **Pembeli (Customer)** | `rina@minishop.test` | `Password123` |

**B. Menjalankan Lokal (`php artisan migrate:fresh --seed`):**
| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@minishop.test` | `password` |
| **Pembeli (Customer)** | `rina@minishop.test` | `password` |

*(Seeder juga mengisi **4 kategori** dan **8 produk dummy** beserta gambar PNG lokal di `storage/app/public/products/`.)*

---

## 2. Tech Stack & Alasan Pemilihan

| Layer | Teknologi | Alasan Singkat |
| :--- | :--- | :--- |
| **Frontend** | **React 19 + TypeScript + Vite** | Cepat dikonfigurasi untuk SPA responsif, kuat dalam manajemen state cart (`Context + localStorage`), dan siap deploy ke Vercel (`vercel.json`). |
| **Backend** | **Laravel 13 (PHP 8.4/8.5) + Sanctum** | Menyediakan validasi input, abstraksi `Storage`, autentikasi token API yang bersih, serta `DB::transaction()` + `lockForUpdate()` bawaan untuk integritas stok. |
| **Database** | **PostgreSQL 18** | Mendukung pencarian `ILIKE`, `CHECK` constraints (`price >= 0`, `stock >= 0`, `quantity >= 1`), dan *row-level pessimistic locking* (`SELECT ... FOR UPDATE`). |

---

## 3. Cara Menjalankan Project Lokal

### Prasyarat
- PHP `>= 8.4` (ekstensi `pdo_pgsql`, `pgsql`, `gd`, `fileinfo`) & Composer
- Node.js `>= 20` & npm
- PostgreSQL berjalan di lokal

### A. Setup Backend (Laravel API)
```bash
cd backend
cp .env.example .env
composer install
php artisan key:generate
```

Pastikan database PostgreSQL `minishop` sudah dibuat dan konfigurasi `DB_*` di `backend/.env` sesuai, lalu jalankan migrasi, seeder, dan storage link:
```bash
php artisan storage:link
php artisan migrate:fresh --seed
php artisan serve
```
Backend berjalan di `http://localhost:8000`.

### B. Setup Frontend (React)
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Frontend berjalan di `http://localhost:5173`.

### C. Menjalankan Automated Tests (Backend)
Pastikan database test PostgreSQL `minishop_test` tersedia (sesuai `backend/phpunit.xml`), lalu jalankan:
```bash
cd backend
php artisan test
```

---

## 4. Daftar Endpoint API

Base URL lokal: `http://localhost:8000/api`

| Method | Endpoint | Auth | Deskripsi | Contoh Request / Response Singkat |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/health` | Publik | Health check server | Res `200`: `{"status":"ok"}` |
| `POST` | `/auth/register` | Publik | Registrasi akun `customer` | Req: `{"name","email","password","password_confirmation"}` → Res `201`: `{"token","user"}` |
| `POST` | `/auth/login` | Publik | Login dan dapatkan Bearer token | Req: `{"email","password"}` → Res `200`: `{"token","user"}` |
| `GET` | `/auth/me` | Sanctum | Ambil profil user aktif | Res `200`: `{"user":{"id","name","email","role"}}` |
| `POST` | `/auth/logout` | Sanctum | Revoke token aktif | Res `200`: `{"message":"Berhasil logout."}` |
| `GET` | `/categories` | Publik | List seluruh kategori produk | Res `200`: `{"data":[{"id":1,"name":"Elektronik","slug":"elektronik"}]}` |
| `GET` | `/products` | Publik | List produk aktif (`?search=...&category_id=...`) | Res `200`: `{"data":[{"id","name","price","stock","image_url","category"}]}` |
| `GET` | `/products/{id}` | Publik | Detail produk aktif (`404` jika soft-deleted) | Res `200`: `{"data":{...}}` |
| `POST` | `/orders` | Sanctum | Checkout atomik + kurangi stok | Req: `{"recipient_name","phone","shipping_address","items":[{"product_id":1,"quantity":2}]}` → Res `201`: `{"data":{"order_number","total_amount","items":[...]}}` (atau `422` `conflicts`) |
| `GET` | `/admin/products` | Admin | List produk aktif untuk panel Admin | Res `200`: `{"data":[...]}` |
| `POST` | `/admin/products` | Admin | Tambah produk (`multipart/form-data` + `image`) | Res `201`: `{"message","data":{...}}` |
| `GET` | `/admin/products/{id}` | Admin | Detail produk untuk form edit | Res `200`: `{"data":{...}}` |
| `PUT` / `POST` | `/admin/products/{id}` | Admin | Update produk (`_method=PUT` jika multipart) | Res `200`: `{"message","data":{...}}` |
| `DELETE` | `/admin/products/{id}` | Admin | Soft delete produk (`deleted_at`) | Res `200`: `{"message":"Produk dihapus dari katalog (soft delete)."}` |
| `GET` | `/admin/orders` | Admin | List seluruh order (`created_at DESC`) | Res `200`: `{"data":[{"id","order_number","recipient_name","status","total_amount","items_count"}]}` |
| `GET` | `/admin/orders/{id}` | Admin | Detail order + snapshot item | Res `200`: `{"data":{"order_number","user","items":[...]}}` |

---

## 5. Panduan Deployment (Vercel + Railway)

1. **Backend & PostgreSQL (Railway):**
   - Deploy direktori `backend/` ke Railway dengan service PostgreSQL.
   - Set environment variables: `APP_KEY`, `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL`, `FRONTEND_URL`, `CORS_ALLOWED_ORIGINS=<URL_VERCEL>`, `DB_CONNECTION=pgsql`, `DB_URL=${{Postgres.DATABASE_URL}}`, `SESSION_SECURE_COOKIE=true`, dan `FILESYSTEM_DISK=public` dengan Railway Volume terpasang di `/app/storage/app/public` (atau `s3` untuk object storage).
   - `backend/Procfile` otomatis menjalankan `storage:link`, `migrate --force`, dan `php artisan serve`.
   - Untuk seeding awal di production (sekali saja), set sementara `ALLOW_PRODUCTION_SEED=true`, `SEED_ADMIN_PASSWORD`, dan `SEED_CUSTOMER_PASSWORD`, jalankan `php artisan db:seed --force`, lalu hapus variabel password dan matikan `ALLOW_PRODUCTION_SEED`.
2. **Frontend (Vercel):**
   - Deploy direktori `frontend/` ke Vercel dengan root `frontend` dan output `dist` (`npm run build`).
   - Set `VITE_API_URL=https://<domain-railway>/api`.
   - `frontend/vercel.json` sudah menangani SPA fallback routing dan security headers.

---

## 6. Known Limitations

1. **Storage Lokal Default untuk Gambar:** Di environment lokal memakai disk `public` Laravel (`storage/app/public`). Untuk deployment production di PaaS *ephemeral*, diperlukan Persistent Volume atau konfigurasi driver `s3` agar file upload tidak terhapus saat redeploy.
2. **Tanpa Manajemen Kategori & Status Order di UI:** Kategori produk diisi melalui seeder, dan status order bersifat tunggal (`placed`) sesuai batasan scope MVP 1 hari (perubahan status & cancel/restock masuk v2).
3. **Tanpa Payment Gateway, Pajak, Diskon, & Ongkir:** Checkout langsung membuat record order dengan total `SUM(price * quantity)` dalam IDR.
4. **Cart Client-Side:** Cart disimpan di `localStorage` (`minishop_cart_v1`) per browser, sehingga tidak tersinkronisasi antar-perangkat sebelum checkout.
