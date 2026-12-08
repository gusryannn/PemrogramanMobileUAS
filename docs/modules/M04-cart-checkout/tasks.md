# Tasks: M04 — Cart, Voucher & Checkout Wilayah Bali

**PIC Modul:** Opi (`@ayunoviwidiarti`)

| Task ID | Judul Task | Prioritas | Status | Target File / Artifact |
|---------|------------|-----------|--------|------------------------|
| `[M04-cart-T01]` | Implementasi `CartScreen` (daftar item, kontrol qty, voucher `CENDOL10`/`BALI20`, & ringkasan) | `P0` | `Done` | `src/screens/customer/CartScreen.js` |
| `[M04-checkout-T01]` | Implementasi `CheckoutScreen` (form penerima, 5 zona kirim Bali, 4 metode bayar, kalkulasi ongkir) | `P0` | `Done` | `src/screens/customer/CheckoutScreen.js` |
| `[M04-checkout-T02]` | Implementasi `OrderSuccessScreen` dengan detail invoice dan tombol lacak pesanan | `P0` | `Done` | `src/screens/customer/OrderSuccessScreen.js` |
| `[M04-cart-T02]` | Perbaiki kunci keunikan item cart berdasarkan kombinasi `product.id + selectedTopping + note` | `P1` | `Ready` | `src/context/AppContext.js`, `CartScreen.js` |
| `[M04-checkout-T03]` | Integrasi daftar voucher aktif dari state `vouchers` yang disetujui Super Admin | `P2` | `In Review` | `src/screens/customer/CartScreen.js`, `AppContext.js` |
