"use client"

import { motion } from "framer-motion"
import {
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

// Template tech: dark terminal vibe, grid neon cyan/magenta, mono JetBrains.
export function TicketCardTech({
  invitation,
  passCode,
  ticketRef,
}: {
  invitation: TicketData
  passCode: string
  ticketRef: React.RefObject<HTMLDivElement | null>
}) {
  const { copied, copy } = useTicketActions(invitation, passCode)
  const mono = { fontFamily: "var(--font-jbmono)" }

  const sender = invitation.senderName || "Arranged by"
  const locName = invitation.locationName || invitation.location
  const locUrl = invitation.locationUrl
  const activities = invitation.activities
    ? invitation.activities.split(",").map(a => a.trim()).filter(Boolean).slice(0, 4)
    : []

  const dateStr = invitation.dateSelected
    ? new Date(invitation.dateSelected + "T12:00:00").toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : ""

  return (
    <div className="w-full">
      {/* Terminal header bar */}
      <div className="mb-6 flex items-center justify-between rounded-lg border border-cyan-500/30 bg-zinc-950 px-4 py-2" style={mono}>
        <span className="text-xs text-cyan-400">~/undangan/{passCode.toLowerCase()}</span>
        <span className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
        </span>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        <div
          ref={ticketRef}
          className="relative overflow-hidden rounded-2xl border border-cyan-500/20 bg-zinc-950 text-zinc-100 shadow-2xl shadow-cyan-500/5"
          style={{ fontFamily: "var(--font-grotesk)" }}
        >
          {/* Grid overlay + glow */}
          <div
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{ backgroundImage: "linear-gradient(rgba(34,211,238,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,0.4) 1px, transparent 1px)", backgroundSize: "24px 24px" }}
          />
          <div className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl" />

          <div className="relative p-8">
            {/* Header */}
            <div className="mb-8 flex items-start justify-between">
              <div>
                <p className="mb-1 text-xs font-bold uppercase tracking-widest text-cyan-400" style={mono}>
                  &gt;_ Invitation For
                </p>
                <h1 className="text-4xl font-bold tracking-tight text-zinc-50">{invitation.inviteeName}</h1>
              </div>
              <Heart className="h-6 w-6 text-cyan-400" />
            </div>

            {/* Occasion */}
            <div className="mb-8 rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
              <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-fuchsia-400" style={mono}>
                Occasion
              </p>
              <p className="text-xl font-bold text-zinc-50">{invitation.message || "Momen Spesial"}</p>
            </div>

            {/* Date & time */}
            <div className="mb-8 grid grid-cols-2 gap-4">
              <div>
                <div className="mb-1 flex items-center gap-2">
                  <Calendar className="h-3.5 w-3.5 text-cyan-400" />
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500" style={mono}>Date</span>
                </div>
                <p className="text-sm font-semibold text-zinc-100">{dateStr || "—"}</p>
              </div>
              <div>
                <div className="mb-1 flex items-center gap-2">
                  <Clock className="h-3.5 w-3.5 text-cyan-400" />
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500" style={mono}>Time</span>
                </div>
                <p className="text-sm font-semibold text-zinc-100">{invitation.timeSelected || "—"}</p>
              </div>
            </div>

            {/* Venue */}
            {locName && (
              <div className="mb-8 flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
                <div className="flex items-center gap-3 overflow-hidden">
                  <MapPin className="h-5 w-5 flex-shrink-0 text-cyan-400" />
                  <div className="overflow-hidden">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500" style={mono}>Venue</span>
                    <p className="truncate text-sm font-semibold text-zinc-100">{locName}</p>
                  </div>
                </div>
                {locUrl && (
                  <a href={locUrl} target="_blank" rel="noopener noreferrer" className="flex flex-shrink-0 items-center gap-1 rounded-lg bg-zinc-800 px-2.5 py-1.5 text-xs font-medium text-cyan-400 hover:bg-zinc-700">
                    Maps <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            )}

            {/* Itinerary */}
            {activities.length > 0 && (
              <div className="mb-8">
                <span className="mb-2 block text-[10px] font-bold uppercase tracking-widest text-zinc-500" style={mono}>Itinerary</span>
                <div className="flex flex-wrap gap-2">
                  {activities.map((act, i) => (
                    <span key={i} className={`rounded-full border px-3 py-1 text-xs font-medium ${i % 2 ? "border-fuchsia-500/30 bg-fuchsia-500/10 text-fuchsia-300" : "border-cyan-500/30 bg-cyan-500/10 text-cyan-300"}`}>
                      {act}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Dress code */}
            {invitation.dressCode && (
              <div className="mb-8 flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900/50 p-3">
                <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500" style={mono}>Fit Check</span>
                <span className="text-xs font-semibold text-zinc-100">{invitation.dressCode}</span>
              </div>
            )}

            {/* Countdown */}
            {invitation.dateSelected && (
              <div className="mb-6">
                <span className="mb-2 block text-[10px] font-bold uppercase tracking-widest text-zinc-500" style={mono}>Countdown</span>
                <Countdown dateSelected={invitation.dateSelected} />
              </div>
            )}

            {/* Note */}
            {invitation.message && (
              <div className="relative rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
                <p className="text-center text-xs font-medium italic text-zinc-300">"{invitation.message}"</p>
              </div>
            )}
          </div>

          {/* Perforation */}
          <div className="relative h-10">
            <div className="absolute left-0 top-1/2 -ml-4 h-8 w-8 -translate-y-1/2 rounded-full bg-zinc-950" />
            <div className="absolute inset-x-8 top-1/2 -translate-y-1/2 border-t-2 border-dashed border-zinc-800" />
            <div className="absolute right-0 top-1/2 -mr-4 h-8 w-8 -translate-y-1/2 rounded-full bg-zinc-950" />
          </div>

          {/* Stub */}
          <div className="flex flex-col items-center p-6 pt-2">
            <div className="mb-3 flex items-center gap-2">
              <Lock className="h-3 w-3 text-emerald-500" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-500" style={mono}>Verified Pass</span>
            </div>
            <div className="mb-3 h-10 w-[240px] rounded-sm opacity-80 [background-image:repeating-linear-gradient(to_right,#3f3f46_0,#3f3f46_2px,transparent_2px,transparent_4px,#22d3ee_4px,#22d3ee_5px,transparent_5px,transparent_8px)]" />
            <button
              onClick={copy}
              className="group flex items-center gap-2 rounded-full border border-zinc-700 bg-zinc-900 px-4 py-1.5 transition hover:border-cyan-500/50"
            >
              <span className="text-xs tracking-wider text-zinc-300" style={mono}>#{passCode}</span>
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5 text-zinc-500 group-hover:text-cyan-400" />}
            </button>
            <p className="mt-4 text-[10px] font-bold uppercase tracking-widest text-zinc-600" style={mono}>{sender}</p>
          </div>
        </div>
      </motion.div>

      <TicketActions invitation={invitation} passCode={passCode} ticketRef={ticketRef} />
    </div>
  )
}
