"use client"

import { useState, useCallback } from "react"
import { Download, Loader2, MessageCircle } from "lucide-react"
import { motion } from "framer-motion"
import { getDateNightTitle } from "../lib/date-title"

type ActionsProps = {
  invitation: {
    _id: string
    inviteeName: string
    senderName?: string
    dateSelected?: string
    timeSelected?: string
    locationName?: string
    locationUrl?: string
    location?: string
    activities?: string
    dressCode?: string
    message?: string
  }
  passCode: string
  ticketRef: React.RefObject<HTMLDivElement | null>
}

// Tombol aksi yang dipakai kedua template tiket: download PNG + share WhatsApp
export function TicketActions({ invitation, passCode, ticketRef }: ActionsProps) {
  const [copied, setCopied] = useState(false)
  const [isDownloading, setIsDownloading] = useState(false)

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
  }, [invitation.inviteeName, ticketRef])

  const handleSendWhatsApp = useCallback(() => {
    const sender = invitation.senderName || "Seseorang"
    const locName = invitation.locationName || invitation.location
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
  }, [invitation, passCode])

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.5 }}
      className="mt-6 grid grid-cols-2 gap-3"
    >
      <button
        onClick={handleDownload}
        disabled={isDownloading}
        className="flex items-center justify-center gap-2 rounded-2xl py-3.5 font-semibold transition-all active:scale-95 disabled:opacity-70 disabled:active:scale-100 bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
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
  )
}