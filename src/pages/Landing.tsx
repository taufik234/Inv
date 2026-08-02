"use client"

import { useState, useEffect, useRef } from "react"
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion"
import { Heart, Sparkles, Share2, MessageCircle, ArrowRight } from "lucide-react"
import { Button } from "../components/ui/button"
import { Card, CardContent } from "../components/ui/card"
import { TicketCard } from "../components/ticket-card"
import { MagneticButton } from "../components/magnetic-button"
import { SpotlightCard } from "../components/spotlight-card"
import type { Id } from "../../convex/_generated/dataModel"
import { Link } from "react-router-dom"

const features = [
  { icon: Heart, title: "100% Gratis", desc: "Buat undangan kencan tanpa biaya. Tidak perlu kartu kredit." },
  { icon: Sparkles, title: "Kustomisasi Aesthetic", desc: "Pilih foto, pesan, dan gaya yang mencerminkan kepribadianmu." },
  { icon: Share2, title: "Tautan Unik", desc: "Bagikan tautan pendek ke doi via WhatsApp, Instagram, atau DM." },
  { icon: MessageCircle, title: "Respon Real-time", desc: "Lihat langsung jawaban mereka: diterima, ditolak, atau pilih jadwal." },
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
          style={{ left: `${h.x}%`, bottom: "-20px", fontSize: `${h.size}px`, color: "#f43f5e" }}
          animate={{ y: [0, -window.innerHeight - 100], opacity: [0, 1, 1, 0] }}
          transition={{ duration: h.duration, repeat: Infinity, delay: h.delay, ease: "linear" }}
        >
          <Heart style={{ width: h.size, height: h.size }} fill="currentColor" strokeWidth={0} />
        </motion.div>
      ))}
    </div>
  )
}

/* ── mouse-following blur orbs ── */
function MouseOrbs({ sectionRef }: { sectionRef: React.RefObject<HTMLElement | null> }) {
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const springX = useSpring(mouseX, { stiffness: 50, damping: 20 })
  const springY = useSpring(mouseY, { stiffness: 50, damping: 20 })

  // posisi kursor relatif ke hero + orbs follow guter
  const absX = useMotionValue(0)
  const absY = useMotionValue(0)
  const spotlightBg = useTransform(
    [absX, absY],
    ([x, y]) => `radial-gradient(300px circle at ${x}px ${y}px, rgba(244,63,94,0.14), transparent 60%)`
  )

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return
    const handleMouse = (e: MouseEvent) => {
      const r = section.getBoundingClientRect()
      absX.set(e.clientX - r.left)
      absY.set(e.clientY - r.top)
      const cx = window.innerWidth / 2
      const cy = window.innerHeight / 2
      mouseX.set((e.clientX - cx) * 0.04)
      mouseY.set((e.clientY - cy) * 0.04)
    }
    section.addEventListener("mousemove", handleMouse)
    return () => section.removeEventListener("mousemove", handleMouse)
  }, [sectionRef, absX, absY, mouseX, mouseY])

  return (
    <div className="pointer-events-none absolute inset-0 z-0">
      {/* spotlight glow ngikutin kursor */}
      <motion.div className="absolute inset-0" style={{ background: spotlightBg }} />
      <motion.div
        style={{ x: springX, y: springY }}
        className="absolute -top-40 right-0 h-[500px] w-[500px] rounded-full bg-rose-500/10 blur-[120px]"
      />
      <motion.div
        style={{ x: springX, y: springY, transition: "0.15s" }}
        className="absolute -bottom-40 left-0 h-[400px] w-[400px] rounded-full bg-orange-500/5 blur-[100px]"
      />
    </div>
  )
}

export default function Landing() {
  const heroRef = useRef<HTMLElement>(null)
  return (
    <>
      <FloatingHearts />

      {/* Hero — asymmetric split */}
      <section ref={heroRef} className="relative flex min-h-[100dvh] items-center overflow-hidden px-4 py-20">
        <MouseOrbs sectionRef={heroRef} />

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
              Kirim tautannya, dan mereka bisa merespon langsung: menentukan jadwal,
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
            className="w-full max-w-md justify-self-center lg:max-w-md"
          >
            <div className="rotate-0 transition-transform duration-500 hover:rotate-0 lg:-rotate-2 lg:hover:rotate-0">
              <TicketCard
                invitation={{
                  _id: "jinv2026preview000000000000000" as unknown as Id<"invitations">,
                  inviteeName: "Raka",
                  dateSelected: "2026-02-14",
                  timeSelected: "Malam • 19:00",
                  locationName: "Kafe Senja, Bandung",
                  locationUrl: "https://maps.google.com/?q=Kafe+Senja+Bandung",
                  activities: "Dinner Romantis",
                  dressCode: "Elegant",
                  message: "Can't wait to spend this evening with you",
                }}
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features — bento 2.0 + staggered + spotlight */}
      <section id="features" className="border-t border-zinc-200 dark:border-zinc-800 px-4 py-24">
        <div className="mx-auto max-w-xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="mb-16 text-left"
          >
            <h2 className="mb-4 text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-4xl">
              Kenapa Pilih{" "}
              <span className="text-rose-500 dark:text-rose-400" style={{ fontFamily: "var(--font-great-vibes)", fontWeight: 400 }}>Date Invitation</span>?
            </h2>
            <p className="max-w-md leading-relaxed text-zinc-600 dark:text-zinc-400">
              Cara modern dan romantis untuk mengajak kencan, tanpa canggung.
            </p>
          </motion.div>
        </div>

        <div className="mx-auto max-w-6xl">
          {/* Parent stagger — anak-anak idem tree */}
          <motion.div
            className="grid gap-6 sm:grid-cols-12"
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.1 } } }}
          >
            {features.map((f, i) => {
              // Bento: lebar kolom bervariasi
              const span =
                i === 0 ? "sm:col-span-12 lg:col-span-7" :
                i === 1 ? "sm:col-span-6 lg:col-span-5" :
                i === 2 ? "sm:col-span-6 lg:col-span-4" :
                "sm:col-span-12 lg:col-span-8"
              return (
                <motion.div
                  key={i}
                  variants={{ hidden: { opacity: 0, y: 28 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } } }}
                  className={span}
                >
                  <SpotlightCard>
                    <Card className="h-full border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#111113]">
                      <CardContent className="flex h-full flex-col p-8">
                        <motion.div
                          className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-rose-500/10"
                          whileHover={{ scale: 1.15, backgroundColor: "rgba(244,63,94,0.2)" }}
                        >
                          <f.icon className="h-6 w-6 text-rose-500 dark:text-rose-400" />
                        </motion.div>
                        <h3 className="mb-2 text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">{f.title}</h3>
                        <p className="max-w-xs leading-relaxed text-zinc-600 dark:text-zinc-400">{f.desc}</p>
                      </CardContent>
                    </Card>
                  </SpotlightCard>
                </motion.div>
              )
            })}
          </motion.div>
        </div>
      </section>

      {/* Kinetic marquee */}
      <div className="overflow-hidden border-y border-zinc-200 py-6 dark:border-zinc-800">
        <div className="flex w-max animate-marquee space-x-8">
          {Array.from({ length: 3 }).map((_, k) => (
            <div key={k} className="flex shrink-0 items-center gap-8">
              <span className="title-font text-2xl text-rose-500 dark:text-rose-400" style={{ fontFamily: "var(--font-great-vibes)" }}>Mau Kencan</span>
              <Heart className="h-4 w-4 fill-rose-500 text-rose-500" />
              <span className="title-font text-2xl text-zinc-700 dark:text-zinc-300" style={{ fontFamily: "var(--font-great-vibes)" }}>Buat Undangan</span>
              <Heart className="h-4 w-4 fill-rose-500 text-rose-500" />
              <span className="text-sm uppercase tracking-[0.3em] text-zinc-400">Momen Spesial</span>
              <ArrowRight className="h-4 w-4 text-zinc-400" />
            </div>
          ))}
        </div>
      </div>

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
