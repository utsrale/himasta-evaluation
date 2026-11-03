<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# HIMASTA Evaluation System — Codebase & Harness Guide 🌟

> **Master Architecture & Context Document for AI Coding Agents & Harnesses**  
> (Compatible with Claude Code, Cursor, Windsurf, Roo Code / Cline, Codex, Aider, and Antigravity)

Sistem evaluasi kinerja staf dan peserta magang HIMASTA UNS 2026 (Kabinet Lintang Loka). Dibangun dengan arsitektur serverless Next.js 16 (App Router), React 19, Tailwind CSS v4, dan Supabase PostgreSQL.

---

## 1. Tech Stack & Environment

| Component | Technology / Version | Notes |
| :--- | :--- | :--- |
| **Framework** | Next.js `16.2.6` | App Router, Turbopack default (`npm run dev / build`) |
| **Library** | React `19.2.4` / React DOM `19.2.4` | Modern React Hooks, client/server components separation |
| **Styling** | Tailwind CSS `^4.0` | Uses `@tailwindcss/postcss`, defined in `src/app/globals.css` |
| **Database** | Supabase (PostgreSQL) | Client `@supabase/supabase-js ^2.106.2` |
| **Icons** | Lucide React `^1.16.0` | Feather-derived SVG icon set |
| **Data Export** | `xlsx` (SheetJS) `^0.18.5` | Multi-sheet workbook builder for Excel downloads |
| **Language** | TypeScript `^5.0` | Strict typing with custom database & payload interfaces |
| **Host / OS** | Windows / Node.js `v20+` | Commands run in Windows PowerShell. Prefix with `rtk` if RTK is installed |

---

## 2. Directory & File Map

```
himasta-evaluation/
├── .env.local                    # Local environment secrets (passcode & Supabase keys)
├── .gitignore                    # Git ignore patterns (.env*, node_modules, .next, etc.)
├── AGENTS.md                     # Master AI Agent & Harness guide (this file)
├── CLAUDE.md                     # Points to @AGENTS.md for Claude Code
├── db.json                       # Legacy local JSON mock database (pre-Supabase migration)
├── eslint.config.mjs             # ESLint configuration (Flat config for Next.js 16)
├── next-env.d.ts                 # Next.js TypeScript declarations
├── next.config.ts                # Next.js configuration
├── package.json                  # Dependencies & npm scripts
├── postcss.config.mjs            # PostCSS configuration for Tailwind v4
├── README.md                     # Human-facing project overview & screenshots
├── Rekap Nilai.xlsx              # Reference Excel sheet for routine evaluations
├── tsconfig.json                 # TypeScript compiler options & `@/*` path alias
│
├── public/                       # Static public assets (screenshots & logos)
│   ├── favicon.ico
│   ├── ss_admin_dash.png
│   ├── ss_admin_login.png
│   ├── ss_staf_form.png
│   └── ss_staf_login.png
│
├── scripts/                      # Tooling, seeders & diagnostic scripts
│   ├── check-emails.js           # Validates student UNS emails against staff database
│   ├── diagnose.js               # Diagnostic script for database connectivity
│   ├── extract_interns.py        # Python script to parse interns from 'penilaian semuanya.xlsx'
│   ├── google-apps-script-template.js # Webhook script deployed to Google Sheets (10 sheets)
│   ├── interns_extracted.json    # JSON list of 103 interns extracted by python
│   ├── monitor.js                # Live monitoring of evaluation counts in DB
│   ├── seed.js                   # Seeds 40 core HIMASTA staff into Supabase
│   ├── seed-interns.js           # Seeds 103 interns into Supabase with role 'intern'
│   ├── take-screenshot.js        # Headless browser script for taking automated screenshots
│   └── test-e2e.js               # End-to-end integration test runner
│
└── src/
    ├── app/                      # Next.js App Router (pages & API endpoints)
    │   ├── favicon.ico
    │   ├── globals.css           # Global Tailwind CSS v4 styling & color definitions
    │   ├── layout.tsx            # Root layout, Google Fonts (Plus Jakarta Sans), metadata
    │   ├── page.tsx              # User Evaluation Portal (SSO Login, Form, Sequential Flow)
    │   │
    │   ├── admin/
    │   │   └── page.tsx          # Admin Portal (Rankings, Raw Data, Progress, MAGISTA tab)
    │   │
    │   └── api/                  # Backend Serverless API Handlers
    │       ├── staff/route.ts    # GET: Verify email SSO, list targets for evaluator
    │       ├── submit/route.ts   # POST: Validate & record individual evaluation
    │       │
    │       └── admin/
    │           ├── export/route.ts            # GET: Export routine evaluation Excel
    │           ├── periods/route.ts           # GET/POST/PATCH: Manage evaluation periods
    │           ├── rekap/route.ts             # GET/DELETE: Rekap scores & delete evals
    │           └── magista/
    │               ├── route.ts               # GET: Progress and summary data for MAGISTA
    │               ├── export/route.ts        # GET: Export 10-sheet MAGISTA Excel (.xlsx)
    │               └── sync-sheets/route.ts   # POST: Webhook dispatcher to Google Sheets
    │
    └── lib/                      # Core business logic, database helpers & auth
        ├── auth.ts               # Admin passcode verification helper
        ├── db.ts                 # Supabase query helpers, ranking logic, score math
        └── supabase.ts           # Supabase client singleton (supports service_role)
```

---

## 3. The 3 Evaluation Business Models

Aplikasi ini melayani 3 model evaluasi kinerja yang berbeda berdasarkan `period.type`:

### Model 1: Evaluasi Rutin Bulanan (`type: 'routine'`)
* **Subjek yang Dinilai**: Seluruh staf biasa (`role: 'staff'`).
* **Penilai & Pembobotan Resmi**:
  1. **Staf (Peer-to-Peer)**: Bobot **40%** (hanya menilai rekan 1 departemen).
  2. **PHT (Pengurus Harian Terbatas)**: Bobot **50%** (menilai staf di departemennya).
  3. **BPH (Director / Vice Director)**: Bobot **10%** (menilai staf di semua departemen).
* **5 Indikator Penilaian (Skala 1 - 10)**:
  1. Sikap dan Etika (`scoreSikap`)
  2. Komunikasi (`scoreKomunikasi`)
  3. Self Improvement (`scoreImprovement`)
  4. Profesionalisme (`scoreProfesionalisme`)
  5. Leadership (`scoreLeadership`)
* **Rumus Nilai Akhir**:
  $$\text{Final} = (0.40 \times \text{Avg}_{\text{Staff}}) + (0.50 \times \text{Avg}_{\text{PHT}}) + (0.10 \times \text{Avg}_{\text{Director}})$$
* **Tabel Ranking Admin**: Hanya menampilkan staf. PHT dan BPH tidak masuk daftar ranking karena hanya bertindak sebagai penilai.

---

### Model 2: Evaluasi Rapat Pleno (`type: 'pleno'`)
* **Tujuan**: Penilaian kinerja organisasi saat Rapat Pleno tengah/akhir kepengurusan.
* **Aturan Penilai**:
  * **Staf** menilai staf lain (kecuali diri sendiri) dan seluruh PHT di departemennya.
  * **PHT** menilai seluruh staf dan PHT lain di departemennya.
  * **Director & Vice Director**: *Dikecualikan* (tidak menilai pada sesi pleno).
* **7 Indikator Khusus Pleno (Skala 1 - 10)**:
  1. Respect / Menghargai (`scorePlenoRespect`)
  2. Kedisiplinan (`scorePlenoDisiplin`)
  3. Keaktifan Proker (`scorePlenoAktifProker`)
  4. Kepanitiaan (`scorePlenoKepanitiaan`)
  5. Partisipasi Kegiatan Lain (`scorePlenoPartisipasiLain`)
  6. Komunikasi Grup (`scorePlenoKomunikasiGrup`)
  7. Tanggung Jawab (`scorePlenoTanggungJawab`)

---

### Model 3: Evaluasi MAGISTA 2026 (`type: 'magista_fgd' | 'magista_bidang' | 'magista_angkatan'`)
* **Tujuan**: Penilaian seleksi & performa 103 mahasiswa magang (*intern*) HIMASTA.
* **Peserta**: 103 mahasiswa dengan `role: 'intern'` yang terbagi ke dalam 9 Departemen.
* **Penilai**: **Hanya PHT** dari departemen yang bersangkutan (`role: 'pht'`).
* **Diferensiasi Indikator**:
  * **FGD (`magista_fgd`)**:
    1. Sikap dan etika
    2. Komunikasi
    3. Self improvement
    4. Kesesuaian Jawaban
    5. Leadership
  * **Magang Bidang (`magista_bidang`)**:
    1. Sikap dan etika
    2. Kerja sama dan komunikasi
    3. Self improvement
    4. Profesionalisme
    5. Leadership
* **UX Khusus MAGISTA di Portal Form (`src/app/page.tsx`)**:
  * **Tombol "Lewati (Skip) ↷"**: Memungkinkan penilai melewati peserta magang yang tidak hadir.
  * Peserta yang dilewati akan diputar kembali di akhir antrean hingga semua terisi atau difinalkan.
  * Jika sampai di peserta terakhir dan masih ada yang dilewati, muncul **Modal Konfirmasi**:
    - Opsi A: *Selesaikan Sekarang* (peserta absen dibiarkan kosong `null` untuk dinilai panitia kemudian).
    - Opsi B: *Nilai Peserta yang Dilewati* (mengulang antrean peserta yang dilewati).
  * Desain Retro Groovy Psychedelic (*Warm Peach, Burnt Orange `#EA580C`, Soft Amber, Badges*).
* **Multi-Sheet Synchronization (10 Sheets)**:
  * File Excel & Webhook Spreadsheet mencakup 10 lembar:
    1. `Data Rekap Rapi`: Rekapitulasi master 103 peserta.
    2. 9 Sheet Departemen: `Sekre`, `Finance`, `HC`, `TA`, `SE`, `PR`, `Acent`, `Bisdev`, `Medbrand`.
  * Tabel per departemen menampilkan perbandingan berdampingan: blok FGD di kiri, Magang Bidang + Angkatan + Rerata Gabungan di kanan.

---

## 4. Database Schema (Supabase PostgreSQL)

Aplikasi beroperasi di atas 3 tabel utama:

### 1. Tabel `staff`
Menyimpan data anggota inti HIMASTA dan peserta magang.
```sql
CREATE TABLE public.staff (
  id TEXT PRIMARY KEY,                       -- e.g. 'staff_01' atau 'intern_21108062610001'
  name TEXT NOT NULL,                        -- Nama lengkap mahasiswa
  jabatan TEXT NOT NULL,                     -- Nama jabatan (e.g. 'Staff Social Event', 'Peserta Magang (NIM)')
  department TEXT NOT NULL,                  -- Nama departemen (lihat daftar departemen di bawah)
  role TEXT NOT NULL,                        -- Enum: 'director_vice' | 'pht' | 'staff' | 'intern'
  email TEXT NOT NULL                        -- Email student UNS (e.g. 'user@student.uns.ac.id')
);
```

**Daftar 9 Departemen Resmi**:
* `Secretary` (Kode sheet: `Sekre`)
* `Finance` (Kode sheet: `Finance`)
* `Human Capital` (Kode sheet: `HC`)
* `Talent Acquisition` (Kode sheet: `TA`)
* `Social Event` (Kode sheet: `SE`)
* `Public Relation` (Kode sheet: `PR`)
* `Academic and Achievement` (Kode sheet: `Acent`)
* `Business Development` (Kode sheet: `Bisdev`)
* `Media and Branding` (Kode sheet: `Medbrand`)
*(Catatan: `BPH` hanya untuk Director/Vice Director).*

### 2. Tabel `periods`
Menyimpan daftar periode evaluasi.
```sql
CREATE TABLE public.periods (
  id TEXT PRIMARY KEY,                       -- e.g. 'period_mei_2026', 'period_mvbjeuh8'
  name TEXT NOT NULL,                        -- Nama tampilan (e.g. 'Mei 2026', 'MAGISTA FGD')
  status TEXT NOT NULL,                      -- Enum: 'active' | 'inactive'
  type TEXT NOT NULL                         -- Enum: 'routine' | 'pleno' | 'magista_fgd' | 'magista_bidang' | 'magista_angkatan'
);
```

### 3. Tabel `evaluations`
Menyimpan setiap lembar nilai yang dikirimkan.
```sql
CREATE TABLE public.evaluations (
  id TEXT PRIMARY KEY,                       -- e.g. 'eval_0s54ppzpd'
  "periodId" TEXT REFERENCES periods(id),
  "evaluatorId" TEXT REFERENCES staff(id),
  "targetId" TEXT REFERENCES staff(id),
  "scoreSikap" NUMERIC DEFAULT 0,
  "scoreKomunikasi" NUMERIC DEFAULT 0,
  "scoreImprovement" NUMERIC DEFAULT 0,
  "scoreProfesionalisme" NUMERIC DEFAULT 0,
  "scoreLeadership" NUMERIC DEFAULT 0,
  "scorePlenoRespect" NUMERIC DEFAULT 0,
  "scorePlenoDisiplin" NUMERIC DEFAULT 0,
  "scorePlenoAktifProker" NUMERIC DEFAULT 0,
  "scorePlenoKepanitiaan" NUMERIC DEFAULT 0,
  "scorePlenoPartisipasiLain" NUMERIC DEFAULT 0,
  "scorePlenoKomunikasiGrup" NUMERIC DEFAULT 0,
  "scorePlenoTanggungJawab" NUMERIC DEFAULT 0,
  "createdAt" TIMESTAMPTZ DEFAULT NOW()
);
```

---

## 5. Environment Variables & Security

File konfigurasi lokal berada di `.env.local`:
```env
# Passcode untuk login ke Portal Admin (/admin)
ADMIN_PASSCODE=himasta2026

# URL Project Supabase
NEXT_PUBLIC_SUPABASE_URL=https://<project-id>.supabase.co

# Public Anon Key (dapat digunakan untuk query umum)
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...

# Secret Service Role Key (Wajib jika Row Level Security / RLS diaktifkan di Supabase)
SUPABASE_SERVICE_ROLE_KEY=ey...
```

### Penanganan RLS (Row Level Security)
Di `src/lib/supabase.ts`, inisialisasi client otomatis memprioritaskan `SUPABASE_SERVICE_ROLE_KEY` (jika tersedia) untuk bypass RLS di server secara aman. Jika tidak ada, client menggunakan `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

---

## 6. API Route Contracts

Semua route berada di `src/app/api/`:

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/staff` | Public / SSO | Mengambil info penilai via `?email=` dan daftar target yang belum dinilai. |
| `POST` | `/api/submit` | Internal | Validasi role/departemen dan menyimpan baris evaluasi baru ke Supabase. |
| `GET` | `/api/admin/periods` | Passcode Bearer | Mengambil daftar seluruh periode penilaian. |
| `POST` | `/api/admin/periods` | Passcode Bearer | Membuat periode baru (`name`, `type`). |
| `PATCH` | `/api/admin/periods` | Passcode Bearer | Mengubah status periode aktif/nonaktif. |
| `GET` | `/api/admin/rekap` | Passcode Bearer | Mengambil rekap rankings, data mentah, dan progres penilai. |
| `DELETE` | `/api/admin/rekap` | Passcode Bearer | Menghapus evaluasi spesifik (`?id=`) atau borongan (`?evaluatorId=&periodId=`). |
| `GET` | `/api/admin/export` | Passcode Query | Menghasilkan unduhan file Excel `.xlsx` untuk rekapitulasi rutin. |
| `GET` | `/api/admin/magista` | Passcode Bearer | Mengambil matriks nilai dan progres PHT untuk periode MAGISTA. |
| `GET` | `/api/admin/magista/export` | Passcode Query | Menghasilkan unduhan file Excel 10-sheet untuk MAGISTA. |
| `POST` | `/api/admin/magista/sync-sheets`| Passcode Bearer | Mengirim payload 10-sheet ke Google Apps Script Webhook. |

---

## 7. Scripts & Maintenance Utilities

* **`node scripts/seed.js`**:
  Memasukkan 40 pengurus inti HIMASTA ke tabel `staff`.
* **`node scripts/seed-interns.js`**:
  Memasukkan 103 peserta magang dari `scripts/interns_extracted.json` ke tabel `staff` (`role: 'intern'`).
* **`python scripts/extract_interns.py`**:
  Ekstraktor nama, NIM, dan departemen dari file Excel referensi `penilaian semuanya.xlsx`.
* **`scripts/google-apps-script-template.js`**:
  Kode Google Apps Script yang disalin ke spreadsheet panitia. Mendukung pembuatan dan pemformatan otomatis 10 tab sheet via HTTP POST (`doPost(e)`).
* **`node scripts/test-e2e.js`**:
  Menjalankan simulasi pengujian end-to-end tanpa merusak data produksi.

---

## 8. Agent Development Rules & Conventions

Saat Anda (atau AI harness lain) melakukan perubahan pada repositori ini:

1. **Next.js 16 App Router Compliance**:
   * Jangan gunakan pola `pages/` lama.
   * Server actions / route handlers menggunakan Web API standar (`Request`, `NextResponse.json`).
   * Hati-hati dengan dynamic route params yang bersifat asynchronous di Next.js 16.
2. **Terminal & Shell Execution (Windows)**:
   * Shell default adalah **Windows PowerShell**.
   * Jangan gunakan operator chaining bash seperti `&&`. Gunakan titik koma `;` jika merangkai perintah (misal: `rtk git add . ; rtk git commit -m "..."`).
   * Selalu gunakan prefix `rtk` untuk menjalankan perintah shell (misal: `rtk npm run build`, `rtk git status`).
3. **Database & Pagination**:
   * Di `src/lib/db.ts`, fungsi `getEvaluations()` menggunakan loop paginasi 1000 baris dengan `.order('createdAt', { ascending: true })` agar tidak terpotong oleh limit default Supabase.
4. **Validasi Wajib Sebelum Menyelesaikan Tugas**:
   * Selalu jalankan `rtk npm run build` untuk memastikan tidak ada kesalahan TypeScript atau compile error Turbopack sebelum menyerahkan hasil ke pengguna.
