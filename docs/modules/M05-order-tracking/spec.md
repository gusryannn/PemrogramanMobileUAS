# Module Spec: M05 — Order History & Live Delivery Tracking

**Kode Modul:** `M05-order-tracking`  
**Prioritas:** `P0`  
**Status Baseline:** Terimplementasi untuk tampilan Customer (v1.0); Sinkronisasi status real-time dengan Admin/Kurir siap dikembangkan (v2.0).

---

## 1. Tujuan Modul
Memberikan visibilitas penuh kepada pelanggan mengenai daftar riwayat transaksi, pencarian nomor invoice, filter status pesanan, pelacakan progres 5 tahap pengiriman, serta komunikasi chat dengan kurir.

## 2. File Terkait
- [`src/screens/customer/OrderHistoryScreen.js`](../../../src/screens/customer/OrderHistoryScreen.js)
- [`src/screens/customer/OrderTrackScreen.js`](../../../src/screens/customer/OrderTrackScreen.js)
- [`src/context/AppContext.js`](../../../src/context/AppContext.js)

## 3. Spesifikasi Fungsional

### 3.1 OrderHistoryScreen (`OrderHistoryScreen.js`)
- Pencarian berdasarkan nomor invoice (`INV-...`).
- 3 Tab Filter: `Semua`, `Berlangsung` (`status !== 'SELESAI'`), dan `Selesai` (`status === 'SELESAI'`).
- Badge status berkode warna:
  - `MENUNGGU_PEMBAYARAN` (`#FEF3C7` / `#D97706`) — *"Menunggu Bayar"*
  - `SEDANG_DIKIRIM` (`#DBEAFE` / `#1D4ED8`) — *"Sedang Dikirim 🛵"*
  - `SELESAI` (`#D1FAE5` / `#059669`) — *"Selesai ✓"*
  - *(Ekstensi v2.0: `PEMBAYARAN_DIKONFIRMASI` / `DIPROSES` & `DITOLAK` / `DIBATALKAN`)*
- Setiap kartu pesanan menampilkan ID invoice, tanggal, daftar item (`qty x name`), total tagihan, dan tombol `Lacak Pesanan →`.

### 3.2 OrderTrackScreen (`OrderTrackScreen.js`)
- Kartu Header: Nomor Invoice, tanggal pesanan, dan badge `Live Tracking`.
- Kartu Kurir: Profil kurir (*Gus Ryan*, `Honda Scoopy • DK 4521 AB`, status perjalanan) + tombol `💬 Chat`.
- **Timeline 5 Tahap:**
  1. `Menunggu Pembayaran` (`⏰`)
  2. `Pembayaran Dikonfirmasi` (`🍵`)
  3. `Sedang Dikirim` (`🛵`)
  4. `Pesanan Telah Tiba` (`📍`)
  5. `Pesanan Selesai` (`✅`)
- Kartu Alamat Pengantaran (`customerName`, `address`, `zone`).
- **Modal Chat Kurir:** Riwayat percakapan user ↔ kurir dengan input kirim pesan dan balasan simulasi otomatis (`1500ms`).

## 4. Ekstensi v2.0 (Porting Web UX `Order.php`, `Chat.php` & `order_history.php`)
- **Guest Guard (`order_history.php`):** Jika `role === 'guest'`, tampilkan kartu *"Silakan masuk terlebih dahulu"* beserta tombol `Masuk / Daftar` sebelum mengakses riwayat pesanan dan chat kurir.
- **Lacak Manual Nomor Invoice:** Input khusus lacak nomor invoice (`CENDOL-...` / `INV-...`) dengan tombol `Lacak` langsung menuju `OrderTrackScreen`.
- **Sinkronisasi 5 Status Web & Foto Bukti (`order_track.php`):**
  - Mendukung 5 status: `PENDING` (`Menunggu Pembayaran`) → `DIBAYAR` (`Pembayaran Berhasil`) → `SEDANG_DIKIRIM` (`Sedang Dikirim`) → `DIAMBIL` (`Pesanan Telah Diambil` + tampilkan foto bukti `proofPhotoUrl`) → `SELESAI` (`Selesai`).
- **Real Shared Chat & System Bubbles (`Chat.php` + `order_history.php`):**
  - Mengganti balasan simulasi `setTimeout` dengan `chatMessages` bersama per invoice di `AppContext`.
  - Mendukung bubble `customer` (kanan hijau), `kurir` (kiri putih), dan `system` (tengah pill kuning emas otomatis saat status pesanan berubah), serta lampiran gambar di chat.
- Tombol **"Ajukan Pembatalan / Kendala"** pada pesanan yang belum selesai untuk masuk ke antrean pengecekan Admin (`M06`) dan approval Owner (`M07`).
