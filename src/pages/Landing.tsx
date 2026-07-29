"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { motion, useMotionValue, useSpring } from "framer-motion"
import { Heart, Sparkles, Share2, MessageCircle, ArrowRight, Clock, Star } from "lucide-react"
import { Button } from "../components/ui/button"
import { Card, CardContent } from "../components/ui/card"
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

function CountdownTimer() {
  const [t, setT] = useState({ days: 7, hours: 12, minutes: 45, seconds: 30 })
  useEffect(() => {
    if (typeof window === "undefined") return
    const i = setInterval(() => setT(prev => {
      if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 }
      if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 }
      if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 }
      if (prev.days > 0) return { ...prev, days: prev.days - 1, hours: 23, minutes: 59, seconds: 59 }
      return prev
    }), 1000)
    return () => clearInterval(i)
  }, [])
  return (
    <div className="flex items-center gap-3 text-sm text-zinc-400">
      <Clock className="h-4 w-4 text-rose-400" />
      <div className="flex gap-1.5">
        {[t.days, t.hours, t.minutes, t.seconds].map((v, i) => (
          <span key={i} className="flex items-center gap-1.5">
            <motion.span key={v} initial={{ y: 6, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="inline-block rounded-md bg-zinc-800 px-2 py-0.5 font-mono text-xs tabular-nums text-zinc-50">
              {String(v).padStart(2, "0")}{["h","j","m","d"][i]}
            </motion.span>
            {i < 3 && <span className="text-zinc-600">:</span>}
          </span>
        ))}
      </div>
    </div>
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

      {/* Hero */}
      <section className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4">
        <MouseOrbs />

        <div className="relative z-10 mx-auto max-w-3xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-zinc-700 bg-zinc-900/50 px-4 py-1.5 text-xs text-zinc-400"
          >
            <Heart className="h-3 w-3 fill-rose-500 text-rose-500" />
            Undangan Kencan Interaktif
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="mb-6 text-4xl font-bold leading-tight tracking-tight text-zinc-50 sm:text-5xl md:text-6xl"
          >
            Ajak{" "}
            <span className="bg-gradient-to-r from-rose-400 to-rose-500 bg-clip-text text-transparent">Doi</span>{" "}
            Kencan dengan Cara yang{" "}
            <span className="text-rose-400" style={{ fontFamily: "var(--font-great-vibes)", fontWeight: 400 }}>Berbeda</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="mx-auto mb-8 max-w-xl text-base text-zinc-400 sm:text-lg"
          >
            Buat undangan kencan digital yang aesthetic dan interaktif.
            Kirim tautannya, dan mereka bisa merespon langsung — menentukan jadwal,
            aktivitas, dan dress code favorit mereka.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.65 }}
            className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center"
          >
            <Button variant="cta" size="lg" className="text-base" asChild>
              <Link to="/guest">
                Buat Undangan Sekarang <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <a href="#features">Lihat Fitur</a>
            </Button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.8 }}
            className="mt-8 flex justify-center"
          >
            <CountdownTimer />
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }}
          className="absolute bottom-8 flex flex-col items-center gap-1 text-zinc-600"
        >
          <motion.span animate={{ y: [0, 4, 0] }} transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }} className="text-xs">Scroll</motion.span>
          <div className="h-8 w-5 rounded-full border border-zinc-700 p-1">
            <motion.div animate={{ y: [0, 4, 0] }} transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }} className="mx-auto h-2 w-1 rounded-full bg-zinc-600" />
          </div>
        </motion.div>
      </section>

      {/* Preview */}
      <FadeUp>
        <section className="border-t border-zinc-800 px-4 py-24">
          <div className="mx-auto max-w-lg text-center">
            <h2 className="mb-4 text-3xl font-bold text-zinc-50 sm:text-4xl">
              Lihat <span className="text-rose-400" style={{ fontFamily: "var(--font-great-vibes)", fontWeight: 400 }}>Contohnya</span>
            </h2>
            <p className="mb-10 text-zinc-400">Begini tampilan undangan yang akan dikirim ke doi.</p>

            <TiltCard>
              <div className="overflow-hidden rounded-xl border border-zinc-800 bg-[#111113] p-6 text-center transition-shadow duration-300 hover:shadow-xl hover:shadow-rose-500/10">
                <motion.div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-2xl border-2 border-zinc-700 bg-zinc-900 shadow-[0_0_0_3px_#111113,0_0_0_5px_#27272a]"
                  animate={{ scale: [1, 1.05, 1] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                >
                  <Heart className="h-8 w-8 text-rose-500" />
                </motion.div>
                <h3 className="mb-1 text-2xl text-zinc-50" style={{ fontFamily: "var(--font-great-vibes)" }}>Kamu diundang!</h3>
                <p className="mb-4 text-sm italic text-zinc-400">&ldquo;Mau kencan?&#8221;</p>
                <div className="flex justify-center gap-2">
                  <motion.span className="rounded-full bg-rose-500/10 px-3 py-1 text-xs text-rose-400"
                    whileHover={{ scale: 1.1 }}>✅ Pilih Jadwal</motion.span>
                  <motion.span className="rounded-full bg-rose-500/10 px-3 py-1 text-xs text-rose-400"
                    whileHover={{ scale: 1.1 }}>🎯 Pilih Aktivitas</motion.span>
                </div>
              </div>
            </TiltCard>
          </div>
        </section>
      </FadeUp>

      {/* Features */}
      <FadeUp>
        <section id="features" className="border-t border-zinc-800 px-4 py-24">
          <div className="mx-auto max-w-6xl">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4 }} className="mb-16 text-center">
              <h2 className="mb-4 text-3xl font-bold text-zinc-50 sm:text-4xl">
                Kenapa Pilih{" "}
                <span className="text-rose-400" style={{ fontFamily: "var(--font-great-vibes)", fontWeight: 400 }}>Date Invitation</span>?
              </h2>
              <p className="mx-auto max-w-lg text-zinc-400">Cara modern dan romantis untuk mengajak kencan — tanpa awkwardness.</p>
            </motion.div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {features.map((f, i) => (
                <motion.div key={i}
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.1 }}
                >
                  <TiltCard>
                    <Card className="group border-zinc-800 bg-[#111113] transition-all duration-300 hover:border-rose-500/30 hover:shadow-lg hover:shadow-rose-500/5">
                      <CardContent className="flex flex-col items-center p-6 text-center">
                        <motion.div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-rose-500/10 transition-colors"
                          whileHover={{ scale: 1.15, backgroundColor: "rgba(244,63,94,0.2)" }}
                        >
                          <f.icon className="h-6 w-6 text-rose-400" />
                        </motion.div>
                        <h3 className="mb-2 text-lg font-semibold text-zinc-50">{f.title}</h3>
                        <p className="text-sm text-zinc-400">{f.desc}</p>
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
        <section className="border-t border-zinc-800 px-4 py-24">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="mb-4 text-3xl font-bold text-zinc-50 sm:text-4xl">
              Siap Buat{" "}
              <span className="text-rose-400" style={{ fontFamily: "var(--font-great-vibes)", fontWeight: 400 }}>Momen Spesial</span>?
            </h2>
            <p className="mb-8 text-zinc-400">Tidak perlu login atau daftar. Langsung buat undangan dan bagikan ke doi.</p>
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
