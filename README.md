# 🧺 LAUNDRY KUSUMA

> **Sistem Manajemen Laundry berbasis Web** — Kelola transaksi, pelanggan, laporan, dan notifikasi WhatsApp secara otomatis dalam satu platform modern dan responsif.

---

## 📋 Project Overview

**LAUNDRY KUSUMA** adalah aplikasi manajemen laundry berbasis web yang dibangun dengan **Next.js 15** dan **PostgreSQL**. Dirancang untuk membantu pemilik usaha laundry mengelola seluruh operasional bisnis secara digital — mulai dari pencatatan order masuk, pemantauan status cucian secara real-time oleh pelanggan, manajemen harga, hingga pembuatan laporan keuangan lengkap dengan export ke PDF dan Excel.

### Masalah yang Diselesaikan

| ❌ Sebelum | ✅ Sesudah |
|---|---|
| Pencatatan order manual di buku yang rawan hilang | Pencatatan digital dengan invoice otomatis |
| Pelanggan tidak tahu status cuciannya | Halaman tracking publik tanpa perlu login |
| Pemberitahuan manual via WhatsApp pribadi | Notifikasi WA otomatis via Fonnte Gateway |
| Rekap pendapatan harian/bulanan memakan waktu | Dashboard & laporan real-time, bisa diekspor |
| Tidak ada data riwayat pelanggan | Database pelanggan terpusat dengan riwayat order |

### Target Pengguna

Pemilik/operator usaha laundry skala kecil-menengah yang ingin mendigitalisasi operasional bisnisnya.

---

## 🤝 Mitra Usaha

### Laundry Kusuma

Laundry Kusuma merupakan usaha yang bergerak di bidang jasa pencucian dan perawatan pakaian yang berlokasi di Dusun I, Makamhaji, Kecamatan Kartasura, Kabupaten Sukoharjo, Jawa Tengah. Usaha ini hadir untuk memenuhi kebutuhan masyarakat akan layanan pencucian pakaian yang praktis, khususnya bagi pelanggan yang memiliki keterbatasan waktu untuk melakukan pekerjaan mencuci secara mandiri.

Dalam menjalankan kegiatan usahanya, Laundry Kusuma menyediakan layanan pencucian pakaian dengan mengutamakan kebersihan, kerapian, dan kualitas hasil cucian. Berdasarkan informasi serta ulasan pelanggan pada Google Maps, Laundry Kusuma mendapatkan tanggapan positif terkait hasil cucian yang bersih dan wangi, pilihan aroma pewangi, pelayanan yang baik, serta proses pengerjaan yang relatif cepat. Harga layanan yang dinilai terjangkau juga menjadi salah satu aspek yang diapresiasi oleh pelanggan.

Laundry Kusuma melayani kebutuhan laundry masyarakat di sekitar wilayah Makamhaji dan Kecamatan Kartasura. Dengan lokasi usaha yang berada di lingkungan permukiman, usaha ini memiliki potensi untuk menjangkau berbagai kalangan pelanggan, mulai dari masyarakat umum, pekerja, hingga mahasiswa yang membutuhkan layanan pencucian pakaian secara praktis.

Sebagai usaha jasa yang berorientasi pada kebutuhan pelanggan, Laundry Kusuma berupaya memberikan pelayanan yang dapat membantu masyarakat dalam menjaga kebersihan dan merawat pakaian sehari-hari. Keberadaan usaha ini juga menjadi bagian dari perkembangan usaha jasa lokal yang mendukung kebutuhan rumah tangga dan aktivitas masyarakat di wilayah Kartasura dan sekitarnya.

**Informasi Usaha:**
- **Nama Usaha:** Laundry Kusuma
- **Bidang Usaha:** Jasa laundry dan perawatan pakaian
- **Alamat:** Dusun I, Makamhaji, Kecamatan Kartasura, Kabupaten Sukoharjo, Jawa Tengah 57161
- **Jam Operasional:** Setiap hari, pukul 06.00–21.00 WIB
- **Nomor Telepon:** 0812-3380-0903
- **Lokasi Google Maps:** [Lihat Laundry Kusuma](https://maps.app.goo.gl/paPqfDeFMNFrQGaZ7)

## 📸 Tampilan Aplikasi

Berikut beberapa tampilan dari aplikasi **Laundry Kusuma**.

### Login dan Dashboard

![Halaman Login](screenshots/Halaman%20login.png)

![Dashboard Admin](screenshots/Halaman%20dasboard.png)

### Manajemen Pesanan dan Pelanggan

![Daftar Pesanan Laundry](screenshots/Halaman%20yg%20sedang%20dalam%20proses%20antri-siap%20diambil%20laundry.png)

![Form Tambah Pesanan](screenshots/Menambahkan%20pesanan%20custumer.png)

![Data Pelanggan](screenshots/Halaman%20pelanggan%20laundry.png)

### Tarif dan Jenis Barang

![Tarif dan Paket Laundry](screenshots/Halaman%20harga%20tarif%20atau%20paket%20laundry.png)

![Jenis Barang Laundry](screenshots/Halaman%20item%20yg%20bisa%20dilaundry%20disini.png)

![Tambah Jenis Barang](screenshots/Menmanbahkan%20item%20yg%20bisa%20di%20laundry%20disini.png)

### Pendapatan dan Laporan

![Halaman Pendapatan](screenshots/Halaman%20pendapatan.png)

![Halaman Laporan](screenshots/Halaman%20Laporan.png)

![Hasil Download Laporan PDF](screenshots/hasil%20download%20laporan%20pdf.png)

### Tracking dan Notifikasi WhatsApp

![Tracking Laundry Pelanggan](screenshots/Halaman%20Traking%20untuk%20custumer%20%20melihat%20sudah%20sampai%20mana%20laundry%20dikerjakan.png)

![Contoh Chat Pemberitahuan ke Pelanggan](screenshots/Chat%20pemberitahuan%20ke%20custumer.png)

---

## ✨ Features

| # | Fitur | Deskripsi |
|---|---|---|
| 1 | ✅ **Admin Authentication** | Login aman dengan email & password, session JWT, tombol show/hide password |
| 2 | ✅ **Dashboard Real-time** | 7 kartu statistik + 2 grafik visualisasi pendapatan (Line & Bar Chart) |
| 3 | ✅ **Manajemen Laundry** | Tabel order dengan search, filter status, pagination, update status, dan hapus |
| 4 | ✅ **Multi-Item dalam 1 Nota** | Gabungkan barang satuan (helm, sepatu, boneka) dan pakaian kiloan dalam satu invoice |
| 5 | ✅ **Formulasi Tarif Khusus Pakaian** | Tarif kiloan pakaian murni mengikuti tarif layanan (Cuci: Rp 3.500, Setrika: Rp 1.000, Cuci+Setrika: Rp 5.000) |
| 6 | ✅ **Pilihan Paket Durasi Pengerjaan** | Dukungan paket Reguler (3 Hari, +Rp 0), Express (24 Jam, +Rp 1.000/Kg), dan Instan (6 Jam, +Rp 3.000/Kg) |
| 7 | ✅ **Katalog Tarif & Simulator Harga** | Halaman `/harga` interaktif untuk mengecek simulasi biaya cucian & update tarif secara instan |
| 8 | ✅ **Auto-fill & Lookup Pelanggan** | Saat nomor WA diketik (debounce 600ms), nama pelanggan lama terisi otomatis |
| 9 | ✅ **Pencarian Cepat Pelanggan** | Dropdown search pelanggan lama by nama / nomor WA saat membuat order baru |
| 10 | ✅ **Invoice Otomatis Server-side** | Format invoice unik `INV-YYYYMMDD-XXXX` dengan retry generator anti-race condition |
| 11 | ✅ **Manajemen Status & Notifikasi WA** | Transisi status (Antrian ➔ Sedang Dicuci ➔ Siap Diambil ➔ Sudah Diambil); WA otomatis terkirim saat Siap Diambil |
| 12 | ✅ **Manajemen Pelanggan** | Daftar pelanggan terpusat dengan expand riwayat transaksi tiap pelanggan |
| 13 | ✅ **Manajemen Jenis Barang** | CRUD jenis barang satuan/kiloan dengan proteksi constraint nama duplikat |
| 14 | ✅ **Manajemen Jenis Layanan** | CRUD tarif layanan laundry dengan sinkronisasi ke kalkulasi nota |
| 15 | ✅ **Tracking Pelanggan Real-Time** | Halaman publik bebas login, cari by invoice/nama/WA, filter status, visual 3-step progress bar |
| 16 | ✅ **Deep-link Tracking di WhatsApp** | Dukungan query param `?q=` atau `?query=` untuk link tracking langsung dari pesan WA |
| 17 | ✅ **Proteksi Privasi PII Pelanggan** | Nomor WhatsApp pada halaman publik otomatis disamarkan (`6281****890`) |
| 18 | ✅ **Laporan Pendapatan** | Ringkasan pendapatan harian, mingguan, bulanan, tahunan + grafik performa |
| 19 | ✅ **Laporan Transaksi & Filter** | Filter periode (Hari ini, 7 Hari, Bulan Ini, Tahun Ini) dengan ringkasan omzet |
| 20 | ✅ **Export Excel (.xlsx)** | Format Excel rapi dengan lebar kolom presisi + baris otomatis TOTAL PENDAPATAN |
| 21 | ✅ **Export PDF (Landscape)** | Dokumen PDF resmi tabel berwarna lengkap dengan logo header dan timestamp cetak |
| 22 | ✅ **WhatsApp Gateway & Fallback** | Integrasi Fonnte API otomatis dengan fallback manual `wa.me` jika gateway offline |
| 23 | ✅ **Kustomisasi Template WA Dinamis** | Template pesan di `/pengaturan` terhubung dinamis via interpolasi placeholder regex |
| 24 | ✅ **Automated Backtest Suite** | Skrip pengujian otomatis untuk unit, formula harga, database lifecycle, & HTTP API |
| 25 | ✅ **Responsive & Dark Glassmorphism** | UI modern dark mode dengan glassmorphism, responsive sidebar desktop & bottom nav mobile |

---

## 🛠️ Tech Stack

| Category | Technology | Version / Implementation |
|---|---|---|
| **Framework** | Next.js | `15.5.22` (App Router + Turbopack) |
| **Language** | TypeScript | `^5` (Strict Mode) |
| **Runtime** | React | `19.1.0` |
| **Font** | Plus Jakarta Sans | Google Fonts CDN Link (Optimal untuk Turbopack) |
| **Database** | PostgreSQL | — |
| **ORM** | Prisma | `^7.9.1` |
| **DB Adapter** | @prisma/adapter-pg | `^7.9.1` |
| **PG Driver** | pg | `^8.22.0` |
| **Authentication** | NextAuth.js (Auth.js v5) | `^5.0.0-beta.32` |
| **Auth Adapter** | @auth/prisma-adapter | `^2.11.3` |
| **Styling** | Tailwind CSS | `^4` |
| **UI Primitives** | Radix UI | `berbagai versi` |
| **Icons** | Lucide React | `^1.27.0` |
| **Charts** | Recharts | `^3.10.1` |
| **Form** | React Hook Form | `^7.83.0` |
| **Resolver** | @hookform/resolvers | `^5.5.7` |
| **Validation** | Zod | `^4.4.3` |
| **Table** | TanStack React Table | `^8.21.3` |
| **PDF** | jsPDF | `^4.2.1` |
| **PDF Table** | jspdf-autotable | `^5.0.8` |
| **Excel** | xlsx (SheetJS) | `^0.18.5` |
| **CSV** | papaparse | `^5.5.4` |
| **Date** | date-fns | `^4.4.0` |
| **Password Hash** | bcryptjs | `^3.0.3` |
| **Class Merge** | tailwind-merge + clsx | `^3.6.0 / ^2.1.1` |
| **CVA** | class-variance-authority | `^0.7.1` |
| **dotenv** | dotenv | `^17.4.2` |
| **ts-node** | ts-node | `^10.9.2` |
| **tsx** | tsx | `^4.23.1` |
| **WA Gateway** | Fonnte API | — |

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    Customer["Pelanggan - Tracking Publik"]
    Admin["Admin - Login"]

    subgraph NextJS["Next.js 15 App Router"]
        PublicPages["Halaman Publik - Login dan Tracking"]
        AdminPages["Halaman Admin - Dashboard dan Pengelolaan Laundry"]
        Middleware["Middleware - Pemeriksaan Login"]
        APIRoutes["API Route Handlers"]
    end

    subgraph AuthLayer["Autentikasi"]
        NextAuth["NextAuth v5 - Credentials"]
        JWT["JWT Session"]
        Bcrypt["bcryptjs - Verifikasi Password"]
    end

    subgraph DBLayer["Database"]
        PrismaClient["Prisma Client dengan PostgreSQL Adapter"]
        PG[("PostgreSQL")]
    end

    subgraph WALayer["WhatsApp"]
        WaGateway["WhatsApp Gateway"]
        Fonnte["Fonnte API"]
        WaFallback["Link WhatsApp wa.me"]
    end

    Customer --> PublicPages
    Admin --> Middleware
    Middleware -->|Belum login| PublicPages
    Middleware -->|Sudah login| AdminPages
    PublicPages --> APIRoutes
    AdminPages --> APIRoutes
    APIRoutes --> NextAuth
    NextAuth --> Bcrypt
    NextAuth --> JWT
    APIRoutes --> PrismaClient
    PrismaClient --> PG
    APIRoutes --> WaGateway
    WaGateway -->|Token tersedia| Fonnte
    WaGateway -->|Token tidak tersedia atau pengiriman gagal| WaFallback
```

### Penjelasan Komponen Arsitektur

| Komponen | Peran |
|---|---|
| **Next.js 15 App Router** | Framework utama — routing, SSR, API Route Handlers, middleware |
| **`middleware.ts`** | Interceptor setiap request; public routes: `/login` & `/tracking`; semua lain redirect ke `/login` |
| **NextAuth v5** | Credential provider (email+password) dengan JWT session |
| **`bcryptjs`** | Verifikasi password hash saat login, hashing saat seed |
| **Prisma ORM** | Query builder type-safe ke PostgreSQL via adapter `pg` |
| **PostgreSQL** | Database relasional utama aplikasi |
| **`wa-gateway.ts`** | Kirim WA ke Fonnte; jika token tidak ada atau gagal → kembalikan fallback `wa.me` URL |
| **Fonnte** | Third-party WhatsApp gateway; diperlukan token dari https://fonnte.com |

---

## 📁 Project Structure

```
laundry-app/
├── app/
│   ├── (dashboard)/              # Route group — semua halaman admin (protected)
│   │   ├── layout.tsx            # Dashboard layout: SessionProvider + Sidebar + Topbar
│   │   ├── dashboard/
│   │   │   └── page.tsx          # Dashboard: 7 stat cards + 2 recharts grafik
│   │   ├── laundry/
│   │   │   └── page.tsx          # Manajemen order: tabel multi-item, search, filter, update status, WA
│   │   ├── harga/
│   │   │   └── page.tsx          # Katalog tarif pakaian, paket durasi, edit tarif, & simulator harga
│   │   ├── pelanggan/
│   │   │   └── page.tsx          # Daftar pelanggan dengan expand riwayat order
│   │   ├── jenis-barang/
│   │   │   └── page.tsx          # CRUD jenis barang & harga (PER_KG / PER_UNIT)
│   │   ├── pendapatan/
│   │   │   └── page.tsx          # Laporan pendapatan 4 periode + grafik line & bar
│   │   ├── laporan/
│   │   │   └── page.tsx          # Laporan transaksi + export Excel (.xlsx) & PDF rapi
│   │   └── pengaturan/
│   │       └── page.tsx          # Pengaturan identitas laundry & editor template WA dinamis
│   ├── api/
│   │   ├── auth/[...nextauth]/   # NextAuth handler (GET + POST)
│   │   ├── dashboard/
│   │   │   └── route.ts          # GET statistik dashboard (7 metrik)
│   │   ├── laundry/
│   │   │   ├── route.ts          # GET list order (multi-item) • POST buat order baru + kirim WA
│   │   │   └── [id]/
│   │   │       └── route.ts      # GET detail • PATCH update status (+ trigger WA) • DELETE
│   │   ├── pelanggan/
│   │   │   ├── route.ts          # GET daftar pelanggan + riwayat order (search + pagination)
│   │   │   └── lookup/
│   │   │       └── route.ts      # GET auto-fill nama pelanggan by nomor WhatsApp (normalisasi 628)
│   │   ├── jenis-barang/
│   │   │   ├── route.ts          # GET list • POST tambah (dengan proteksi duplikasi P2002)
│   │   │   └── [id]/
│   │   │       └── route.ts      # PUT edit • DELETE hapus (unlink aman ke order)
│   │   ├── jenis-layanan/
│   │   │   └── route.ts          # GET list • POST tambah • PUT edit tarif • DELETE by ?id=
│   │   ├── laporan/
│   │   │   └── route.ts          # GET transaksi by periode (daily/weekly/monthly/yearly)
│   │   ├── pendapatan/
│   │   │   └── route.ts          # GET ringkasan pendapatan + chart harian 7 hari + bulanan 12 bulan
│   │   ├── pengaturan/
│   │   │   └── route.ts          # GET settings • POST simpan/update settings
│   │   └── tracking/
│   │       └── route.ts          # GET tracking publik (masking nomor WA, hide SUDAH_DIAMBIL)
│   ├── login/
│   │   └── page.tsx              # Halaman login dengan form validasi Zod + show/hide password
│   ├── tracking/
│   │   └── page.tsx              # Halaman tracking publik: search + visual 3-step progress bar
│   ├── layout.tsx                # Root layout: CDN Google Fonts Plus Jakarta Sans + Toaster
│   ├── globals.css               # Global CSS: Tailwind, gradient, animasi, custom utilities
│   └── page.tsx                  # Root redirector: cek session → /dashboard atau /login
├── components/
│   ├── layout/
│   │   ├── sidebar.tsx           # Sidebar desktop (collapsible) + mobile slide-over + bottom nav
│   │   └── topbar.tsx            # Header sticky: judul halaman dinamis + avatar user initials
│   ├── laundry/
│   │   ├── add-order-modal.tsx   # Modal tambah order multi-item: search pelanggan, validasi client, preview
│   │   └── order-detail-modal.tsx # Modal detail order: breakdown multi-item + tombol kirim WA dinamis
│   └── ui/
│       ├── toast.tsx             # Komponen Toast (success, destructive, default)
│       ├── toaster.tsx           # Toast provider & container
│       └── use-toast.ts          # Hook useToast() untuk trigger toast notifikasi
├── lib/
│   ├── auth.ts                   # NextAuth v5 config: Credentials provider + bcrypt verification
│   ├── auth.config.ts            # JWT strategy, custom signIn page, session & jwt callbacks
│   ├── cache.ts                  # Shared in-memory cache dengan TTL & invalidasi otomatis
│   ├── prisma.ts                 # PrismaClient singleton dengan connection pooling pg adapter
│   ├── utils.ts                  # Formulasi tarif pakaian, paket durasi, formatting, WA builder dinamis
│   ├── validations.ts            # Skema Zod untuk order, itemType, serviceType, settings, tracking
│   └── wa-gateway.ts             # Integrasi Fonnte API + fallback URL wa.me otomatis
├── prisma/
│   ├── schema.prisma             # Schema: Admin, Settings, Customer, ServiceType, ItemType, LaundryOrder, OrderItem
│   └── seed.ts                   # Seed: admin default, settings, layanan standar, jenis barang
├── tests/
│   ├── backtest.ts               # Suite pengujian 36 test: unit, tarif pakaian, cache, & lifecycle database
│   └── api_backtest.ts           # Suite pengujian 17 test: live HTTP API, security guard, & modul ekspor
├── middleware.ts                 # Edge Auth guard: proteksi dashboard & API selain /login & /tracking
├── next.config.ts                # Next.js config: serverExternalPackages & experimental optimizations
├── eslint.config.mjs             # Flat ESLint config dengan rule custom TypeScript & App Router
├── tsconfig.json                 # TypeScript strict configuration
└── package.json                  # Dependencies & npm scripts
```

### Penjelasan Folder Utama

| Folder/File | Deskripsi |
|---|---|
| `app/(dashboard)/` | Route group Next.js — semua halaman di sini dilindungi oleh middleware auth |
| `app/api/` | REST API menggunakan Next.js Route Handlers (bukan Pages Router) |
| `app/tracking/` | Halaman publik untuk pelanggan; tidak memerlukan login |
| `components/laundry/` | Modal-modal utama untuk alur kerja laundry |
| `components/layout/` | Komponen navigasi global (sidebar + topbar) |
| `lib/` | Business logic, auth, Prisma client, utility functions, validasi |
| `prisma/` | Definisi skema database dan data awal (seed) |
| `middleware.ts` | Jalankan di Edge Runtime; intercept setiap request sebelum sampai ke halaman |

---

## ⚙️ Requirements

| Requirement | Versi Minimum |
|---|---|
| Node.js | `>= 20.19.0` (Node.js 22 LTS direkomendasikan) |
| npm | `>= 9.x` |
| PostgreSQL | `>= 14` |
| Git | terbaru |
| Browser | Chrome 90+, Firefox 88+, Edge 90+, Safari 14+ |

---

## 🚀 Installation Guide

### 1. Clone Repository

```bash
git clone <repository-url>
cd laundry-app
```

### 2. Install Dependencies

```bash
npm install
```

> Script `postinstall` akan otomatis menjalankan `prisma generate` setiap kali `npm install` dipanggil.

### 3. Buat File `.env`

Buat file `.env` di root project (sejajar dengan `package.json`):

```env
# === REQUIRED ===

# Secret untuk enkripsi JWT session NextAuth
# Generate dengan: openssl rand -base64 32
AUTH_SECRET="ganti_dengan_random_string_yang_sangat_kuat"

# PostgreSQL connection string
DATABASE_URL="postgresql://postgres:password@localhost:5432/laundry_db"

# URL aplikasi (termasuk protokol, tanpa trailing slash)
NEXTAUTH_URL="http://localhost:3000"

# === OPTIONAL ===

# API token Fonnte untuk notifikasi WhatsApp otomatis
# Dapatkan di: https://fonnte.com
# Jika tidak diisi, sistem tetap berjalan dengan fallback link wa.me
FONNTE_API_TOKEN="token_dari_fonnte"
```

### 4. Buat Database PostgreSQL

Buat database baru di PostgreSQL:

```sql
CREATE DATABASE laundry_db;
```

### 5. Sinkronisasi Skema Database

```bash
npm run db:push
```

Perintah ini membuat semua tabel berdasarkan `prisma/schema.prisma`.

### 6. Jalankan Seeder

```bash
npm run db:seed
```

Seeder menggunakan metode `upsert` sehingga data tidak akan terduplikasi jika dijalankan berulang kali.

### 7. Jalankan Aplikasi

```bash
npm run dev
```

Buka browser: **http://localhost:3000**

### 8. Login Pertama

Gunakan kredensial dari seed:

| Field | Nilai |
|---|---|
| Email | `admin@laundry.com` |
| Password | `admin123` |

> ⚠️ **Segera ganti password default setelah login pertama di production!**

---

## 🔐 Environment Variables

### Tabel Lengkap

| Variable | Deskripsi | Required | Contoh Nilai |
|---|---|---|---|
| `AUTH_SECRET` | Secret key untuk enkripsi & signing JWT session NextAuth. Harus random dan kuat. | ✅ Ya | `e9352e8964f43403...` |
| `DATABASE_URL` | PostgreSQL DSN. Format: `postgresql://user:password@host:port/dbname` | ✅ Ya | `postgresql://postgres:pass@localhost:5432/laundry_db` |
| `NEXTAUTH_URL` | URL publik aplikasi. Di production, gunakan domain HTTPS. Diperlukan NextAuth untuk callback URL. | ✅ Ya | `http://localhost:3000` atau `https://yourdomain.com` |
| `FONNTE_API_TOKEN` | Token API dari akun Fonnte untuk kirim WA otomatis. Jika kosong, sistem menggunakan fallback link `wa.me`. | ⚠️ Opsional | `CPLduV5hyz...` |

### Catatan Penting

> ⚠️ **Keamanan:** Jangan pernah commit `.env` ke repository. File `.gitignore` sudah mengecualikan file ini.

> ℹ️ **Fonnte Optional:** Jika `FONNTE_API_TOKEN` tidak diisi atau invalid, sistem tetap berfungsi normal. API akan mengembalikan properti `waFallback` berisi URL `https://wa.me/{nomor}?text={pesan}` yang bisa dibuka manual oleh admin.

> ℹ️ **Generate AUTH_SECRET:** Jalankan `openssl rand -base64 32` di terminal untuk membuat secret yang aman.

---

## 🗄️ Database

Aplikasi menggunakan **PostgreSQL** dengan **Prisma ORM** menggunakan adapter driver `@prisma/adapter-pg` + `pg`.

### Entity Relationship Diagram

```mermaid
erDiagram
    Admin {
        String id PK "cuid()"
        String name
        String email UK
        String password "bcrypt hash"
        DateTime createdAt "default now()"
        DateTime updatedAt "auto update"
    }

    Settings {
        String id PK "cuid()"
        String laundryName "default LaundryKu"
        String logo "nullable"
        String address "default empty"
        String whatsapp "default empty"
        String waTemplate "template WA Siap Diambil"
        String waTemplateOrder "template WA Order Baru"
        String waTemplateDicuci "template WA Sedang Dicuci"
        String currency "default IDR"
        String timezone "default Asia/Jakarta"
        DateTime createdAt
        DateTime updatedAt
    }

    Customer {
        String id PK "cuid()"
        String name
        String whatsapp UK "format: 628xxx"
        DateTime createdAt
        DateTime updatedAt
    }

    ServiceType {
        String id PK "cuid()"
        String name UK
        Float price "tarif dasar layanan / Kg"
        DateTime createdAt
        DateTime updatedAt
    }

    ItemType {
        String id PK "cuid()"
        String name UK
        PriceType priceType "PER_KG | PER_UNIT"
        Float price "harga per unit/kg (0 untuk pakaian)"
        DateTime createdAt
        DateTime updatedAt
    }

    LaundryOrder {
        String id PK "cuid()"
        String invoiceNumber UK "INV-YYYYMMDD-XXXX"
        String customerId FK
        String serviceTypeId FK "nullable (primary service)"
        String itemTypeId FK "nullable (primary item)"
        String packageName "Reguler / Express / Instan"
        Float weight "nullable, total berat"
        Int quantity "nullable, total pcs"
        Float totalPrice "total tagihan nota"
        String notes "nullable"
        Int estimationDays "0=6 Jam, 1=24 Jam, 3=3 Hari"
        DateTime entryDate "default now()"
        DateTime finishDate "estimasi selesai"
        OrderStatus status "default ANTRIAN"
        DateTime createdAt
        DateTime updatedAt
    }

    OrderItem {
        String id PK "cuid()"
        String orderId FK "Cascade delete on order"
        String itemTypeId FK "SetNull on delete"
        String serviceTypeId FK "SetNull on delete"
        Float weight "nullable (kg jika PER_KG)"
        Int quantity "nullable (pcs jika PER_UNIT)"
        Float price "harga satuan per baris"
        Float totalPrice "subtotal baris barang"
        DateTime createdAt
        DateTime updatedAt
    }

    Customer ||--o{ LaundryOrder : "memiliki"
    LaundryOrder ||--|{ OrderItem : "memiliki rincian barang"
    ItemType ||--o{ OrderItem : "tipe barang"
    ServiceType ||--o{ OrderItem : "layanan pengerjaan"
    ServiceType ||--o{ LaundryOrder : "layanan utama"
    ItemType ||--o{ LaundryOrder : "barang utama"
```

### Penjelasan Model

#### `Admin`
Model untuk akun admin yang dapat login. Satu aplikasi dapat memiliki banyak admin di database, namun tidak ada UI manajemen admin.

| Field | Keterangan |
|---|---|
| `id` | Primary key, CUID auto-generated |
| `email` | Unique constraint — digunakan sebagai identifier login |
| `password` | Disimpan sebagai bcrypt hash (salt rounds: 10) |

#### `Customer`
Pelanggan di-upsert otomatis saat order baru dibuat. Tidak ada halaman "daftar pelanggan baru" terpisah.

| Field | Keterangan |
|---|---|
| `whatsapp` | Unique — digunakan sebagai identifier unik pelanggan. Format dinormalisasi selalu `628xxx` (awalan 08 atau +62 otomatis dikonversi) |

#### `ItemType`
Jenis barang yang bisa dilayani laundry, dilengkapi harga dan tipe hitung (`PER_KG` atau `PER_UNIT`).
- Khusus **Pakaian**, nilai `price` adalah `0` karena harga kiloan murni dihitung dari `ServiceType.price` + biaya paket durasi.
- Barang **Satuan** (misal Boneka, Helm, Sepatu) menggunakan `price` per pcs tetap.

#### `LaundryOrder`
Tabel header transaksi (1 Nota).
- Menyimpan nomor invoice, relasi ke `Customer`, paket pengerjaan (`packageName`), estimasi selesai, dan total biaya keseluruhan nota.
- Terhubung dengan 1 atau banyak rincian item melalui relasi `items OrderItem[]`.

#### `OrderItem`
Rincian item di dalam 1 nota (multi-item order).
- Memungkinkan kasir menggabungkan pakaian kiloan (misal 3 Kg Pakaian Cuci+Setrika) dan barang satuan (misal 1 pcs Boneka, 2 pcs Helm) dalam satu nomor invoice nota.
- Terhubung dengan `LaundryOrder` menggunakan `onDelete: Cascade` (otomatis terhapus jika nota dihapus).

#### `Settings`
Satu record global (singleton). Tidak ada fitur multi-tenant atau multi-cabang.

| Field | Keterangan |
|---|---|
| `waTemplate` | Template pesan WA dikirim saat status → `SIAP_DIAMBIL` |
| `waTemplateOrder` | Template pesan WA dikirim saat order baru dibuat |
| `waTemplateDicuci` | Template pesan WA dikirim saat status → `SEDANG_DICUCI` |
| `logo` | Field tersedia di schema; UI upload logo belum diimplementasi |

### Enum

```prisma
enum PriceType {
  PER_KG
  PER_UNIT
}

enum OrderStatus {
  ANTRIAN       // Order masuk, menunggu diproses
  SEDANG_DICUCI // Dalam proses pencucian
  SIAP_DIAMBIL  // Selesai, menunggu diambil pelanggan
  SUDAH_DIAMBIL // Pelanggan sudah mengambil
}
```

---

## 🌱 Seed Data

Script seeder ada di `prisma/seed.ts`. Menggunakan `.upsert()` sehingga aman dijalankan berkali-kali tanpa duplikasi data.

```bash
npm run db:seed
```

### Admin Default

| Field | Nilai |
|---|---|
| Nama | Admin |
| Email | `admin@laundry.com` |
| Password | `admin123` |

> ⚠️ **PERINGATAN KEAMANAN:** Credential ini hanya untuk development. **Wajib diganti sebelum production!**

---

## 📄 Application Pages — Detail Lengkap

| Route | Akses | Deskripsi |
|---|---|---|
| `/` | Publik | Cek session: jika sudah login → redirect ke `/dashboard`, jika belum → redirect ke `/login` |
| `/login` | Publik | Form login admin |
| `/tracking` | Publik | Tracking cucian pelanggan (tanpa login) |
| `/dashboard` | 🔒 Admin | Statistik real-time + grafik pendapatan |
| `/laundry` | 🔒 Admin | Manajemen transaksi laundry |
| `/pelanggan` | 🔒 Admin | Daftar dan riwayat pelanggan |
| `/jenis-barang` | 🔒 Admin | CRUD jenis barang & harga |
| `/pendapatan` | 🔒 Admin | Laporan & grafik pendapatan |
| `/laporan` | 🔒 Admin | Laporan transaksi + export |
| `/pengaturan` | 🔒 Admin | Pengaturan laundry & template WA dinamis |
| `/harga` | 🔒 Admin | Katalog tarif pakaian, paket durasi, edit tarif langsung, & simulator harga |

---

### ⚙️ Halaman Pengaturan (`/pengaturan`)

Konfigurasi identitas laundry dan template notifikasi WhatsApp.

**Tab Navigasi:**

| Tab | Label | Ikon |
|---|---|---|
| 1 | Umum | Settings |
| 2 | WA Nota Awal | ShoppingBag |
| 3 | WA Siap Diambil | CheckCircle |

> ℹ️ **Integrasi Template Dinamis:** Template pesan yang dikustomisasi di halaman `/pengaturan` diproses secara dinamis menggunakan fungsi `buildWhatsAppMessage()` di [`lib/utils.ts`](lib/utils.ts). Variabel seperti `{{Nama}}`, `{{Invoice}}`, `{{Barang}}`, `{{Layanan}}`, `{{Total}}`, `{{Estimasi}}`, dan `{{LinkTracking}}` otomatis diinterpolasi secara *case-insensitive*.

---

## 📱 WhatsApp Integration

### Cara Kerja

Aplikasi menggunakan **Fonnte** sebagai WhatsApp gateway melalui HTTP API.

### Trigger Notifikasi

| Trigger | Endpoint | Template yang Digunakan | Keterangan |
|---|---|---|---|
| Order baru dibuat | `POST /api/laundry` | `settings.waTemplateOrder` | Pesan dibentuk melalui `buildWhatsAppMessage()` dengan data pelanggan, invoice, rincian barang, total, estimasi, dan tautan tracking |
| Status menjadi `SIAP_DIAMBIL` | `PATCH /api/laundry/[id]` | `settings.waTemplate` | Pesan dibentuk melalui `buildWhatsAppMessage()` dan dikirim ke nomor WhatsApp pelanggan |
| Status menjadi `SEDANG_DICUCI` | `PATCH /api/laundry/[id]` | Belum digunakan untuk pengiriman otomatis | Field `waTemplateDicuci` tersedia di database, tetapi belum menjadi trigger notifikasi |

---

## 📡 API Documentation

### Ringkasan Endpoint Penting

| Method | Endpoint | Auth | Deskripsi |
|---|---|---|---|
| `GET` | `/api/laundry` | ✅ | Daftar order multi-item (Default sort: `status ASC` (aktif duluan), `createdAt DESC` (terbaru dulu)) |
| `POST` | `/api/laundry` | ✅ | Buat order baru multi-item; upsert customer; generate invoice server-side; kirim WA order |
| `GET` | `/api/laundry/[id]` | ✅ | Detail satu order by ID beserta seluruh rincian `OrderItem` |
| `PATCH` | `/api/laundry/[id]` | ✅ | Update status order; otomatis kirim notifikasi WA jika status → SIAP_DIAMBIL |
| `DELETE` | `/api/laundry/[id]` | ✅ | Hapus order permanen (otomatis cascade delete data `OrderItem`) |
| `GET` | `/api/pelanggan` | ✅ | Daftar pelanggan + riwayat order; search + pagination |
| `GET` | `/api/pelanggan/lookup?whatsapp=` | ✅ | Auto-fill nama pelanggan by nomor WA (konversi otomatis `08→628`) |
| `GET` | `/api/dashboard` | ✅ | Statistik dashboard: 7 metrik real-time & agregasi omzet |
| `GET` | `/api/jenis-barang` | ✅ | Daftar semua ItemType (kiloan & satuan) |
| `POST` | `/api/jenis-barang` | ✅ | Tambah ItemType baru dengan proteksi nama duplikat (P2002) |
| `PUT` | `/api/jenis-barang/[id]` | ✅ | Edit ItemType by ID |
| `DELETE` | `/api/jenis-barang/[id]` | ✅ | Hapus ItemType by ID (aman un-link dari transaksi) |
| `GET` | `/api/jenis-layanan` | ✅ | Daftar semua ServiceType (dilindungi session admin) |
| `POST` | `/api/jenis-layanan` | ✅ | Tambah ServiceType baru |
| `PUT` | `/api/jenis-layanan` | ✅ | Update tarif layanan laundry per Kg |
| `DELETE` | `/api/jenis-layanan?id=` | ✅ | Hapus ServiceType by query param `id` |
| `GET` | `/api/pendapatan` | ✅ | Ringkasan pendapatan + chart data harian 7 hari + bulanan 12 bulan (1 single DB query) |
| `GET` | `/api/laporan?period=[period]` | ✅ | Daftar transaksi berdasarkan periode (daily, weekly, monthly, yearly) |
| `GET` | `/api/pengaturan` | ❌ Publik | Ambil settings laundry (diakses dari halaman tracking & form) |
| `POST` | `/api/pengaturan` | ✅ | Simpan/update settings laundry |
| `GET` | `/api/tracking` | ❌ Publik | Tracking order publik; masking nomor WA pelanggan (PII protection); exclude SUDAH_DIAMBIL |

---

## 🧺 Laundry Workflow

### Alur Status

```
 ┌─────────────────────────────────────────────────────────────┐
 │                    ALUR STATUS ORDER                         │
 ├─────────┬────────────────┬──────────────┬───────────────────┤
 │ ANTRIAN │ SEDANG_DICUCI  │ SIAP_DIAMBIL │ SUDAH_DIAMBIL     │
 │   ⏳    │      🫧        │     ✅       │       🏁           │
 │ Kuning  │     Ungu       │    Hijau     │     Biru Muda     │
 └────┬────┴───────┬────────┴──────┬───────┴─────────┬─────────┘
      │            │               │                 │
      └────────────┴───────────────┴─────────────────┘
              (semua transisi dilakukan manual oleh admin)
```

### Cara Kerja

Aplikasi menggunakan **Fonnte** sebagai WhatsApp gateway melalui HTTP API.

**File:** `lib/wa-gateway.ts`

```typescript
export async function sendWhatsAppBackground(payload: WaPayload) {
  const fallbackUrl = `https://wa.me/${payload.phone}?text=${encodeURIComponent(payload.message)}`;
  
  const token = process.env.FONNTE_API_TOKEN;
  if (!token) return { success: false, fallbackUrl };

  const response = await fetch("https://api.fonnte.com/send", {
    method: "POST",
    headers: {
      "Authorization": token,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      target: payload.phone,
      message: payload.message,
      countryCode: "62",
    })
  });

  const data = await response.json();
  if (!response.ok || !data.status) return { success: false, fallbackUrl };
  return { success: true, fallbackUrl };
}
```

### Konfigurasi

1. Daftar di https://fonnte.com
2. Hubungkan nomor WhatsApp di dashboard Fonnte
3. Salin API token
4. Tambahkan ke `.env`:

```env
FONNTE_API_TOKEN="token_anda_di_sini"
```

### Trigger Notifikasi

Pengiriman otomatis saat ini menggunakan template yang tersimpan di database untuk **order baru** (`waTemplateOrder`) dan status **Siap Diambil** (`waTemplate`). Template `waTemplateDicuci` sudah tersedia pada schema, tetapi belum digunakan sebagai pemicu notifikasi otomatis.

### Format Pesan Saat Order Dibuat

```
Halo *[Nama Pelanggan]* 👋
Terima kasih telah mempercayakan pakaian Anda pada *LAUNDRY KUSUMA*!

Berikut adalah rincian nota Anda:
➖➖➖➖➖➖➖➖➖➖➖➖
🧾 *No. Nota:* INV-20260812-0001
📅 *Tanggal:* 12 Agustus 2026

📦 *Layanan:* Cuci + Setrika
👕 *Barang:* Pakaian
⚖️ *Berat/Jumlah:* 3.5 Kg

💰 *Total Biaya:* Rp 17.500
⏱️ *Estimasi Selesai:* 14 Agustus 2026
➖➖➖➖➖➖➖➖➖➖➖➖

Anda dapat memantau status cucian Anda secara *real-time* melalui tautan berikut:
http://localhost:3000/tracking

Kami akan segera menghubungi Anda apabila cucian sudah siap diambil! 😊
```

### Format Pesan Saat SIAP_DIAMBIL

```
Halo *[Nama Pelanggan]* 🎉

Kabar gembira! Pakaian Anda dengan nomor nota *INV-20260812-0001* 
sudah SELESAI dan *SIAP DIAMBIL* di toko kami!

Silakan datang ke *LAUNDRY KUSUMA* untuk mengambil cucian Anda 
dengan menunjukkan pesan ini atau nomor nota tersebut.

Cek e-nota dan rincian Anda di sini:
http://localhost:3000/tracking

Terima kasih telah mempercayakan pakaian Anda pada kami. Ditunggu kedatangannya! 😊
```

### Fallback Mechanism

```mermaid
flowchart LR
    Trigger["Order Dibuat /\nStatus = SIAP_DIAMBIL"] --> Check{"FONNTE_API_TOKEN\ntersedia?"}
    Check -->|Ya| Send["POST api.fonnte.com/send"]
    Check -->|Tidak| Fallback["Return fallbackUrl\n(wa.me link)"]
    Send -->|Sukses| Done["✅ WA Terkirim"]
    Send -->|Gagal| Fallback
    Fallback --> Toast["Toast Notif:\n'Server WA Sibuk'\n+ Tombol 'Kirim WA'"]
    Toast --> Manual["Admin klik → buka\nbrowser WhatsApp"]
```

### Format Nomor Telepon

| Input Admin | Disimpan di DB | Dikirim ke Fonnte |
|---|---|---|
| `081234567890` | `6281234567890` | `6281234567890` |
| `6281234567890` | `6281234567890` | `6281234567890` |
| `+6281234567890` | Tidak dikonversi otomatis | — |

---

## 🔍 Halaman Tracking — Detail Teknis

### Cara Akses

```
# Akses langsung
http://localhost:3000/tracking

# Deep link dengan query (dari link WA)
http://localhost:3000/tracking?q=INV-20260812-0001
http://localhost:3000/tracking?query=Budi+Santoso
http://localhost:3000/tracking?q=6281234567890
```

URL dengan parameter `q` atau `query` akan:
1. Otomatis mengisi kolom search
2. Langsung menjalankan pencarian

### Cara Kerja Pencarian

1. **Default (tanpa pencarian):** Menampilkan 100 order aktif terbaru dari semua pelanggan
2. **Dengan pencarian:** Filter by `invoiceNumber`, `customer.name`, atau `customer.whatsapp` (case-insensitive)
3. **Filter lokal (client-side):** Setelah data dimuat, filter tambahan by status (Semua / Antrian / Sedang Dicuci / Siap Diambil)

### Visual Progress Bar (3 Step)

```
Step 1: Antrian    Step 2: Dicuci    Step 3: Siap Diambil
    ⏳ ─────────── 🫧 ─────────── ✅
   [●]            [ ]            [ ]   → Status ANTRIAN (garis 0%)
   [●]─────────── [●]            [ ]   → Status SEDANG_DICUCI (garis 50%)
   [●]─────────── [●]─────────── [●]  → Status SIAP_DIAMBIL (garis 100%)
```

Progress bar menggunakan CSS gradient yang berubah berdasarkan nilai `step` dalam `STATUS_CONFIG`.

---

## 📊 Utility Functions (`lib/utils.ts`)

| Fungsi | Deskripsi |
|---|---|
| `cn(...inputs)` | Menggabungkan class Tailwind (menggunakan clsx + tailwind-merge) |
| `formatCurrency(amount)` | Format angka ke Rupiah IDR: `Rp 17.500` |
| `formatDate(date)` | Format tanggal: `12 Agustus 2026` (locale id-ID) |
| `formatDateTime(date)` | Format tanggal + jam: `12 Ags 2026, 14:30` |
| `generateInvoiceNumber(date, seq)` | Generate `INV-YYYYMMDD-XXXX` |
| `calculateFinishDate(entry, days)` | Hitung tanggal selesai dari entry + jumlah hari |
| `calculateTotalPrice(type, price, w, q)` | Hitung total: `price × weight` atau `price × qty` |
| `getStatusColor(status)` | Kembalikan class Tailwind warna badge per status |
| `getStatusLabel(status)` | Kembalikan label string: `"Antrian"`, `"Sedang Dicuci"`, dst |
| `generateWhatsAppLink(phone, msg)` | Buat URL `wa.me/{phone}?text={encoded_msg}` |
| `buildWhatsAppMessage(template, vars)` | Ganti variabel `{{Nama}}`, `{{Invoice}}`, dst di template |

---

## 🎨 Design System

### Font
- **Plus Jakarta Sans** — dimuat melalui Google Fonts CDN dari `app/layout.tsx`
- Weight: 400 (Regular), 500 (Medium), 600 (SemiBold), 700 (Bold), 800 (ExtraBold)
- Variable CSS: `--font-jakarta`

### Skema Warna (CSS Custom Properties)
| Token | Value | Kegunaan |
|---|---|---|
| `--background` | `222 47% 6%` | Background utama (dark navy) |
| `--foreground` | `213 31% 91%` | Teks utama (putih kebiruan) |
| `--primary` | `238 83% 66%` | Indigo/violet (aksen utama) |
| `--destructive` | `0 74% 60%` | Merah (error, hapus) |
| `--muted-foreground` | `215 20% 55%` | Teks sekunder/placeholder |

### Gradients yang Digunakan
| Nama | Nilai | Kegunaan |
|---|---|---|
| Primary | `135deg, #6366f1 → #8b5cf6` | Button utama, sidebar logo, ikon stat |
| Blue | `135deg, #3b82f6 → #6366f1` | Stat card Order Hari Ini |
| Emerald | `135deg, #10b981 → #059669` | Stat card Siap Diambil |
| Yellow | `135deg, #f59e0b → #d97706` | Status Antrian |
| Orange | `135deg, #f97316 → #ea580c` | Stat card Total Pelanggan |

### Animasi (defined di `globals.css`)
| Animasi | Deskripsi |
|---|---|
| `animate-fade-in` | Fade in dari bawah (fadeInUp, 0.4s) |
| `animate-fade-only` | Fade in tanpa movement (fadeIn, 0.3s) |
| `animate-slide-in` | Slide in dari kiri (slideInLeft, 0.35s) |
| `animate-slide-right` | Slide in dari kanan (slideInRight, 0.35s) |
| `animate-scale-in` | Scale in dari 0.96 (scaleIn, 0.3s) |
| `animate-float` | Float effect naik-turun (4s infinite) |
| `animate-blob` | Blob floating effect pada background halaman login & tracking (10s infinite) |
| `animate-glow` | Glow pulse pada border/shadow (glow-pulse, 2.5s infinite) |
| `animate-spin` | Rotasi 360° untuk loading spinner (bawaan Tailwind CSS) |
| `animate-pulse-subtle` | Pulse lembut untuk ikon washing machine (bawaan Tailwind CSS, digunakan di tracking) |
| `shimmer` | Shimmer effect pada skeleton loading (background-position, 1.6s infinite) |
| `animation-delay-*` | Delay classes: `200`, `400`, `600`, `2000`, `4000` ms |

---

## 🛡️ Security

### Sudah Diterapkan

| Mekanisme | Implementasi |
|---|---|
| **Password Hashing** | `bcryptjs.hash(password, 10)` — salt rounds 10 |
| **Password Verification** | `bcryptjs.compare(input, hash)` |
| **JWT Session** | Token JWT dienkripsi dengan `AUTH_SECRET`, disimpan di HttpOnly cookie |
| **Middleware Guard** | Setiap request ke route selain `/login` dan `/tracking` diperiksa |
| **Server-side Auth Check** | Setiap API Route yang protected memanggil `auth()` dan return 401 jika tidak terautentikasi |
| **Input Validation** | Zod schema validation di server sebelum operasi database |
| **Environment Variables** | Semua secrets di `.env`, dikecualikan dari git |
| **Prisma Type Safety** | Query database menggunakan Prisma yang mencegah SQL injection |

### Rekomendasi Peningkatan Keamanan

> [!WARNING]
> Pastikan semua poin di bawah ini diterapkan sebelum deployment ke production.

- [ ] **Ganti password seed default** (`admin123`) segera setelah instalasi
- [ ] **Ganti nomor WA seed** (`6281234567890`) dengan nomor bisnis asli
- [ ] Tambahkan **rate limiting** pada endpoint login (`/api/auth/callback/credentials`)
- [ ] Gunakan **HTTPS** di production (`NEXTAUTH_URL` harus `https://`)
- [ ] Rotasi `AUTH_SECRET` secara berkala
- [ ] Tambahkan **CORS headers** jika API diakses lintas domain
- [ ] Pertimbangkan **audit log** untuk track aktivitas admin (hapus, ubah status)
- [ ] Validasi bahwa `FONNTE_API_TOKEN` tidak bocor ke client-side

---

## 🔧 Troubleshooting

### ❌ Database Connection Error

**Gejala:** Aplikasi tidak bisa start, error Prisma connection refused.

**Solusi:**
1. Pastikan PostgreSQL berjalan
2. Periksa `DATABASE_URL` di `.env`:
   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/laundry_db"
   ```
3. Pastikan database sudah dibuat:
   ```sql
   CREATE DATABASE laundry_db;
   ```
4. Jalankan ulang:
   ```bash
   npm run db:push
   ```

---

### ❌ Prisma Client Error / Schema Mismatch

**Gejala:** Error seperti `PrismaClientKnownRequestError`, `Cannot find module '@prisma/client'`.

**Solusi:**
```bash
npx prisma generate
npm run db:push
```

---

### ❌ Port 3000 Already in Use

**Gejala:** Error `EADDRINUSE: address already in use :::3000`.

**Solusi:**
```bash
npm run dev:clean
```

Atau manual:
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID [PID] /F

# Linux/Mac
lsof -ti:3000 | xargs kill
```

---

### ❌ WhatsApp Tidak Terkirim Otomatis

**Gejala:** Toast "Server WA Sibuk" muncul setelah buat order atau update status.

**Penyebab & Solusi:**

| Penyebab | Solusi |
|---|---|
| `FONNTE_API_TOKEN` tidak diisi | Isi token di `.env` lalu restart server |
| Token tidak valid / expired | Login ke Fonnte, generate token baru |
| Nomor belum terhubung di Fonnte | Hubungkan nomor WA di dashboard Fonnte |
| Nomor tujuan tidak valid | Pastikan format `628xxx`, bukan `+62xxx` atau `08xxx` |

Jika WA gagal, gunakan **fallback link wa.me** yang muncul di toast untuk kirim manual.

---

### ❌ Auth Secret Error

**Gejala:** Error terkait session atau JWT tidak valid.

**Solusi:** Generate `AUTH_SECRET` baru:
```bash
openssl rand -base64 32
```
Update `.env` dan restart server.

---

### ❌ Seed Error: Duplicate Data

**Gejala:** Error saat jalankan `npm run db:seed` karena data sudah ada.

**Solusi:** Seeder menggunakan `upsert` — seharusnya aman dijalankan ulang. Jika tetap error, cek koneksi database terlebih dahulu:
```bash
npm run db:studio
```

---

## 🏗️ Build & Production

### Build

```bash
npm run build
```

### Start Production

```bash
npm start
```

### Checklist Sebelum Production

| Aspek | Aksi |
|---|---|
| `AUTH_SECRET` | Generate secret kuat: `openssl rand -base64 32` |
| `DATABASE_URL` | Gunakan database production terpisah |
| `NEXTAUTH_URL` | Set ke URL publik dengan HTTPS: `https://yourdomain.com` |
| `FONNTE_API_TOKEN` | Isi dengan token production dari Fonnte |
| Password seed | Login dan ganti dari `admin123` ke password kuat |
| WA seed | Update nomor WhatsApp di pengaturan ke nomor bisnis asli |
| Alamat seed | Update alamat di pengaturan ke alamat laundry asli |
| HTTPS | Pastikan sertifikat SSL aktif |

> Project ini **tidak menyertakan** Dockerfile, `docker-compose.yml`, atau konfigurasi deployment. Setup infrastruktur diserahkan kepada operator.

---

## 🧪 Automated Testing & Backtest Suite

Repository menyediakan dua skrip pengujian otomatis untuk memeriksa logika bisnis, formula tarif, siklus hidup database, dan endpoint API. Jumlah skenario yang tercantum di bawah merupakan cakupan yang ditulis pada suite; jalankan ulang pengujian pada lingkungan lokal untuk memastikan hasil terkininya.

```bash
# 1. Jalankan pengujian Unit, Formula Harga, Cache & Database Lifecycle (36 Test)
npx tsx tests/backtest.ts

# 2. Jalankan pengujian Live HTTP API, Auth Guard 401, & Export Modul (17 Test)
npx tsx tests/api_backtest.ts
```

### Matriks Pengujian

| Suite | File | Jumlah | Cakupan Pengujian |
|---|---|:---:|---|
| **Database & Auth** | `tests/backtest.ts` | 4 | Koneksi PostgreSQL, akun admin, verifikasi hash bcrypt password `admin123` |
| **Tarif Pakaian & Paket** | `tests/backtest.ts` | 12 | Formula Cuci (3500), Setrika (1000), Cuci+Setrika (5000) dengan paket Reguler, Express, Instan, & Satuan |
| **In-Memory Cache** | `tests/backtest.ts` | 2 | Operasi `setCached`, `getCached`, dan invalidasi otomatis |
| **Validasi Skema Zod** | `tests/backtest.ts` | 3 | Input order multi-item, nomor WA dengan strip/spasi/+62, proteksi field wajib |
| **Template Notifikasi WA**| `tests/backtest.ts` | 5 | Interpolasi variabel pesan, case-insensitive regex, formatting nomor `wa.me` |
| **Order Lifecycle (CRUD)** | `tests/backtest.ts` | 10 | Create order, transisi 4 status, cascade delete `OrderItem`, cleanup DB |
| **Live HTTP & Security** | `tests/api_backtest.ts` | 17 | Root redirect, Login, Tracking publik, Auth Guard 401 (8 endpoint), modul XLSX & jsPDF |
| **Total skenario** | | **53** | **Hasil kelulusan perlu diverifikasi dengan menjalankan kedua suite** |

---

## ⚠️ Limitations

| Keterbatasan | Keterangan |
|---|---|
| **Single-role system** | Saat ini difokuskan untuk 1 role Administrator dengan akses penuh ke seluruh modul |
| **Tidak ada notifikasi SEDANG_DICUCI** | Field `waTemplateDicuci` ada di schema dan settings, tetapi pengiriman otomatis diprioritaskan saat status Siap Diambil |
| **Upload logo belum ada** | Field `logo` tersedia di model Settings, tapi UI upload gambar fisik belum diimplementasi |
| **Tidak ada backup otomatis** | Backup database harus dilakukan manual via `pg_dump` atau tool cloud database eksternal |
| **WhatsApp bergantung Fonnte** | Jika Fonnte server sibuk/down, sistem otomatis menyediakan tombol fallback `wa.me` manual |
| **Credential seed harus diganti** | `admin@laundry.com / admin123` adalah default development, wajib diubah di production |

---

## 🗺️ Roadmap

### ✅ Fitur yang Sudah Selesai

- [x] Autentikasi admin (NextAuth v5 + JWT + bcrypt)
- [x] Dashboard dengan statistik real-time
- [x] Grafik pendapatan harian (Line Chart) dan bulanan (Bar Chart)
- [x] Manajemen order laundry multi-item (buat, lihat detail, update status, hapus)
- [x] Formulasi tarif khusus Pakaian (Cuci Rp 3.500, Setrika Rp 1.000, Cuci+Setrika Rp 5.000)
- [x] Pilihan paket durasi (Reguler 3 Hari, Express 24 Jam, Instan 6 Jam)
- [x] Halaman katalog tarif & simulator harga interaktif (`/harga`)
- [x] Auto-fill nama pelanggan dari nomor WA (debounce lookup)
- [x] Search dropdown pelanggan lama saat buat order
- [x] Invoice otomatis anti-race-condition dengan format `INV-YYYYMMDD-XXXX`
- [x] Manajemen pelanggan dengan expand riwayat order
- [x] Manajemen jenis barang & harga (CRUD dengan proteksi P2002)
- [x] Manajemen jenis layanan (CRUD dengan proteksi P2002)
- [x] Laporan pendapatan 4 periode (single query optimization)
- [x] Laporan transaksi dengan filter periode
- [x] Export laporan ke Excel (.xlsx) dengan baris total omzet
- [x] Export laporan ke PDF (landscape)
- [x] Integrasi template WhatsApp dinamis dari database via regex builder
- [x] Fallback link wa.me jika Fonnte offline
- [x] Pengaturan laundry (nama, alamat, WA, timezone, currency)
- [x] Halaman tracking publik dengan masking nomor telepon pelanggan
- [x] Deep link tracking via URL parameter `?q=`
- [x] Visual 3-step progress bar di tracking
- [x] Responsive layout (sidebar desktop + bottom nav mobile)
- [x] Skrip automated testing tersedia (hasil test perlu dijalankan ulang pada lingkungan lokal)

### 🔮 Rencana Pengembangan

- [ ] Notifikasi WA otomatis saat status → SEDANG_DICUCI
- [ ] Manajemen multi-admin (CRUD admin dari UI)
- [ ] Upload logo laundry langsung dari browser
- [ ] Fitur cetak struk/nota fisik thermal Bluetooth/USB (58mm / 80mm)
- [ ] Backup database otomatis terjadwal ke cloud storage
- [ ] Statistik pelanggan paling sering mencuci (Top Customers)
- [ ] Multi-role (Admin, Kasir, Operator)
- [ ] Notifikasi reminder untuk laundry yang belum diambil
- [ ] Penyempurnaan automated testing (unit, integration, dan end-to-end)

---

## 📜 License

**License:** Not specified

---

## 👤 Author

**Sandi Andriyanto**

---

## 📚 References

| Teknologi | Dokumentasi Resmi |
|---|---|
| Next.js 15 | https://nextjs.org/docs |
| React 19 | https://react.dev |
| TypeScript | https://www.typescriptlang.org/docs |
| Prisma ORM | https://www.prisma.io/docs |
| NextAuth.js (Auth.js v5) | https://authjs.dev |
| Tailwind CSS v4 | https://tailwindcss.com/docs |
| Radix UI | https://www.radix-ui.com |
| Recharts | https://recharts.org/en-US |
| React Hook Form | https://react-hook-form.com |
| Zod | https://zod.dev |
| TanStack Table | https://tanstack.com/table/latest |
| jsPDF | https://artskydj.github.io/jsPDF/docs/jsPDF.html |
| jspdf-autotable | https://github.com/simonbengtsson/jsPDF-AutoTable |
| xlsx (SheetJS) | https://docs.sheetjs.com |
| date-fns | https://date-fns.org |
| bcryptjs | https://www.npmjs.com/package/bcryptjs |
| Lucide React | https://lucide.dev |
| PostgreSQL | https://www.postgresql.org/docs |
| Fonnte WhatsApp API | https://fonnte.com/docs |
| Plus Jakarta Sans | https://fonts.google.com/specimen/Plus+Jakarta+Sans |

---

<div align="center">
  <strong>🧺 LAUNDRY KUSUMA</strong><br>
  <sub>Sistem Manajemen Laundry Profesional</sub><br><br>
  <sub>Dibuat dengan ❤️ menggunakan Next.js 15 + PostgreSQL + Prisma</sub>
</div>
