# Goals & Objectives (GOL) - Project Roadmap
## Aplikasi Date Invitation (Next.js)

### 1. Sasaran Bisnis & Produk (Goals)
* **Modernisasi:** Mentransformasi aplikasi undangan kencan dari *tools* sepihak (berbasis *file sharing*) menjadi *platform* interaktif dengan *loop* umpan balik.
* **Akuisisi Pengguna:** Memanfaatkan sifat viral dari undangan (pengirim membagikan tautan ke penerima, penerima mungkin tertarik membuat akun untuk mengundang orang lain).
* **Portofolio & Ekspansi:** Menjadi pondasi *template* aplikasi yang kuat (bisa diekspansi untuk undangan pernikahan, acara santai, dll).

### 2. Fase Pengembangan (Milestones)

#### Phase 1: MVP (Minimum Viable Product) - Minggu 1-2
**Fokus:** Membangun ulang fungsi yang ada saat ini dengan teknologi baru.
* Inisiasi proyek Next.js (App Router) + Tailwind CSS + shadcn/ui.
* Konfigurasi Database (PostgreSQL + Prisma).
* Pembuatan Landing Page statis sederhana.
* Pembuatan fitur *Guest Create* (Membuat undangan tanpa login, tersimpan di *local storage* atau *database* tanpa kepemilikan User ID).

#### Phase 2: Autentikasi & Dashboard - Minggu 3-4
**Fokus:** Retensi dan Manajemen Pengguna.
* Integrasi NextAuth (Login dengan Google).
* Pembuatan UI Dashboard (Tabel List Undangan).
* Implementasi CRUD (Create, Read, Update, Delete) untuk Undangan.
* Integrasi Cloud Storage (Supabase/AWS) untuk upload foto [menggantikan metode Base64 compress yang rawan limitasi URL].

#### Phase 3: Fitur Interaktif Penerima - Minggu 5-6
**Fokus:** Pengalaman Invitee (Penerima Undangan).
* Pembuatan halaman `/i/[id]` dinamis berdasarkan *database*.
* Alur *wizard* penerima:
  * Melihat proposal kencan.
  * *Trap button* untuk tombol "Tidak".
  * Memilih Jadwal, Aktivitas, dan Dress Code (dikirim kembali via API Routes Next.js).
  * *Generate* Tiket Digital (dengan HTML2Canvas).
* *Dashboard Update*: Pengirim dapat melihat notifikasi atau status "Diterima" lengkap dengan jadwal pilihan si dia di dashboard.

#### Phase 4: Optimasi & Peluncuran (Go-Live) - Minggu 7
* SEO & Open Graph Tags (agar saat link di-share di WhatsApp, muncul *preview* gambar dan judul yang cantik).
* Optimasi *loading speed* (Image Optimization Next.js).
* *Deployment* ke Vercel.
* Analisis pengguna dengan Vercel Analytics / Google Analytics.
