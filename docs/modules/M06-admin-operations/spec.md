# Module Spec: M06 — Admin Operations (Pengecekan Pesanan, Stok & Pengajuan)

**Kode Modul:** `M06-admin-operations`  
**Prioritas:** `P0` (Pengembangan UAS)  
**Role Terkait:** `admin` (Manajer Operasional & Kurir — misal `Ni Kadek Suniari`, `Gus Ryan`)  
**Status:** Draft / Ready untuk implementasi UAS v2.0

---

## 1. Tujuan Modul
Menyediakan antarmuka khusus untuk role **Admin** dalam melakukan pengecekan pesanan masuk, verifikasi pembayaran, pembaruan status pengiriman kurir, pengelolaan stok/ketersediaan menu, serta pemeriksaan awal (*initial check*) terhadap pengajuan pelanggan (pesanan jumlah besar/katering, kemitraan/franchise, atau pengajuan pembatalan) sebelum diteruskan ke Super Admin (Owner) untuk approval final.

## 2. Target File (Rancangan Baru v2.0)
- `src/screens/admin/AdminDashboardScreen.js`
- `src/screens/admin/AdminOrdersScreen.js`
- `src/screens/admin/AdminMenuManageScreen.js`
- `src/screens/admin/AdminSubmissionsScreen.js`
- `src/navigation/AppNavigator.js` (`AdminTabNavigator`)

## 3. Spesifikasi Fungsional

### 3.1 Dashboard Operasional Admin (`AdminDashboardScreen.js`)
- Header dengan warna identitas `COLORS.primaryDark` dan badge `ADMIN OPERASIONAL` sesuai UI Brand Guide.
- Ringkasan jumlah pesanan hari ini berdasarkan status (`Menunggu Cek`, `Diproses`, `Sedang Dikirim`, `Selesai`).
- Daftar pintasan cepat (*Quick Actions*) menuju verifikasi pesanan terbaru dan pengecekan pengajuan yang belum diperiksa.

### 3.2 Pengecekan Pesanan & Pengantaran (`AdminOrdersScreen.js`)
- Daftar seluruh pesanan dari `AppContext.orders` dengan filter tab: `Perlu Dicek`, `Diproses/Dikirim`, `Selesai`.
- Aksi Admin pada setiap pesanan:
  - **Cek & Konfirmasi Pembayaran:** Mengubah `MENUNGGU_PEMBAYARAN` → `PEMBAYARAN_DIKONFIRMASI` (*step 2*).
  - **Kirim via Kurir:** Mengubah status → `SEDANG_DIKIRIM` (*step 3*).
  - **Konfirmasi Tiba / Selesai:** Mengubah status → `PESANAN_TIBA` (*step 4*) → `SELESAI` (*step 5*).
- Akses ke modal chat kurir untuk membalas pesan pelanggan secara langsung.

### 3.3 Pengecekan Pengajuan Customer (`AdminSubmissionsScreen.js`)
- Menampung pengajuan yang dikirim Customer melalui `ContactScreen` (topik *Pesanan dalam Jumlah Banyak* / *Kerjasama & Franchise*) atau pengajuan pembatalan/refund dari `OrderTrackScreen`.
- Alur pemeriksaan Admin:
  1. Admin memeriksa kelengkapan data pemohon (nama, kontak, jumlah cup, zona Bali, tanggal acara/lokasi usaha).
  2. Admin mengisi catatan pengecekan (`adminNotes`) dan memilih:
     - **Teruskan ke Owner (`VERIFIED_BY_ADMIN`):** Memenuhi syarat kapasitas dapur/operasional, siap di-approve oleh Super Admin.
     - **Minta Revisi / Tolak Awal (`RETURNED_BY_ADMIN`):** Data belum lengkap atau di luar area layanan.

### 3.4 Manajemen Katalog & Ketersediaan Menu (`AdminMenuManageScreen.js`)
- Toggle status `available` (*Tersedia* / *Habis*) pada tiap item `MENU_DATA`.
- Form tambah/edit harga atau deskripsi produk dasar.

## 4. Acceptance Criteria
- [ ] Hanya user dengan `role === 'admin'` (atau `super_admin` dalam mode preview) yang dapat mengakses layar Admin.
- [ ] Perubahan status pesanan oleh Admin langsung tercermin pada `OrderHistoryScreen` dan `OrderTrackScreen` milik Customer.
- [ ] Pengajuan yang sudah ditandai `VERIFIED_BY_ADMIN` otomatis muncul di daftar tunggu approval milik Super Admin (`M07`).
- [ ] Seluruh komponen mengikuti `docs/brand-guide.md`.
