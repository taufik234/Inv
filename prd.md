# Product Requirements Document (PRD)
## Aplikasi Date Invitation (Next.js)

### 1. Ringkasan Proyek
Proyek ini bertujuan untuk mengembangkan ulang dan meningkatkan skala aplikasi "Date Invitation" dari sebuah halaman HTML/JS statis menjadi aplikasi web full-stack menggunakan **Next.js**. Sistem baru ini akan memiliki Landing Page untuk pemasaran, serta Dashboard bagi pengguna untuk membuat, mengelola, dan melacak status undangan kencan mereka.

### 2. Tujuan & Sasaran
* **Transisi Teknologi:** Memindahkan logika *state* lokal dan *URL hash* menjadi sistem berbasis *database* untuk persistensi data yang lebih baik.
* **Retensi Pengguna:** Memungkinkan pengguna untuk mendaftar, login, dan melihat riwayat undangan mereka.
* **Interaktivitas:** Memungkinkan penerima undangan (invitee) untuk memberikan respon secara *real-time* yang dapat dilihat oleh pembuat undangan di Dashboard.

### 3. Target Pengguna
* **Generasi Z dan Milenial:** Pengguna yang mencari cara unik, interaktif, dan *aesthetic* untuk mengajak seseorang berkencan.

### 4. Arsitektur Halaman
Aplikasi akan dibagi menjadi tiga area utama:
1. **Landing Page (`/`)**
   * *Hero Section*: Pengenalan aplikasi dengan *Call to Action* (CTA) "Buat Undangan Sekarang".
   * *Features Section*: Penjelasan fitur (Gratis, Kustomisasi, Interaktif, Respons Real-time).
   * *Testimonial / Preview*: Menampilkan contoh hasil undangan.
2. **Dashboard Pengguna (`/dashboard`)**
   * *Authentication*: Login/Register (Google OAuth & Email).
   * *List Undangan*: Tabel atau grid berisi undangan yang pernah dibuat (Status: Menunggu, Diterima, Ditolak).
   * *Create Invitation*: Form *wizard* (seperti tab pada versi lama) untuk membuat undangan baru (Upload Foto, Nama, Tanggal, dll).
   * *Detail/Analytics*: Melihat respon detail dari penerima (waktu yang dipilih, aktivitas, *dress code*).
3. **Halaman Publik Undangan (`/i/[id]`)**
   * Halaman unik yang dibagikan ke penerima.
   * Menampilkan alur interaktif (Mau kencan? -> Pilih Jadwal -> Pilih Aktivitas -> Tiket Kencan).
   * Hasil pilihan (jadwal, aktivitas, pesan) akan dikirim kembali ke *database* dan memperbarui status di Dashboard pengirim.

### 5. Fitur Utama (MVP)
* **Autentikasi:** Integrasi NextAuth.js (Google, GitHub, Email/Password).
* **Upload Foto:** Menggunakan layanan seperti AWS S3, Cloudinary, atau Supabase Storage untuk menyimpan foto undangan (tidak lagi mengandalkan Base64 yang memperberat URL).
* **Generator Tautan Pendek:** Setiap undangan memiliki ID unik yang otomatis menghasilkan tautan pendek (misal: `domain.com/i/xyz123`).
* **Sistem Anti-Tolak (Trap Button):** Tombol "Tidak" yang menghindar saat disorot tetap dipertahankan sebagai *easter egg* interaktif.
