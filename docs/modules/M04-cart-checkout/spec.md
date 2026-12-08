# Module Spec: M04 — Cart, Voucher & Checkout Wilayah Bali

**Kode Modul:** `M04-cart-checkout`  
**Prioritas:** `P0`  
**Status Baseline:** Terimplementasi untuk alur pemesanan Customer (v1.0); Peningkatan upload bukti bayar & validasi voucher dinamis (v2.0).

---

## 1. Tujuan Modul
Mengelola keranjang belanja pelanggan, penerapan kode promo/voucher, pengisian data alamat pengiriman khusus wilayah Bali beserta ongkos kirim per zona, pemilihan metode pembayaran, hingga pembuatan nomor invoice pada layar sukses.

## 2. File Terkait
- [`src/screens/customer/CartScreen.js`](../../../src/screens/customer/CartScreen.js)
- [`src/screens/customer/CheckoutScreen.js`](../../../src/screens/customer/CheckoutScreen.js)
- [`src/screens/customer/OrderSuccessScreen.js`](../../../src/screens/customer/OrderSuccessScreen.js)
- [`src/context/AppContext.js`](../../../src/context/AppContext.js)

## 3. Spesifikasi Fungsional

### 3.1 CartScreen (`CartScreen.js`)
- Indikator progress 3 langkah (`1. Keranjang` → `2. Pengiriman` → `3. Bayar`).
- Daftar item keranjang dengan info nama, topping terpilih, catatan khusus, subtotal item, kontrol `-` / `+` (`updateCartQty`), dan tombol hapus (`removeFromCart`).
- **Empty State:** Jika `cart.length === 0`, tampilkan ajakan *"Lihat Daftar Menu"*.
- **Voucher Promo:**
  - `CENDOL10`: Diskon `10%` dari subtotal.
  - `BALI20`: Diskon `20%` dari subtotal.
- Ringkasan biaya (`Subtotal`, `Diskon Promo`, `Total Pembayaran`) dan tombol `Lanjut Checkout →` yang meneruskan `{ subtotal, discount, grandTotal }` ke `Checkout`.

### 3.2 CheckoutScreen (`CheckoutScreen.js`)
- Form Data Penerima: `Nama Lengkap`, `Nomor WhatsApp / HP`, `Alamat Pengantaran` (wajib terisi).
- **5 Pilihan Zona Pengiriman (Bali):**
  1. `Kota Denpasar (Pusat)` — Rp 5.000 (`30-45 mnt`)
  2. `Kab. Badung (Kuta, Canggu, Seminyak)` — Rp 10.000 (`45-60 mnt`)
  3. `Kab. Gianyar (Ubud, Sukawati)` — Rp 15.000 (`60-90 mnt`)
  4. `Kab. Tabanan` — Rp 18.000 (`60-90 mnt`)
  5. `Ambil di Outlet Kesiman` — Gratis (`Siap dlm 15 mnt`)
- **4 Pilihan Metode Pembayaran:**
  - `QRIS (Gopay, OVO, Dana, ShopeePay)`
  - `BCA Virtual Account`
  - `Mandiri Virtual Account`
  - `Bayar di Tempat (COD)`
- Saat tekan **"Bayar & Konfirmasi"**: buat invoice `INV-<timestamp>`, status awal `MENUNGGU_PEMBAYARAN`, panggil `addOrder(newOrder)` (otomatis mengosongkan keranjang), dan `navigation.replace('OrderSuccess', { order })`.

### 3.3 OrderSuccessScreen (`OrderSuccessScreen.js`)
- Menampilkan ikon perayaan `🎉`, Nomor Invoice, detail penerima, kontak, alamat, zona kirim, metode pembayaran, dan total pembayaran.
- Tombol **"Lacak Status Pengiriman 🛵"** (`OrderTrack`) dan **"Kembali ke Beranda"** (`MainApp`).

## 4. Edge Cases & Ekstensi v2.0
- Penanganan item duplikat di keranjang bila produk sama dipilih dengan topping berbeda (perlu key unik `id + selectedTopping + note` di `AppContext.js`).
- Voucher dinamis yang dikelola/di-approve oleh Super Admin (`M07`).
- Pembatasan role `Guest` sebelum melanjutkan ke `Checkout`.
