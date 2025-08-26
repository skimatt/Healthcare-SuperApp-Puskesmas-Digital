# 🏥 Healthcare SuperApp: Puskesmas Digital

Aplikasi layanan kesehatan digital terpadu yang dirancang untuk Puskesmas atau klinik. Proyek ini bertujuan untuk mendigitalisasi proses layanan kesehatan, dari pendaftaran pasien hingga manajemen rekam medis, dengan arsitektur modern yang skalabel dan aman.

## 🚀 Fitur Utama

- **Registrasi & Autentikasi**: Sistem login multi-role (Admin, Dokter, Pasien) menggunakan Supabase.
- **Manajemen Pasien**: Dashboard admin untuk mengelola data pasien, termasuk operasi **CRUD** (Create, Read, Update, Delete) yang aman.
- **Arsitektur Modular**: Frontend dan Backend yang terpisah untuk kemudahan perawatan dan skalabilitas.
- **Antarmuka Pengguna Responsif**: Desain yang elegan dan adaptif untuk berbagai ukuran layar.

---

## 🧱 Tumpukan Teknologi

Proyek ini dibangun di atas tumpukan teknologi modern untuk memastikan performa, keamanan, dan efisiensi.

### Frontend

- **Next.js**: Framework React untuk rendering server-side (SSR) dan routing.
- **TypeScript**: Menambahkan tipe data statis untuk kode yang lebih kuat dan mudah dirawat.
- **Tailwind CSS**: Utility-first CSS framework untuk pengembangan UI yang cepat dan konsisten.
- **Shadcn/UI**: Kumpulan komponen UI yang dapat diakses dan dapat disesuaikan.
- **Supabase Auth Helpers**: Integrasi autentikasi yang mulus dengan Next.js.

### Backend

- **Express.js**: Kerangka kerja Node.js yang ringan dan fleksibel untuk membangun API.
- **Supabase Admin Client**: Digunakan untuk mengelola pengguna dan data database secara aman dari sisi server.

### Database

- **Supabase**: Backend-as-a-Service yang menyediakan database PostgreSQL, autentikasi, dan API.

---

## 📁 Struktur Proyek

Proyek ini menggunakan pendekatan **monorepo** dengan struktur folder yang bersih dan terorganisir.

.
├── backend/ # Kode server Express.js dan API
│ ├── src/
│ │ └── index.ts # Endpoint API utama
│ ├── .env # Variabel lingkungan backend
│ └── package.json
│
├── frontend/ # Kode aplikasi Next.js
│ ├── src/
│ │ ├── app/ # Next.js App Router
│ │ │ ├── (auth)/ # Grup rute untuk login & registrasi
│ │ │ └── (dashboard)/ # Grup rute untuk dashboard terproteksi
│ │ │ ├── (admin)/
│ │ │ └── layout.tsx
│ │ ├── components/ # Komponen UI yang dapat digunakan kembali
│ │ │ ├── layouts/
│ │ │ └── ui/
│ │ └── lib/ # Fungsi utilitas (misalnya, Supabase client)
│ ├── .env.local # Variabel lingkungan frontend
│ └── package.json
│
└── README.md

---

## ⚙️ Persiapan dan Instalasi

Ikuti langkah-langkah berikut untuk menjalankan proyek ini di lingkungan lokal Anda.

### Prasyarat

- Node.js (v18 atau lebih baru)
- npm atau yarn
- Akun dan proyek Supabase

### 1. Klon Repositori

```bash
git clone [https://github.com/your-username/puskesmas-super.git](https://github.com/your-username/puskesmas-super.git)
cd puskesmas-super
2. Konfigurasi Database Supabase
Buat proyek baru di Supabase Dashboard.

Buka Table Editor dan jalankan skema SQL yang telah kita buat:

SQL

-- Pastikan ekstensi uuid-ossp diaktifkan untuk generate UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Table: profiles
CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id),
    full_name TEXT NOT NULL,
    phone_number TEXT,
    email TEXT UNIQUE NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('pasien', 'dokter', 'admin')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Mengaktifkan Row Level Security (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their own profile." ON profiles FOR SELECT USING (auth.uid() = id);

-- 2. Table: pasien
CREATE TABLE pasien (
    pasien_id UUID PRIMARY KEY REFERENCES profiles(id),
    birth_date DATE,
    address TEXT,
    nik TEXT UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
ALTER TABLE pasien ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Pasien can view their own data." ON pasien FOR SELECT USING (auth.uid() = pasien_id);

-- Tambahkan tabel dokter, medical_records, appointments, dll. sesuai skema proyek.

-- Hapus trigger lama jika ada
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user;
Di menu Project Settings > API, salin URL dan anon key Anda.

3. Konfigurasi Variabel Lingkungan
Buat dua file .env di folder proyek yang berbeda:

File frontend/.env.local

Code snippet

NEXT_PUBLIC_SUPABASE_URL="[URL_ANDA]"
NEXT_PUBLIC_SUPABASE_ANON_KEY="[ANON_KEY_ANDA]"
File backend/.env

Code snippet

SUPABASE_URL="[URL_ANDA]"
SUPABASE_SERVICE_ROLE_KEY="[SERVICE_ROLE_KEY_ANDA]"
Catatan: Untuk backend, gunakan Service Role Key dari Supabase Anda untuk akses admin.

4. Instalasi Dependensi & Menjalankan Aplikasi
Buka dua terminal terpisah.

Terminal 1 (Frontend)

Bash

cd frontend
npm install
npx shadcn-ui@latest init
npx shadcn-ui@latest add button table dialog label input
npm run dev
Terminal 2 (Backend)

Bash

cd backend
npm install
npm run dev
Aplikasi frontend akan berjalan di http://localhost:3000 dan backend di http://localhost:4000.

🛣️ Pengembangan Lanjutan
Proyek ini adalah fondasi yang kokoh. Beberapa fitur yang bisa dikembangkan lebih lanjut antara lain:

Integrasi AI Chat Assistant untuk konsultasi awal.

Sistem Antrian Online dengan pembaruan real-time.

Dashboard untuk peran Dokter dan Pasien.

Modul Laporan otomatis (PDF/Excel) untuk admin.
```
