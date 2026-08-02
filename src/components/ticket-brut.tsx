"use client"

import { useState, useCallback } from "react"
import { motion } from "framer-motion"
import {
  Heart,
  Calendar,
  Clock,
  MapPin,
  ArrowUpRight,
  CheckCircle,
  Copy,
  Check,
} from "lucide-react"
import { TicketActions } from "./ticket-actions"
import type { TicketData } from "./ticket-card"

// Template brut: neobrutalism, hard shadow, warna primer (merah/kuning/biru),
// mono JetBrains. Selalu light (kontras tinggi di kertas bertekstur).
export function TicketCardBrut({
  invitation,
  passCode,
  ticketRef,
}: {
  invitation: TicketData
  passCode: string
  ticketRef: React.RefObject<HTMLDivElement | null>
}) {
  const [copied, setCopied] = useState(false)
  const mono = { fontFamily: "var(--font-jbmono)" }
  const sans = { fontFamily: "var(--font-grotesk)" }

  const sender = invitation.senderName || "Arranged by"
  const locName = invitation.locationName || invitation.location
  const locUrl = invitation.locationUrl
  const activities = invitation.activities
    ? invitation.activities.split(",").map(a => a.trim()).filter(Boolean).slice(0, 3)
    : []

  const dateStr = invitation.dateSelected
    ? new Date(invitation.dateSelected + "T12:00:00").toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "short",
      })
    : ""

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

  const tagStyles = ["bg-[#FFE500] text-black", "bg-white text-black", "bg-[#FF2D00] text-white"]

  return (
    <div
      className="w-full"
      style={{ ...sans, backgroundColor: "#E8E4E0", backgroundImage: "radial-gradient(#000 1px, transparent 1px)", backgroundSize: "24px 24px" }}
    >
      {/* Top Warning Strip */}
      <div className="mb-3 overflow-hidden border-2 border-black bg-[#FF2D00] brut-shadow">
        <div className="marquee-track py-2">
          {[0, 1].map(i => (
            <span key={i} className="font-bold uppercase tracking-wider px-4 text-xs text-white" style={mono}>
              INVITATION TICKET // EXCLUSIVE ACCESS // DO NOT LOSE //
            </span>
          ))}
        </div>
      </div>

      {/* Main Ticket Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        <div ref={ticketRef} className="relative border-2 border-black bg-white brut-shadow">
          {/* Header Block */}
          <div className="border-b-2 border-black bg-[#FFE500] p-6">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 bg-black" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-black/60" style={mono}>
                  ID: NEO-{passCode.slice(4, 8)}
                </span>
              </div>
              <div className="flex gap-1">
                <div className="h-4 w-4 border-2 border-black bg-white" />
                <div className="h-4 w-4 border-2 border-black bg-[#FF2D00]" />
                <div className="h-4 w-4 border-2 border-black bg-[#00C2FF]" />
              </div>
            </div>
            <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-black/60" style={mono}>
              You are cordially invited to
            </p>
            <h1 className="text-5xl font-bold leading-none tracking-tight text-black">
              {invitation.inviteeName.split(" ").slice(0, 2).map((w, i) => (
                <span key={i}>{w}<br /></span>
              ))}
            </h1>
          </div>

          {/* Heart Badge */}
          <div className="relative z-10 -mt-7 flex justify-center">
            <div className="stamp-wiggle border-2 border-black bg-[#FF2D00] p-3 brut-shadow-sm">
              <Heart className="h-8 w-8 fill-white text-white" />
            </div>
          </div>

          {/* Body Content */}
          <div className="p-6 pt-8">
            {invitation.photoUrl && (
              <div className="mb-6 flex justify-center">
                <div className="h-16 w-16 overflow-hidden rounded-full border-2 border-black">
                  <img src={invitation.photoUrl} alt={`Foto ${invitation.inviteeName}`} className="h-full w-full object-cover" />
                </div>
              </div>
            )}

            {/* Occasion */}
            <div className="mb-8 text-center">
              <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-black/50" style={mono}>
                The Occasion
              </p>
              <p className="text-3xl font-bold text-black">
                {invitation.message || "Momen Spesial"}
              </p>
            </div>

            {/* Date & Time Grid */}
            <div className="mb-6 grid grid-cols-2 border-2 border-black">
              <div className="border-r-2 border-black bg-[#F0F0F0] p-4">
                <div className="mb-2 flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-black" />
                  <span className="text-[10px] font-bold uppercase tracking-widest text-black/60" style={mono}>Date</span>
                </div>
                <p className="text-lg font-bold text-black">{dateStr || "—"}</p>
              </div>
              <div className="bg-white p-4">
                <div className="mb-2 flex items-center gap-2">
                  <Clock className="h-4 w-4 text-black" />
                  <span className="text-[10px] font-bold uppercase tracking-widest text-black/60" style={mono}>Time</span>
                </div>
                <p className="text-lg font-bold text-black">{invitation.timeSelected || "—"}</p>
              </div>
            </div>

            {/* Venue */}
            {locName && (
              <div className="mb-6 border-2 border-black bg-[#00C2FF] p-4 brut-shadow-sm">
                <div className="mb-1 flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-black" />
                  <span className="text-[10px] font-bold uppercase tracking-widest text-black/70" style={mono}>Venue</span>
                </div>
                <p className="text-xl font-bold text-black">{locName}</p>
                {locUrl && (
                  <a href={locUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-black underline" style={mono}>
                    VIEW ON MAPS <ArrowUpRight className="h-3 w-3" />
                  </a>
                )}
              </div>
            )}

            {/* Itinerary Tags */}
            {activities.length > 0 && (
              <div className="mb-6">
                <p className="mb-3 text-center text-[10px] font-bold uppercase tracking-widest text-black/50" style={mono}>Itinerary</p>
                <div className="flex flex-wrap justify-center gap-2">
                  {activities.map((act, i) => (
                    <span key={i} className={`border-2 border-black px-3 py-1.5 text-xs font-bold brut-shadow-sm ${tagStyles[i % 3]}`}>
                      {act}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Dress Code */}
            {invitation.dressCode && (
              <div className="mb-6 border-2 border-dashed border-black p-3 text-center">
                <span className="mr-2 text-[10px] font-bold uppercase tracking-widest text-black/50" style={mono}>Dress Code:</span>
                <span className="text-sm font-bold text-black">{invitation.dressCode}</span>
              </div>
            )}

            {/* Quote Box */}
            <div className="relative mb-4 border-2 border-black bg-[#F5F5F0] p-5">
              <div className="absolute -top-3 left-4 border-2 border-black bg-white px-2 text-[10px] font-bold uppercase tracking-widest" style={mono}>
                A Note
              </div>
              <p className="pt-2 text-base font-medium italic leading-relaxed text-black">
                "{invitation.message || "Malam ini hanya untuk kita berdua."}"
              </p>
            </div>
          </div>

          {/* Perforation */}
          <div className="relative flex h-8 items-center px-4">
            <div className="absolute -ml-6 left-0 top-1/2 h-8 w-8 -translate-y-1/2 rounded-full border-2 border-black bg-[#E8E4E0]" />
            <div className="flex-1 border-t-2 border-dashed border-black" />
            <div className="absolute -mr-6 right-0 top-1/2 h-8 w-8 -translate-y-1/2 rounded-full border-2 border-black bg-[#E8E4E0]" />
          </div>

          {/* Stub Section */}
          <div className="border-t-2 border-black bg-black p-6">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-[#00FF66]" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#00FF66]" style={mono}>Verified Pass</span>
              </div>
              <div className="stamp-wiggle border-2 border-[#FF2D00] px-2 py-0.5">
                <span className="text-[10px] font-bold uppercase text-[#FF2D00]" style={mono}>CONFIRMED</span>
              </div>
            </div>

            {/* Barcode */}
            <div className="mb-4 flex h-14 w-full items-center justify-center gap-1 overflow-hidden border-2 border-white bg-white px-4">
              {[1, 3, 1, 2, 4, 1, 5, 2, 1, 3, 1, 4, 2, 1, 3].map((w, i) => (
                <div key={i} className="h-full bg-black" style={{ width: `${w}px` }} />
              ))}
            </div>

            <div className="flex items-center justify-between">
              <div className="border-2 border-white/30 bg-white/10 px-3 py-1.5">
                <span className="text-xs font-bold tracking-wider text-white" style={mono}>#{passCode}</span>
              </div>
              <button
                onClick={handleCopy}
                aria-label="Salin kode pass"
                className="border-2 border-white bg-white p-1.5 transition-colors hover:bg-[#FFE500] hover:border-[#FFE500]"
              >
                {copied ? <Check className="h-4 w-4 text-black" /> : <Copy className="h-4 w-4 text-black" />}
              </button>
            </div>

            <p className="mt-4 text-center text-[10px] font-bold uppercase tracking-widest text-white/40" style={mono}>
              {sender}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Action buttons */}
      <TicketActions invitation={invitation} passCode={passCode} ticketRef={ticketRef} />
    </div>
  )
}