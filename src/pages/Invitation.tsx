"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { useParams } from "react-router-dom"
import { useMutation } from "convex/react"
import { motion, AnimatePresence } from "framer-motion"
import { Helmet } from "react-helmet-async"
import { Heart, Loader2 } from "lucide-react"
import { Button } from "../components/ui/button"
import { TicketCard } from "../components/ticket-card"
import { InteractiveBouquet } from "../components/interactive-bouquet"
import { MusicToggle } from "../components/music-toggle"
import { api } from "../../convex/_generated/api"
import { useInvitationData } from "../lib/use-invitation-data"
import type { Id } from "../../convex/_generated/dataModel"

function isValidConvexId(id: string): id is Id<"invitations"> {
  return id.length >= 28
}

export default function Invitation() {
  const { id } = useParams<{ id: string }>()

  if (!id || !isValidConvexId(id)) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-zinc-50 dark:bg-zinc-950 px-4">
        <div className="flex max-w-sm flex-col items-center text-center">
          <Heart className="mb-4 h-12 w-12 text-zinc-600" />
          <h1 className="mb-2 text-xl font-semibold text-zinc-900 dark:text-zinc-100">Undangan tidak ditemukan</h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Link undangan tidak valid. Mungkin sudah dihapus atau belum dibuat dengan benar.
            <br />Coba minta pengirim untuk membuat ulang undangannya.
          </p>
        </div>
      </div>
    )
  }

  return <Wizard id={id} />
}

function Wizard({ id }: { id: Id<"invitations"> }) {
  const { invitation } = useInvitationData(id)
  const acceptInvitation = useMutation(api.responses.accept)
  const rejectInvitation = useMutation(api.responses.reject)

  const [step, setStep] = useState<"loading" | "proposal" | "ticket" | "rejected">("loading")
  const [view, setView] = useState<"ticket" | "bouquet">("ticket")
  const [msg, setMsg] = useState("")
  const [submitting, setSubmitting] = useState(false)

  // Trap button
  const noBtnRef = useRef<HTMLButtonElement>(null)
  const [trapped, setTrapped] = useState(false)
  const [trapHints, setTrapHints] = useState(false)
  const [trapPos, setTrapPos] = useState({ x: 0, y: 0 })

  // Confetti
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const confettiRunning = useRef(false)

  // Template brut: set bg halaman (body) jadi krem + dot neobrutalism — seperti desain asli.
  useEffect(() => {
    const isBrut = invitation?.template === "brut" && step === "ticket"
    const el = document.body
    if (isBrut) {
      el.style.backgroundColor = "#E8E4E0"
      el.style.backgroundImage = "radial-gradient(#000 1px, transparent 1px)"
      el.style.backgroundSize = "24px 24px"
    } else {
      el.style.backgroundColor = ""
      el.style.backgroundImage = ""
      el.style.backgroundSize = ""
    }
    return () => {
      el.style.backgroundColor = ""
      el.style.backgroundImage = ""
      el.style.backgroundSize = ""
    }
  }, [invitation?.template, step])

  useEffect(() => {
    if (invitation !== undefined && step === "loading") {
      if (invitation) {
        if (invitation.status === "ACCEPTED") {
          setStep("ticket")
          setTimeout(() => startConfetti(), 300)
        } else if (invitation.status === "REJECTED") {
          setStep("rejected")
        } else {
          const t = setTimeout(() => setStep("proposal"), 400)
          return () => clearTimeout(t)
        }
      }
    }
  }, [invitation, step])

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

  const startConfetti = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas || confettiRunning.current) return
    confettiRunning.current = true
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    const colors = ["#f43f5e", "#fb7185", "#fda4af", "#fecdd3", "#e2e8f0", "#ffffff"]
    const particles: { x: number; y: number; vx: number; vy: number; r: number; color: string; rot: number; dr: number; alpha: number; type: string }[] = []
    let running = true

    function loop() {
      if (!running) return
      ctx!.clearRect(0, 0, canvas!.width, canvas!.height)
      if (particles.length < 160) {
        for (let i = 0; i < 4; i++) particles.push({
          x: Math.random() * canvas!.width, y: -12,
          vx: (Math.random() - 0.5) * 2.5, vy: 1.5 + Math.random() * 2.5,
          r: 3 + Math.random() * 5, color: colors[~~(Math.random() * colors.length)],
          type: Math.random() > 0.4 ? "h" : "c", rot: Math.random() * 360, dr: (Math.random() - 0.5) * 7, alpha: 1,
        })
      }
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]; p.x += p.vx; p.y += p.vy; p.rot += p.dr
        if (p.y > canvas!.height + 15 || p.alpha <= 0) { particles.splice(i, 1); continue }
        ctx!.save(); ctx!.globalAlpha = p.alpha; ctx!.fillStyle = p.color; ctx!.translate(p.x, p.y); ctx!.rotate((p.rot * Math.PI) / 180)
        if (p.type === "h") {
          ctx!.beginPath(); ctx!.moveTo(0, p.r * 0.3)
          ctx!.bezierCurveTo(0, 0, -p.r, 0, -p.r, p.r * 0.35)
          ctx!.bezierCurveTo(-p.r, p.r * 0.7, 0, p.r * 1.1, 0, p.r * 1.1)
          ctx!.bezierCurveTo(0, p.r * 1.1, p.r, p.r * 0.7, p.r, p.r * 0.35)
          ctx!.bezierCurveTo(p.r, 0, 0, 0, 0, p.r * 0.3)
          ctx!.fill()
        } else { ctx!.beginPath(); ctx!.arc(0, 0, p.r / 2, 0, Math.PI * 2); ctx!.fill() }
        ctx!.restore()
      }
      requestAnimationFrame(loop)
    }
    loop()
    setTimeout(() => {
      running = false
      confettiRunning.current = false
      ctx!.clearRect(0, 0, canvas!.width, canvas!.height)
    }, 3000)
  }, [])

  const handleAccept = async () => {
    setSubmitting(true)
    try {
      await acceptInvitation({ invitationId: id, message: msg || undefined })
      setStep("ticket")
      setTimeout(() => startConfetti(), 100)
    } catch { /* silent */ } finally { setSubmitting(false) }
  }

  const handleReject = async () => {
    setSubmitting(true)
    try {
      await rejectInvitation({ invitationId: id, message: msg || undefined })
      setStep("rejected")
    } catch { /* silent */ } finally { setSubmitting(false) }
  }

  if (invitation === null) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <div className="flex max-w-sm flex-col items-center text-center">
          <Heart className="mb-4 h-12 w-12 text-zinc-600" />
          <h1 className="mb-2 text-xl font-semibold text-zinc-900 dark:text-zinc-100">Undangan tidak ditemukan</h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Link undangan tidak valid atau sudah dihapus.
            <br />Coba minta pengirim untuk membuat ulang.
          </p>
        </div>
      </div>
    )
  }

  if (invitation === undefined) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <div className="flex flex-col items-center gap-4">
          <div className="flex h-24 w-24 items-center justify-center rounded-2xl border-2 border-zinc-300 bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900">
            <Heart className="h-10 w-10 animate-pulse text-zinc-600" />
          </div>
          <div className="h-5 w-40 animate-pulse rounded-md bg-zinc-300 dark:bg-zinc-800" />
          <div className="h-4 w-56 animate-pulse rounded-md bg-zinc-300 dark:bg-zinc-800" />
        </div>
      </div>
    )
  }

  const ogTitle = `Undangan untuk ${invitation.inviteeName}`
  const ogDesc = invitation.message || `Seseorang spesial mengajak ${invitation.inviteeName} kencan. Mau?`

  return (
    <>
      <Helmet>
        <title>{ogTitle}</title>
        <meta name="description" content={ogDesc} />
        <meta property="og:title" content={ogTitle} />
        <meta property="og:description" content={ogDesc} />
        <meta property="og:url" content={`${window.location.origin}/i/${id}`} />
        <meta property="og:type" content="website" />
        <meta property="og:locale" content="id_ID" />
        {invitation.photoUrl && <meta property="og:image" content={invitation.photoUrl} />}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={ogTitle} />
        <meta name="twitter:description" content={ogDesc} />
        {invitation.photoUrl && <meta name="twitter:image" content={invitation.photoUrl} />}
      </Helmet>

      {step === "ticket" && <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-50" />}
      {/* Fase 5: musik latar */}
      <MusicToggle />
      {/* Ambient — rose glow utk semua (brut pakai body bg neobrutalism, lihat effect) */}
      <div className="pointer-events-none fixed inset-0 flex items-center justify-center">
        <div className="h-[500px] w-[500px] rounded-full bg-rose-500/5 blur-[120px]" />
      </div>

      <div className="relative z-10 mx-auto flex min-h-[100dvh] max-w-md flex-col items-center justify-center px-4 py-20">
        <AnimatePresence mode="wait">
          {step === "loading" && (
            <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Loader2 className="h-8 w-8 animate-spin text-rose-500" />
            </motion.div>
          )}

          {/* ═══ PROPOSAL ═══ */}
          {step === "proposal" && (
            <motion.div key="proposal" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }} className="flex w-full flex-col items-center">
              <div className="mb-6 flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border-2 border-zinc-300 bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 shadow-[0_0_0_3px_#fff,0_0_0_5px_#e4e4e7] dark:shadow-[0_0_0_3px_#09090b,0_0_0_5px_#27272a]">
                {invitation.photoUrl ? (
                  <img src={invitation.photoUrl} alt={`Foto ${invitation.inviteeName}`} className="h-full w-full object-cover" />
                ) : (
                  <Heart className="h-10 w-10 text-rose-500" />
                )}
              </div>

              <h1 className="mb-1 text-4xl text-zinc-900 dark:text-zinc-50" style={{ fontFamily: "var(--font-great-vibes)" }}>
                Kamu diundang!
              </h1>
              <p className="mb-2 text-center text-zinc-600 dark:text-zinc-400" style={{ fontFamily: "var(--font-cormorant)", fontSize: "1.1rem" }}>
                {invitation.senderName ? `${invitation.senderName} mengajakmu` : "Seseorang mengajakmu"} kencan
              </p>
              {invitation.message && (
                <p className="mb-6 text-center text-sm italic text-zinc-600 dark:text-zinc-300">&ldquo;{invitation.message}&rdquo;</p>
              )}

              {/* Pesan balasan */}
              <div className="mb-4 w-full">
                <label htmlFor="reply-msg" className="sr-only">Tulis jawabanmu (opsional)</label>
                <textarea
                  id="reply-msg"
                  rows={2}
                  placeholder="Tulis jawabanmu di sini... (opsional)"
                  value={msg}
                  onChange={e => setMsg(e.target.value)}
                  className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:placeholder:text-zinc-500"
                />
              </div>

              <div className="w-full space-y-3">
                {trapHints && (
                  <div className="animate-[wobble_0.4s_ease] rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-center text-xs text-rose-400">
                    Pencet &ldquo;Mau banget!&rdquo; aja ya
                  </div>
                )}

                <Button size="lg" className="w-full text-base" onClick={handleAccept} disabled={submitting}>
                  {submitting ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Heart className="mr-1 h-4 w-4 fill-current" />}
                  Mau banget!
                </Button>

                <div className="relative flex justify-center">
                  <button
                    ref={noBtnRef}
                    onClick={trapMove}
                    onMouseOver={trapMove}
                    onTouchStart={trapMove}
                    aria-hidden={trapped}
                    tabIndex={trapped ? -1 : 0}
                    className={`min-h-11 rounded-md px-4 text-sm font-medium transition-all duration-150 ${
                      trapped
                        ? "fixed z-[9999] border border-rose-500/30 bg-rose-500/10 text-rose-400"
                        : "w-full border border-zinc-300 bg-transparent text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:border-zinc-700 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-400"
                    }`}
                    style={trapped ? { left: trapPos.x, top: trapPos.y } : undefined}
                  >
                    Ga ah
                  </button>
                </div>

                {/* Fase 3: tombol Tolak tegas (di bawah tombol lari) */}
                <button
                  onClick={handleReject}
                  disabled={submitting}
                  className="w-full rounded-md px-4 py-2 text-xs text-zinc-400 underline-offset-4 hover:text-rose-500 hover:underline dark:text-zinc-500 dark:hover:text-rose-400"
                >
                  Tolak undangan ini
                </button>
              </div>
            </motion.div>
          )}

          {/* ═══ REJECTED (Pensé) ═══ */}
          {step === "rejected" && (
            <motion.div key="rejected" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }} className="flex w-full flex-col items-center text-center">
              <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full border border-zinc-200 bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900">
                <Heart className="h-10 w-10 text-zinc-400" />
              </div>
              <h1 className="mb-2 text-3xl font-bold text-zinc-900 dark:text-zinc-50" style={{ fontFamily: "var(--font-great-vibes)" }}>
                Pensé, deh
              </h1>
              <p className="max-w-sm text-sm text-zinc-600 dark:text-zinc-400">
                {invitation.inviteeName} belum siap untuk kencan ini sekarang. Semoga lain kali ya.
              </p>
            </motion.div>
          )}

          {/* ═══ TICKET / BOUQUET ═══ */}
          {step === "ticket" && view === "ticket" && (
            <motion.div key="ticket" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} className="w-full">
              <div className="mb-6 flex justify-center">
                <button
                  onClick={() => setView("bouquet")}
                  className="rounded-full border border-zinc-300 bg-white/80 px-5 py-2 text-sm font-medium text-zinc-700 shadow-sm backdrop-blur transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900/80 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  ✿ Lihat buket bunga
                </button>
              </div>
              <TicketCard
                invitation={{
                  _id: id,
                  senderName: invitation.senderName,
                  inviteeName: invitation.inviteeName,
                  dateSelected: invitation.dateSelected,
                  timeSelected: invitation.timeSelected,
                  locationName: invitation.locationName,
                  locationUrl: invitation.locationUrl,
                  activities: invitation.activities,
                  dressCode: invitation.dressCode,
                  message: msg || invitation.message || undefined,
                  photoUrl: invitation.photoUrl,
                  template: invitation.template,
                }}
              />
              <p className="mt-4 text-center font-mono text-[11px] text-zinc-400">
                screenshot to save pass
              </p>
            </motion.div>
          )}

          {step === "ticket" && view === "bouquet" && (
            <motion.div key="bouquet" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} className="fixed inset-0 z-30 flex flex-col overflow-hidden">
              <InteractiveBouquet inviteeName={invitation.inviteeName} />
              <button
                onClick={() => setView("ticket")}
                className="pointer-events-auto absolute bottom-5 left-1/2 -translate-x-1/2 z-40 rounded-full border border-white/20 bg-black/40 px-5 py-2.5 text-sm font-medium text-white shadow-lg backdrop-blur transition hover:bg-black/60"
              >
                🎟️ Kembali ke tiket
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  )
}
