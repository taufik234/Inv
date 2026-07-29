# Design Specifications
## Aplikasi Date Invitation (Next.js)

### 1. Prinsip Desain
Desain akan mempertahankan estetika dari versi aslinya, yaitu gaya **Minimalis, Elegan, dan Romantis** dengan sentuhan modern *dark-mode-first*. Desain akan menggunakan sistem kelas berbasis utilitas (Tailwind CSS).

### 2. Palet Warna
Berdasarkan referensi CSS sebelumnya [cite: 3], palet warna utama yang digunakan adalah skema "Zinc" untuk dasar dan "Rose" sebagai aksen:
* **Background (Dark):** `#09090b` (Zinc-950) [cite: 3]
* **Surface / Card:** `#111113` [cite: 3]
* **Border:** `#27272a` [cite: 3]
* **Primary Accent (Rose):** `#f43f5e` (Digunakan untuk tombol utama dan ikon hati) [cite: 3]
* **Secondary Accent:** `#fb7185` [cite: 3]
* **Text Primary:** `#fafafa` [cite: 3]
* **Text Muted:** `#a1a1aa` [cite: 3]

### 3. Tipografi
Kombinasi font akan menggunakan Google Fonts [cite: 1]:
* **Font Utama (UI/UX):** `Inter` (bersih dan modern untuk form dan dashboard) [cite: 1].
* **Font Aksen (Judul/Romantis):** `Great Vibes` (untuk teks seperti "Date Invitation" atau "Yeay!") [cite: 1].
* **Font Sekunder (Elegan):** `Cormorant Infant` (untuk tiket atau detail formal) [cite: 1].

### 4. Tech Stack UI
* **Framework:** Next.js (App Router).
* **Styling:** Tailwind CSS.
* **Komponen Dasar:** shadcn/ui (Sangat cocok dengan tema Zinc-950 yang sudah ada di source code lama) [cite: 3].
* **Ikon:** Lucide React (versi React dari *library* Lucide yang digunakan di HTML awal) [cite: 1].
* **Animasi:** Framer Motion (untuk menggantikan transisi tab CSS manual, efek *confetti*, dan interaksi tombol menghindar).

### 5. Komponen UI Utama
1. **Wizard Form (Dashboard):**
   * Menggunakan *Stepper* atau *Progress Bar* (seperti tab indikator di versi HTML).
   * Input teks, *Date Picker*, *Time Picker*, dan tombol pilihan (Aktivitas & Dress Code).
2. **Tiket Kencan (Halaman Undangan):**
   * Desain kartu mirip tiket fisik dengan garis putus-putus (`border-dashed`), kode batang (*barcode*) dekoratif, dan *avatar* melingkar.
3. **Empty State Dashboard:**
   * Tampilan saat pengguna belum membuat undangan (Ilustrasi ikon hati rusak/kosong dengan tombol "Buat Undangan Pertamamu").
