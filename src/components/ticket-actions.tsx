"use client"

import { Download, Loader2, MessageCircle } from "lucide-react"
import { motion } from "framer-motion"
import { useTicketActions } from "../lib/use-ticket-actions"
import type { TicketData } from "./ticket-card"

type ActionsProps = {
  invitation: TicketData
  passCode: string
  ticketRef: React.RefObject<HTMLDivElement | null>
}

// Tombol aksi bersama 3 template tiket: download PNG + share WhatsApp.
// Logika di-useTicketActions (DRY, #7).
export function TicketActions({ invitation, passCode, ticketRef }: ActionsProps) {
  const { isDownloading, download, shareWhatsApp } = useTicketActions(invitation, passCode)

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.5 }}
      className="mt-6 grid grid-cols-2 gap-3"
    >
      <button
        onClick={() => download(ticketRef)}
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
        onClick={shareWhatsApp}
        className="flex items-center justify-center gap-2 rounded-2xl bg-[#25D366] py-3.5 font-semibold text-white shadow-lg shadow-[#25D366]/20 transition-all hover:bg-[#1ebe5a] active:scale-95"
      >
        <MessageCircle className="h-4 w-4 fill-current" />
        <span className="text-sm">WhatsApp</span>
      </button>
    </motion.div>
  )
}
