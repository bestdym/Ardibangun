# Karang Taruna Ardibangun — Portal & Ekosistem Digital

Aplikasi web terpadu untuk **Karang Taruna Ardibangun** yang dibangun menggunakan **React + TypeScript + Vite + Tailwind CSS** di sisi frontend, dan **Supabase** (PostgreSQL, Auth, Row Level Security, & Storage) di sisi backend.

## Fitur Utama

1. **Portal Publik (`/`)**
   - Profil & ringkasan statistik organisasi
   - **Agenda & Kegiatan**
   - **Transparansi Kas** (rekap pemasukan, pengeluaran, saldo, dan riwayat transaksi)
   - **Berita & Pengumuman** dengan modal baca lengkap
   - **Direktori Pengurus & Anggota**
   - **Kotak Aspirasi Warga** (bisa diisi langsung oleh masyarakat umum)
2. **Autentikasi Khusus Pengurus & Admin (`/login`)**
   - Tidak ada pendaftaran publik (`/register`) — akun dikelola secara terpusat oleh Admin lewat Supabase Dashboard.
   - Hanya akun dengan `role = 'admin'` atau `role = 'pengurus'` yang dapat masuk ke `/dashboard`.
3. **Dashboard Pengurus (`/dashboard`)**
   - Manajemen Agenda Kegiatan (tambah, ubah status, hapus)
   - Pencatatan Kas Organisasi (pemasukan/pengeluaran)
   - Publikasi Berita & Pengumuman (draft / published)
   - Edit Profil Pribadi & Manajemen Role Pengurus/Anggota (khusus `admin`)
   - Tinjauan & Tindak Lanjut Aspirasi Warga

---

## Cara Menjalankan Proyek

### 1. Instalasi Dependensi
```bash
npm install
```

### 2. Konfigurasi `.env` & Supabase
1. Pastikan `.env` berisi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` dari **Project Settings → API** di Supabase Dashboard.
2. Di Supabase Dashboard → **Authentication → Providers / User Signups**, disarankan menonaktifkan **Allow new users to sign up** agar tidak ada pendaftaran dari luar.
3. Buat akun pengurus/admin melalui **Authentication → Users → Add user** (centang **Auto Confirm User**), lalu set `role` di tabel `public.profiles` menjadi `'admin'` atau `'pengurus'`:
   ```sql
   update public.profiles
   set role = 'admin', position = 'Ketua Karang Taruna', division = 'Pengurus Inti'
   where email = 'email-admin@contoh.com';
   ```

### 3. Jalankan Server Pengembangan
```bash
npm run dev
```

### 4. Build Produksi
```bash
npm run build
```
