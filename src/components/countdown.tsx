"use client"

import { useState, useEffect } from "react"

// Fase 4: live countdown ke dateSelected. Honor prefers-reduced-motion
// (update tetap 1x per detik — ringan, bukan animasi layout).
type Parts = { d: number; h: number; m: number; s: number }

function diff(dateStr?: string): Parts | null {
  if (!dateStr) return null
  const target = new Date(dateStr + "T12:00:00").getTime()
  const now = Date.now()
  if (isNaN(target) || now >= target) return { d: 0, h: 0, m: 0, s: 0 }
  let total = Math.floor((target - now) / 1000)
  const d = Math.floor(total / 86400); total -= d * 86400
  const h = Math.floor(total / 3600); total -= h * 3600
  const m = Math.floor(total / 60); total -= m * 60
  return { d, h, m, s: total }
}

export function Countdown({ dateSelected }: { dateSelected?: string }) {
  const [parts, setParts] = useState<Parts | null>(() => diff(dateSelected))

  useEffect(() => {
    setParts(diff(dateSelected))
    if (!dateSelected) return
    const t = setInterval(() => setParts(diff(dateSelected)), 1000)
    return () => clearInterval(t)
  }, [dateSelected])

  if (!parts) return null

  const cells: [number, string][] = [
    [parts.d, "Hari"], [parts.h, "Jam"], [parts.m, "Menit"], [parts.s, "Detik"],
  ]

  return (
    <div className="grid grid-cols-4 gap-2" role="timer" aria-live="off">
      {cells.map(([v, label]) => (
        <div key={label} className="flex flex-col items-center rounded-xl border border-rose-500/20 bg-rose-500/5 py-2 dark:border-rose-500/10 dark:bg-rose-500/10">
          <span className="font-mono text-xl font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
            {String(v).padStart(2, "0")}
          </span>
          <span className="text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">{label}</span>
        </div>
      ))}
    </div>
  )
}
