# Dokumentasi Penggunaan AI Coding Tools

Dokumen ini mencatat penggunaan AI coding assistant selama perencanaan, perancangan, hingga implementasi aplikasi **MiniShop**.

---

## 1. AI Tools yang Dipakai

- **Antigravity (Google DeepMind Agentic Assistant):** Digunakan untuk penyusunan PRD, penyusunan Design Brief, perancangan skema migrasi PostgreSQL, implementasi backend Laravel REST API & fitur *pessimistic locking* checkout, implementasi frontend React + TypeScript, serta penulisan automated feature tests.

---

## 2. Contoh Prompt Krusial yang Digunakan

### Prompt 1 — Atomic Checkout & Pencegahan Race Condition Stok (Backend Laravel + PostgreSQL)

> *"Implementasikan endpoint `POST /api/orders` di Laravel 13 + PostgreSQL yang menghitung total harga langsung di server dari tabel `products` (abaikan harga dari client), menggabungkan duplicate `product_id` pada payload, mengunci baris produk secara deterministik dengan urutan `product_id ASC` menggunakan `DB::transaction()` dan `lockForUpdate()`, melakukan rollback penuh jika ada satu saja item yang stoknya kurang atau sudah di-soft-delete dengan response HTTP `422` berisi detail konflik per item (`available_stock`, `reason`), serta menyimpan snapshot nama dan harga produk pada `order_items`."*

**Bagian yang diverifikasi & disesuaikan:**
- Ditambahkan constraint PostgreSQL `CHECK (stock >= 0)` dan `CHECK (quantity >= 1)` di migration agar database menjadi benteng terakhir integritas data.
- Ditulis pengujian paralel nyata menggunakan dua OS child process (`Symfony\Component\Process\Process`) pada stok `1` untuk memastikan hasil tepat `[201, 422]` dan `stock = 0`.

### Prompt 2 — Cart Persisten `localStorage` & Sinkronisasi Konflik Stok (Frontend React)

> *"Buatkan `CartContext` di React TypeScript yang menyimpan keranjang ke `localStorage` (`minishop_cart_v1`) dengan `try-catch` aman terhadap JSON korup, membatasi quantity agar tidak pernah melebihi stok produk (`1 <= qty <= stock`), mempertahankan isi keranjang saat guest diarahkan ke `/login?redirect=/cart`, serta otomatis menyinkronkan angka stok terbaru ke state cart apabila server mengembalikan konflik stok `422` saat checkout."*

**Bagian yang diverifikasi & disesuaikan:**
- Menambahkan helper `applyServerStockSnapshot` pada `CartContext` agar ketika dua pengguna memperebutkan stok terakhir, pengguna yang kalah langsung melihat jumlah stok aktual dan bisa menyesuaikan ulang tanpa kehilangan seluruh isi keranjangnya.
