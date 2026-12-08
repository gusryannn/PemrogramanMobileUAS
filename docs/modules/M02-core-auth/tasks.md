# Tasks: M02 — Core Auth & Role-Based Access Control (4 Role)

**PIC Modul:** Ryan (`@gusryannn`)

| Task ID | Judul Task | Prioritas | Status | Target File / Artifact |
|---------|------------|-----------|--------|------------------------|
| `[M02-core-auth-T01]` | Implementasi `SplashScreen` dengan animasi fade/scale dan auto-redirect | `P0` | `Done` | `src/screens/auth/SplashScreen.js` |
| `[M02-core-auth-T02]` | Implementasi UI `LoginScreen`, toggle password, dan tombol Masuk Tamu | `P0` | `Done` | `src/screens/auth/LoginScreen.js` |
| `[M02-core-auth-T03]` | Implementasi `RegisterScreen` dengan form & validasi konfirmasi password | `P0` | `Done` | `src/screens/auth/RegisterScreen.js` |
| `[M02-core-auth-T04]` | Implementasi `ForgotPasswordScreen` dengan validasi email & alert reset | `P0` | `Done` | `src/screens/auth/ForgotPasswordScreen.js` |
| `[M02-core-auth-T05]` | Tambah state `currentUser` & `role` (4 role: guest, customer, admin, super_admin) di `AppContext` | `P0` | `Done` | `src/context/AppContext.js`, `src/data/authData.js` |
| `[M02-core-auth-T06]` | Porting Web UX Auth (`CustomerAuth.php`): validasi email/password, auto-login setelah Register, & login 4 role | `P1` | `In Review` | `src/screens/auth/LoginScreen.js`, `RegisterScreen.js`, `src/data/authData.js` |
| `[M02-core-auth-T07]` | Porting Web UX `checkCustomerLogin()` Role Guard untuk membatasi aksi `Guest` + redirect login | `P1` | `In Review` | `src/hooks/useAuthGuard.js`, `src/screens/auth/LoginScreen.js` |
