"use client"

import { useState, useCallback } from "react"
import { getDateNightTitle } from "./date-title"

type TicketLike = {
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

// #7: DRY — copy passcode, download PNG, share WhatsApp. Dipakai 3 template tiket.
export function useTicketActions(invitation: TicketLike, passCode: string) {
  const [copied, setCopied] = useState(false)
  const [isDownloading, setIsDownloading] = useState(false)

  const copy = useCallback(async () => {
    const text = `#${passCode}`
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text)
      } else {
        const ta = document.createElement("textarea")
        ta.value = text
        document.body.appendChild(ta)
        ta.select()
        document.execCommand("copy")
        document.body.removeChild(ta)
      }
    } catch { /* silent */ }
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }, [passCode])

  const download = useCallback(async (ticketRef: React.RefObject<HTMLDivElement | null>) => {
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

  const shareWhatsApp = useCallback(() => {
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

  return { copied, isDownloading, copy, download, shareWhatsApp }
}
