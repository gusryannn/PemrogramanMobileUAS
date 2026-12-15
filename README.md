# UAS Pemrograman Mobile - Jungut Fresh Cendol

Aplikasi pemesanan cendol tradisional khas Bali berbasis React Native dan Expo. Proyek ini merupakan konversi dan pengembangan antarmuka (UI) dari aplikasi web Jungut Fresh Cendol yang telah dibuat sebelumnya pada mata kuliah Pemrograman Web, serta dilengkapi dokumentasi **Spec-Driven Development (SDD)** untuk pengembangan tahap UAS multi-role.

## Dokumentasi Spec-Driven Development (SDD)

- **PRD Utama:** [`prd.md`](prd.md)
- **UI Brand Guide:** [`docs/brand-guide.md`](docs/brand-guide.md)
- **SOP & Pembagian Modul Tim:** [`docs/SOP.md`](docs/SOP.md) (`@gusryannn`, `@ayunoviwidiarti`, `@sintya23`)
- **Daftar Modul (`spec.md` & `tasks.md`):**
  - [`M01-brand-foundation`](docs/modules/M01-brand-foundation/spec.md) — Brand Guide, Data Master & App Foundation ([Tasks](docs/modules/M01-brand-foundation/tasks.md))
  - [`M02-core-auth`](docs/modules/M02-core-auth/spec.md) — Autentikasi & Manajemen 4 Role / RBAC ([Tasks](docs/modules/M02-core-auth/tasks.md))
  - [`M03-catalog-discovery`](docs/modules/M03-catalog-discovery/spec.md) — Beranda, Katalog Menu & Detail Produk ([Tasks](docs/modules/M03-catalog-discovery/tasks.md))
  - [`M04-cart-checkout`](docs/modules/M04-cart-checkout/spec.md) — Keranjang, Voucher, Checkout Bali & Invoice ([Tasks](docs/modules/M04-cart-checkout/tasks.md))
  - [`M05-order-tracking`](docs/modules/M05-order-tracking/spec.md) — Riwayat Pesanan, Lacak Pengiriman & Chat Kurir ([Tasks](docs/modules/M05-order-tracking/tasks.md))
  - [`M06-admin-operations`](docs/modules/M06-admin-operations/spec.md) — Operasional & Pengecekan oleh Admin ([Tasks](docs/modules/M06-admin-operations/tasks.md))
  - [`M07-superadmin-approval`](docs/modules/M07-superadmin-approval/spec.md) — Approval Final & Manajemen Usaha oleh Super Admin / Owner ([Tasks](docs/modules/M07-superadmin-approval/tasks.md))
  - [`M08-profile-info`](docs/modules/M08-profile-info/spec.md) — Profil Pengguna, Tentang Kami & Kontak/Pengajuan ([Tasks](docs/modules/M08-profile-info/tasks.md))

## Fitur dan Halaman Aplikasi

Aplikasi memiliki total 15 layar yang terbagi ke dalam alur navigasi Stack dan Bottom Tab:

### 1. Autentikasi
- **Splash Screen (`SplashScreen.js`)**: Layar pembuka logo brand dan transisi otomatis ke login.
- **Login (`LoginScreen.js`)**: Form login, opsi masuk sebagai tamu, dan link ke registrasi/lupa password.
- **Register (`RegisterScreen.js`)**: Form pendaftaran akun baru (nama, email, no hp, password).
- **Lupa Password (`ForgotPasswordScreen.js`)**: Form reset/pemulihan kata sandi via email.

### 2. Menu Utama (Bottom Tab)
- **Beranda (`HomeScreen.js`)**: Banner promo, ringkasan produk unggulan, panduan pesan, dan ulasan.
- **Menu (`MenuScreen.js`)**: Katalog menu dengan pencarian dan filter kategori (Cendol, Minuman, Topping).
- **Keranjang (`CartScreen.js`)**: Daftar pesanan, penyesuaian jumlah item, input voucher promo, dan rincian harga.
- **Riwayat (`OrderHistoryScreen.js`)**: Daftar status pesanan (aktif/selesai) beserta nomor invoice.
- **Profil (`ProfileScreen.js`)**: Info akun pengguna, riwayat akun, dan tombol logout.

### 3. Detail & Transaksi (Stack)
- **Detail Produk (`ProductDetailScreen.js`)**: Deskripsi menu, pilihan varian/topping, dan catatan pesanan.
- **Checkout (`CheckoutScreen.js`)**: Input alamat pengiriman wilayah Bali dan pilihan metode pembayaran (QRIS, VA, COD).
- **Pesanan Berhasil (`OrderSuccessScreen.js`)**: Bukti transaksi berhasil dan invoice ID pesanan.
- **Lacak Pesanan (`OrderTrackScreen.js`)**: Status tahapan pengiriman pesanan dan fitur kontak kurir.
- **Tentang Kami (`AboutScreen.js`)**: Informasi latar belakang dan profil usaha Jungut Fresh Cendol.
- **Kontak (`ContactScreen.js`)**: Info kontak WhatsApp, lokasi outlet Kesiman, dan form pesan.

## Teknologi yang Digunakan

- React Native & Expo (SDK 58)
- React Navigation (Native Stack & Bottom Tabs)
- Context API (State Management Keranjang & Pesanan)

## Cara Menjalankan

1. Pastikan dependencies sudah terinstall:
   ```bash
   npm install
   ```
2. Jalankan development server:
   ```bash
   npx expo start
   ```
3. Tekan **`a`** di terminal untuk membuka di Android Emulator, atau scan QR code menggunakan aplikasi **Expo Go** di HP.


---

## Fitur Tambahan & Integrasi Terbaru

- **DOKU Sandbox Payment Gateway (Vercel Serverless):** `api/doku/checkout.js` & `api/doku/status/[invoiceNumber].js` (`https://jungutfreshcendol-doku.vercel.app`).
- **Sistem Poin & Membership:** Poin otomatis saat pesanan `SELESAI`, tier membership di `ProfileScreen`, dan tukar 100 poin (`-Rp 10.000`) di `CartScreen`.
- **Analitik & Detail Cabang (Owner):** Performa per cabang + modal detail cabang di `OwnerDashboardScreen`.
- **Pre-Order & Jadwal Pengiriman:** Pilihan **Kirim Sekarang** atau **Pre-Order** (slot cepat & input manual) di `CheckoutScreen`.
- **GPS & Peta Kurir:** Tombol GPS alamat di `CheckoutScreen` (`expo-location`) dan peta simulasi kurir di `OrderTrackScreen` (`react-native-maps`).
- **Live Chat Galeri & Ulasan Terverifikasi:** Kirim foto galeri (`expo-image-picker`) di chat pelanggan–admin, serta form ulasan khusus akun yang sudah berbelanja.
- **Haptic & Animasi Perayaan:** Feedback `expo-haptics` dan animasi pembayaran lunas di `OrderSuccessScreen`.
