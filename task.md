# Roadmap & Task Tracking: 5-Fase Stabilisasi & Fitur

## FASE 1: Critical Bug Fixes (P1 — Stabilisasi Core)
- [x] Bug #1: Fix OG Crawler Redirect (`convex/og.ts`) dari `url="/"` ke `url="/i/{id}"` tanpa merusak navigasi JS.
- [x] Bug #2: OG Metadata Template Preview (Opsi A: `photoUrl` + teks nama/template).
- [x] Bug #3: Null/Undefined Guard pada `GuestSuccess` & `Invitation.tsx` + update TypeScript signature.
- [x] Bug #4: Validasi & sanitasi input pada mutation `createInvitation` (trim, limit name ≤60 & message ≤500, validasi waktu non-past, clean activities format) + UI error feedback di `GuestCreate`.

## FASE 2: Refactoring & Security (P2)
- [x] #5: User Sync / Claim Local Invitations ke user login via mutation `claimLocal`.
- [x] #6: Audit & rapikan padding navbar (`pt-16`) di mobile & desktop. (`main.pt-16` global = h-16 navbar, konsisten semua halaman; tak perlu ubah.)
- [x] #7: Buat custom hook `useTicketActions` (DRY) untuk 3 template tiket.
- [x] #8: Eliminasi double-fetch query Convex dengan custom hook `useInvitationData`.
- [x] #9: Proteksi mutation `create` & `respond`/`accept` dengan auth check.
- [x] #10: Lengkapi `README.md` (setup Convex, Better Auth, env, & deploy) + `.env.example`.

## FASE 3: Core Flow & Interactive (P3)
- [x] Fitur Edit Undangan di route `/guest/{id}/edit` (reuse `GuestCreate` + update mutation).
- [x] Handling 3 status (`PENDING`, `ACCEPTED`, `REJECTED`) di `Invitation.tsx` + tombol Tolak + fallback UI saat ditolak ("Pensé").

## FASE 4: Ticket Interactivity & Sharing (P4)
- [ ] Live Countdown Timer ke `dateSelected` dengan dukungan `prefers-reduced-motion`.
- [ ] QR Code generator & Web Share API (`navigator.share`) + tombol salin cepat (WA, IG, X).

## FASE 5: Polish & PWA (P5)
- [ ] Audio toggle (background music royalty-free) & opsi template Dark/Modern Tech.
- [ ] Setup PWA (`vite-plugin-pwa`, `manifest.json`, icon set, offline shell caching).