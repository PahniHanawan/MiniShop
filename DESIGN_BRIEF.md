# Design Brief: MiniShop

**Produk:** MiniShop — Product Catalog & Cart  
**Dokumen Terkait:** `PRD.md`  
**Tech Stack Target:** React (SPA) · Laravel REST API (PHP) · PostgreSQL  
**Target Timeline:** 1 Hari (MVP hingga Live Deployment)

---

## 1. Design Principles (3 Aturan Wajib)

1. **Price & Stock Clarity First**  
   Setiap titik keputusan pembelian (`ProductCard`, `ProductDetail`, `Cart`) wajib menampilkan harga IDR rata angka (`tabular-nums`) dan status stok eksplisit (Tersedia / Sisa ≤ 5 / Habis) *sebelum* tombol aksi. Pembeli tidak boleh menebak ketersediaan barang.
2. **Hairline Borders Over Heavy Shadows**  
   Gunakan garis batas tipis (`1px solid #E4E4E7`) dan kontras permukaan hangat (`#FAF9F6` canvas vs `#FFFFFF` kartu) sebagai pengganti *drop shadow* tebal. Foto produk tetap menjadi pusat perhatian di storefront, sementara tabel Admin tetap padat dan cepat dipindai.
3. **Forgiving State, Atomic Error Feedback**  
   Jangan pernah menghapus isi keranjang (`minishop_cart_v1`) saat redirect login maupun saat checkout ditolak (`422`). Setiap kegagalan stok wajib menunjuk item spesifik yang bermasalah beserta sisa stok aktual dari server.

---

## 2. Visual Direction

- **Mood & Karakter:** *Tactile Utilitarian Retail* — hangat, bersih, dan terstruktur tegas. Storefront terasa seperti katalog ritel modern yang fokus pada produk; Admin console terasa seperti alat operasional yang ringkas dan bebas distraksi.
- **Referensi Utama:**
  - *Storefront:* **Aesop / Muji Online** (ruang putih hangat, rasio gambar seragam `4:3`, tata letak tenang tanpa banner promo) dipadukan dengan ketegasan tipografi editorial **Stripe Press**.
  - *Admin Console:* **Linear / Vercel Dashboard** (tabel ber-border tipis, badge status minimal, hierarki datar tanpa kartu bersarang).
- **Yang Wajib Dihindari (Anti-Patterns):**
  - **Template SaaS Biru Generik:** Tidak memakai warna biru default (`#3B82F6`), font `Inter` polos, atau kartu putih mengambang di atas abu-abu dingin (`shadow-lg`).
  - **Marketplace Clutter:** Tidak ada coret harga palsu, badge diskon, *countdown timer*, atau banner carousel — selaras dengan PRD (tanpa diskon, pajak, dan ongkir).
  - **Modal untuk Konten Panjang:** Detail produk dan form CRUD produk menggunakan halaman/rute khusus (bukan modal) agar URL bisa di-bookmark, tombol Back browser bekerja alami, dan form upload gambar nyaman di layar HP.

---

## 3. Design Tokens

### A. Palet Warna & Justifikasi

| Token | Hex | Kegunaan | Alasan Pemilihan |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#FAF9F6` | Latar belakang utama aplikasi | *Warm alabaster* mengurangi silau layar dibanding `#FFFFFF` murni dan memisahkan kartu produk secara halus. |
| `--bg-surface` | `#FFFFFF` | Kartu produk, panel checkout, tabel admin, modal | Menjaga akurasi warna foto produk tanpa bias warna latar. |
| `--bg-subdued` | `#F4F4F5` | Header tabel admin, placeholder gambar, input read-only | Memberi pembeda zona pasif yang netral. |
| `--border-subtle` | `#E4E4E7` | Garis batas kartu, divider, tabel, input default | Pengganti bayangan berat agar UI tajam dan ringan di build 1 hari. |
| `--border-strong` | `#D4D4D8` | Hover border input/kartu | Umpan balik taktil halus saat interaksi kursor. |
| `--text-primary` | `#18181B` | Judul, nama produk, angka harga, teks isi utama | Arang pekat terasa lebih lembut dan editorial daripada `#000000`. |
| `--text-secondary` | `#52525B` | Kategori, deskripsi singkat, label form, metadata tabel | Tetap lolos kontras WCAG AAA di atas canvas maupun surface. |
| `--accent-primary` | `#B93815` | CTA utama ("Tambah ke Keranjang", "Checkout", "Simpan") | *Burnt terracotta* memberi kehangatan ritel fisik, kontras tinggi, dan menjauh dari biru SaaS generik. |
| `--accent-hover` | `#932B0F` | State hover CTA utama & link aktif | Memperdalam kontras saat interaksi aktif. |
| `--accent-tint` | `#FFF1EC` | Latar chip kategori aktif, highlight ringan | Memberi sinyal terpilih tanpa beradu dengan tombol CTA solid. |
| `--success-fg` / `--success-bg` | `#14532D` / `#ECFDF3` | Status stok aman, halaman "Order Berhasil", toast sukses | Hijau hutan tenang yang mudah dibaca. |
| `--warning-fg` / `--warning-bg` | `#78350F` / `#FFFBEB` | Badge stok menipis (`1–5` tersisa) | Memberi sinyal urgensi jujur berbasis data stok riil. |
| `--danger-fg` / `--danger-bg` | `#991B1B` / `#FEF2F2` | Alert error `422`, pesan validasi field, badge stok `0` | Memisahkan error dari aksen utama terracotta. |
| `--danger-solid` | `#B91C1C` | Tombol konfirmasi "Hapus Produk" (Soft Delete) | Konfirmasi aksi destruktif yang jelas secara visual. |

### B. Tipografi

- **Font Utama (Display & UI):** **`Plus Jakarta Sans`** (weights `400`, `500`, `600`, `700`).  
  *Alasan:* Dirancang dengan proporsi geometris humanis modern yang sangat bersih untuk antarmuka produk Indonesia, punya keterbacaan tinggi pada ukuran kecil (`12px–14px`), dan memangkas waktu setup (1 keluarga font untuk seluruh UI teks).
- **Font Angka & Kode:** **`JetBrains Mono`** (weights `400`, `500`) + `font-variant-numeric: tabular-nums` pada seluruh nominal IDR.  
  *Alasan:* Harga Rupiah bervariasi panjang digitnya (`Rp 45.000` vs `Rp 1.250.000`). Angka tabular menjaga kolom harga di Cart dan Tabel Order Admin rata kanan presisi, sementara monospace menonjolkan kode order `ORD-20261209-XXXX`.

| Token Skala | Size / Line-Height | Weight | Tracking | Penggunaan |
| :--- | :--- | :--- | :--- | :--- |
| `--type-display` | `28px / 1.2` (mobile `24px`) | `700` | `-0.02em` | Judul halaman, nama produk di Detail, heading "Order Berhasil" |
| `--type-h2` | `20px / 1.3` | `600` | `-0.01em` | Judul sub-bagian ("Ringkasan Belanja", "Detail Order") |
| `--type-h3` | `16px / 1.4` | `600` | `0` | Nama produk di kartu, judul form |
| `--type-body` | `14px / 1.5` | `400` | `0` | Deskripsi, isi tabel, tombol, input desktop (`16px` di input mobile) |
| `--type-caption` | `12px / 1.4` | `500` | `0.01em` | Label kategori, badge stok, pesan error validasi |
| `--type-mono` | `13px / 1.4` | `500` | `0` | Nomor order `ORD-...`, ID transaksi |

### C. Spacing, Radius & Shadow

- **Spacing Scale (basis `4px`):** `4px`, `8px`, `12px`, `16px`, `20px`, `24px`, `32px`, `48px`, `64px`.
  - Padding dalam kartu: `16px`; jarak antar kartu grid: `20px` (desktop) / `16px` (mobile); padding halaman vertikal: `32px`.
- **Border Radius:**
  - `6px`: Button, Input, Select, StockBadge
  - `10px`: ProductCard, Panel Checkout, DataTable container, Image dropzone
  - `14px`: `ConfirmModal`
  - `9999px`: `CategoryPill`, badge jumlah item Cart
- **Shadow:**
  - Default komponen: `none` (andalkan border `1px solid #E4E4E7`)
  - Sticky header / hover kartu: `0 1px 2px rgba(24, 24, 27, 0.06)`
  - Modal & Toast: `0 16px 40px -12px rgba(24, 24, 27, 0.18)`

---

## 4. Screen Inventory

| ID | Screen & Route | Pengguna | Tujuan Utama |
| :--- | :--- | :--- | :--- |
| **S1** | **Catalog Home** (`/`) | Guest, Pembeli | Menjelajah produk aktif, mencari nama, memfilter kategori, dan quick-add ke cart. |
| **S2** | **Product Detail** (`/products/:id`) | Guest, Pembeli | Membaca deskripsi lengkap, melihat foto resolusi penuh, cek stok, dan memilih qty sebelum masuk cart. |
| **S3** | **Cart & Checkout** (`/cart`) | Guest (Cart), Pembeli (Checkout) | Mengubah qty/hapus item dari `localStorage`, melihat total IDR, mengisi data pengiriman, dan submit order. |
| **S4** | **Order Success** (`/orders/success`) | Pembeli | Konfirmasi transaksi berhasil (`201`) dengan nomor order, info penerima, dan ringkasan item. |
| **S5** | **Login** (`/login`) | Guest, Pembeli, Admin | Autentikasi akun; mendukung `?redirect=/cart` untuk melanjutkan checkout setelah login. |
| **S6** | **Register** (`/register`) | Guest | Pendaftaran akun Pembeli (`customer`) baru. |
| **S7** | **Admin Products** (`/admin/products`) | Admin | Memantau seluruh produk aktif (`deleted_at IS NULL`), akses cepat ke Tambah, Edit, dan Soft Delete. |
| **S8** | **Admin Product Form** (`/admin/products/new`, `/admin/products/:id/edit`) | Admin | Membuat atau memperbarui produk beserta upload & preview gambar (`jpg/png/webp`). |
| **S9** | **Admin Orders** (`/admin/orders`) | Admin | Memantau seluruh pesanan masuk secara kronologis (`created_at DESC`). |
| **S10** | **Admin Order Detail** (`/admin/orders/:id`) | Admin | Memeriksa detail penerima dan *snapshot* item/harga pada satu transaksi. |

---

## 5. User Flow (Journey Utama)

### Flow A: Guest Browse → Cart → Login Redirect → Checkout → Order Success
1. Pengguna membuka **S1 (`/`)**, mengetik kata kunci di search bar atau memilih **CategoryPill** (API `GET /api/products?search=...&category_id=...`).
2. Pengguna klik kartu produk ke **S2 (`/products/:id`)** atau langsung klik **"Tambah"** pada kartu → item disimpan ke `minishop_cart_v1` di `localStorage` dan badge Cart di header bertambah.
3. Pengguna membuka **S3 (`/cart`)**, menyesuaikan qty dengan `QuantityStepper` (dibatasi `<= stock`), melihat subtotal & total IDR terhitung otomatis.
4. **Cabang Auth:**
   - Jika belum login, tombol utama berlabel **"Masuk untuk Checkout"**. Klik mengarahkan ke **S5 (`/login?redirect=/cart`)** tanpa menghapus `minishop_cart_v1`.
   - Setelah login (atau daftar via **S6**), aplikasi otomatis kembali ke **S3 (`/cart`)** dengan form pengiriman aktif (`recipient_name` terisi otomatis dari `user.name`).
5. Pengguna mengisi `phone` & `shipping_address`, lalu klik **"Buat Pesanan"** (`POST /api/orders`).
6. **Cabang Hasil:**
   - **Sukses (`201`):** `minishop_cart_v1` dikosongkan → navigasi ke **S4 (`/orders/success`)** membawa data ringkasan order.
   - **Konflik Stok (`422`):** Tetap di **S3**, tampilkan `AlertBanner` merah di atas daftar item yang menyebut nama produk bermasalah dan stok aktual terbaru agar pengguna menyesuaikan qty/hapus item.

### Flow B: Admin Login → Create/Edit Product (Upload Gambar) → Soft Delete
1. Admin login di **S5 (`/login`)** → sistem mendeteksi `role === 'admin'` dan mengarahkan ke **S7 (`/admin/products`)**.
2. Admin klik **"+ Tambah Produk"** → masuk ke **S8 (`/admin/products/new`)**, mengisi nama, memilih kategori (`GET /api/categories`), harga IDR, stok, deskripsi, dan mengunggah file gambar pada `ImageUploader` (preview langsung muncul).
3. Klik **"Simpan Produk"** (`POST /api/admin/products` multipart) → kembali ke **S7** dengan toast konfirmasi.
4. Untuk menghapus: Admin klik **"Hapus"** pada baris produk di **S7** → muncul `ConfirmModal` yang menjelaskan produk hilang dari katalog namun riwayat order tetap aman → konfirmasi menjalankan `DELETE /api/admin/products/{id}` (soft delete) dan menghapus baris dari tabel.

### Flow C: Admin Monitor Order & Detail
1. Dari navigasi Admin, Budi membuka **S9 (`/admin/orders`)** (`GET /api/admin/orders`).
2. Klik baris order atau tombol **"Lihat Detail"** → membuka **S10 (`/admin/orders/:id`)** untuk membaca info penerima (`recipient_name`, `phone`, `shipping_address`) dan daftar item berbasis *snapshot* harga saat transaksi (tetap terbaca utuh meski produk sudah di-soft-delete).

---

## 6. Layout per Screen

- **S1 — Catalog Home (`/`)**
  - *Section:* (1) Sticky `AppHeader` (Logo, Search input di tengah pada desktop, Link "Admin Panel" khusus role admin, Tombol Cart + badge, Menu Akun/Masuk); (2) Filter Bar horizontal berisi barisan `CategoryPill` ("Semua" + kategori seeder) & counter jumlah produk; (3) Grid produk responsif.
  - *Hierarki:* Foto produk (`4:3`) → Kategori caption → Nama produk (maks 2 baris) → Harga IDR tebal → `StockBadge` → Tombol full-width **"Tambah ke Keranjang"**.
  - *Primary Action:* Menambah produk ke cart atau membuka detail.

- **S2 — Product Detail (`/products/:id`)**
  - *Section:* Breadcrumb (`Katalog / [Kategori] / [Nama]`) → Layout 2 kolom (50% Foto produk besar rasio `4:3` di kiri; 50% Info & Aksi di kanan).
  - *Hierarki Kolom Kanan:* Kategori pill → Judul Display → Harga IDR besar → `StockBadge` → Deskripsi lengkap → `QuantityStepper` + CTA **"Tambah ke Keranjang"**.
  - *Primary Action:* Tombol **"Tambah ke Keranjang"** (menjadi disabled `"Stok Habis"` jika `stock === 0`).

- **S3 — Cart & Checkout (`/cart`)**
  - *Section:* Layout 2 kolom asimetris (Desktop: `62%` Daftar Item Cart di kiri, `38%` Panel Ringkasan & Form Checkout sticky di kanan).
  - *Hierarki Kiri:* Banner error `422` (jika ada) → Kartu baris item (thumbnail `72x72`, nama link ke detail, harga satuan, `QuantityStepper`, tombol hapus, subtotal item rata kanan).
  - *Hierarki Kanan:* Ringkasan total (Total Item + Total Harga IDR besar tanpa pajak/ongkir) → Form Pengiriman (`recipient_name`, `phone`, `shipping_address`) jika sudah login → CTA penuh **"Buat Pesanan"** (atau **"Masuk untuk Checkout"** bagi guest).

- **S4 — Order Success (`/orders/success`)**
  - *Section:* Single centered column (`max-width: 640px`), kartu putih ber-border.
  - *Hierarki:* Ikon centang hijau (`#ECFDF3`) + Heading **"Order Berhasil"** + `order_number` monospace → Info pengiriman (`recipient_name`, `phone`, `shipping_address`) → Tabel ringkas item & total IDR → CTA **"Kembali Belanja"**.

- **S5 & S6 — Login (`/login`) & Register (`/register`)**
  - *Section:* Centered auth card (`max-width: 420px`) dengan logo MiniShop di atasnya.
  - *Hierarki:* Heading jelas → Alert banner error kredensial (jika ada) → Form vertikal dengan jarak `16px` antar field → Primary CTA full-width → Link silang Login ↔ Register.

- **S7 — Admin Products (`/admin/products`)**
  - *Section:* Admin Top Nav (Tab `Produk` | `Order` + link `Lihat Toko`) → Action Header (Judul "Kelola Produk" + CTA **"+ Tambah Produk"**) → `DataTable`.
  - *Kolom Tabel:* Thumbnail (`48x48`) + Nama, Kategori, Harga (IDR rata kanan), Stok (badge warning jika `<= 5`, danger jika `0`), Aksi (`Edit`, `Hapus`).

- **S8 — Admin Product Form (`/admin/products/new` & `/:id/edit`)**
  - *Section:* Breadcrumb kembali ke Produk → Centered single column (`max-width: 680px`) → Form 2 grup: (1) Detail Produk (Nama, Kategori select, Harga IDR prefix `Rp`, Stok, Deskripsi singkat); (2) `ImageUploader` dengan preview langsung. Footer bar sticky ringan berisi tombol **"Batal"** dan **"Simpan Produk"**.

- **S9 & S10 — Admin Orders (`/admin/orders` & `/admin/orders/:id`)**
  - *S9 Section:* Admin Top Nav → Judul "Daftar Order" → `DataTable` (`order_number` mono, Tanggal, Pembeli & Penerima, Jumlah Item, Status Badge `'placed'`, Total IDR rata kanan, Aksi `"Detail"`).
  - *S10 Section:* Breadcrumb kembali ke Daftar Order → Header (`order_number`, waktu transaksi, Status Badge) → Grid 2 kartu info (Akun Pembeli & Alamat Penerima) → Tabel Snapshot Item + Total IDR.

---

## 7. Component Library

| Komponen | Variants | States |
| :--- | :--- | :--- |
| **`Button`** | `primary` (`#B93815`), `secondary` (white + `#E4E4E7` border), `ghost`, `danger` (`#B91C1C`); sizes `sm`, `md`, `lg` | `default`, `hover`, `focus-visible`, `disabled` (opacity 45%), `loading` (spinner + label tetap terjaga lebarnya) |
| **`Input` / `Textarea` / `Select`** | `default`, `with-prefix` (mis. `Rp` pada input harga) | `default`, `focus` (`border #B93815`), `error` (`border #B91C1C` + teks error di bawah), `disabled` |
| **`ProductCard`** | `catalog-grid` | `default`, `hover` (border `#D4D4D8` + subtle shadow), `low-stock`, `out-of-stock` (gambar grayscale ringan `opacity-75`, tombol disabled) |
| **`StockBadge`** | `available` (`Stok: 12`), `low` (`Sisa 3`, warning), `empty` (`Habis`, danger) | Statis berbasis angka stok |
| **`CategoryPill`** | `filter-chip` | `inactive` (`#FFFFFF` + border `#E4E4E7`), `active` (`#FFF1EC` + teks/border `#932B0F`), `hover` |
| **`QuantityStepper`** | `compact` (di Cart), `regular` (di Detail Produk) | `default`, `min-reached` (tombol `-` disabled di `1`), `max-reached` (tombol `+` disabled di `stock`), `disabled` |
| **`ImageUploader`** | `single-file` (maks 2 MB, `jpg/png/webp`) | `empty`, `drag-over` (border putus-putus `#B93815`), `preview-local` (tombol ganti file), `preview-existing` (mode edit), `error` |
| **`DataTable`** | `admin-products`, `admin-orders` | `populated`, `loading-skeleton`, `empty` (berubah ke stacked card list di mobile `< 768px`) |
| **`ConfirmModal`** | `destructive` (Soft Delete produk) | `closed`, `open` (focus trapped), `submitting` |
| **`AlertBanner` & `Toast`** | `info`, `success`, `warning`, `error` | Muncul inline untuk error checkout `422`; toast auto-dismiss `4 detik` di kanan atas (tengah bawah di mobile) untuk sukses aksi CRUD/Add-to-cart |

---

## 8. State Matrix (Screen Kunci)

| Screen | Empty | Loading | Error | Success | Offline |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **S1 Catalog** | Ilustrasi minimal + *"Produk tidak ditemukan untuk pencarian ini"* + tombol **"Reset Filter"** | 8 kartu *skeleton shimmer* menjaga tinggi layout | Banner error jaringan + tombol **"Muat Ulang"** | Grid produk tampil + jumlah hasil pencarian diperbarui | Tampilkan banner atas *"Koneksi terputus"*; isi Cart di `localStorage` tetap dapat dilihat di `/cart` |
| **S2 Detail** | N/A (jika ID tidak ada/soft-deleted → tampilan `404` *"Produk tidak lagi tersedia"* + link ke Katalog) | Skeleton 2 kolom (kotak gambar `4:3` + 4 baris teks) | Pesan gagal memuat detail + tombol retry | Produk tampil; klik Tambah memicu toast *"Ditambahkan ke keranjang"* | Tombol **"Tambah ke Keranjang"** tetap jalan jika data produk sudah termuat di memori; jika baru dibuka, tampilkan error offline |
| **S3 Cart & Checkout** | Ikon keranjang kosong + *"Keranjang Anda masih kosong"* + CTA **"Jelajahi Produk"** | Spinner pada tombol **"Buat Pesanan"** saat `POST /api/orders` berjalan (form terkunci) | **`422` Stock Conflict:** `AlertBanner` merah menyebut nama produk & stok terbaru tanpa menghapus item lain | Cart kosong di state & `localStorage` → redirect ke **S4 (`/orders/success`)** | Disable tombol **"Buat Pesanan"** dengan info *"Periksa koneksi internet Anda sebelum checkout"* |
| **S4 Order Success** | Jika diakses langsung tanpa state order → redirect otomatis ke `/` | N/A | N/A | Kartu konfirmasi lengkap tampil dengan nomor order `ORD-...` | Tetap tampil utuh karena data ringkasan dibawa dari response `201` di memori/route state |
| **S7 & S8 Admin Products** | Tabel kosong: *"Belum ada produk di katalog"* + CTA **"+ Tambah Produk"** | 5 baris skeleton tabel | Banner gagal simpan/upload + pertahankan seluruh nilai input form (tidak me-reset form) | Toast hijau *"Produk berhasil disimpan / dihapus dari katalog"* | Tampilkan pesan gagal koneksi saat submit; input form tetap dipertahankan |
| **S9 & S10 Admin Orders** | *"Belum ada pesanan masuk"* | 5 baris skeleton tabel | Banner gagal mengambil data order + tombol **"Coba Lagi"** | Daftar order & detail snapshot item tampil lengkap | Banner offline + tombol retry |

---

## 9. Responsive Behaviour

| Breakpoint | Grid & Navigasi | Adaptasi Komponen Kunci |
| :--- | :--- | :--- |
| **Mobile (`< 640px`)** | • Storefront: `1 kolom` (atau `2 kolom` rapat jika layar `>= 420px`, tetap `16px` gap).<br>• Topbar: Logo + ikon Cart + ikon Menu/Auth; Search bar turun ke baris kedua penuh (`100%`).<br>• Category filter: Horizontal scroll dengan *snap* tanpa scrollbar mengganggu. | • **S2 Detail:** Stack vertikal (Gambar di atas, CTA sticky opsional di bawah).<br>• **S3 Cart:** Stack 1 kolom (daftar item lalu form pengiriman + bar total & CTA checkout).<br>• **S7 & S9 Admin:** `DataTable` berubah menjadi **Card List vertikal** agar Admin Budi tidak perlu scroll horizontal di HP.<br>• **Input Font:** Minimum `16px` untuk mencegah *auto-zoom* Safari iOS. |
| **Tablet (`640px – 1023px`)** | • Storefront: `2 kolom` (sampai `3 kolom` di `>= 768px`).<br>• Topbar: 1 baris penuh dengan Search bar fleksibel. | • **S2 Detail:** Stack atau `45% / 55%` pada landscape.<br>• **S3 Cart:** Stack 1 kolom hingga `1023px` agar form checkout tetap lega.<br>• **S7 & S9 Admin:** Tabel penuh aktif (`>= 768px`) dengan kolom non-kritis dipadatkan. |
| **Desktop (`>= 1024px`, max container `1200px`)** | • Storefront: `4 kolom` (atau `3 kolom` pada `1024–1199px`).<br>• Margin horizontal terpusat (`padding-x: 24px`). | • **S2 Detail:** 2 kolom `50% / 50%` dengan gambar sticky ringan.<br>• **S3 Cart:** 2 kolom asimetris (`62%` item / `38%` ringkasan + form checkout sticky).<br>• **S7 & S9 Admin:** Tabel penuh dengan alignment angka rata kanan `tabular-nums`. |

---

## 10. Accessibility (A11y)

- **Rasio Kontras Terverifikasi (WCAG 2.1 AA/AAA):**
  - Teks utama `#18181B` di atas `#FAF9F6`: **`16.83:1`** (AAA) | di atas `#FFFFFF`: **`17.72:1`** (AAA).
  - Teks sekunder `#52525B` di atas `#FAF9F6`: **`7.34:1`** (AAA) | di atas `#FFFFFF`: **`7.73:1`** (AAA).
  - Teks putih `#FFFFFF` di atas tombol primary `#B93815`: **`5.77:1`** (lolos AA teks normal) | hover `#932B0F`: **`8.10:1`** (AAA).
  - Status badge: Success (`#14532D` / `#ECFDF3` = **`8.64:1`**), Warning (`#78350F` / `#FFFBEB` = **`8.75:1`**), Danger (`#991B1B` / `#FEF2F2` = **`7.60:1`**), Danger button (`#FFFFFF` / `#B91C1C` = **`6.47:1`**).
- **Focus Order & Indikator:**
  - Wajib sediakan tautan *"Lewati ke konten utama"* (`Skip to main content`) sebagai elemen fokus pertama.
  - Seluruh elemen interaktif wajib menampilkan `:focus-visible` ring **`2px solid #B93815`** dengan `outline-offset: 2px` (tidak boleh `outline: none` tanpa pengganti).
  - Urutan DOM mengikuti urutan visual kiri-ke-kanan, atas-ke-bawah; di **S3 Cart**, form pengiriman selalu berada setelah daftar item agar pengguna keyboard meninjau barang sebelum menekan tombol checkout.
- **Keyboard Navigation:**
  - Seluruh aksi (`CategoryPill`, `QuantityStepper`, `ImageUploader`, tabel baris, tombol hapus) dapat dioperasikan penuh via `Tab`, `Shift+Tab`, `Enter`, dan `Space`.
  - `ConfirmModal` wajib memerangkap fokus (*focus trap*), menutup saat tombol `Escape` ditekan, dan mengembalikan fokus ke tombol **"Hapus"** pemicunya jika dibatalkan.
- **Kebutuhan ARIA:**
  - Cart badge & jumlah hasil pencarian memakai `aria-live="polite"` agar pembaca layar mengumumkan perubahan jumlah item tanpa memutus fokus.
  - `AlertBanner` error `422` pada checkout memakai `role="alert"` (`aria-live="assertive"`).
  - `CategoryPill` memakai `aria-pressed="true|false"`.
  - Setiap input form yang gagal validasi wajib terhubung via `aria-invalid="true"` dan `aria-describedby` ke pesan error-nya.
  - `ConfirmModal` memakai `role="dialog"`, `aria-modal="true"`, dan `aria-labelledby`.
  - Seluruh gambar produk memakai `alt="Foto [Nama Produk]"` yang deskriptif (bukan kosong atau `"image"`).
