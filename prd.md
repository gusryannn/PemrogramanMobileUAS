# Product Requirements Document (PRD) — Jungut Fresh Cendol Mobile App

**Repository:** [https://github.com/gusryannn/PemrogramanMobileUAS](https://github.com/gusryannn/PemrogramanMobileUAS)  
**Nama Produk:** Jungut Fresh Cendol  
**Platform:** Mobile (Android & iOS via React Native & Expo SDK 58)  
**Metodologi:** Spec-Driven Development (SDD)  
**Versi Dokumen:** 2.0 (Baseline UTS + Rancangan Pengembangan UAS Multi-Role)  
**Status Saat Ini:** Baseline UI Customer & Guest (15 Layar) sudah terimplementasi; Pengembangan Multi-Role (Admin, Super Admin/Owner), RBAC, dan Persistance Layer siap dikerjakan untuk tahap UAS.

---

## 1. Latar Belakang & Ringkasan Produk

**Jungut Fresh Cendol** adalah aplikasi mobile pemesanan minuman cendol tradisional khas Bali (tradisi sejak 1987, berlokasi di Kesiman, Denpasar Timur, Bali). Aplikasi ini mengonversi dan mengembangkan sistem pemesanan web menjadi aplikasi mobile berbasis React Native & Expo.

Pada tahap **UTS (Baseline v1.0)**, aplikasi telah menyediakan alur pemesanan lengkap untuk pelanggan (15 layar: autentikasi, beranda, katalog menu, detail produk & topping, keranjang & voucher, checkout zona Bali, pelacakan pesanan, chat kurir, profil, tentang kami, dan kontak).

Pada tahap **UAS (Rancangan v2.0)**, sistem diperluas menggunakan pendekatan **Spec-Driven Development** untuk mendukung **4 Role Pengguna (Guest, Customer, Admin, Super Admin/Owner)**, alur verifikasi operasional oleh Admin, alur persetujuan (approval) oleh Owner/Super Admin, standarisasi **UI Brand Guide**, serta kesiapan penyimpanan state persisten/API.

---

## 2. Tujuan Produk (Objectives)

1. **Kemudahan Pemesanan Mobile:** Memungkinkan pelanggan memesan cendol segar dengan kustomisasi topping, catatan khusus, kode promo, pilihan zona kirim Bali, dan berbagai metode pembayaran.
2. **Transparansi Pelacakan Pesanan:** Memberikan informasi status pesanan 5 tahap (*timeline*) dan komunikasi langsung dengan kurir.
3. **Tata Kelola Multi-Role (4 Role):** Memisahkan hak akses secara jelas antara pengunjung tamu (*Guest*), pelanggan (*Customer*), tim operasional & kurir (*Admin*), dan pemilik usaha (*Super Admin / Owner*).
4. **Alur Pemeriksaan & Approval Terstruktur:**
   - **Customer** membuat pesanan, mengajukan pesanan jumlah besar/katering, atau mengajukan kerjasama/franchise.
   - **Admin (Operasional & Kurir)** melakukan pengecekan pembayaran, validasi stok/pesanan, pembaruan status pengiriman, dan screening awal pengajuan masuk.
   - **Super Admin (Owner / Pendiri)** melakukan approval final atas pengajuan franchise/kemitraan, pesanan katering skala besar, voucher/promo, serta refund/pembatalan.
5. **Konsistensi Visual:** Menerapkan **UI Brand Guide** yang terstandarisasi di seluruh layar aplikasi (`docs/brand-guide.md`).

---

## 3. Target Pengguna & Matriks Role (4 Role User)

| No | Role | Kode Role | Representasi di Bisnis | Hak Akses Utama | Status Implementasi |
|----|------|-----------|------------------------|-----------------|---------------------|
| 1 | **Guest** | `guest` | Pengunjung tanpa akun | Lihat Beranda, Katalog Menu, Detail Produk, About, Contact. Dibatasi saat Checkout & Riwayat (arahkan ke Login/Register). | Parsial (Tombol *Masuk Sebagai Tamu* tersedia; route guard perlu diperketat di v2.0) |
| 2 | **Customer** | `customer` | Pelanggan Jungut Fresh Cendol (cth: `Ryan Gus`) | Login/Register/Reset Password, Keranjang & Voucher, Checkout zona Bali, Riwayat & Lacak Pesanan, Chat Kurir, Kelola Profil, Kirim Pesan/Pengajuan. | Sudah diimplementasi di v1.0 (UI + mock state) |
| 3 | **Admin** | `admin` | Manajer Operasional & Kurir (`Ni Kadek Suniari`, `Gus Ryan`) | Dashboard pesanan masuk, verifikasi pembayaran (`MENUNGGU_PEMBAYARAN` → `DIPROSES`), update status pengiriman & chat customer, kelola ketersediaan menu/topping, screening awal form kontak/pesanan besar. | Rancangan UAS (`M06-admin-operations`) |
| 4 | **Super Admin** | `super_admin` | Pemilik / Pendiri Usaha (`Sintya Dewi`) | Approval final pengajuan franchise/kerjasama & katering besar, approval pembuatan/aktivasi voucher promo, approval pembatalan/refund, manajemen akun Admin/Kurir, laporan omzet & performa outlet. | Rancangan UAS (`M07-superadmin-approval`) |

---

## 4. Fitur Utama per Modul (SDD Breakdown)

Aplikasi dibagi menjadi **8 Modul** yang masing-masing memiliki dokumen `spec.md` dan `tasks.md` di folder `docs/modules/`:

| Kode Modul | Nama Modul | Ringkasan Fitur | Status Baseline |
|------------|------------|-----------------|-----------------|
| `M01` | `M01-brand-foundation` | UI Brand Guide (`COLORS`, tipografi, komponen standar), data katalog `menuData.js`, global state `AppContext.js`, dan `AppNavigator.js` | **Done (v1.0)** + Brand Guide |
| `M02` | `M02-core-auth` | `SplashScreen`, `LoginScreen`, `RegisterScreen`, `ForgotPasswordScreen`, Role Selection/RBAC Guard (4 role) & persistensi sesi | **Done (UI v1.0)** + **Ready (RBAC v2.0)** |
| `M03` | `M03-catalog-discovery` | `HomeScreen` (hero, stats, cara pesan, menu unggulan, ulasan, promo), `MenuScreen` (search & filter kategori), `ProductDetailScreen` (topping & catatan) | **Done (v1.0)** + **Backlog (Stok/Favorit)** |
| `M04` | `M04-cart-checkout` | `CartScreen` (qty control, voucher `CENDOL10`/`BALI20`), `CheckoutScreen` (data penerima, 5 zona kirim Bali, 4 metode bayar), `OrderSuccessScreen` | **Done (v1.0)** + **Backlog (Bukti Bayar)** |
| `M05` | `M05-order-tracking` | `OrderHistoryScreen` (search invoice, filter tab), `OrderTrackScreen` (timeline 5 tahap, profil kurir, modal chat kurir) | **Done (v1.0)** + **Ready (Sync Status)** |
| `M06` | `M06-admin-operations` | Antarmuka Role **Admin**: verifikasi pesanan & pembayaran, ubah status pengantaran kurir, balas chat pelanggan, kelola menu & stok, pengecekan pengajuan kontak/katering | **Ready / Backlog (UAS v2.0)** |
| `M07` | `M07-superadmin-approval` | Antarmuka Role **Super Admin (Owner)**: approval final pengajuan franchise/katering, approval voucher & refund, manajemen akun staff/admin, dashboard ringkasan omzet | **Backlog (UAS v2.0)** |
| `M08` | `M08-profile-info` | `ProfileScreen` (info akun, statistik, preferensi, logout), `AboutScreen` (profil usaha & tim), `ContactScreen` (jam buka, lokasi Kesiman, form pesan/pengajuan) | **Done (UI v1.0)** + **Ready (Integrasi Edit & Pengajuan)** |

---

## 5. Alur Bisnis Utama (End-to-End Flow)

### 5.1 Alur Pemesanan & Pengecekan Pesanan
1. **Guest / Customer** membuka aplikasi (`SplashScreen` → `LoginScreen`).
2. Jika masuk sebagai **Guest**, pengguna bisa menjelajahi `Home` dan `Menu`; saat menekan Checkout atau masuk menu terkunci, sistem meminta login/daftar sebagai **Customer**.
3. **Customer** memilih menu di `MenuScreen` → mengatur topping & catatan di `ProductDetailScreen` → mengelola jumlah & voucher (`CENDOL10` / `BALI20`) di `CartScreen` → mengisi alamat & zona Bali di `CheckoutScreen` → mendapatkan invoice di `OrderSuccessScreen`.
4. Pesanan baru berstatus `MENUNGGU_PEMBAYARAN`.
5. **Admin** melakukan pengecekan pesanan & validasi pembayaran → mengubah status menjadi `PEMBAYARAN_DIKONFIRMASI` / `SEDANG_DIKIRIM`.
6. **Admin/Kurir** mengantar pesanan dan berkomunikasi via chat di `OrderTrackScreen` hingga status menjadi `SELESAI`.

### 5.2 Alur Pengajuan & Approval Berjenjang (Admin Check → Owner Approval)
1. **Customer** mengajukan permintaan melalui `ContactScreen` (misal: *Pesanan dalam Jumlah Banyak* / *Kerjasama & Franchise*) atau mengajukan pembatalan/refund pesanan.
2. **Admin** melakukan pengecekan kelayakan awal (verifikasi data kontak, jadwal acara/lokasi, ketersediaan kapasitas produksi) dan menandai status `VERIFIED_BY_ADMIN` dengan catatan pemeriksaan.
3. **Super Admin (Owner)** meninjau pengajuan yang sudah lolos cek Admin dan melakukan keputusan akhir: **Approve** (`APPROVED`) atau **Reject** (`REJECTED`) beserta catatan keputusan.

---

## 6. Arsitektur Teknis Saat Ini & Target UAS

- **Framework:** React Native `0.88.0` & Expo SDK `~58.0.19` (React `19.3.0`)
- **Navigasi:** `@react-navigation/native` v7 (`createNativeStackNavigator` & `createBottomTabNavigator`) — *Catatan: proyek saat ini berada di `src/screens/` dengan `AppNavigator.js`. Jika bermigrasi atau tetap pada React Navigation v7, konfigurasi navigasi berbasis role diatur melalui conditional navigator per `user.role`.*
- **State Management:** React Context API (`src/context/AppContext.js`) mengelola `cart`, `orders`, serta pada v2.0 diperluas dengan `auth` (`currentUser`, `role`, `users`), `submissions` (pengajuan franchise/katering & approval), dan `vouchers`.
- **UI & Safe Area:** `react-native-safe-area-context`, `expo-status-bar`, dan token warna terpusat di `COLORS` (`src/data/menuData.js`).
- **Penyimpanan Lokal (Rancangan UAS):** `AsyncStorage` (via `npx expo install @react-native-async-storage/async-storage`) untuk persistensi sesi login, keranjang, riwayat pesanan, dan daftar pengajuan.

---

## 7. Referensi UI Brand Guide

Standar visual lengkap (palet warna, tipografi, komponen kartu/tombol/badge, spacing, dan aset ikonografi) didokumentasikan pada:
👉 [`docs/brand-guide.md`](docs/brand-guide.md)

Ringkasan identitas brand:
- **Brand Name:** Jungut Fresh Cendol (*Tradisi Sejak 1987 — Kesiman, Denpasar, Bali*)
- **Warna Utama:** Fresh Pandan Green (`#2fa855`), Deep Pandan (`#134a28`), Soft Mint (`#e8f5ed`)
- **Warna Aksen:** Durian Gold (`#ffd93d`), Palm Sugar Brown (`#7b4f2e`), Santan Cream (`#f7f3ee`)

---

## 8. Daftar Dokumen Modul (Spec & Tasks)

Setiap modul di bawah ini memiliki `spec.md` (spesifikasi fungsional, data model, acceptance criteria, edge cases) dan `tasks.md` (breakdown task dengan ID `[MXX-...-TXX]`, prioritas `P0`/`P1`/`P2`, dan status implementasi):

1. [`docs/modules/M01-brand-foundation/`](docs/modules/M01-brand-foundation/spec.md) — UI Brand Guide, Data Master & App Foundation
2. [`docs/modules/M02-core-auth/`](docs/modules/M02-core-auth/spec.md) — Autentikasi & Manajemen 4 Role (RBAC)
3. [`docs/modules/M03-catalog-discovery/`](docs/modules/M03-catalog-discovery/spec.md) — Beranda, Katalog Menu & Detail Produk
4. [`docs/modules/M04-cart-checkout/`](docs/modules/M04-cart-checkout/spec.md) — Keranjang, Voucher Promo, Checkout Bali & Invoice
5. [`docs/modules/M05-order-tracking/`](docs/modules/M05-order-tracking/spec.md) — Riwayat Pesanan, Live Tracking & Chat Kurir
6. [`docs/modules/M06-admin-operations/`](docs/modules/M06-admin-operations/spec.md) — Dashboard & Pengecekan Operasional (Role Admin)
7. [`docs/modules/M07-superadmin-approval/`](docs/modules/M07-superadmin-approval/spec.md) — Approval Final & Manajemen Usaha (Role Super Admin / Owner)
8. [`docs/modules/M08-profile-info/`](docs/modules/M08-profile-info/spec.md) — Profil Pengguna, Tentang Kami & Kontak/Pengajuan

---

## 9. Kriteria Keberhasilan Rilis UAS

- Seluruh 15 layar baseline UTS berjalan stabil tanpa error di Android/iOS/Web (Expo Go).
- **4 Role (`guest`, `customer`, `admin`, `super_admin`)** memiliki batas akses (*role guard*) dan alur navigasi masing-masing.
- Alur bisnis **Customer mengajukan → Admin memeriksa/memverifikasi → Super Admin (Owner) melakukan approval** dapat disimulasikan secara *end-to-end* di aplikasi.
- Seluruh layar baru untuk Admin & Super Admin mematuhi token desain pada `docs/brand-guide.md`.
- Lulus pemeriksaan `npx expo lint` / validasi sintaks dan terhubung ke GitHub Project Board berbasis SDD.


---

## Fitur Tambahan & Integrasi Terbaru (Implemented)

- **Payment Gateway DOKU Sandbox (Vercel Serverless API):**
  - Endpoint `POST /api/doku/checkout` (`api/doku/checkout.js`) dan `GET /api/doku/status/[invoiceNumber]` (`api/doku/status/[invoiceNumber].js`) ter-deploy di `https://jungutfreshcendol-doku.vercel.app`.
  - Terintegrasi dengan `CheckoutScreen.js` (non-COD) dan `OrderSuccessScreen.js` (cek status otomatis saat kembali ke aplikasi + tombol konfirmasi sandbox).
- **Sistem Poin & Membership (Loyalty Program):**
  - Perolehan poin otomatis saat pesanan berstatus `SELESAI`, tier membership (`Bronze`, `Silver`, `Gold`) di `ProfileScreen.js`, dan penukaran `100 poin = Rp 10.000` di `CartScreen.js`.
- **Analitik Performa Cabang (Owner):**
  - Kartu perbandingan omzet dan transaksi per cabang (Kesiman, Kuta/Badung, Ubud/Gianyar) di `OwnerDashboardScreen.js` lengkap dengan modal detail cabang.
- **Pre-Order & Penjadwalan Pengiriman:**
  - Pilihan **Kirim Sekarang** atau **Pre-Order** (slot cepat maupun input jadwal manual) di `CheckoutScreen.js`.
- **GPS Checkout & Peta Live Kurir:**
  - Tombol **Gunakan Lokasi Saat Ini (GPS)** (`expo-location`) di `CheckoutScreen.js` serta peta **Live GPS Kurir** (`react-native-maps`) di `OrderTrackScreen.js`.
- **Live Chat Foto Galeri & Ulasan Terverifikasi:**
  - Upload foto dari galeri (`expo-image-picker`) pada chat pelanggan–admin (`OrderTrackScreen.js` & `AdminOrdersScreen.js`), serta form ulasan di `HomeScreen.js` khusus akun yang sudah pernah berbelanja.
- **Efek Haptic & Animasi Perayaan:**
  - Feedback getar (`expo-haptics` via `src/utils/feedback.js`) dan animasi perayaan pembayaran lunas di `OrderSuccessScreen.js`.
