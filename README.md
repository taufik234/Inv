# Inv — Date Invitation App

Buat undangan kencan interaktif dan aesthetic untuk orang spesialmu.

**Stack**: Vite + React 19 + TypeScript · Convex (backend) · Better Auth · Tailwind CSS v4 · Motion (framer-motion)

## Fitur

- Undangan interaktif: proposal → tiket digital (3 template: **Modern**, **Luxury**, **Brut**)
- Penerima balas "Mau banget!" → tiket + konfeti
- Dashboard kelola undangan (status, salin link, hapus)
- Download tiket PNG + share WhatsApp
- Dark/light mode
- 3 template tiket: `modern` (rose), `luxury` (amber/serif), `brut` (neobrutalism)

## Struktur

```
convex/          Backend: schema, mutations, queries, auth, OG route
src/pages/       Landing, GuestCreate, GuestSuccess, Invitation, Dashboard, Login, SignUp
src/components/  UI + ticket-card dispatcher (modern/luxury/brut)
src/lib/         Hooks (useTheme, useTicketActions, useInvitationData), auth-client
```

## Setup lokal

### 1. Prasyarat
- Node.js ≥ 18
- Akun [Convex](https://convex.dev) (free tier cukup)

### 2. Install dependency
```bash
npm install
```

### 3. Konfigurasi Convex
```bash
npx convex dev
```
Perintah ini: buat deployment, generate `convex/_generated/`, dan set `CONVEX_DEPLOYMENT` di `.env.local`.

### 4. Env vars
Salin ke `.env.local`:

```
CONVEX_DEPLOYMENT=<dari npx convex dev>
VITE_CONVEX_URL=<url *.convex.cloud>
VITE_CONVEX_SITE_URL=<url *.convex.site>
VITE_SITE_URL=http://localhost:5173
```

### 5. Jalankan dev
```bash
npm run dev
```

## Better Auth

Auth memakai Better Auth + `@convex-dev/better-auth` (email + password). Konfigurasi di `convex/auth.ts`, provider list di `convex/auth.config.ts`. Auth component disetup otomatis via `npx convex dev` (tambahkan di `convex/convex.config.ts`).

## Scripts

```bash
npm run dev      # Vite dev server
npm run build    # Production build
npm run preview  # Preview build
npm run lint     # TypeScript check (tsc --noEmit)
```

## Deploy

```bash
npx convex deploy
npm run build
```
Untuk Vercel: import repo, build command `npm run build`, output `dist`, set env vars (`VITE_CONVEX_URL`, `VITE_CONVEX_SITE_URL`). OG preview route served dari `convex/http.ts` (path `/i/{id}`).

## Keamanan

- Mutation `create`: `userId` ditentukan **server** dari auth — client tak bisa spoof.
- Mutation `remove`: owner-only, butuh login.
- `claimLocal`: hanya klaim undangan yang belum punya pemilik.
