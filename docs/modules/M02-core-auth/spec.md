# Module Spec: M02 — Core Auth & Role-Based Access Control (4 Role)

**Kode Modul:** `M02-core-auth`  
**Prioritas:** `P0`  
**Status Baseline:** Layar Auth UI sudah ada (v1.0); Role Switching & RBAC 4 Role siap dikembangkan (v2.0).

---

## 1. Tujuan Modul
Menangani siklus autentikasi pengguna (Splash, Login, Register, Lupa Password) serta menerapkan **Role-Based Access Control (RBAC)** untuk **4 role pengguna**: `guest`, `customer`, `admin`, dan `super_admin`.

## 2. File Terkait
- [`src/screens/auth/SplashScreen.js`](../../../src/screens/auth/SplashScreen.js)
- [`src/screens/auth/LoginScreen.js`](../../../src/screens/auth/LoginScreen.js)
- [`src/screens/auth/RegisterScreen.js`](../../../src/screens/auth/RegisterScreen.js)
- [`src/screens/auth/ForgotPasswordScreen.js`](../../../src/screens/auth/ForgotPasswordScreen.js)
- [`src/context/AppContext.js`](../../../src/context/AppContext.js)
- [`src/navigation/AppNavigator.js`](../../../src/navigation/AppNavigator.js)

## 3. Spesifikasi Fungsional

### 3.1 SplashScreen (`SplashScreen.js`)
- Menampilkan logo daun `🍃`, nama brand **Jungut Fresh Cendol**, tagline *"🌿 Dibuat Segar Setiap Hari"*, sub-tagline *"Tradisi Sejak 1987"*, dan footer lokasi *"Kesiman, Denpasar, Bali"*.
- Animasi `fadeAnim` (`800ms`) + `scaleAnim` (`spring`), lalu auto-redirect ke `Login` setelah `2200ms`.

### 3.2 LoginScreen (`LoginScreen.js`)
- Input Email/Username dan Password (dengan toggle show/hide password `👁️`/`🙈`).
- Validasi wajib isi sebelum submit.
- Tombol **"Masuk Sebagai Tamu"** untuk masuk dengan role `guest`.
- Tautan ke `ForgotPassword` dan `Register`.
- **Ekstensi v2.0 (4 Role Login & Demo Switcher):**
  - Autentikasi akun demo atau kredensial terdaftar untuk menentukan role (`customer`, `admin`, `super_admin`):
    - `customer`: `ryanico06@gmail.com` → masuk ke `MainApp` (Customer Tab).
    - `admin`: `admin@jungutcendol.id` (Ni Kadek Suniari / Kurir Gus Ryan) → masuk ke `AdminApp`.
    - `super_admin`: `owner@jungutcendol.id` (Sintya Dewi - Owner) → masuk ke `SuperAdminApp`.
    - `guest`: masuk ke `MainApp` dengan mode akses terbatas.

### 3.3 RegisterScreen (`RegisterScreen.js`)
- Field input: `Nama Lengkap`, `Email`, `No. HP / WhatsApp`, `Password`, `Konfirmasi Password`.
- Validasi seluruh field wajib diisi dan kecocokan `password === confirmPass`.
- **Ekstensi v2.0 (Porting Web UX `CustomerAuth.php`):**
  - Validasi format email, panjang password minimal 6 karakter, dan cek duplikasi email.
  - Registrasi otomatis mendaftarkan user dengan role `customer` ke `AppContext` dan **auto-login** langsung menuju `MainApp` (atau tujuan `redirect`) disertai pesan selamat datang.

### 3.4 ForgotPasswordScreen (`ForgotPasswordScreen.js`)
- Input `Alamat Email Terdaftar`, validasi tidak kosong, tampilkan `Alert` konfirmasi tautan reset telah dikirim, dan tombol kembali ke `Login`.

### 3.5 Role Guard (RBAC Matrix — Selaras Web `checkCustomerLogin()`)
- **Guest:** Dapat melihat `Home`, `Menu`, `ProductDetail`, `About`, `Contact`. Jika menekan tombol `Pesan`/`+1`, `Checkout`, `Ulasan`, atau tab `Orders`/`Profile`, sistem menampilkan prompt *"🔒 Silakan masuk terlebih dahulu"* dan mengarahkan ke `LoginScreen` (dengan dukungan `redirect` kembali setelah login).
- **Customer:** Akses penuh seluruh layar Customer & pengiriman pengajuan kontak/pesanan besar.
- **Admin:** Akses dashboard operasional, verifikasi pesanan/pembayaran, update tracking & chat, pengecekan pengajuan.
- **Super Admin (Owner):** Akses seluruh approval final, manajemen role/user Admin, voucher, dan laporan omzet.

## 4. Acceptance Criteria
- [x] SplashScreen tampil dengan animasi halus dan berpindah otomatis ke `Login`.
- [x] Login, Register, dan ForgotPassword terhubung dengan navigasi Stack.
- [x] Tombol *"Masuk Sebagai Tamu"* tersedia.
- [ ] Login dapat membedakan 4 role (`guest`, `customer`, `admin`, `super_admin`) dan mengarahkan ke navigator yang sesuai.
- [ ] Guest dibatasi saat mencoba melakukan Checkout atau melihat Riwayat Pesanan pribadi.
