"use client"

import { useRef, type ReactNode } from "react"
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion"
import { cn } from "@/lib/utils"

// Spotlight border card — border menerangi mengikuti kursor.
// useMotionValue + useSpring di luar render cycle → performa aman di mobile.
export function SpotlightCard({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const hovered = useRef(false)
  // posisi kursor berbasis motion value (tanpa re-render), di-spring-kan
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const ox = useSpring(mx, { stiffness: 200, damping: 25, mass: 0.2 })
  const oy = useSpring(my, { stiffness: 200, damping: 25, mass: 0.2 })
  const opacity = useMotionValue(0)
  // build gradient string dari nilai spring (re-render nol).
  const background = useTransform(
    [ox, oy],
    ([x, y]) => `radial-gradient(120px circle at ${x}px ${y}px, rgba(244,63,94,0.15), transparent 70%)`
  )

  function onMove(e: React.MouseEvent) {
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    // clamp x,y ke dalam card biar glow ga keluar border
    mx.set(Math.min(Math.max(e.clientX - r.left, 0), r.width))
    my.set(Math.min(Math.max(e.clientY - r.top, 0), r.height))
  }
  function onEnter() {
    hovered.current = true
    opacity.set(1)
  }
  function onLeave() {
    hovered.current = false
    opacity.set(0)
  }

  return (
    <div
      ref={ref}
      onMouseEnter={onEnter}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className={cn("relative overflow-hidden rounded-xl", className)}
    >
      {/* Perpetual micro-glow posisi — motion value + spring, tanpa re-render React */}
      <motion.div
        className="pointer-events-none absolute -inset-px rounded-[inherit]"
        style={{ background, opacity }}
      />
      {children}
    </div>
  )
}