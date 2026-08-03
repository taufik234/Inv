"use client"

import { useEffect, useRef, useState } from "react"
import QRCode from "qrcode"
import { Copy, Share2, Download, MessageCircle } from "lucide-react"

// Fase 4: QR + share multi-target (WA, IG, X) via navigator.share bila ada.
export function ShareBox({ url, inviteeName }: { url: string; inviteeName: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [downloading, setDownloading] = useState(false)

  // Render QR ke canvas.
  useEffect(() => {
    if (!canvasRef.current) return
    QRCode.toCanvas(canvasRef.current, url, {
      width: 160,
      margin: 1,
      color: { dark: "#18181b", light: "#ffffff" },
    }).catch(() => { /* silent */ })
  }, [url])

  const text = `Ajak ${inviteeName} kencan!`

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: "Date Invitation", text, url })
      } catch { /* dibatalkan user */ }
    } else {
      try {
        await navigator.clipboard.writeText(url)
      } catch { /* silent */ }
    }
  }

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(url)
    } catch { /* fallback */ }
  }

  const handleDownloadQR = () => {
    const c = canvasRef.current
    if (!c) return
    setDownloading(true)
    const link = document.createElement("a")
    link.download = `QR-Undangan-${inviteeName.replace(/\s+/g, "_")}.png`
    link.href = c.toDataURL("image/png")
    link.click()
    setTimeout(() => setDownloading(false), 500)
  }

  return (
    <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Bagikan undangan</span>
        <canvas ref={canvasRef} className="rounded-lg border border-zinc-200 bg-white dark:border-zinc-700" aria-label="QR kode undangan" />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={handleShare}
          className="flex items-center justify-center gap-2 rounded-lg bg-zinc-900 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
        >
          <Share2 className="h-4 w-4" />
          Bagikan
        </button>
        <button
          onClick={handleCopyUrl}
          className="flex items-center justify-center gap-2 rounded-lg border border-zinc-300 py-2.5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          <Copy className="h-4 w-4" />
          Salin link
        </button>
        <button
          onClick={handleDownloadQR}
          disabled={downloading}
          className="flex items-center justify-center gap-2 rounded-lg border border-zinc-300 py-2.5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          <Download className="h-4 w-4" />
          {downloading ? "..." : "QR PNG"}
        </button>
        <a
          href={`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 rounded-lg bg-[#25D366] py-2.5 text-sm font-medium text-white transition hover:bg-[#1ebe5a]"
        >
          <MessageCircle className="h-4 w-4 fill-current" />
          WhatsApp
        </a>
      </div>
    </div>
  )
}