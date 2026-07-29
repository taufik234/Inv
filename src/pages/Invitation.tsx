"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { useParams } from "react-router-dom"
import { useQuery, useMutation } from "convex/react"
import { motion, AnimatePresence } from "framer-motion"
import { Helmet } from "react-helmet-async"
import { Heart, Loader2, Sparkles, Check } from "lucide-react"
import { Button } from "../components/ui/button"
import { api } from "../../convex/_generated/api"
import type { Id } from "../../convex/_generated/dataModel"

function isValidConvexId(id: string): id is Id<"invitations"> {
  return id.length >= 28
}

export default function Invitation() {
  const { id } = useParams<{ id: string }>()

  if (!id || !isValidConvexId(id)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950 px-4">
        <div className="flex max-w-sm flex-col items-center text-center">
          <Heart className="mb-4 h-12 w-12 text-zinc-600" />
          <h1 className="mb-2 text-xl font-semibold text-zinc-100">Undangan tidak ditemukan</h1>
          <p className="text-sm text-zinc-400">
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
  const invitation = useQuery(api.invitations.get, { id })
  const acceptInvitation = useMutation(api.responses.accept)

  const [step, setStep] = useState<"loading" | "proposal" | "ticket">("loading")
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

  useEffect(() => {
    if (invitation !== undefined && step === "loading") {
      if (invitation) {
        if (invitation.status === "ACCEPTED") {
          setStep("ticket")
          setTimeout(() => startConfetti(), 300)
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

  const barcodeRef = useRef<HTMLCanvasElement>(null)

  // barcode effect when ticket shown
  useEffect(() => {
    if (step !== "ticket") return
    const canvas = barcodeRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    const h = [...String(invitation?._id || Math.random())].reduce((a, c) => a * 31 + c.charCodeAt(0), 0)
    const seed = String(~~(Math.random() * 99999) + 1).padStart(5, "0")
    const hash = [...seed].reduce((a, c) => a * 31 + c.charCodeAt(0), 0) + h
    canvas.width = 200
    canvas.height = 40
    let x = 0
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    for (let i = 0; i < 55 && x < canvas.width; i++) {
      const w = ((hash * (i + 3) * 13) % 3) + 1
      ctx.fillStyle = "#f43f5e"
      ctx.fillRect(x, 0, w, canvas.height)
      x += w + ((hash * (i + 7)) % 2) + 1
    }
  }, [step])

  const handleAccept = async () => {
    setSubmitting(true)
    try {
      await acceptInvitation({ invitationId: id, message: msg || undefined })
      setStep("ticket")
      setTimeout(() => startConfetti(), 100)
    } catch { /* silent */ } finally { setSubmitting(false) }
  }

  if (invitation === null) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950">
        <div className="flex max-w-sm flex-col items-center text-center">
          <Heart className="mb-4 h-12 w-12 text-zinc-600" />
          <h1 className="mb-2 text-xl font-semibold text-zinc-100">Undangan tidak ditemukan</h1>
          <p className="text-sm text-zinc-400">
            Link undangan tidak valid atau sudah dihapus.
            <br />Coba minta pengirim untuk membuat ulang.
          </p>
        </div>
      </div>
    )
  }

  if (invitation === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950">
        <div className="flex flex-col items-center gap-4">
          <div className="flex h-24 w-24 items-center justify-center rounded-2xl border-2 border-zinc-700 bg-zinc-900">
            <Heart className="h-10 w-10 animate-pulse text-zinc-600" />
          </div>
          <div className="h-5 w-40 animate-pulse rounded-md bg-zinc-800" />
          <div className="h-4 w-56 animate-pulse rounded-md bg-zinc-800" />
        </div>
      </div>
    )
  }

  const ogTitle = `Undangan untuk ${invitation.inviteeName} 💕`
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

      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-50" />
      <div className="pointer-events-none fixed inset-0 flex items-center justify-center">
        <div className="h-[500px] w-[500px] rounded-full bg-rose-500/5 blur-[120px]" />
      </div>

      <div className="relative z-10 mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-4 py-20">
        <AnimatePresence mode="wait">
          {step === "loading" && (
            <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Loader2 className="h-8 w-8 animate-spin text-rose-500" />
            </motion.div>
          )}

          {/* ═══ PROPOSAL ═══ */}
          {step === "proposal" && (
            <motion.div key="proposal" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }} className="flex w-full flex-col items-center">
              <div className="mb-6 flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border-2 border-zinc-700 bg-zinc-900 shadow-[0_0_0_3px_#09090b,0_0_0_5px_#27272a]">
                {invitation.photoUrl ? (
                  <img src={invitation.photoUrl} alt="" loading="lazy" className="h-full w-full object-cover" />
                ) : (
                  <Heart className="h-10 w-10 text-rose-500" />
                )}
              </div>

              <h1 className="mb-1 text-4xl text-zinc-50" style={{ fontFamily: "var(--font-great-vibes)" }}>
                Kamu diundang!
              </h1>
              <p className="mb-2 text-center text-zinc-400" style={{ fontFamily: "var(--font-cormorant)", fontSize: "1.1rem" }}>
                {invitation.senderName ? `${invitation.senderName} mengajakmu` : "Seseorang mengajakmu"} kencan
              </p>
              {invitation.message && (
                <p className="mb-6 text-center text-sm italic text-zinc-300">&ldquo;{invitation.message}&rdquo;</p>
              )}

              {/* Pesan balasan */}
              <div className="mb-4 w-full">
                <textarea
                  rows={2}
                  placeholder="Tulis jawabanmu di sini... (opsional)"
                  value={msg}
                  onChange={e => setMsg(e.target.value)}
                  className="w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-50 placeholder:text-zinc-500"
                />
              </div>

              <div className="w-full space-y-3">
                {trapHints && (
                  <div className="animate-[wobble_0.4s_ease] rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-center text-xs text-rose-400">
                    Pencet &ldquo;Mau banget!&rdquo; aja 💪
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
                    className={`h-10 rounded-md px-4 text-sm font-medium transition-all duration-150 ${
                      trapped
                        ? "fixed z-[9999] border border-rose-500/30 bg-rose-500/10 text-rose-400"
                        : "w-full border border-zinc-700 bg-transparent text-zinc-500 hover:bg-zinc-800 hover:text-zinc-400"
                    }`}
                    style={trapped ? { left: trapPos.x, top: trapPos.y } : undefined}
                  >
                    Ga ah
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* ═══ TICKET ═══ */}
          {step === "ticket" && (
            <motion.div key="ticket" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }} className="w-full">
              <div className="mb-6 text-center">
                <Sparkles className="mx-auto mb-2 h-8 w-8 text-rose-400" />
                <h1 className="text-4xl text-rose-400" style={{ fontFamily: "var(--font-great-vibes)" }}>
                  Yeay! 💕
                </h1>
                <p className="mt-2 text-zinc-400">Kencan disetujui!</p>
              </div>

              {/* Premium Ticket Design */}
              <div className="relative">
                {/* Upper Section - Photo, Title, Names */}
                <div className="rounded-t-3xl border border-zinc-800 bg-[#18181f] p-6 shadow-[0_0_40px_-10px_rgba(236,72,153,0.25)]"
                  style={{
                    maskImage: "radial-gradient(circle at 0 50%, transparent 20px, black 21px), radial-gradient(circle at 100% 50%, transparent 20px, black 21px)",
                    maskComposite: "intersect",
                    WebkitMaskImage: "radial-gradient(circle at 0 50%, transparent 20px, black 21px), radial-gradient(circle at 100% 50%, transparent 20px, black 21px)",
                    WebkitMaskComposite: "source-in",
                  }}>
                  <div className="flex flex-col items-center text-center space-y-4">
                    <div className="h-20 w-20 overflow-hidden rounded-2xl border-2 border-rose-500/30">
                      {invitation.photoUrl ? (
                        <img src={invitation.photoUrl} alt="" loading="lazy" className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-zinc-900">
                          <Heart className="h-8 w-8 text-rose-500" />
                        </div>
                      )}
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-500 mb-1">TIKET KENCAN</p>
                      <p className="text-4xl font-bold tracking-tight text-zinc-50 mb-1">Date Night</p>
                      <p className="text-sm text-zinc-400">dengan <span className="font-semibold text-rose-400">{invitation.inviteeName}</span></p>
                    </div>
                    <div className="mt-4 -rotate-6">
                      <p className="text-3xl text-rose-400" style={{ fontFamily: "var(--font-great-vibes)" }}>Yeay! 💕</p>
                    </div>
                  </div>
                </div>

                {/* Perforation Divider - dashed with circles */}
                <div className="relative flex h-[2px] items-center bg-[#18181f]">
                  <div className="absolute -left-5 h-10 w-10 rounded-full bg-zinc-950" />
                  <div className="mx-6 w-full border-t-2 border-dashed border-zinc-600 relative z-10" />
                  <div className="absolute -right-5 h-10 w-10 rounded-full bg-zinc-950" />
                </div>

                {/* Lower Section - Ticket Details */}
                <div className="rounded-b-3xl border border-t-0 border-zinc-800 bg-[#18181f] p-6 pb-8"
                  style={{
                    maskImage: "radial-gradient(circle at 0 50%, transparent 20px, black 21px), radial-gradient(circle at 100% 50%, transparent 20px, black 21px)",
                    maskComposite: "intersect",
                    WebkitMaskImage: "radial-gradient(circle at 0 50%, transparent 20px, black 21px), radial-gradient(circle at 100% 50%, transparent 20px, black 21px)",
                    WebkitMaskComposite: "source-in",
                  }}>
                  <div className="mb-8 grid grid-cols-2 gap-y-6 gap-x-4">
                    {invitation.dateSelected && (
                      <div className="flex flex-col">
                        <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-500 mb-1">TANGGAL</p>
                        <p className="text-base font-semibold text-zinc-50">
                          {new Date(invitation.dateSelected + "T12:00:00").toLocaleDateString("id-ID", {
                            weekday: "long", year: "numeric", month: "long", day: "numeric"
                          })}
                        </p>
                      </div>
                    )}
                    {invitation.timeSelected && (
                      <div className="flex flex-col">
                        <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-500 mb-1">WAKTU</p>
                        <p className="text-base font-semibold text-zinc-50">{invitation.timeSelected}</p>
                      </div>
                    )}
                    {invitation.activities && (
                      <div className="flex flex-col col-span-2">
                        <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-500 mb-2">AKTIVITAS</p>
                        <div className="flex flex-wrap gap-2">
                          {invitation.activities.split(", ").map(a => (
                            <span key={a} className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-800/50 px-3 py-1.5 text-sm text-zinc-300">
                              {a}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {invitation.dressCode && (
                      <div className="flex flex-col col-span-2">
                        <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-500 mb-1">DRESS CODE</p>
                        <p className="text-base font-semibold text-zinc-50">{invitation.dressCode}</p>
                      </div>
                    )}
                    {msg && (
                      <div className="flex flex-col col-span-2">
                        <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-500 mb-1">PESAN</p>
                        <p className="text-sm italic text-zinc-300">&ldquo;{msg}&rdquo;</p>
                      </div>
                    )}
                  </div>

                  {/* Barcode */}
                  <div className="flex justify-center py-3">
                    <canvas ref={barcodeRef} width="240" height="48" className="opacity-50" aria-hidden="true" />
                  </div>

                  {/* Footer */}
                  <div className="mt-4 flex items-center justify-between border-t border-zinc-800 pt-4">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-500 mb-1">TICKET NO.</p>
                      <p className="font-mono text-sm tracking-wider text-zinc-400">#88488</p>
                    </div>
                    <div className="flex items-center gap-1.5 rounded-lg border border-rose-500/20 bg-rose-500/10 px-3 py-1.5">
                      <Check className="h-4 w-4 text-rose-400" />
                      <span className="text-sm font-semibold text-rose-400">Confirmed</span>
                    </div>
                  </div>
                </div>
              </div>

              <p className="mt-4 text-center text-xs text-zinc-600">Tangkapan layar tiket ini sebagai bukti 📸</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  )
}
