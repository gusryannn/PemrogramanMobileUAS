# Module Spec: M03 — Catalog Discovery (Beranda, Menu & Detail Produk)

**Kode Modul:** `M03-catalog-discovery`  
**Prioritas:** `P0`  
**Status Baseline:** Terimplementasi penuh untuk Customer & Guest (v1.0); Peningkatan stok & gambar produk (v2.0).

---

## 1. Tujuan Modul
Menampilkan etalase produk Jungut Fresh Cendol melalui Beranda interaktif, halaman daftar Menu dengan pencarian dan filter kategori, serta halaman Detail Produk dengan kustomisasi topping dan catatan pesanan.

## 2. File Terkait
- [`src/screens/customer/HomeScreen.js`](../../../src/screens/customer/HomeScreen.js)
- [`src/screens/customer/MenuScreen.js`](../../../src/screens/customer/MenuScreen.js)
- [`src/screens/customer/ProductDetailScreen.js`](../../../src/screens/customer/ProductDetailScreen.js)
- [`src/data/menuData.js`](../../../src/data/menuData.js)

## 3. Spesifikasi Fungsional

### 3.1 HomeScreen (`HomeScreen.js`)
- **Hero Section:** Badge *"🌿 Tradisi Sejak 1987"*, judul *"Cendol Tradisional Paling Segar!"*, CTA *"Lihat Menu 🍵"* dan *"Cerita Kami"* (`About`).
- **Stats Grid:** 4 kartu metrik (`5.000+ Pelanggan/Bulan`, `4 Varian Menu`, `37 Tahun Berpengalaman`, `1 Outlet di Bali`).
- **Cara Pesan:** 6 langkah visual (*Pilih Menu → Tambah Keranjang → Isi Data → Bayar → Diproses → Diterima!*).
- **Menu Unggulan:** Horizontal scroll produk dengan `popular: true`, rating bintang, badge kategori, dan harga Rupiah.
- **Ulasan Pelanggan:** Box rating rata-rata `4.9` dan daftar kartu ulasan dari `REVIEWS`.
- **Promo Banner:** Banner ajakan *"🎉 Promo Spesial Hari Ini! Beli 3 cup, gratis 1 topping pilihan Anda!"* menuju `Menu`.

### 3.2 MenuScreen (`MenuScreen.js`)
- **Search Bar:** Pencarian real-time berdasarkan `item.name` (case-insensitive) disertai tombol clear (`✕`).
- **Category Filter:** 4 chip filter (`Semua`, `Cendol`, `Minuman`, `Topping`).
- **Product Grid (2 kolom):** Menampilkan jumlah hasil, badge `★ Populer`, nama, deskripsi 2 baris, harga `Rp`, dan tombol `+ Pesan` menuju `ProductDetail`.
- **Empty State:** Tampilan informatif *"Menu tidak ditemukan."* bila hasil filter kosong.

### 3.3 ProductDetailScreen (`ProductDetailScreen.js`)
- Menampilkan kategori, rating (`⭐ 4.x (120+ ulasan)`), nama produk, harga dasar, dan deskripsi lengkap.
- **Pilihan Topping Tambahan:**
  - `Tanpa Topping` (Gratis)
  - `Ketan Hitam` (`+Rp 5.000`)
  - `Nangka Segar` (`+Rp 5.000`)
  - `Extra Gula Jawa` (`+Rp 3.000`)
- **Catatan Khusus:** Input teks bebas (*Contoh: Es sedikit, santan dipisah*).
- **Sticky Bottom Bar:** Pengatur kuantitas (`-` / `+`, min 1) dan tombol `+ Keranjang (Rp totalPrice)` yang memanggil `addToCart()`.

## 4. Acceptance Criteria
- [x] Seluruh komponen HomeScreen menampilkan data dari `MENU_DATA` dan `REVIEWS`.
- [x] Filter kategori dan search di `MenuScreen` bekerja secara bersamaan secara real-time.
- [x] Harga di tombol `+ Keranjang` pada `ProductDetailScreen` otomatis bertambah sesuai harga topping × qty.
- [ ] Produk yang dinonaktifkan/habis stok oleh Admin (`available === false`) menampilkan badge *"Habis"* dan tidak dapat dimasukkan ke keranjang.
