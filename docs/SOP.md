# Standard Operating Procedure (SOP) Tim — Spec-Driven Development

Dokumen ini mengatur pembagian modul tim dan alur kerja (*workflow*) berbasis **GitHub Issues & Kanban Project Board** untuk pengembangan aplikasi **Jungut Fresh Cendol** (`PemrogramanMobileUAS`).

---

## 1. Pembagian Modul Tim (1 Orang Penanggung Jawab Modul)

| Anggota Tim | GitHub Username | Modul yang Dikerjakan | Fokus Utama |
|---|---|---|---|
| **Ryan (Gus Ryan)** | `@gusryannn` | `M01-brand-foundation`, `M02-core-auth`, `M05-order-tracking` | UI Brand Guide & komponen reusable, Autentikasi + RBAC 4 Role, Sinkronisasi Pelacakan Pesanan & Pengajuan Refund |
| **Opi (Ayu Novi)** | `@ayunoviwidiarti` | `M04-cart-checkout`, `M06-admin-operations` | Perbaikan keunikan item Cart, integrasi Voucher dinamis, serta seluruh layar **Role Admin** (Dashboard, Verifikasi Pesanan/Pembayaran, Pengecekan Pengajuan, Kelola Stok) |
| **Sintya (Sintya Dewi)** | `@sintya23` | `M03-catalog-discovery`, `M07-superadmin-approval`, `M08-profile-info` | Aset/status stok katalog, Profil & form Kontak/Pengajuan terintegrasi, serta seluruh layar **Role Super Admin / Owner** (Dashboard Omzet, Approval Final, Manajemen Role & Voucher) |

> **Catatan Kolaborasi:** Semua task baseline UTS (`#1`–`#18`) sudah berstatus `Done`. Setiap anggota bertanggung jawab menjalankan task-task lanjutan pada modul miliknya menggunakan AI agent sesuai SOP di bawah ini.

---

## 2. Alur Kerja Pengerjaan Task (SOP GitHub + AI Agent)

1. **Setup Project Board & Spec:**
   - Pastikan modul memiliki file `spec.md` dan `tasks.md` di folder `docs/modules/<kode-modul>/` yang sudah disetujui (*approved*).
2. **Issue & Card di Kolom `Ready`:**
   - Untuk setiap *spec* yang sudah *approved*, buat GitHub Issue untuk setiap task berdasarkan `tasks.md` dengan format judul `[MXX-modul-TXX] Deskripsi singkat`.
   - Masukkan card ke kolom **`Ready`** dan assign ke PIC modul (`@gusryannn`, `@ayunoviwidiarti`, atau `@sintya23`).
   - *(Modul yang spec-nya masih draft tetap berada di kolom `Backlog` sampai spec di-approve.)*
3. **Mulai Pengerjaan (`Ready` → `In Progress`):**
   - Sebelum meminta AI agent mengerjakan task, pindahkan card task dari **`Ready`** ke **`In Progress`**.
   - Buat branch baru dari `main` dengan format: `feat/mXX-tXX-deskripsi-singkat` (misal `feat/m02-core-auth-t05-rbac`).
4. **Selesai Coding & Buat PR (`In Progress` → `In Review`):**
   - Setelah AI agent selesai mengimplementasikan kode dan lulus verifikasi lokal, commit dan push ke branch task tersebut.
   - Buat **Pull Request (PR)** ke branch `main` dengan menyertakan `Closes #<nomor-issue>`.
   - Pindahkan card task di Project Board ke kolom **`In Review`**.
5. **Code Review oleh AI Reviewer:**
   - Minta AI dengan kemampuan penalaran lebih tinggi (atau reviewer berbeda/senior) untuk meninjau PR terhadap `spec.md`, `docs/brand-guide.md`, bug, dan *edge case*.
6. **Keputusan Review (`Done` atau Perbaikan):**
   - **Jika sudah OK:** Merge PR ke `main`, pastikan issue tertutup (`Closed`), dan pindahkan card ke **`Done`**.
   - **Jika belum OK:** Catat temuan review pada PR, minta AI agent memperbaiki di branch yang sama, push ulang, lalu ulangi tahap review hingga disetujui.
