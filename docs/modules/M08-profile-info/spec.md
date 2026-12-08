# Module Spec: M08 — Profil Pengguna, Tentang Kami & Kontak / Pengajuan

**Kode Modul:** `M08-profile-info`  
**Prioritas:** `P1`  
**Status Baseline:** Seluruh 3 layar sudah terimplementasi (v1.0); Integrasi Edit Profil dan pengiriman Form Kontak ke sistem pengajuan berjenjang (v2.0).

---

## 1. Tujuan Modul
Mengelola halaman profil dan preferensi akun pengguna, menampilkan profil usaha & tim Jungut Fresh Cendol (*About*), serta menyediakan informasi lokasi outlet Kesiman dan formulir kontak yang juga berfungsi sebagai pintu masuk pengajuan katering/franchise (*Contact*).

## 2. File Terkait
- [`src/screens/customer/ProfileScreen.js`](../../../src/screens/customer/ProfileScreen.js)
- [`src/screens/customer/AboutScreen.js`](../../../src/screens/customer/AboutScreen.js)
- [`src/screens/customer/ContactScreen.js`](../../../src/screens/customer/ContactScreen.js)
- [`src/context/AppContext.js`](../../../src/context/AppContext.js)

## 3. Spesifikasi Fungsional

### 3.1 ProfileScreen (`ProfileScreen.js`)
- Header profil: avatar, nama (`Gus Ryan` / dinamis dari `currentUser` di v2.0), email (`ryanico06@gmail.com`), dan badge peran/keanggotaan (`⭐ Pelanggan Setia Jungut`).
- Statistik 3 kolom: `Pesanan Selesai`, `Kupon Promo`, `Ulasan Aktif`.
- Menu *Akun & Preferensi*: `Edit Profil Saya`, `Daftar Alamat Pengantaran`, `Riwayat & Lacak Pesanan` (`Orders`).
- Menu *Bantuan & Informasi*: `Pusat Bantuan & Kontak` (`Contact`), `Tentang Jungut Fresh Cendol` (`About`), `Kebijakan Privasi`.
- Tombol `Keluar dari Akun` dengan dialog konfirmasi menuju `Login` + teks versi aplikasi (`Aplikasi Versi 1.0.0`).
- **Ekstensi v2.0:** Form Edit Profil & Daftar Alamat tersimpan di `AppContext`, serta bagian **"Status Pengajuan Saya"** untuk melihat progres pengajuan yang dicek Admin & disetujui Owner.

### 3.2 AboutScreen (`AboutScreen.js`)
- Hero *"🌿 Cerita Kami — Jungut Fresh Cendol (Resep Warisan Nusantara Sejak 1987)"*.
- Komitmen Mutu & Kualitas (100% Bahan Alami, Santan Kelapa Murni, Gula Jawa Asli).
- 8 Bahan Pilihan dalam format chips (`Tepung Beras Organik`, `Daun Pandan Segar`, `Santan Kelapa Murni`, `Gula Jawa Asli`, `Es Kristal Higienis`, `Ketan Hitam Pulen`, `Durian Lokal Bali`, `Nangka Matang Harum`).
- Tim di Balik Layar (`Sintya Dewi`, `Ni Kadek Suniari`, `Ayu Novi`, `Gus Ryan`).

### 3.3 ContactScreen (`ContactScreen.js`)
- Info Lokasi Outlet (`Jl. Turi No. 21, Kesiman, Denpasar Timur, Bali`) & WhatsApp (`+62 858-7582-4679`).
- Jam Operasional Outlet (Senin-Jumat `07.00-20.00`, Sabtu `07.00-21.00`, Minggu/Libur `08.00-19.00 WITA`).
- Formulir Kirim Pesan Langsung: input `Nama`, `Email`, pemilihan topik (`Pertanyaan Umum`, `Pesanan dalam Jumlah Banyak`, `Kerjasama / Franchise`, `Kritik & Saran`), dan `Isi Pesan`.
- **Ekstensi v2.0:** Saat topik yang dipilih adalah `Pesanan dalam Jumlah Banyak` atau `Kerjasama / Franchise`, pengiriman form otomatis membuat record baru pada `AppContext.submissions` dengan status `PENDING_ADMIN_CHECK` agar dapat diperiksa oleh Admin (`M06`) dan di-approve oleh Owner (`M07`).

## 4. Acceptance Criteria
- [x] `ProfileScreen`, `AboutScreen`, dan `ContactScreen` dapat diakses dan tampil konsisten sesuai Brand Guide.
- [x] Konfirmasi Logout mengembalikan user ke `LoginScreen`.
- [ ] Data profil & statistik pada `ProfileScreen` terhubung dinamis ke `currentUser` dan `orders` di `AppContext`.
- [ ] Form `ContactScreen` menyimpan pengajuan katering/franchise ke `submissions` agar diproses oleh Admin & Super Admin.
