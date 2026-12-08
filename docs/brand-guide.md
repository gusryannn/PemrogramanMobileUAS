# UI Brand Guide — Jungut Fresh Cendol

Dokumen ini menjadi panduan desain antarmuka (*Design System & Brand Identity*) resmi untuk aplikasi mobile **Jungut Fresh Cendol** agar seluruh layar (Customer, Guest, Admin, dan Super Admin) memiliki tampilan yang konsisten, segar, dan mencerminkan identitas minuman tradisional Bali.

---

## 1. Identitas Brand

- **Nama Brand:** Jungut Fresh Cendol
- **Tagline:** *"🌿 Dibuat Segar Setiap Hari — Tanpa Pengawet, Tanpa Kompromi"*
- **Sub-tagline:** *"Tradisi Sejak 1987"*
- **Lokasi Asal:** Jl. Turi No. 21, Kesiman, Denpasar Timur, Bali 80235
- **Karakter Visual:** Segar (daun pandan & suji), hangat/tradisional (gula aren & santan), bersih, ramah di genggaman mobile.

---

## 2. Palet Warna (Color Tokens)

Seluruh token warna utama bersumber dari `COLORS` pada [`src/data/menuData.js`](../src/data/menuData.js) ditambah warna semantik yang digunakan pada badge status di [`src/screens/customer/OrderHistoryScreen.js`](../src/screens/customer/OrderHistoryScreen.js) dan [`src/screens/customer/ProfileScreen.js`](../src/screens/customer/ProfileScreen.js).

### 2.1 Brand & Surface Colors

| Token | Hex | Kegunaan |
|-------|-----|----------|
| `COLORS.primary` | `#2fa855` | Warna tombol aksi utama (CTA), tab aktif, badge kategori, harga utama |
| `COLORS.primaryDark` | `#134a28` | Background Splash Screen, Hero Beranda, Rating Box, Header Title, StatusBar |
| `COLORS.primaryLight` | `#e8f5ed` | Background chip terpilih, stat card, avatar, tombol sekunder soft |
| `COLORS.accent` | `#ffd93d` | Badge **"★ Populer"**, highlight indikator langkah tracking aktif |
| `COLORS.brown` | `#7b4f2e` | Aksen warna gula aren / elemen tradisional sekunder |
| `COLORS.cream` | `#f7f3ee` | Background utama halaman autentikasi, Beranda, Menu, dan OrderSuccess |
| `COLORS.white` | `#ffffff` | Surface kartu (`card`), modal, input container, header bar, bottom bar |

### 2.2 Neutral & Text Colors

| Token | Hex | Kegunaan |
|-------|-----|----------|
| `COLORS.text` | `#111827` | Judul section, nama produk, label form, teks utama |
| `COLORS.textSecondary` | `#4b5563` | Deskripsi produk, komentar ulasan, alamat tujuan |
| `COLORS.gray` | `#6b7280` | Teks pendukung, subtitle, timestamp, ikon non-aktif |
| `COLORS.grayLight` | `#f3f4f6` | Background `TextInput`, card tidak aktif, border divider ringan |
| `COLORS.grayBorder` | `#e5e7eb` | Border input, garis pemisah (`divider`), border tab/card |
| Placeholder Text | `#9CA3AF` | Teks placeholder pada seluruh input form |

### 2.3 Semantic & Status Badge Colors

| Status / Konteks | Background | Teks / Border | Kegunaan |
|------------------|------------|---------------|----------|
| **Error / Alert / Badge Cart** | `#FEE2E2` | `#e53935` / `#DC2626` | Badge keranjang, tombol Logout, status `REJECTED` / ditolak |
| **Success / Done / Diskon** | `#D1FAE5` | `#059669` | Status `SELESAI`, `APPROVED`, step checklist selesai, potongan diskon |
| **Warning / Menunggu** | `#FEF3C7` | `#D97706` | Status `MENUNGGU_PEMBAYARAN`, menunggu pengecekan Admin (`PENDING_CHECK`) |
| **Info / Sedang Dikirim / Review** | `#DBEAFE` | `#1D4ED8` | Status `SEDANG_DIKIRIM`, `VERIFIED_BY_ADMIN` (menunggu approval Owner) |
| **Highlight Mint on Dark** | `rgba(255,255,255,0.15)` | `#a7f3c1` / `#A7F3D0` | Badge *"Tradisi Sejak 1987"* dan sub-brand di atas background `primaryDark` |

---

## 3. Tipografi (Typography Scale)

Menggunakan font sistem native platform (`System` / San Francisco di iOS, Roboto di Android) dengan hierarki ketebalan yang tegas:

| Gaya | Ukuran (`fontSize`) | Ketebalan (`fontWeight`) | Warna Default | Penggunaan |
|------|---------------------|--------------------------|---------------|------------|
| **Display Brand** | `42px` | `800` | `#ffffff` | Nama brand di Splash Screen |
| **Hero Title** | `26px–30px` | `800` | `#ffffff` / `primaryDark` | Judul hero Beranda, Login, Register |
| **Screen / Section Title** | `18px–22px` | `800` | `COLORS.text` | Judul bagian Beranda, Detail Produk |
| **Card Header** | `15px–16px` | `800` | `COLORS.text` | Judul kartu form, ringkasan biaya |
| **Body / Input** | `14px–15px` | `400–600` | `COLORS.text` / `textSecondary` | Deskripsi produk, input teks |
| **Button Label** | `14px–16px` | `700` | `#ffffff` / `primary` | Label tombol aksi |
| **Caption / Badge** | `10px–12px` | `600–800` | `COLORS.gray` / semantic | Label tab bar, kategori, status badge |

---

## 4. Layout, Spacing & Elevation

- **Padding Halaman Standar:** `16px` (`customer` screens) dan `24px` (`auth` & `OrderSuccess` screens).
- **Border Radius:**
  - Kartu utama & container: `14px–20px`
  - Tombol CTA & input field: `10px–12px`
  - Pill filter & badge status: `6px–20px` (atau `height / 2`)
  - Avatar / circle indicator: `50%` (`width / 2`)
- **Shadow / Elevation Kartu:**
  ```js
  elevation: 2, // (atau 3 untuk auth card / invoice)
  shadowColor: '#000',
  shadowOpacity: 0.06 - 0.08,
  shadowOffset: { width: 0, height: 2 },
  shadowRadius: 6 - 8,
  ```
- **Bottom Safe Area & Floating Bar:** Memanfaatkan `useSafeAreaInsets()` pada `MainTabNavigator` (`barHeight = 56 + bottomInset`), serta `paddingBottom: 110` pada `ScrollView` yang memiliki sticky bottom bar (`ProductDetail`, `Cart`, `Checkout`) atau berada di bawah tab bar.

---

## 5. Spesifikasi Komponen UI Standar

### 5.1 Tombol (Buttons)
1. **Primary CTA:** Background `COLORS.primary` (`#2fa855`), radius `12`, `paddingVertical: 14`, teks putih `fontWeight: '700'`.
2. **Secondary Outline:** Border `1.5px` `COLORS.primary`, background transparan/putih, teks `COLORS.primary`.
3. **Destructive / Logout:** Background `#FEE2E2`, border `1px` `#FCA5A5`, teks `#DC2626`.

### 5.2 Kartu (Cards)
- Background `#ffffff`, padding `14px–24px`, radius `14px–20px`, sudut rapi dengan `overflow: 'hidden'` jika memuat gambar.

### 5.3 Input Form
- Background `COLORS.grayLight` (`#f3f4f6`), border `1px` `COLORS.grayBorder` (`#e5e7eb`), radius `10`, `paddingHorizontal: 14`, `paddingVertical: 12`, label `13px` bold di atas input.

### 5.4 Role-Based Visual Indicators (Standar UAS v2.0)
- **Guest Banner:** Banner halus warna `#FEF3C7` dengan teks ajakan *"Mode Tamu — Masuk untuk checkout & lacak pesanan"*.
- **Admin Header Accent:** Menggunakan `COLORS.primaryDark` (`#134a28`) dengan badge peran `ADMIN OPERASIONAL`.
- **Super Admin / Owner Header Accent:** Menggunakan `COLORS.brown` (`#7b4f2e`) atau `COLORS.primaryDark` dengan badge emas `COLORS.accent` (`#ffd93d`) bertuliskan `OWNER / SUPER ADMIN`.

---

## 6. Ikonografi & Emoji Language

Pada versi v1.0, aplikasi menggunakan emoji ekspresif agar ringan dan lintas platform tanpa ketergantungan aset eksternal berat:
- Brand: `🍃`, `🌿`, `🍵`
- Navigasi Tab: `🏠` (Beranda), `📋` (Menu), `🛒` (Keranjang), `📦` (Pesanan), `👤` (Profil)
- Operasional & Transaksi: `⭐`, `💳`, `🛵`, `📍`, `💬`, `🔑`, `✅`, `⏰`
- Role Admin & Owner (v2.0): `🛡️` (Verifikasi Admin), `👑` (Approval Owner), `📊` (Laporan)

*(Pengembangan selanjutnya dapat memigrasi ikon navigasi ke `@expo/vector-icons` dengan tetap mempertahankan palet warna di atas).*
