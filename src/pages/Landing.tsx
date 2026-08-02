"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { motion, useMotionValue, useSpring } from "framer-motion"
import { Heart, Sparkles, Share2, MessageCircle, ArrowRight } from "lucide-react"
import { Button } from "../components/ui/button"
import { Card, CardContent } from "../components/ui/card"
import { TicketCard } from "../components/ticket-card"
import { MagneticButton } from "../components/magnetic-button"
import type { Id } from "../../convex/_generated/dataModel"
import { Link } from "react-router-dom"

const features = [
  { icon: Heart, title: "100% Gratis", desc: "Buat undangan kencan tanpa biaya. Tidak perlu kartu kredit." },
  { icon: Sparkles, title: "Kustomisasi Aesthetic", desc: "Pilih foto, pesan, dan gaya yang mencerminkan kepribadianmu." },
  { icon: Share2, title: "Tautan Unik", desc: "Bagikan tautan pendek ke doi via WhatsApp, Instagram, atau DM." },
  { icon: MessageCircle, title: "Respon Real-time", desc: "Lihat langsung jawaban mereka — diterima, ditolak, atau pilih jadwal." },
]

/* ── scroll-reveal hook ── */
function useInView(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === "undefined") { setInView(true); return }
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setInView(true); o.unobserve(el) } }, { threshold })
    o.observe(el)
    return () => o.disconnect()
  }, [threshold])
  return [ref, inView] as const
}

function FadeUp({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  const [ref, inView] = useInView(0.15)
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 32 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }} className={className}>
      {children}
    </motion.div>
  )
}

/* ── floating hearts particles ── */
function FloatingHearts() {
  const hearts = useRef<Array<{ id: number; x: number; size: number; delay: number; duration: number }>>([])
  if (hearts.current.length === 0) {
    for (let i = 0; i < 8; i++) {
      hearts.current.push({ id: i, x: Math.random() * 100, size: 6 + Math.random() * 10, delay: Math.random() * 5, duration: 12 + Math.random() * 10 })
    }
  }
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {hearts.current.map((h) => (
        <motion.div
          key={h.id}
          className="absolute text-rose-500/15"
          style={{ left: `${h.x}%`, bottom: "-20px", fontSize: `${h.size}px` }}
          animate={{ y: [0, -window.innerHeight - 100], opacity: [0, 1, 1, 0] }}
          transition={{ duration: h.duration, repeat: Infinity, delay: h.delay, ease: "linear" }}
        >
          ♥
        </motion.div>
      ))}
    </div>
  )
}

/* ── mouse-following blur orbs ── */
function MouseOrbs() {
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const springX = useSpring(mouseX, { stiffness: 50, damping: 20 })
  const springY = useSpring(mouseY, { stiffness: 50, damping: 20 })

  const handleMouse = useCallback((e: MouseEvent) => {
    const cx = window.innerWidth / 2
    const cy = window.innerHeight / 2
    mouseX.set((e.clientX - cx) * 0.04)
    mouseY.set((e.clientY - cy) * 0.04)
  }, [mouseX, mouseY])

  useEffect(() => {
    window.addEventListener("mousemove", handleMouse)
    return () => window.removeEventListener("mousemove", handleMouse)
  }, [handleMouse])

  return (
    <>
      <motion.div
        style={{ x: springX, y: springY }}
        className="pointer-events-none absolute -top-40 right-0 h-[500px] w-[500px] rounded-full bg-rose-500/10 blur-[120px]"
      />
      <motion.div
        style={{ x: springX, y: springY, transition: "0.15s" }}
        className="pointer-events-none absolute -bottom-40 left-0 h-[400px] w-[400px] rounded-full bg-orange-500/5 blur-[100px]"
      />
      {/* Third small orb that follows mouse faster */}
      <motion.div
        style={{ x: useSpring(mouseX, { stiffness: 120, damping: 15 }), y: useSpring(mouseY, { stiffness: 120, damping: 15 }) }}
        className="pointer-events-none absolute left-1/2 top-1/2 h-[200px] w-[200px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-rose-500/8 blur-[80px]"
      />
    </>
  )
}

/* ── 3D tilt card ── */
function TiltCard({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [rot, setRot] = useState({ x: 0, y: 0 })
  const handleMove = (e: React.MouseEvent) => {
    if (!ref.current) return
    const r = ref.current.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    setRot({ x: -y * 8, y: x * 8 })
  }
  const handleLeave = () => setRot({ x: 0, y: 0 })
  return (
    <motion.div ref={ref} onMouseMove={handleMove} onMouseLeave={handleLeave} style={{ perspective: 800 }}
      animate={{ rotateX: rot.x, rotateY: rot.y }} transition={{ type: "spring", stiffness: 200, damping: 20 }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

export default function Landing() {
  return (
    <>
      <FloatingHearts />

      {/* Hero — asymmetric split */}
      <section className="relative flex min-h-[100dvh] items-center overflow-hidden px-4 py-20">
        <MouseOrbs />

        <div className="mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-2">
          {/* Left — content */}
          <div className="relative z-10 max-w-xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="mb-6 inline-flex items-center gap-2 rounded-full border border-zinc-300 bg-white px-4 py-1.5 text-xs text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900/50 dark:text-zinc-400"
            >
              <Heart className="h-3 w-3 fill-rose-500 text-rose-500" />
              Undangan Kencan Interaktif
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="mb-6 text-4xl font-bold leading-tight tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-5xl md:text-6xl"
            >
              Ajak{" "}
              <span className="text-rose-500 dark:text-rose-400">Doi</span>{" "}
              Kencan dengan Cara yang{" "}
              <span className="text-rose-500 dark:text-rose-400" style={{ fontFamily: "var(--font-great-vibes)", fontWeight: 400 }}>Berbeda</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="mb-8 max-w-xl text-base leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-lg"
            >
              Buat undangan kencan digital yang aesthetic dan interaktif.
              Kirim tautannya, dan mereka bisa merespon langsung — menentukan jadwal,
              aktivitas, dan dress code favorit mereka.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.65 }}
              className="flex flex-col items-start gap-4 sm:flex-row"
            >
              <MagneticButton>
                <Button variant="cta" size="lg" className="text-base" asChild>
                  <Link to="/guest">
                    Buat Undangan Sekarang <ArrowRight className="ml-1 h-4 w-4" />
                  </Link>
                </Button>
              </MagneticButton>
              <Button variant="outline" size="lg" asChild>
                <a href="#features">Lihat Fitur</a>
              </Button>
            </motion.div>

          </div>

          {/* Right — live ticket preview */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-md justify-self-center lg:max-w-none"
          >
            <div className="rotate-0 transition-transform duration-500 hover:rotate-0 lg:-rotate-2 lg:hover:rotate-0">
              <TicketCard
                invitation={{
                  _id: "jinv2026preview00000000000001" as unknown as Id<"invitations">,
                  inviteeName: "Raka",
                  dateSelected: "2026-02-14",
                  timeSelected: "Malam • 19:00",
                  locationName: "Kafe Senja, Bandung",
                  locationUrl: "https://maps.google.com/?q=Kafe+Senja+Bandung",
                  activities: "Dinner Romantis, Nonton Bioskop",
                  dressCode: "Elegant & Romantic",
                  message: "Can't wait to spend this evening with you",
                }}
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <FadeUp>
        <section id="features" className="border-t border-zinc-200 dark:border-zinc-800 px-4 py-24">
          <div className="mx-auto max-w-6xl">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4 }} className="mb-16 text-center">
              <h2 className="mb-4 text-3xl font-bold text-zinc-900 dark:text-zinc-50 sm:text-4xl">
                Kenapa Pilih{" "}
                <span className="text-rose-500 dark:text-rose-400" style={{ fontFamily: "var(--font-great-vibes)", fontWeight: 400 }}>Date Invitation</span>?
              </h2>
              <p className="mx-auto max-w-lg text-zinc-600 dark:text-zinc-400">Cara modern dan romantis untuk mengajak kencan — tanpa awkwardness.</p>
            </motion.div>

            <div className="grid gap-6 lg:grid-cols-3">
              {features.map((f, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.1 }}
                  className={i === 0 ? "lg:row-span-1" : ""}
                >
                  <TiltCard>
                    <Card
                      className={`group h-full border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#111113] transition-all duration-300 hover:border-rose-500/30 ${
                        i === 0 ? "lg:col-span-1 lg:p-2" : ""
                      }`}
                    >
                      <CardContent
                        className={`flex flex-col ${
                          i % 2 === 0 ? "items-start justify-center p-8 text-left" : "items-center p-8 text-center"
                        }`}
                      >
                        <motion.div
                          className={`mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-rose-500/10 transition-colors ${
                            i % 2 === 0 ? "" : "mx-auto"
                          }`}
                          whileHover={{ scale: 1.15, backgroundColor: "rgba(244,63,94,0.2)" }}
                        >
                          <f.icon className="h-6 w-6 text-rose-500 dark:text-rose-400" />
                        </motion.div>
                        <h3 className={`mb-2 text-lg font-semibold text-zinc-900 dark:text-zinc-50 ${i % 2 === 0 ? "" : "text-center"}`}>{f.title}</h3>
                        <p className={`text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 ${i % 2 === 0 ? "" : "text-center"}`}>{f.desc}</p>
                      </CardContent>
                    </Card>
                  </TiltCard>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      </FadeUp>

      {/* CTA */}
      <FadeUp>
        <section className="border-t border-zinc-200 dark:border-zinc-800 px-4 py-24">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="mb-4 text-3xl font-bold text-zinc-900 dark:text-zinc-50 sm:text-4xl">
              Siap Buat{" "}
              <span className="text-rose-500 dark:text-rose-400" style={{ fontFamily: "var(--font-great-vibes)", fontWeight: 400 }}>Momen Spesial</span>?
            </h2>
            <p className="mb-8 text-zinc-600 dark:text-zinc-400">Tidak perlu login atau daftar. Langsung buat undangan dan bagikan ke doi.</p>
            <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} transition={{ type: "spring", stiffness: 400, damping: 17 }}>
              <Button variant="cta" size="lg" className="text-base" asChild>
                <Link to="/guest">Buat Undangan Gratis <Heart className="ml-2 h-4 w-4 fill-current" /></Link>
              </Button>
            </motion.div>
          </div>
        </section>
      </FadeUp>
    </>
  )
}
