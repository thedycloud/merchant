# B2B Merchant Dashboard (Whiz Merchant)

> ⚠️ **Portfolio Archive** — Proyek ini adalah hasil kerja saya selama periode **Maret–September 2022** sebagai bagian dari tim pengembangan platform e-commerce B2B. Kode ini diarsipkan sebagai bukti pengalaman historis, bukan sebagai produk aktif.

---

## Tentang Proyek

Dashboard web merchant untuk platform marketplace B2B-to-merchant. Aplikasi ini digunakan oleh seller/merchant untuk mengelola seluruh operasional toko mereka secara terpusat.

**Platform:** `b2b-wynette-api.stagingapps.net` (staging environment)

## Fitur Utama

- **Produk** — CRUD produk lengkap: tambah, edit, detail, dan list. Manajemen varian produk (ukuran, warna, dll) dan distribusi produk
- **Order** — Daftar order, detail order, update status, manajemen shipping, dan loading port
- **Order Return** — Pengelolaan retur/pengembalian barang
- **Pembayaran** — List pembayaran, manajemen rekening bank merchant
- **Wallet** — Saldo dan riwayat dompet digital merchant
- **Promosi** — Manajemen promosi, apply produk ke promosi, joined promotion
- **Laporan** — Laporan order dan top sales (export CSV/PDF)
- **Profil** — Data profil merchant dan upload dokumen verifikasi (KYC)
- **POS** — Point of Sale sederhana
- **Auth** — Login, Register + OTP, Forgot Password + OTP, Reset Password, Activate Account

## Tech Stack

| Kategori | Teknologi |
|---|---|
| Framework | Angular 2.4.6 |
| Language | TypeScript 2.1.x |
| Build Tool | Webpack 2 (manual config, bukan Angular CLI) |
| Styling | SCSS + Bootstrap |
| State | Service-based (`AppState`) |
| Rich Text | ng2-ckeditor (CKEditor) |
| i18n | Custom translate service (English / Spanish) |
| Export | angular2-csv, jspdf |
| Maps/Firebase | angularfire2 + Firebase SDK |

## Deployment

Proyek ini mendukung multi-target deployment:

- 🐳 **Docker** — `nginx:alpine` serving static `dist/`
- ☸️ **Kubernetes** — manifest di `manifest/` (deployment, ingress, pvc, secret)
- 🔥 **Firebase Hosting** — konfigurasi di `firebase.json`
- 🔺 **Netlify** — `netlify.toml`

## Menjalankan Proyek

> Proyek ini dibangun dengan toolchain dari 2017. Diperlukan penyesuaian dependency untuk berjalan di Node modern.

### Prerequisites

```bash
node >= 16 (direkomendasikan Node 18 LTS)
npm >= 8
```

### Install & Run

```bash
# Install dependencies
npm install --legacy-peer-deps

# Development server (http://localhost:3000)
npm start

# Build production
npm run build:prod
```

### Catatan Compatibility

Dependency berikut telah di-patch untuk kompatibilitas Node modern:

| Original | Pengganti | Alasan |
|---|---|---|
| `node-sass@4.x` | `sass@1.77` (dart sass) | node-sass tidak support Node 16+ |
| `tslib@latest` | `tslib@1.9.3` | Breaking change dengan TS 2.1 |
| `@types/node@latest` | `@types/node@6.14` | Type incompatibility dengan TS 2.1 |
| `sass-loader@latest` | `sass-loader@6.0.7` | Kompatibel dengan Webpack 2 + dart sass |

Build akan menghasilkan beberapa TypeScript warning (bukan error fatal) — ini normal untuk proyek Angular 2 yang dijalankan di Node modern.

## Struktur Proyek

```
src/
├── app/
│   ├── content/          # Semua fitur utama (product, order, payment, dll)
│   │   ├── dashboard/
│   │   ├── product/
│   │   ├── product-variance/
│   │   ├── product-distribute/
│   │   ├── order/
│   │   ├── orderReturn/
│   │   ├── payment/
│   │   ├── wallet/
│   │   ├── promotion/
│   │   ├── reports/
│   │   ├── profile/
│   │   └── pos/
│   ├── login/
│   ├── register/
│   ├── forgotPassword/
│   └── ...
├── services/             # HTTP client, Auth service
├── translate/            # i18n (lang-en.ts, lang-es.ts)
└── model/                # Data models
```

## Konteks Pengerjaan

Proyek ini dikerjakan sebagai bagian dari tim pada tahun 2022, fokus pada **maintenance dan pengembangan fitur** di atas codebase Angular 2 yang sudah ada. Pekerjaan mencakup:

- Pengembangan dan perbaikan modul `product`, `order`, dan `reports`
- Integrasi fitur export data (CSV dan PDF)
- Penyesuaian UI dan flow berdasarkan requirement bisnis

---

*Stack pilihan saya saat ini telah berkembang jauh — Next.js, TypeScript modern, tRPC, Supabase — namun proyek ini mencerminkan fondasi awal karir saya sebagai developer.*