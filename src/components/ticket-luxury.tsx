"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import {
  Sparkles,
  Moon,
  Sun,
  Heart,
  Calendar,
  Clock,
  MapPin,
  ExternalLink,
  Lock,
  Copy,
  Check,
} from "lucide-react"
import { TicketActions } from "./ticket-actions"
import { Countdown } from "./countdown"
import { useTicketActions } from "../lib/use-ticket-actions"
import type { TicketData } from "./ticket-card"

// Template luxury: theme amber/gold, selalu dark-premium, serif Playfair.
// Barcode & shimmer via CSS class (globals.css). Pakai ref yang sama utk download PNG.
export function TicketCardLuxury({
  invitation,
  passCode,
  ticketRef,
}: {
  invitation: TicketData
  passCode: string
  ticketRef: React.RefObject<HTMLDivElement | null>
}) {
  const [isDark, setIsDark] = useState(true)
  const { copied, copy } = useTicketActions(invitation, passCode)

  const locName = invitation.locationName || invitation.location
  const locUrl = invitation.locationUrl
  const sender = invitation.senderName || "Arranged by"
  const activities = invitation.activities
    ? invitation.activities.split(",").map(a => a.trim()).filter(Boolean).slice(0, 3)
    : []

  const dateStr = invitation.dateSelected
    ? new Date(invitation.dateSelected + "T12:00:00").toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : ""

  const toggleTheme = () => setIsDark(d => !d)

  // — kolom data bisa hilang sebagian; fallback karena semua field optional —
  return (
    <div className="w-full text-amber-50/90 selection:bg-amber-500/30">
      {/* Top Floating Controls */}
      <div className="mb-6 flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-amber-400" />
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-amber-200/60">
            Premium Invitation
          </span>
        </div>
        <button
          onClick={toggleTheme}
          aria-label={isDark ? "Switch to light" : "Switch to dark"}
          className="flex h-7 w-14 items-center rounded-full p-1 transition-colors duration-300 border border-amber-400/30 bg-stone-900"
        >
          <div className={`flex h-5 w-5 items-center justify-center rounded-full shadow-md bg-amber-400 ${isDark ? "ml-auto" : ""}`}>
            {isDark ? <Moon className="h-3 w-3 text-stone-900" /> : <Sun className="h-3 w-3 text-stone-900" />}
          </div>
        </button>
      </div>

      {/* Ticket Card */}
      <motion.div
        initial={{ opacity: 0, y: 20, rotateX: -10 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="relative"
        style={{ perspective: 1000 }}
      >
        <div
          ref={ticketRef}
          className={`shimmer-border relative overflow-hidden rounded-[1.5rem] border border-amber-400/20 shadow-2xl shadow-black/70 transition-colors duration-500 ${
            isDark
              ? "bg-gradient-to-br from-stone-950 to-[#1a1410]"
              : "bg-gradient-to-br from-stone-100 to-amber-50"
          }`}
        >
          {/* Background Ornament */}
          <div className="pointer-events-none absolute -right-20 -top-20 text-amber-400/5">
            <svg width="200" height="200" viewBox="0 0 200 200" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="100" cy="100" r="80" />
              <circle cx="100" cy="100" r="60" />
              <circle cx="100" cy="100" r="40" />
            </svg>
          </div>

          {/* ── MAIN BODY ── */}
          <div className="relative p-8">
            <div className="mb-10 text-center">
              <p className={`mb-2 text-[10px] uppercase tracking-[0.3em] ${isDark ? "text-amber-200/50" : "text-amber-700/60"}`}>
                You are cordially invited to
              </p>
              <h1
                className="text-5xl font-bold tracking-tight"
                style={{ fontFamily: "var(--font-playfair)", color: isDark ? "#fffbeb" : "#292524" }}
              >
                {invitation.inviteeName}
              </h1>
              <div className={`mx-auto mt-4 h-px w-24 ${isDark ? "bg-amber-400/30" : "bg-amber-500/30"}`} />
            </div>

            {invitation.photoUrl && (
              <div className="mb-8 flex justify-center">
                <div className="h-20 w-20 overflow-hidden rounded-full border border-amber-400/30 shadow-lg">
                  <img src={invitation.photoUrl} alt={`Foto ${invitation.inviteeName}`} className="h-full w-full object-cover" />
                </div>
              </div>
            )}

            <div className="mb-8 flex flex-col items-center text-center">
              <div className="heartbeat mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-amber-400/10 text-amber-300 shadow-lg">
                <Heart className="h-10 w-10 fill-current" />
              </div>
              <p className={`mb-1 text-[10px] uppercase tracking-[0.3em] ${isDark ? "text-amber-300/70" : "text-amber-600/70"}`}>
                The Occasion
              </p>
              <p className="text-2xl font-semibold" style={{ fontFamily: "var(--font-playfair)", color: isDark ? "#fffbeb" : "#292524" }}>
                {invitation.message || "Momen Spesial"}
              </p>
            </div>

            <div className={`mb-8 grid grid-cols-2 gap-px overflow-hidden rounded-xl border ${isDark ? "border-amber-400/10" : "border-amber-500/20"}`}>
              <div className={`p-4 text-center ${isDark ? "bg-stone-900/50" : "bg-amber-50"}`}>
                <Calendar className={`mx-auto mb-2 h-4 w-4 ${isDark ? "text-amber-300" : "text-amber-600"}`} />
                <p className={`text-[10px] uppercase tracking-widest ${isDark ? "text-amber-200/60" : "text-amber-700/70"}`}>Date</p>
                <p className="mt-1 text-sm font-semibold" style={{ color: isDark ? "#fef3c7" : "#44403c" }}>{dateStr || "—"}</p>
              </div>
              <div className={`p-4 text-center ${isDark ? "bg-stone-900/50" : "bg-amber-50"}`}>
                <Clock className={`mx-auto mb-2 h-4 w-4 ${isDark ? "text-amber-300" : "text-amber-600"}`} />
                <p className={`text-[10px] uppercase tracking-widest ${isDark ? "text-amber-200/60" : "text-amber-700/70"}`}>Time</p>
                <p className="mt-1 text-sm font-semibold" style={{ color: isDark ? "#fef3c7" : "#44403c" }}>{invitation.timeSelected || "—"} WIB</p>
              </div>
            </div>

            {locName && (
              <div className="mb-8 text-center">
                <div className="flex items-center justify-center gap-2">
                  <MapPin className={`h-4 w-4 ${isDark ? "text-amber-300" : "text-amber-600"}`} />
                  <span className={`text-[10px] uppercase tracking-widest ${isDark ? "text-amber-200/60" : "text-amber-700/70"}`}>Venue</span>
                </div>
                <p className="mt-1 text-lg font-semibold" style={{ fontFamily: "var(--font-playfair)", color: isDark ? "#fef3c7" : "#44403c" }}>
                  {locName}
                </p>
                {locUrl && (
                  <a
                    href={locUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`mt-2 inline-flex items-center gap-1 text-xs underline-offset-4 hover:underline ${isDark ? "text-amber-300 hover:text-amber-200" : "text-amber-700 hover:text-amber-900"}`}
                  >
                    View on Maps <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            )}

            <div className="mb-6">
              <p className={`mb-3 text-center text-[10px] uppercase tracking-[0.3em] ${isDark ? "text-amber-200/60" : "text-amber-700/70"}`}>
                Itinerary
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {activities.map((act, i) => (
                  <span key={i} className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${isDark ? "border-amber-400/20 bg-amber-400/5 text-amber-100" : "border-amber-500/20 bg-amber-100/50 text-amber-900"}`}>
                    <span className="h-1 w-1 rounded-full bg-amber-400" /> {act}
                  </span>
                ))}
              </div>
            </div>

            {invitation.dressCode && (
              <div className={`mb-8 text-center text-xs ${isDark ? "text-amber-200/80" : "text-amber-900/80"}`}>
                <span className={`uppercase tracking-widest text-[10px] mr-2 ${isDark ? "text-amber-300/50" : "text-amber-700/60"}`}>Dress Code:</span>
                <span className="font-semibold">{invitation.dressCode}</span>
              </div>
            )}

            {invitation.message && (
              <div className={`relative rounded-xl border p-6 text-center ${isDark ? "border-amber-400/10 bg-amber-400/5" : "border-amber-500/20 bg-amber-500/10"}`}>
                <div className={`absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 px-2 text-[10px] uppercase tracking-[0.3em] ${isDark ? "bg-stone-950 text-amber-300" : "bg-stone-100 text-amber-700"}`}>
                  A Note
                </div>
                <p className={`pt-2 text-base italic ${isDark ? "text-amber-50/90" : "text-stone-800/90"}`} style={{ fontFamily: "var(--font-playfair)" }}>
                  “{invitation.message}”
                </p>
              </div>
            )}

            {/* Fase 4: countdown ke tanggal kencan */}
            {invitation.dateSelected && (
              <div className="mb-6">
                <p className={`mb-2 text-center text-[10px] uppercase tracking-[0.3em] ${isDark ? "text-amber-200/60" : "text-amber-700/70"}`}>
                  Hitung Mundur
                </p>
                <Countdown dateSelected={invitation.dateSelected} />
              </div>
            )}
          </div>

          {/* ── PERFORATION DIVIDER ── */}
          <div className="relative h-10">
            <div className={`absolute left-0 top-1/2 -ml-5 h-10 w-10 -translate-y-1/2 rounded-full ${isDark ? "bg-stone-950" : "bg-stone-100"}`} />
            <div className={`absolute inset-x-10 top-1/2 -translate-y-1/2 border-t-2 border-dashed ${isDark ? "border-amber-400/20" : "border-amber-500/25"}`} />
            <div className={`absolute right-0 top-1/2 -mr-5 h-10 w-10 -translate-y-1/2 rounded-full ${isDark ? "bg-stone-950" : "bg-stone-100"}`} />
          </div>

          {/* ── STUB SECTION ── */}
          <div className={`flex flex-col items-center p-6 pt-2 ${isDark ? "bg-stone-950/80" : "bg-stone-200/60"}`}>
            <div className="mb-4 flex items-center gap-2">
              <Lock className="h-3 w-3 text-emerald-500" />
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-emerald-500">Verified Pass</span>
            </div>

            <div className="barcode mb-4 h-12 w-[220px] rounded-sm opacity-80" />

            <button
              onClick={copy}
              className="group flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/5 py-1.5 px-4 transition-all hover:bg-amber-400/10"
            >
              <span className="font-mono text-xs tracking-wider text-amber-200">#{passCode}</span>
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5 text-amber-300" />}
            </button>

            <p className="mt-4 text-[11px] uppercase tracking-[0.2em] text-amber-200/40" style={{ fontFamily: "var(--font-playfair)" }}>
              {sender}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Action buttons (shared) */}
      <TicketActions invitation={invitation} passCode={passCode} ticketRef={ticketRef} />
    </div>
  )
}