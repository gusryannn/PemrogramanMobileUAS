# Module Spec: M01 — Brand Foundation, Data Master & App Architecture

**Kode Modul:** `M01-brand-foundation`  
**Prioritas:** `P0`  
**Status Baseline:** Terimplementasi (v1.0) + Standarisasi UI Brand Guide & Persistensi (v2.0)

---

## 1. Tujuan Modul
Menyediakan fondasi visual (UI Brand Guide & color tokens), struktur data produk dan ulasan (`menuData.js`), manajemen state global (`AppContext.js`), serta arsitektur navigasi (`AppNavigator.js`) yang menopang seluruh role pengguna (`Guest`, `Customer`, `Admin`, `Super Admin`).

## 2. File Terkait (Codebase Saat Ini)
- [`App.js`](../../../App.js)
- [`src/data/menuData.js`](../../../src/data/menuData.js)
- [`src/context/AppContext.js`](../../../src/context/AppContext.js)
- [`src/navigation/AppNavigator.js`](../../../src/navigation/AppNavigator.js)
- [`docs/brand-guide.md`](../../brand-guide.md)

## 3. Spesifikasi Fungsional

### 3.1 UI Brand Guide & Design Tokens
- Sumber token warna utama berada di `COLORS` (`#2fa855`, `#134a28`, `#e8f5ed`, `#ffd93d`, `#7b4f2e`, `#f7f3ee`, `#ffffff`, `#6b7280`, `#f3f4f6`, `#e5e7eb`, `#e53935`, `#111827`, `#4b5563`).
- Standarisasi komponen tombol, kartu, input, badge status, tipografi, dan header role mengacu pada `docs/brand-guide.md`.

### 3.2 Data Master (`menuData.js`)
- `MENU_DATA`: Array 8 produk awal pada 3 kategori (`cendol`, `minuman`, `topping`) dengan atribut: `id`, `name`, `category`, `price`, `desc`, `image`, `rating`, `popular`.
- `REVIEWS`: Array 4 ulasan pelanggan (`id`, `name`, `rating`, `comment`, `date`).
- **Ekstensi v2.0:** Menambah field `stock` / `available` (`boolean`) pada item menu serta data awal `VOUCHERS` dan `SUBMISSIONS`.

### 3.3 Manajemen State Global (`AppContext.js`)
- State v1.0 yang sudah tersedia:
  - `cart` (inisialisasi 2 item default), `orders` (inisialisasi 2 invoice dummy `INV-20261026-001` & `INV-20261020-008`).
  - Actions: `addToCart(product, qty, note, selectedTopping)`, `updateCartQty(id, delta)`, `removeFromCart(id)`, `clearCart()`, `addOrder(orderData)`.
- **Ekstensi v2.0 (Porting Web UX `Jungutfreshcendol-main`):**
  - `currentUser` (`{ id, name, email, role }`) dan state `role` (`guest` | `customer` | `admin` | `super_admin`).
  - Status pesanan 5 tahap selaras web (`Order.php`): `PENDING` (`Menunggu Pembayaran`), `DIBAYAR` (`Pembayaran Berhasil`), `SEDANG_DIKIRIM` (`Sedang Dikirim`), `DIAMBIL` (`Pesanan Telah Diambil` + `proofPhotoUrl`), `SELESAI` (`Selesai`), dengan kompatibilitas alias `MENUNGGU_PEMBAYARAN`.
  - Shared `chatMessages` per `invoiceNumber` (`senderType`: `'customer' | 'kurir' | 'system'`, `senderName`, `message`, `imageUri`, `createdAt`), action `sendChatMessage()`, serta auto-insert system message bubble ketika status pesanan diperbarui (`updateOrderStatus`).
  - Helper notifikasi pesanan (`notifications`, `unreadNotifCount`, `markNotificationsRead`) selaras `Notification.php`.
  - Aset gambar resmi produk & tim dari web tersedia di `assets/images/`.
  - `submissions` & `createSubmission`, `verifySubmissionByAdmin`, `approveSubmissionByOwner` untuk alur pengajuan berjenjang.
  - Persistensi lokal menggunakan `AsyncStorage`.

### 3.4 Arsitektur Navigasi (`AppNavigator.js`)
- `Stack.Navigator` (11 stack screens) dengan `initialRouteName="Splash"` + `MainTabNavigator` (5 bottom tabs: `Home`, `Menu`, `Cart` dengan badge `totalCartCount`, `Orders`, `Profile`).
- **Ekstensi v2.0:** Navigasi berbasis role untuk merender `AdminTabNavigator` saat role `admin` dan `SuperAdminTabNavigator` saat role `super_admin`.

## 4. Acceptance Criteria
- [x] `App.js` membungkus aplikasi dengan `SafeAreaProvider`, `AppProvider`, dan `NavigationContainer`.
- [x] `COLORS`, `MENU_DATA`, dan `REVIEWS` tersedia dan dapat diakses di seluruh screen.
- [x] `MainTabNavigator` menampilkan badge jumlah item keranjang secara dinamis dan memperhatikan `useSafeAreaInsets()`.
- [ ] `docs/brand-guide.md` terdokumentasi dan diadopsi sebagai standar komponen bersama.
- [ ] `AppContext` mendukung state multi-role, update status pesanan, dan persistensi `AsyncStorage`.
