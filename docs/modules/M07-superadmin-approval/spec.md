# Module Spec: M07 — Super Admin / Owner Approval & Manajemen Usaha

**Kode Modul:** `M07-superadmin-approval`  
**Prioritas:** `P0` (Pengembangan UAS)  
**Role Terkait:** `super_admin` (Owner / Pendiri Usaha — `Sintya Dewi`)  
**Status:** Draft / Backlog untuk implementasi UAS v2.0

---

## 1. Tujuan Modul
Menyediakan antarmuka khusus bagi **Super Admin (Owner / Pemimpin Usaha)** untuk melakukan **approval final** terhadap pengajuan yang telah diperiksa oleh Admin (pengajuan franchise/kemitraan, pesanan katering jumlah besar, refund/pembatalan, serta aktivasi voucher promo), mengelola akun pengguna & staff Admin/Kurir, serta memantau ringkasan omzet penjualan.

## 2. Target File (Rancangan Baru v2.0)
- `src/screens/superadmin/OwnerDashboardScreen.js`
- `src/screens/superadmin/OwnerApprovalScreen.js`
- `src/screens/superadmin/OwnerUsersVoucherScreen.js`
- `src/navigation/AppNavigator.js` (`SuperAdminTabNavigator`)

## 3. Spesifikasi Fungsional

### 3.1 Dashboard Owner / Super Admin (`OwnerDashboardScreen.js`)
- Header dengan aksen `COLORS.brown` / `COLORS.primaryDark` dan badge `COLORS.accent` bertuliskan `OWNER / SUPER ADMIN`.
- Metrik KPI Bisnis:
  - Total Omzet dari pesanan berstatus `SELESAI` (+ pesanan terverifikasi).
  - Total Transaksi Berhasil & Rata-rata Nilai Pesanan.
  - Jumlah Pengajuan Menunggu Approval Final Owner (`status === 'VERIFIED_BY_ADMIN'`).
- Grafik/ringkasan menu terlaris dan distribusi zona pengiriman Bali.

### 3.2 Approval Final Berjenjang (`OwnerApprovalScreen.js`)
- Menampilkan antrean pengajuan dengan filter: `Menunggu Approval` (`VERIFIED_BY_ADMIN`), `Disetujui` (`APPROVED`), `Ditolak` (`REJECTED`), serta `Belum Dicek Admin` (*read-only*).
- Detail Kartu Pengajuan menampilkan:
  - Jenis pengajuan (*Franchise / Kemitraan*, *Pesanan Jumlah Banyak*, *Refund Pesanan*), data pemohon, estimasi nilai.
  - **Hasil Pengecekan Admin:** nama pemeriksa + `adminNotes` + timestamp verifikasi.
- Aksi Super Admin (Owner):
  - **Setujui (`Approve`):** Mengubah status menjadi `APPROVED`, mencatat `ownerNotes` & `approvedAt`.
  - **Tolak (`Reject`):** Wajib mengisi alasan penolakan (`ownerNotes`), mengubah status menjadi `REJECTED`.

### 3.3 Manajemen Role User & Voucher Promo (`OwnerUsersVoucherScreen.js`)
- Daftar pengguna terdaftar (`Customer`, `Admin`, `Super Admin`) dengan kemampuan aktivasi/non-aktivasi atau ubah role user (`customer` ↔ `admin`).
- Pengelolaan & approval kode voucher promo (misal `CENDOL10`, `BALI20`, atau pembuatan kode promo baru beserta persentase diskon dan status aktif/non-aktif).

## 4. Acceptance Criteria
- [ ] Super Admin hanya bisa mengeksekusi tombol Approve/Reject final pada item yang sudah melalui verifikasi Admin (`VERIFIED_BY_ADMIN`), atau melihat alasan bila masih di antrean Admin.
- [ ] Keputusan `APPROVED` / `REJECTED` oleh Owner langsung terlihat pada status riwayat pengajuan milik Customer (`M08`).
- [ ] Voucher baru yang disetujui Owner langsung dapat digunakan di `CartScreen` (`M04`).
- [ ] Total omzet pada Dashboard Owner dihitung akurat dari state `orders` di `AppContext`.
