"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { motion } from "framer-motion"
import {
  Heart,
  Calendar,
  Clock,
  MapPin,
  CheckCircle,
  Copy,
  Check,
  Lock,
  Sparkles,
  Ticket,
  Download,
  MessageCircle,
  ExternalLink,
  Loader2,
  Moon,
  Sun,
} from "lucide-react"
import { getDateNightTitle } from "../lib/date-title"
import { useTheme } from "../lib/use-theme"
import type { Id } from "../../convex/_generated/dataModel"

export type TicketData = {
  _id: Id<"invitations">
  senderName?: string
  inviteeName: string
  dateSelected?: string
  timeSelected?: string
  locationName?: string
  locationUrl?: string
  location?: string // legacy
  activities?: string
  dressCode?: string
  message?: string
  photoUrl?: string
}

export function TicketCard({ invitation }: { invitation: TicketData }) {
  const [copied, setCopied] = useState(false)
  const [isDownloading, setIsDownloading] = useState(false)
  const { dark, toggle } = useTheme()
  const barcodeRef = useRef<HTMLCanvasElement>(null)
  const ticketRef = useRef<HTMLDivElement>(null)
  const isDark = dark

  const passCode = `PASS-${invitation._id.slice(4, 12).toUpperCase()}`
  const sender = invitation.senderName || "Seseorang"
  const locName = invitation.locationName || invitation.location
  const locUrl = invitation.locationUrl

  const handleCopy = useCallback(async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(`#${passCode}`)
      } else {
        const ta = document.createElement("textarea")
        ta.value = `#${passCode}`
        document.body.appendChild(ta)
        ta.select()
        document.execCommand("copy")
        document.body.removeChild(ta)
      }
    } catch { /* silent */ }
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }, [passCode])

  // Download ticket as PNG — dynamic import so it never blocks render
  const handleDownload = useCallback(async () => {
    if (!ticketRef.current) return
    setIsDownloading(true)
    try {
      const { default: html2canvas } = await import("html2canvas-pro")
      const canvas = await html2canvas(ticketRef.current, {
        scale: 3,
        useCORS: true,
        backgroundColor: null,
        logging: false,
      })
      const link = document.createElement("a")
      link.download = `Undangan-Date-${invitation.inviteeName.replace(/\s+/g, "_")}.png`
      link.href = canvas.toDataURL("image/png", 1.0)
      link.click()
    } catch (e) {
      console.error("Download gagal:", e)
    } finally {
      setIsDownloading(false)
    }
  }, [invitation.inviteeName])

  // Send via WhatsApp
  const handleSendWhatsApp = useCallback(() => {
    const dateStr = invitation.dateSelected
      ? new Date(invitation.dateSelected + "T12:00:00").toLocaleDateString("id-ID", {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        })
      : "—"
    const text =
      `Hai ${invitation.inviteeName}! 💖%0A%0A` +
      `Kamu mendapatkan undangan date night spesial:%0A%0A` +
      `*${getDateNightTitle(invitation.timeSelected)}* 🎟️%0A%0A` +
      `📅 *Tanggal:* ${dateStr}%0A` +
      `⏰ *Waktu:* ${invitation.timeSelected || "—"} WIB%0A` +
      (locName ? `📍 *Lokasi:* ${locName}%0A` : "") +
      `%0A*The Plan:*%0A${invitation.activities || "—"}%0A%0A` +
      `*Dress Code:* ${invitation.dressCode || "—"}%0A%0A` +
      `Pesan dari ${sender}:%0A"${invitation.message || ""}"%0A%0A` +
      `Kode Pass: ${passCode}`
    window.open(`https://wa.me/?text=${text}`, "_blank")
  }, [invitation, sender, passCode, locName])

  // Barcode — deterministic hash from invitation id
  useEffect(() => {
    const canvas = barcodeRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    const H = 50
    // canvas pixel width = CSS width, supaya 1:1 (ga blur / kepotong)
    canvas.width = canvas.clientWidth || 240
    canvas.height = H
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    const hash = [...String(invitation._id)].reduce((a, c) => a * 31 + c.charCodeAt(0), 7)
    // generate semua bar dulu, hitung total lebar
    const bars: { w: number; gap: number; c: string }[] = []
    let total = 0
    for (let i = 0; i < 75; i++) {
      const w = ((hash * (i + 3) * 11) % 3) + 1
      const gap = ((hash * (i + 5)) % 3) + 1
      if (i % 6 !== 0) {
        total += w
        bars.push({
          w,
          gap,
          c: isDark
            ? (i % 7 === 0 ? "#f43f5e" : "#e4e4e7")
            : (i % 7 === 0 ? "#e11d48" : "#27272a"),
        })
      }
    }
    // total = jumlah lebar bar + gap antar bar (exclude gap terakhir biar simetris)
    const totalWidth = bars.reduce((s, b) => s + b.w + b.gap, 0) - (bars[bars.length - 1]?.gap ?? 0)
    // mulai dari tengah: gap kiri/kanan rata
    let x = (canvas.width - totalWidth) / 2
    for (const b of bars) {
      ctx.fillStyle = b.c
      ctx.fillRect(x, 0, b.w, H)
      x += b.w + b.gap
    }
  }, [dark, invitation._id])

  const activities = invitation.activities
    ? invitation.activities.split(",").map(a => a.trim()).filter(Boolean)
    : []

  return (
    <div
      className={`w-full transition-colors duration-700 selection:bg-rose-500/30 ${
        isDark ? "text-zinc-100" : "text-zinc-900"
      }`}
    >
      {/* Top Floating Controls */}
      <div className="mb-6 flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-rose-500" />
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">
            Preview Mode
          </span>
        </div>

        {/* Sliding Theme Switcher */}
        <button
          onClick={toggle}
          aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
          className={`flex h-7 w-14 items-center rounded-full p-1 transition-colors duration-300 ${
            isDark ? "bg-zinc-800" : "bg-zinc-300"
          }`}
        >
          <motion.div
            layout
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
            className={`flex h-5 w-5 items-center justify-center rounded-full shadow-md ${
              isDark ? "ml-auto bg-rose-500" : "bg-white"
            }`}
          >
            {isDark ? <Moon className="h-3 w-3 text-white" /> : <Sun className="h-3 w-3 text-amber-500" />}
          </motion.div>
        </button>
      </div>

      {/* Ticket */}
      <motion.div
        initial={{ opacity: 0, y: 20, rotateX: -10 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="relative"
        style={{ perspective: 1000 }}
      >
        <div
          ref={ticketRef}
          className={`relative overflow-hidden rounded-[2rem] border shadow-2xl transition-colors duration-500 ${
            isDark
              ? "border-zinc-800/50 bg-gradient-to-br from-zinc-900 to-zinc-950 shadow-black/50"
              : "border-zinc-200/50 bg-white shadow-zinc-400/20"
          }`}
        >
          {/* Decorative Top Glow */}
          <div
            className={`absolute left-0 right-0 top-0 h-40 opacity-50 blur-3xl transition-colors duration-500 ${
              isDark ? "bg-rose-600/10" : "bg-rose-400/10"
            }`}
          />

          {/* ── MAIN BODY ── */}
          <div className="relative p-8">
            {/* Header */}
            <div className="mb-8 flex items-start justify-between">
              <div>
                <p
                  className={`mb-1 font-mono text-xs uppercase tracking-widest ${
                    isDark ? "text-zinc-500" : "text-zinc-400"
                  }`}
                >
                  Invitation For
                </p>
                <h1 className="text-4xl font-bold tracking-tight">
                  {invitation.inviteeName}
                </h1>
              </div>
              <div
                className={`rounded-xl border p-2 ${
                  isDark ? "border-zinc-700 bg-zinc-800/50" : "border-zinc-200 bg-zinc-100"
                }`}
              >
                <Ticket className="h-5 w-5 text-rose-500" />
              </div>
            </div>

            {/* Event Banner */}
            <div
              className={`mb-8 flex items-center justify-between rounded-2xl p-5 transition-colors duration-500 ${
                isDark ? "border border-rose-900/50 bg-rose-950/30" : "border border-rose-100 bg-rose-50"
              }`}
            >
              <div>
                <p
                  className={`mb-1 font-mono text-[10px] uppercase tracking-widest ${
                    isDark ? "text-rose-400/80" : "text-rose-500"
                  }`}
                >
                  Event Type
                </p>
                <p className="text-xl font-bold tracking-tight">
                  {getDateNightTitle(invitation.timeSelected)}
                </p>
              </div>
              {invitation.photoUrl ? (
                <div className="h-12 w-12 overflow-hidden rounded-full">
                  <img
                    src={invitation.photoUrl}
                    alt={`Foto ${invitation.inviteeName}`}
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                <motion.div
                  animate={{ scale: [1, 1.15, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                  className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-500 text-white shadow-lg shadow-rose-500/30"
                >
                  <Heart className="h-6 w-6 fill-current" />
                </motion.div>
              )}
            </div>

            {/* Date & Time */}
            <div className="mb-4 grid grid-cols-2 gap-4">
              {invitation.dateSelected && (
                <div>
                  <div className="mb-1 flex items-center gap-2">
                    <Calendar className="h-3.5 w-3.5 text-rose-500" />
                    <span
                      className={`font-mono text-[10px] uppercase tracking-wider ${
                        isDark ? "text-zinc-500" : "text-zinc-400"
                      }`}
                    >
                      Date
                    </span>
                  </div>
                  <p className="text-base font-semibold">
                    {new Date(invitation.dateSelected + "T12:00:00").toLocaleDateString("id-ID", {
                      weekday: "short",
                      day: "numeric",
                      month: "short",
                    })}
                  </p>
                </div>
              )}
              {invitation.timeSelected && (
                <div>
                  <div className="mb-1 flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 text-rose-500" />
                    <span
                      className={`font-mono text-[10px] uppercase tracking-wider ${
                        isDark ? "text-zinc-500" : "text-zinc-400"
                      }`}
                    >
                      Time
                    </span>
                  </div>
                  <p className="text-base font-semibold">{invitation.timeSelected}</p>
                </div>
              )}
            </div>

            {/* Location */}
            {locName && (
              <div
                className={`mb-8 mt-4 flex items-center justify-between rounded-xl border p-4 transition-colors duration-500 ${
                  isDark ? "border-zinc-800 bg-zinc-900/50" : "border-zinc-200 bg-zinc-50"
                }`}
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <MapPin className="h-5 w-5 flex-shrink-0 text-rose-500" />
                  <div className="overflow-hidden">
                    <span
                      className={`block font-mono text-[10px] uppercase tracking-wider ${
                        isDark ? "text-zinc-500" : "text-zinc-400"
                      }`}
                    >
                      Location
                    </span>
                    <p className="truncate text-sm font-semibold">{locName}</p>
                  </div>
                </div>
                {locUrl && (
                  <a
                    href={locUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`flex flex-shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                      isDark
                        ? "bg-zinc-800 text-rose-400 hover:bg-zinc-700"
                        : "bg-zinc-200 text-rose-600 hover:bg-zinc-300"
                    }`}
                  >
                    Maps <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            )}

            {/* The Plan & Dress Code */}
            <div className="mb-8 space-y-5">
              {activities.length > 0 && (
                <div>
                  <span
                    className={`mb-2 block font-mono text-[10px] uppercase tracking-widest ${
                      isDark ? "text-zinc-500" : "text-zinc-400"
                    }`}
                  >
                    The Plan
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {activities.map((act, i) => (
                      <span
                        key={i}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                          isDark ? "bg-zinc-800/80 text-zinc-200" : "bg-zinc-100 text-zinc-700"
                        }`}
                      >
                        <span className="h-1 w-1 rounded-full bg-rose-500" />
                        {act}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {invitation.dressCode && (
                <div
                  className={`flex items-center justify-between rounded-xl border p-3 transition-colors duration-500 ${
                    isDark ? "border-zinc-800 bg-zinc-900/50" : "border-zinc-200 bg-zinc-50"
                  }`}
                >
                  <span
                    className={`font-mono text-[10px] uppercase tracking-widest ${
                      isDark ? "text-zinc-500" : "text-zinc-400"
                    }`}
                  >
                    Fit Check
                  </span>
                  <span className="text-right text-xs font-semibold">{invitation.dressCode}</span>
                </div>
              )}
            </div>

            {/* Personal Note */}
            {invitation.message && (
              <div
                className={`relative rounded-2xl border p-4 transition-colors duration-500 ${
                  isDark ? "border-rose-500/20 bg-rose-500/5" : "border-rose-200/50 bg-rose-50/80"
                }`}
              >
                <div className="absolute left-3 top-2 font-serif text-4xl opacity-20">“</div>
                <p
                  className={`pt-2 text-center text-xs font-medium italic ${
                    isDark ? "text-rose-200" : "text-rose-800"
                  }`}
                >
                  {invitation.message}
                </p>
              </div>
            )}
          </div>

          {/* ── PERFORATION DIVIDER ── */}
          <div className="relative h-10">
            <div
              className={`absolute left-0 top-1/2 -ml-4 h-8 w-8 -translate-y-1/2 rounded-full transition-colors duration-500 ${
                isDark ? "bg-[#08080A]" : "bg-[#F5F2EE]"
              }`}
            />
            <div
              className={`absolute inset-x-8 top-1/2 -translate-y-1/2 border-t-2 border-dashed transition-colors duration-500 ${
                isDark ? "border-zinc-800" : "border-zinc-300"
              }`}
            />
            <div
              className={`absolute right-0 top-1/2 -mr-4 h-8 w-8 -translate-y-1/2 rounded-full transition-colors duration-500 ${
                isDark ? "bg-[#08080A]" : "bg-[#F5F2EE]"
              }`}
            />
          </div>

          {/* ── STUB SECTION ── */}
          <div
            className={`flex flex-col items-center p-6 pt-2 transition-colors duration-500 ${
              isDark ? "bg-zinc-950/50" : "bg-zinc-50/50"
            }`}
          >
            <div className="mb-3 flex items-center gap-2">
              <Lock className="h-3 w-3 text-emerald-500" />
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-emerald-500">
                Confirmed Pass
              </span>
            </div>

            <canvas
              ref={barcodeRef}
              className="mb-3 h-10 w-[240px] opacity-90"
              aria-hidden="true"
            />

            <button
              onClick={handleCopy}
              className={`group flex items-center gap-2 rounded-full border py-1.5 px-4 transition-all ${
                isDark
                  ? "border-zinc-700 bg-zinc-900 hover:border-rose-500/50 hover:bg-zinc-800"
                  : "border-zinc-300 bg-white hover:border-rose-400 hover:bg-rose-50"
              }`}
            >
              <span className="font-mono text-xs tracking-wider">#{passCode}</span>
              <span
                className={`transition-colors ${
                  copied ? "text-emerald-500" : "text-zinc-500 group-hover:text-rose-500"
                }`}
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              </span>
            </button>

            <p
              className={`mt-4 font-mono text-[10px] uppercase tracking-widest ${
                isDark ? "text-zinc-600" : "text-zinc-400"
              }`}
            >
              Dari {sender}
            </p>
          </div>
        </div>
      </motion.div>

      {/* ── ACTION BUTTONS: Download & WhatsApp ── */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.5 }}
        className="mt-6 grid grid-cols-2 gap-3"
      >
        <button
          onClick={handleDownload}
          disabled={isDownloading}
          className={`flex items-center justify-center gap-2 rounded-2xl py-3.5 font-semibold transition-all active:scale-95 disabled:opacity-70 disabled:active:scale-100 ${
            isDark ? "bg-zinc-100 text-zinc-900 hover:bg-white" : "bg-zinc-900 text-white hover:bg-zinc-800"
          }`}
        >
          {isDownloading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Download className="h-4 w-4" />
          )}
          <span className="text-sm">{isDownloading ? "Processing..." : "Download PNG"}</span>
        </button>

        <button
          onClick={handleSendWhatsApp}
          className="flex items-center justify-center gap-2 rounded-2xl bg-[#25D366] py-3.5 font-semibold text-white shadow-lg shadow-[#25D366]/20 transition-all hover:bg-[#1ebe5a] active:scale-95"
        >
          <MessageCircle className="h-4 w-4 fill-current" />
          <span className="text-sm">WhatsApp</span>
        </button>
      </motion.div>
    </div>
  )
}
