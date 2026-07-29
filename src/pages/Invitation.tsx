"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { useParams } from "react-router-dom"
import { useQuery, useMutation } from "convex/react"
import { motion, AnimatePresence } from "framer-motion"
import { Helmet } from "react-helmet-async"
import {
  Heart,
  Loader2,
  Sparkles,
  Sun,
  Sunset,
  Moon,
  Coffee,
  Film,
  Music,
  Pizza,
  Gamepad2,
  BookHeart,
  Laugh,
  Baby,
  Shirt,
  ShirtIcon,
  Glasses,
  Gem,
  Check,
} from "lucide-react"
import { Button } from "../components/ui/button"
import { api } from "../../convex/_generated/api"
import type { Id } from "../../convex/_generated/dataModel"

// ── helpers ──
const zp = (n: number) => String(n).padStart(2, "0")
function today() {
  const d = new Date()
  return `${d.getFullYear()}-${zp(d.getMonth() + 1)}-${zp(d.getDate())}`
}
function now() {
  const d = new Date()
  return `${zp(d.getHours())}:${zp(d.getMinutes())}`
}

const ACTIVITIES = [
  { icon: Coffee, label: "Ngopi" },
  { icon: Film, label: "Nonton" },
  { icon: Music, label: "Konser" },
  { icon: Pizza, label: "Makan" },
  { icon: Gamepad2, label: "Game" },
  { icon: BookHeart, label: "Baca" },
  { icon: Laugh, label: "Jalan" },
  { icon: Baby, label: "Main" },
]
const DRESS_ITEMS = [
  { icon: Shirt, label: "Casual" },
  { icon: ShirtIcon, label: "Formal" },
  { icon: Glasses, label: "Smart Casual" },
  { icon: Gem, label: "Wedding Guest" },
]
const TIMES = [
  { icon: Coffee, label: "Pagi", value: "Pagi (07:00-11:00)" },
  { icon: Sun, label: "Siang", value: "Siang (11:00-15:00)" },
  { icon: Sunset, label: "Sore", value: "Sore (15:00-18:00)" },
  { icon: Moon, label: "Malam", value: "Malam (18:00-22:00)" },
]

type Step = "loading" | "proposal" | "datetime" | "activities" | "dress" | "ticket"

const slide = {
  enter: { opacity: 0, y: 20 },
  center: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
}

// ── ID validation ──
function isValidConvexId(id: string): id is Id<"invitations"> {
  return id.length === 28 && id.startsWith("j")
}

export default function Invitation() {
  const { id } = useParams<{ id: string }>()

  if (!id || !isValidConvexId(id)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950 px-4">
        <div className="flex max-w-sm flex-col items-center text-center">
          <Heart className="mb-4 h-12 w-12 text-zinc-600" />
          <h1 className="mb-2 text-xl font-semibold text-zinc-100">Undangan offline</h1>
          <p className="text-sm text-zinc-400">
            Undangan ini cuma disimpan di perangkat pembuatnya dan belum tersimpan di server.{" "}
            <br />Minta mereka buat ulang undangannya ya.
          </p>
        </div>
      </div>
    )
  }

  return <Wizard id={id} />
}

function Wizard({ id }: { id: Id<"invitations"> }) {
  const invitation = useQuery(api.invitations.get, { id })
  const submitResponse = useMutation(api.responses.submit)

  const [step, setStep] = useState<Step>("loading")
  const [direction, setDirection] = useState(1)

  // wizard data
  const [date, setDate] = useState(today())
  const [timeSlot, setTimeSlot] = useState("")
  const [customTime, setCustomTime] = useState(now())
  const [activities, setActivities] = useState<string[]>([])
  const [dressCode, setDressCode] = useState("")

  // trap
  const noBtnRef = useRef<HTMLButtonElement>(null)
  const [trapped, setTrapped] = useState(false)
  const [trapHints, setTrapHints] = useState(false)
  const [trapPos, setTrapPos] = useState({ x: 0, y: 0 })
  const [submitting, setSubmitting] = useState(false)
  const [responseMsg, setResponseMsg] = useState("")

  // confetti
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const confettiRef = useRef<number | undefined>(undefined)

  // loading → proposal
  useEffect(() => {
    if (invitation !== undefined && step === "loading") {
      if (!invitation) setStep("loading")
      else {
        const t = setTimeout(() => setStep("proposal"), 400)
        return () => clearTimeout(t)
      }
    }
  }, [invitation, step])

  // ── trap ──
  const trapMove = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault()
    setTrapped(true)
    if (!noBtnRef.current) return
    const w = window.innerWidth - (noBtnRef.current.offsetWidth || 100) - 24
    const h = window.innerHeight - (noBtnRef.current.offsetHeight || 40) - 24
    setTrapPos({
      x: 12 + Math.random() * Math.max(0, w),
      y: 12 + Math.random() * Math.max(0, h),
    })
    setTimeout(() => setTrapHints(true), 300)
  }, [])

  // ── confetti ──
  const startConfetti = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    const colors = ["#f43f5e", "#fb7185", "#fda4af", "#fecdd3", "#e2e8f0", "#ffffff"]
    const particles: {
      x: number; y: number; vx: number; vy: number; r: number;
      color: string; rot: number; dr: number; alpha: number; type: string
    }[] = []
    let running = true

    function spawn() {
      if (particles.length < 160) {
        for (let i = 0; i < 4; i++) {
          particles.push({
            x: Math.random() * canvas!.width,
            y: -12,
            vx: (Math.random() - 0.5) * 2.5,
            vy: 1.5 + Math.random() * 2.5,
            r: 3 + Math.random() * 5,
            color: colors[~~(Math.random() * colors.length)],
            type: Math.random() > 0.4 ? "h" : "c",
            rot: Math.random() * 360,
            dr: (Math.random() - 0.5) * 7,
            alpha: 1,
          })
        }
      }
    }

    function loop() {
      if (!running) return
      ctx!.clearRect(0, 0, canvas!.width, canvas!.height)
      spawn()
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]
        p.x += p.vx
        p.y += p.vy
        p.rot += p.dr
        if (p.y > canvas!.height + 15 || p.alpha <= 0) {
          particles.splice(i, 1)
          continue
        }
        ctx!.save()
        ctx!.globalAlpha = p.alpha
        ctx!.fillStyle = p.color
        ctx!.translate(p.x, p.y)
        ctx!.rotate((p.rot * Math.PI) / 180)
        if (p.type === "h") {
          ctx!.beginPath()
          ctx!.moveTo(0, p.r * 0.3)
          ctx!.bezierCurveTo(0, 0, -p.r, 0, -p.r, p.r * 0.35)
          ctx!.bezierCurveTo(-p.r, p.r * 0.7, 0, p.r * 1.1, 0, p.r * 1.1)
          ctx!.bezierCurveTo(0, p.r * 1.1, p.r, p.r * 0.7, p.r, p.r * 0.35)
          ctx!.bezierCurveTo(p.r, 0, 0, 0, 0, p.r * 0.3)
          ctx!.fill()
        } else {
          ctx!.beginPath()
          ctx!.arc(0, 0, p.r / 2, 0, Math.PI * 2)
          ctx!.fill()
        }
        ctx!.restore()
      }
      confettiRef.current = requestAnimationFrame(loop)
    }
    loop()
    setTimeout(() => { running = false; cancelAnimationFrame(confettiRef.current!) }, 3000)
  }, [])

  function toggleActivity(label: string) {
    setActivities((prev) =>
      prev.includes(label) ? prev.filter((a) => a !== label) : [...prev, label]
    )
  }

  async function handleSubmit() {
    setSubmitting(true)
    try {
      await submitResponse({
        invitationId: id,
        dateSelected: date || undefined,
        timeSelected: timeSlot || customTime || undefined,
        activities: activities.length ? activities.join(", ") : undefined,
        dressCode: dressCode || undefined,
        message: responseMsg || undefined,
      })
      setStep("ticket")
      startConfetti()
    } catch {
      // silent
    } finally {
      setSubmitting(false)
    }
  }

  function goTo(s: Step, dir = 1) {
    setDirection(dir)
    setStep(s)
  }

  // ── render ──
  if (!invitation) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950">
        <div className="text-center">
          <Heart className="mx-auto mb-4 h-12 w-12 text-zinc-600" />
          <p className="text-zinc-400">Undangan tidak ditemukan</p>
        </div>
      </div>
    )
  }

  const ogTitle = `Undangan untuk ${invitation.inviteeName} 💕`
  const ogDesc = invitation.message || `Seseorang spesial mengajak ${invitation.inviteeName} kencan. Mau?`
  const ogUrl = `${window.location.origin}/i/${id}`

  const steps: { key: Step; label: string }[] = [
    { key: "proposal", label: "Proposal" },
    { key: "datetime", label: "Jadwal" },
    { key: "activities", label: "Aktivitas" },
    { key: "dress", label: "Dress Code" },
    { key: "ticket", label: "Tiket" },
  ]
  const currentIdx = steps.findIndex((s) => s.key === step)

  return (
    <>
      <Helmet>
        <title>{ogTitle}</title>
        <meta name="description" content={ogDesc} />

        {/* Open Graph */}
        <meta property="og:title" content={ogTitle} />
        <meta property="og:description" content={ogDesc} />
        <meta property="og:url" content={ogUrl} />
        <meta property="og:type" content="website" />
        <meta property="og:locale" content="id_ID" />
        {invitation.photoUrl && (
          <meta property="og:image" content={invitation.photoUrl} />
        )}

        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={ogTitle} />
        <meta name="twitter:description" content={ogDesc} />
        {invitation.photoUrl && (
          <meta name="twitter:image" content={invitation.photoUrl} />
        )}
      </Helmet>

      <div className="relative min-h-screen bg-zinc-950">
      {/* Confetti canvas */}
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-50" />

      {/* Blur */}
      <div className="pointer-events-none fixed inset-0 flex items-center justify-center">
        <div className="h-[500px] w-[500px] rounded-full bg-rose-500/5 blur-[120px]" />
      </div>

      {/* Progress dots */}
      {step !== "loading" && step !== "ticket" && (
        <div className="fixed top-20 left-0 right-0 z-10 flex justify-center gap-1.5 px-4">
          {steps.slice(0, -1).map((s, i) => (
            <div
              key={s.key}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i <= currentIdx ? "bg-rose-500" : "bg-zinc-700"
              } ${i === currentIdx ? "w-10" : "w-1.5"}`}
            />
          ))}
        </div>
      )}

      <div className="relative z-10 mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-4 py-20">
        <AnimatePresence mode="wait" custom={direction}>
          {step === "loading" && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center"
            >
              <Loader2 className="h-8 w-8 animate-spin text-rose-500" />
            </motion.div>
          )}

          {/* ═══ PROPOSAL ═══ */}
          {step === "proposal" && (
            <motion.div
              key="proposal"
              variants={slide}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.3 }}
              className="flex w-full flex-col items-center"
            >
              <div className="mb-6 flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border-2 border-zinc-700 bg-zinc-900 shadow-[0_0_0_3px_#09090b,0_0_0_5px_#27272a]">
                {invitation.photoUrl ? (
                  <img src={invitation.photoUrl} alt="" loading="lazy" className="h-full w-full object-cover" />
                ) : (
                  <Heart className="h-10 w-10 text-rose-500" />
                )}
              </div>

              <h1
                className="mb-1 text-4xl text-zinc-50"
                style={{ fontFamily: "var(--font-great-vibes)" }}
              >
                Kamu diundang!
              </h1>
              <p className="mb-6 text-center text-zinc-400" style={{ fontFamily: "var(--font-cormorant)", fontSize: "1.1rem" }}>
                Seseorang spesial ingin mengajakmu kencan
              </p>

              {invitation.message && (
                <p className="mb-6 text-center text-sm italic text-zinc-300">
                  &ldquo;{invitation.message}&rdquo;
                </p>
              )}

              <div className="w-full space-y-3">
                {/* Trap alert */}
                {trapHints && (
                  <div className="animate-[wobble_0.4s_ease] rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-center text-xs text-rose-400">
                    Tombol &ldquo;Tidak&rdquo; hanya bisa pakai mouse. Pencet &ldquo;Mau banget!&rdquo;
                    buat lanjut 💪
                  </div>
                )}

                <Button
                  size="lg"
                  className="w-full text-base"
                  onClick={() => goTo("datetime", 1)}
                >
                  <Heart className="mr-1 h-4 w-4 fill-current" />
                  Mau banget!
                </Button>

                {/* Trap button — "Tidak" */}
                <div className="relative flex justify-center">
                  <button
                    ref={noBtnRef}
                    onClick={trapMove}
                    onMouseOver={trapMove}
                    onTouchStart={trapMove}
                    className={`h-10 rounded-md px-4 text-sm font-medium transition-all duration-150 ${
                      trapped
                        ? "fixed z-[9999] border border-rose-500/30 bg-rose-500/10 text-rose-400"
                        : "w-full border border-zinc-700 bg-transparent text-zinc-500 hover:bg-zinc-800 hover:text-zinc-400"
                    }`}
                    style={
                      trapped
                        ? { left: trapPos.x, top: trapPos.y }
                        : undefined
                    }
                  >
                    Tidak
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* ═══ DATE & TIME ═══ */}
          {step === "datetime" && (
            <motion.div
              key="datetime"
              variants={slide}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.3 }}
              className="w-full"
            >
              <h2 className="mb-2 text-center text-2xl font-semibold text-zinc-50">
                Pilih{" "}
                <span className="text-rose-400" style={{ fontFamily: "var(--font-great-vibes)" }}>
                  Jadwal
                </span>
              </h2>
              <p className="mb-6 text-center text-sm text-zinc-400">
                Kapan kamu mau?
              </p>

              <div className="mb-5">
                <label className="mb-1.5 block text-sm font-medium text-zinc-400">Tanggal</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  min={today()}
                  className="w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-sm text-zinc-50 [color-scheme:dark] focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
                />
              </div>

              <div className="mb-5">
                <label className="mb-1.5 block text-sm font-medium text-zinc-400">Jam</label>
                <div className="grid grid-cols-2 gap-2">
                  {TIMES.map((t) => (
                    <button
                      key={t.value}
                      onClick={() => setTimeSlot(t.value === timeSlot ? "" : t.value)}
                      className={`flex flex-col items-center gap-1 rounded-lg border p-3 text-sm transition-all ${
                        timeSlot === t.value
                          ? "border-rose-500/40 bg-rose-500/10 text-rose-400"
                          : "border-zinc-700 bg-zinc-900 text-zinc-400 hover:bg-zinc-800"
                      }`}
                    >
                      <t.icon className="h-5 w-5" />
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-6">
                <label className="mb-1.5 block text-sm font-medium text-zinc-400">
                  Atau waktu spesifik
                </label>
                <input
                  type="time"
                  value={customTime}
                  onChange={(e) => { setCustomTime(e.target.value); setTimeSlot("") }}
                  className="w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-sm text-zinc-50 [color-scheme:dark] focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
                />
              </div>

              <Button
                size="lg"
                className="w-full text-base"
                onClick={() => goTo("activities", 1)}
              >
                Lanjut
              </Button>
            </motion.div>
          )}

          {/* ═══ ACTIVITIES ═══ */}
          {step === "activities" && (
            <motion.div
              key="activities"
              variants={slide}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.3 }}
              className="w-full"
            >
              <h2 className="mb-2 text-center text-2xl font-semibold text-zinc-50">
                Pilih{" "}
                <span className="text-rose-400" style={{ fontFamily: "var(--font-great-vibes)" }}>
                  Aktivitas
                </span>
              </h2>
              <p className="mb-6 text-center text-sm text-zinc-400">
                Mau ngapain aja? (bisa pilih banyak)
              </p>

              <div className="mb-6 grid grid-cols-2 gap-2">
                {ACTIVITIES.map((act) => {
                  const active = activities.includes(act.label)
                  return (
                    <button
                      key={act.label}
                      onClick={() => toggleActivity(act.label)}
                      className={`relative rounded-lg border p-4 text-center transition-all ${
                        active
                          ? "border-rose-500/40 bg-rose-500/10 text-rose-400"
                          : "border-zinc-700 bg-zinc-900 text-zinc-400 hover:bg-zinc-800"
                      }`}
                    >
                      {active && (
                        <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[8px] font-bold text-white">
                          ✓
                        </span>
                      )}
                      <act.icon className="mx-auto mb-1.5 h-7 w-7" />
                      <span className="text-xs font-medium">{act.label}</span>
                    </button>
                  )
                })}
              </div>

              <Button
                size="lg"
                className="w-full text-base"
                onClick={() => goTo("dress", 1)}
              >
                Lanjut
              </Button>
            </motion.div>
          )}

          {/* ═══ DRESS CODE ═══ */}
          {step === "dress" && (
            <motion.div
              key="dress"
              variants={slide}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.3 }}
              className="w-full"
            >
              <h2 className="mb-2 text-center text-2xl font-semibold text-zinc-50">
                Pilih{" "}
                <span className="text-rose-400" style={{ fontFamily: "var(--font-great-vibes)" }}>
                  Dress Code
                </span>
              </h2>
              <p className="mb-6 text-center text-sm text-zinc-400">
                Mau pake baju apa?
              </p>

              <div className="mb-6 space-y-2">
                {DRESS_ITEMS.map((d) => (
                  <button
                    key={d.label}
                    onClick={() => setDressCode(d.label === dressCode ? "" : d.label)}
                    className={`flex w-full items-center gap-3 rounded-lg border p-3 text-sm transition-all ${
                      dressCode === d.label
                        ? "border-rose-500/40 bg-rose-500/10"
                        : "border-zinc-700 bg-zinc-900 hover:bg-zinc-800"
                    }`}
                  >
                    <d.icon className={`h-5 w-5 ${dressCode === d.label ? "text-rose-400" : "text-zinc-400"}`} />
                    <span className={`flex-1 font-medium ${dressCode === d.label ? "text-zinc-100" : "text-zinc-400"}`}>
                      {d.label}
                    </span>
                    <div
                      className={`flex h-4 w-4 items-center justify-center rounded-full border transition-all ${
                        dressCode === d.label ? "border-rose-500 bg-rose-500" : "border-zinc-600"
                      }`}
                    >
                      {dressCode === d.label && <div className="h-1.5 w-1.5 rounded-full bg-white" />}
                    </div>
                  </button>
                ))}
              </div>

              <div className="mb-6">
                <label className="mb-1.5 block text-sm font-medium text-zinc-400">Atau tulis sendiri</label>
                <input
                  type="text"
                  placeholder="Misal: Batik, Kebaya, dll"
                  value={dressCode}
                  onChange={(e) => setDressCode(e.target.value)}
                  className="w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-sm text-zinc-50 placeholder:text-zinc-500 focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
                />
              </div>

              <div className="mb-6">
                <label className="mb-1.5 block text-sm font-medium text-zinc-400">Pesan untuk pengirim</label>
                <textarea
                  rows={2}
                  placeholder="Siap! 😊"
                  value={responseMsg}
                  onChange={(e) => setResponseMsg(e.target.value)}
                  className="w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-50 placeholder:text-zinc-500 focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
                />
              </div>

              <Button
                size="lg"
                className="w-full text-base"
                onClick={handleSubmit}
                disabled={submitting}
              >
                {submitting ? (
                  <Loader2 className="mr-1 h-4 w-4 animate-spin" />
                ) : (
                  <Heart className="mr-1 h-4 w-4 fill-current" />
                )}
                {submitting ? "Menyimpan..." : "Aku mau! 💕"}
              </Button>
            </motion.div>
          )}

          {/* ═══ TICKET ═══ */}
          {step === "ticket" && (
            <motion.div
              key="ticket"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              className="w-full"
            >
              <div className="mb-6 text-center">
                <Sparkles className="mx-auto mb-2 h-8 w-8 text-rose-400" />
                <h1
                  className="text-4xl text-rose-400"
                  style={{ fontFamily: "var(--font-great-vibes)" }}
                >
                  Yeay! 💕
                </h1>
                <p className="mt-2 text-zinc-400">Kencan disetujui!</p>
              </div>

              {/* Ticket */}
              <div className="overflow-hidden rounded-xl border border-zinc-800 bg-[#111113]">
                <div className="h-0.5 bg-gradient-to-r from-transparent via-rose-500 to-transparent" />

                <div className="p-5">
                  {/* Header */}
                  <div className="mb-4 flex items-start gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-zinc-700 bg-zinc-900 shadow-[0_0_0_2px_#111113,0_0_0_3.5px_#27272a]">
                      {invitation.photoUrl ? (
                        <img src={invitation.photoUrl} alt="" loading="lazy" className="h-full w-full object-cover" />
                      ) : (
                        <Heart className="h-5 w-5 text-rose-500" />
                      )}
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-500">
                        Tiket Kencan
                      </p>
                      <p className="text-lg font-bold tracking-tight text-zinc-50">
                        Date Night
                      </p>
                      <p className="text-sm text-zinc-400">
                        dengan{" "}
                        <span className="font-semibold text-rose-400">{invitation.inviteeName}</span>
                      </p>
                    </div>
                  </div>

                  <hr className="my-4 border-dashed border-zinc-700" />

                  {/* Fields */}
                  <div className="space-y-3">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-500">
                        Tanggal
                      </p>
                      <p className="text-sm font-medium text-zinc-200">
                        {date
                          ? new Date(date + "T12:00:00").toLocaleDateString("id-ID", {
                              weekday: "long",
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            })
                          : "Belum ditentukan"}
                      </p>
                    </div>

                    {(timeSlot || customTime) && (
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-500">
                          Waktu
                        </p>
                        <p className="text-sm font-medium text-zinc-200">
                          {timeSlot || customTime}
                        </p>
                      </div>
                    )}

                    {activities.length > 0 && (
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-500">
                          Aktivitas
                        </p>
                        <div className="mt-1 flex flex-wrap gap-1">
                          {activities.map((a) => (
                            <span
                              key={a}
                              className="inline-block rounded border border-zinc-700 bg-zinc-800/50 px-2 py-0.5 text-xs text-zinc-300"
                            >
                              {a}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {dressCode && (
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-500">
                          Dress Code
                        </p>
                        <p className="text-sm font-medium text-zinc-200">{dressCode}</p>
                      </div>
                    )}

                    {responseMsg && (
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-500">
                          Pesan
                        </p>
                        <p className="text-sm italic text-zinc-300">&ldquo;{responseMsg}&rdquo;</p>
                      </div>
                    )}
                  </div>

                  <hr className="my-4 border-dashed border-zinc-700" />

                  {/* Footer */}
                  <div className="flex items-center justify-between text-xs">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-500">
                        No. Tiket
                      </p>
                      <p className="font-mono font-semibold text-zinc-400">
                        #{String(~~(Math.random() * 99999) + 1).padStart(5, "0")}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 text-rose-500">
                      <Check className="h-4 w-4" />
                      <span className="text-xs font-semibold">Confirmed</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 text-center text-xs text-zinc-600">
                Tangkapan layar tiket ini sebagai bukti 📸
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
    </>
  )
}
