"use client"

import { useRef, type ReactNode } from "react"
import { motion, useMotionValue, useSpring } from "framer-motion"
import { cn } from "@/lib/utils"

// Tombol magnetik — tertarik halus ke kursor.
// useMotionValue + useSpring di luar render cycle → performa aman di mobile.
export function MagneticButton({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const x = useSpring(mx, { stiffness: 150, damping: 15, mass: 0.1 })
  const y = useSpring(my, { stiffness: 150, damping: 15, mass: 0.1 })

  function onMove(e: React.MouseEvent) {
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    // pull ~12px maksimum ke arah kursor
    mx.set(((e.clientX - (r.left + r.width / 2)) / r.width) * 24)
    my.set(((e.clientY - (r.top + r.height / 2)) / r.height) * 18)
  }
  function onLeave() {
    mx.set(0)
    my.set(0)
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={{ x, y }}
      className={cn("inline-block", className)}
      whileTap={{ scale: 0.97 }}
    >
      {children}
    </motion.div>
  )
}