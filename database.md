# Database Schema
## Aplikasi Date Invitation (Next.js)

Pendekatan terbaik untuk tumpukan teknologi Next.js ini adalah menggunakan *Relational Database* (seperti PostgreSQL) dikombinasikan dengan ORM seperti **Prisma** atau **Drizzle**.

### 1. Entity Relationship Diagram (ERD) Konseptual
* `User` (1) memiliki banyak (N) `Invitation`
* `Invitation` (1) memiliki satu (1) `Response` (opsional, jika invitee sudah merespon)

### 2. Definisi Tabel

#### Table: `User`
Menyimpan data autentikasi pengirim undangan.
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | UUID / CUID | Primary Key | ID unik pengguna |
| `name` | String | Not Null | Nama pengguna |
| `email` | String | Unique, Not Null | Email untuk login |
| `image` | String | Nullable | URL avatar (OAuth) |
| `created_at` | DateTime | Default(Now()) | Waktu registrasi |

#### Table: `Invitation`
Menyimpan konfigurasi dasar undangan yang dibuat oleh pengirim.
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | UUID / CUID | Primary Key | ID unik yang akan jadi URL `/i/[id]` |
| `user_id` | UUID / CUID | Foreign Key | Relasi ke tabel `User` |
| `invitee_name`| String | Not Null | Nama target yang diajak kencan |
| `photo_url` | String | Nullable | Link foto yang diupload pengirim |
| `status` | Enum | Default('PENDING')| `PENDING`, `ACCEPTED`, `REJECTED` |
| `created_at` | DateTime | Default(Now()) | Waktu undangan dibuat |

#### Table: `Response`
Menyimpan data balasan dari penerima (diisi saat invitee melewati alur *wizard* di halaman publik).
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | UUID / CUID | Primary Key | ID unik respon |
| `invitation_id`| UUID / CUID | Foreign Key, Unique| Relasi 1-to-1 ke `Invitation` |
| `date_selected`| Date | Nullable | Tanggal yang disetujui penerima |
| `time_selected`| String | Nullable | Waktu yang disetujui (Pagi, Siang, dll) |
| `activities` | JSON / String | Nullable | Array aktivitas yang dipilih |
| `dress_code` | String | Nullable | Pilihan dress code |
| `message` | Text | Nullable | Pesan balasan dari penerima |
| `responded_at`| DateTime | Default(Now()) | Waktu penerima merespon |

*Catatan: Pada versi HTML lama, semua data ditentukan oleh PENGIRIM. Di versi Next.js interaktif, pengirim hanya menentukan nama & foto, sedangkan tanggal, waktu, dan aktivitas bisa dipilih langsung oleh PENERIMA di halaman publik.*
