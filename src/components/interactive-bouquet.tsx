"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import { Sparkles, Heart } from "lucide-react"
import { Button } from "./ui/button"

export function InteractiveBouquet({ inviteeName }: { inviteeName: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [bloomCount, setBloomCount] = useState(0)
  const bloomRef = useRef(0)
  const [hasBloomed, setHasBloomed] = useState(false)

  // Re-trigger bouquet bloom
  const handleBloomAgain = () => {
    bloomRef.current += 1
    setHasBloomed(true)
    setBloomCount(prev => prev + 1)
  }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    let width = 0
    let height = 0
    let startX = 0
    let startY = 0
    let windTime = 0
    let rafId = 0
    let flowers: Flower[] = []
    let particles: Particle[] = []
    let fireflies: Firefly[] = []
    let bokeh: Bokeh[] = []

    const palettes: Record<string, { main: string; dark: string; center: string }> = {
      rose:     { main: "#e63946", dark: "#9d0208", center: "#ffd166" },
      pink:     { main: "#ff758f", dark: "#c9184a", center: "#fff3b0" },
      peach:    { main: "#f4a261", dark: "#e76f51", center: "#ffe8d6" },
      coral:    { main: "#ff6b6b", dark: "#c92a2a", center: "#ffe066" },
      magenta:  { main: "#d63384", dark: "#801f4f", center: "#ffecd2" },
      lavender: { main: "#c77dff", dark: "#7b2cbf", center: "#ffee99" },
      cream:    { main: "#f8edeb", dark: "#e8d5c4", center: "#d4a373" },
      sunset:   { main: "#ff9f1c", dark: "#bf360c", center: "#fff176" },
    }
    const paletteKeys = Object.keys(palettes)

    const random = (a: number, b: number) => Math.random() * (b - a) + a
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t

    class Bokeh {
      x = 0; y = 0; r = 0; alpha = 0; speed = 0; hue = 0
      constructor() { this.reset() }
      reset() {
        this.x = random(0, width); this.y = random(0, height)
        this.r = random(2, 10); this.alpha = random(0.03, 0.15)
        this.speed = random(0.1, 0.3); this.hue = random(300, 360)
      }
      update() { this.y -= this.speed; if (this.y < -20) this.reset() }
      draw(c: CanvasRenderingContext2D) {
        c.save()
        c.globalAlpha = this.alpha
        c.beginPath()
        c.arc(this.x, this.y, this.r, 0, Math.PI * 2)
        c.fillStyle = `hsl(${this.hue}, 70%, 70%)`
        c.shadowBlur = this.r * 3
        c.shadowColor = `hsl(${this.hue}, 70%, 70%)`
        c.fill()
        c.restore()
      }
    }

    class Firefly {
      x = 0; y = 0; vx = 0; vy = 0; size = 0; alpha = 0; phase = 0; speed = 0
      constructor() { this.reset() }
      reset() {
        this.x = random(0, width); this.y = random(height * 0.3, height)
        this.vx = random(-0.3, 0.3); this.vy = random(-0.5, -0.1)
        this.size = random(1, 3); this.alpha = random(0.3, 0.8)
        this.phase = random(0, Math.PI * 2); this.speed = random(0.02, 0.05)
      }
      update() {
        this.x += this.vx + Math.sin(windTime * 0.5 + this.phase) * 0.3
        this.y += this.vy; this.phase += this.speed
        this.alpha = 0.3 + Math.sin(this.phase) * 0.4
        if (this.y < -10) this.reset()
      }
      draw(c: CanvasRenderingContext2D) {
        c.save()
        c.globalAlpha = Math.max(0, this.alpha)
        c.beginPath()
        c.arc(this.x, this.y, this.size, 0, Math.PI * 2)
        c.fillStyle = "#ffd166"
        c.shadowBlur = 15; c.shadowColor = "#ffd166"
        c.fill()
        c.restore()
      }
    }

    class Particle {
      x: number; y: number; vx: number; vy: number
      type: string; size: number; alpha: number; decay: number
      rotation: number; rotSpeed: number; hue: number
      constructor(x: number, y: number, type?: string) {
        this.x = x; this.y = y; this.type = type || "petal"
        this.vx = random(-2, 2); this.vy = random(-3, -0.5)
        this.size = type === "sparkle" ? random(1, 2.5) : random(2, 5)
        this.alpha = random(0.6, 1); this.decay = random(0.008, 0.02)
        this.rotation = random(0, Math.PI * 2); this.rotSpeed = random(-0.1, 0.1)
        this.hue = random(320, 360)
      }
      update() {
        this.x += this.vx + Math.sin(windTime + this.y * 0.01) * 0.5
        this.y += this.vy; this.rotation += this.rotSpeed
        this.alpha -= this.decay; this.vy += 0.01
      }
      draw(c: CanvasRenderingContext2D) {
        if (this.alpha <= 0) return
        c.save()
        c.globalAlpha = this.alpha
        c.translate(this.x, this.y); c.rotate(this.rotation)
        if (this.type === "sparkle") {
          c.beginPath(); c.arc(0, 0, this.size, 0, Math.PI * 2)
          c.fillStyle = "#fff"; c.shadowBlur = 10; c.shadowColor = "#ffd166"
          c.fill()
        } else {
          c.beginPath(); c.ellipse(0, 0, this.size, this.size * 0.6, 0, 0, Math.PI * 2)
          c.fillStyle = `hsl(${this.hue}, 80%, 70%)`
          c.shadowBlur = 5; c.shadowColor = `hsl(${this.hue}, 80%, 70%)`
          c.fill()
        }
        c.restore()
      }
    }

    function getBezier(t: number, sx: number, sy: number, cpx: number, cpy: number, ex: number, ey: number) {
      const inv = 1 - t
      return {
        x: inv * inv * sx + 2 * inv * t * cpx + t * t * ex,
        y: inv * inv * sy + 2 * inv * t * cpy + t * t * ey,
      }
    }

    class Flower {
      startX: number; startY: number; targetX: number; targetY: number
      cpX: number; cpY: number; theme: { main: string; dark: string; center: string }
      flowerType: number; petals: number; maxSize: number
      delay: number; growth = 0; bloom = 0; autoBloom: boolean
      growthSpeed: number; bloomSpeed: number
      currentX: number; currentY: number
      swayPhase: number; swaySpeed: number; swayAmount: number

      constructor(targetX: number, targetY: number, delay: number, type?: string, autoBloom = true) {
        this.startX = startX; this.startY = startY
        this.targetX = targetX; this.targetY = targetY
        const dx = targetX - startX
        this.cpX = startX + dx * 0.5 + random(-60, 60)
        this.cpY = startY - random(150, 350)
        const key = type || paletteKeys[Math.floor(random(0, paletteKeys.length))]
        this.theme = palettes[key]
        this.flowerType = Math.floor(random(0, 4))
        this.petals = Math.floor(random(5, 10))
        this.maxSize = random(20, 38)
        this.delay = delay || 0
        this.autoBloom = autoBloom
        this.growthSpeed = random(0.012, 0.022)
        this.bloomSpeed = random(0.018, 0.035)
        this.currentX = startX; this.currentY = startY
        this.swayPhase = random(0, Math.PI * 2)
        this.swaySpeed = random(0.5, 1.5)
        this.swayAmount = random(2, 6)
      }

      update() {
        if (this.delay > 0) { this.delay--; return }
        if (!this.autoBloom) return
        if (this.growth < 1) {
          this.growth += this.growthSpeed
          if (this.growth > 1) this.growth = 1
          const pos = getBezier(this.growth, this.startX, this.startY, this.cpX, this.cpY, this.targetX, this.targetY)
          this.currentX = pos.x; this.currentY = pos.y
        } else if (this.bloom < 1) {
          this.bloom += this.bloomSpeed
          if (this.bloom > 1) this.bloom = 1
          if (Math.random() > 0.7) {
            particles.push(new Particle(this.targetX, this.targetY, Math.random() > 0.5 ? "sparkle" : "petal"))
          }
        }
      }

      drawStem(c: CanvasRenderingContext2D) {
        if (this.growth <= 0) return
        c.save()
        c.beginPath()
        c.moveTo(this.startX, this.startY)
        for (let t = 0; t <= this.growth; t += 0.02) {
          const pos = getBezier(t, this.startX, this.startY, this.cpX, this.cpY, this.targetX, this.targetY)
          const sway = Math.sin(windTime * this.swaySpeed + this.swayPhase + t * 3) * this.swayAmount * t
          c.lineTo(pos.x + sway, pos.y)
        }
        const finalSway = Math.sin(windTime * this.swaySpeed + this.swayPhase + this.growth * 3) * this.swayAmount * this.growth
        c.lineTo(this.currentX + finalSway, this.currentY)
        c.lineWidth = lerp(5, 2, this.growth)
        c.strokeStyle = "#2d6a4f"; c.lineCap = "round"
        c.shadowBlur = 3; c.shadowColor = "#1b4332"
        c.stroke()
        if (this.growth > 0.5) {
          const leafT = 0.6
          const leafPos = getBezier(leafT, this.startX, this.startY, this.cpX, this.cpY, this.targetX, this.targetY)
          const sway = Math.sin(windTime * this.swaySpeed + this.swayPhase + leafT * 3) * this.swayAmount * leafT
          c.fillStyle = "#40916c"
          c.beginPath()
          c.ellipse(leafPos.x + sway + 10, leafPos.y, 14, 5, 0.3, 0, Math.PI * 2)
          c.fill()
        }
        c.restore()
      }

      drawFlower(c: CanvasRenderingContext2D) {
        if (this.bloom <= 0) return
        c.save()
        const sway = Math.sin(windTime * this.swaySpeed + this.swayPhase) * this.swayAmount * 0.5
        c.translate(this.targetX + sway, this.targetY)
        c.scale(this.bloom, this.bloom)
        c.rotate(this.bloom * Math.PI / 6 + sway * 0.02)
        if (this.flowerType === 0) this.drawRose(c)
        else if (this.flowerType === 1) this.drawDaisy(c)
        else if (this.flowerType === 2) this.drawTulip(c)
        else this.drawStar(c)
        c.restore()
      }

      drawRose(c: CanvasRenderingContext2D) {
        for (let layer = 4; layer > 0; layer--) {
          const layerSize = (this.maxSize * layer) / 4
          c.fillStyle = layer === 4 ? this.theme.dark : this.theme.main
          for (let i = 0; i < this.petals; i++) {
            c.save()
            c.rotate((Math.PI * 2 / this.petals) * i + layer * 0.15)
            c.beginPath()
            c.ellipse(layerSize * 0.5, 0, layerSize * 0.7, layerSize * 0.4, 0, 0, Math.PI * 2)
            if (layer === 4) { c.shadowBlur = 8; c.shadowColor = "rgba(0,0,0,0.3)" }
            c.fill()
            c.restore()
          }
        }
        this.drawCenter(c)
      }

      drawDaisy(c: CanvasRenderingContext2D) {
        const totalPetals = this.petals + 3
        for (let i = 0; i < totalPetals; i++) {
          c.save()
          c.rotate((Math.PI * 2 / totalPetals) * i)
          c.fillStyle = i % 2 === 0 ? this.theme.main : this.theme.dark
          c.beginPath()
          c.ellipse(this.maxSize * 0.6, 0, this.maxSize * 0.8, this.maxSize * 0.2, 0, 0, Math.PI * 2)
          c.fill()
          c.restore()
        }
        this.drawCenter(c)
      }

      drawTulip(c: CanvasRenderingContext2D) {
        c.fillStyle = this.theme.main
        for (let i = 0; i < 6; i++) {
          c.save()
          c.rotate((Math.PI * 2 / 6) * i)
          c.beginPath()
          c.moveTo(0, 0)
          c.quadraticCurveTo(this.maxSize * 0.8, -this.maxSize * 0.3, this.maxSize * 0.5, -this.maxSize * 0.9)
          c.quadraticCurveTo(this.maxSize * 0.2, -this.maxSize * 0.3, 0, 0)
          c.fill()
          c.restore()
        }
        c.fillStyle = this.theme.dark
        c.beginPath(); c.arc(0, 0, this.maxSize * 0.2, 0, Math.PI * 2); c.fill()
      }

      drawStar(c: CanvasRenderingContext2D) {
        const points = 8
        for (let layer = 2; layer > 0; layer--) {
          const size = (this.maxSize * layer) / 2
          c.fillStyle = layer === 2 ? this.theme.dark : this.theme.main
          for (let i = 0; i < points; i++) {
            c.save()
            c.rotate((Math.PI * 2 / points) * i + (layer === 1 ? Math.PI / points : 0))
            c.beginPath()
            c.moveTo(0, 0); c.lineTo(size * 0.3, -size * 0.15); c.lineTo(size * 0.8, 0); c.lineTo(size * 0.3, size * 0.15)
            c.closePath(); c.fill()
            c.restore()
          }
        }
        this.drawCenter(c)
      }

      drawCenter(c: CanvasRenderingContext2D) {
        c.fillStyle = this.theme.center
        c.beginPath(); c.arc(0, 0, this.maxSize * 0.22, 0, Math.PI * 2)
        c.shadowBlur = 12; c.shadowColor = this.theme.center
        c.fill(); c.shadowBlur = 0
        c.fillStyle = "rgba(0,0,0,0.2)"
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI * 2 / 6) * i
          const r = random(0, this.maxSize * 0.12)
          c.beginPath(); c.arc(Math.cos(a) * r, Math.sin(a) * r, random(1, 2), 0, Math.PI * 2); c.fill()
        }
      }

      draw(c: CanvasRenderingContext2D) { this.drawStem(c); this.drawFlower(c) }
    }

    function resize() {
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = width
      canvas.height = height
      startX = width / 2
      startY = height + 80
      initBokeh()
    }

    function initBokeh() {
      bokeh = []
      for (let i = 0; i < 25; i++) bokeh.push(new Bokeh())
    }

    function initFireflies() {
      fireflies = []
      for (let i = 0; i < 12; i++) fireflies.push(new Firefly())
    }

    function initBouquet() {
      flowers = []; particles = []
      const count = width < 768 ? 18 : 35
      for (let i = 0; i < count; i++) {
        const tY = random(height * 0.15, height * 0.7)
        const spread = (height - tY) * 0.7
        const tX = (width / 2) + random(-spread / 2, spread / 2)
        const dist = Math.abs(tX - width / 2)
        const delay = Math.floor(dist * 0.06 + random(0, 8))
        const type = paletteKeys[Math.floor(random(0, paletteKeys.length))]
        flowers.push(new Flower(tX, tY, delay, type, bloomRef.current > 0))
      }
    }

    function drawBackground(c: CanvasRenderingContext2D) {
      const grad = c.createRadialGradient(width / 2, height / 2, height * 0.3, width / 2, height / 2, height * 0.9)
      grad.addColorStop(0, "rgba(20, 10, 40, 0)")
      grad.addColorStop(1, "rgba(5, 5, 15, 0.6)")
      c.fillStyle = grad
      c.fillRect(0, 0, width, height)
    }

    function animate() {
      windTime += 0.016
      ctx.fillStyle = "rgba(11, 9, 30, 0.15)"
      ctx.fillRect(0, 0, width, height)
      drawBackground(ctx)
      bokeh.forEach(b => { b.update(); b.draw(ctx) })
      fireflies.forEach(f => { f.update(); f.draw(ctx) })
      for (let i = particles.length - 1; i >= 0; i--) {
        particles[i].update(); particles[i].draw(ctx)
        if (particles[i].alpha <= 0) particles.splice(i, 1)
      }
      if (bloomRef.current > 0) flowers.forEach(f => { f.autoBloom = true })
      flowers.sort((a, b) => a.targetY - b.targetY)
      flowers.forEach(f => { f.update(); f.draw(ctx) })
      if (Math.random() > 0.9) particles.push(new Particle(random(0, width), height + 10, "sparkle"))
      rafId = requestAnimationFrame(animate)
    }

    const handleCanvasClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      const type = paletteKeys[Math.floor(random(0, paletteKeys.length))]
      const f = new Flower(x, y, 0, type, bloomRef.current > 0)
      f.growthSpeed = 0.04
      f.bloomSpeed = 0.05
      flowers.push(f)

      for (let i = 0; i < 12; i++) {
        const p = new Particle(x, y, Math.random() > 0.5 ? "sparkle" : "petal")
        p.vx = random(-4, 4)
        p.vy = random(-4, 2)
        particles.push(p)
      }
    }

    resize()
    initFireflies()
    initBouquet()
    window.addEventListener("resize", resize)
    canvas.addEventListener("click", handleCanvasClick)
    animate()

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener("resize", resize)
      canvas.removeEventListener("click", handleCanvasClick)
    }
  }, [bloomCount])

  return (
    <div className="relative min-h-[100dvh] w-full bg-[#0b091e] overflow-hidden flex flex-col justify-between p-8">
      {/* Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 z-10 block w-full h-full cursor-pointer" />

      {/* UI Overlay */}
      <div className="relative z-20 pointer-events-none flex-1 flex flex-col justify-between items-center text-center">
        {/* Top */}
        <div className="mt-8 md:mt-12">
          <h1 className="text-6xl md:text-8xl text-pink-200 glow-text mb-2" style={{ fontFamily: "var(--font-great-vibes)" }}>
            {inviteeName ? `Untukmu, ${inviteeName}` : "Untukmu..."}
          </h1>
          <p className="tracking-[0.3em] uppercase text-xs md:text-sm font-light text-pink-100/70" style={{ fontFamily: "var(--font-serif)" }}>
            Sebuah buket bunga spesial
          </p>
          <div className="mt-3 flex justify-center items-center gap-2">
            <span className="w-12 h-[1px] bg-pink-300/30" />
            <span className="text-pink-300/40 text-lg">❦</span>
            <span className="w-12 h-[1px] bg-pink-300/30" />
          </div>
        </div>

        {/* Bottom */}
        <div className="mb-8 md:mb-12 flex flex-col items-center gap-3">
          <Button
            id="bloomBtn"
            onClick={handleBloomAgain}
            className="pointer-events-auto shadow-lg hover:scale-105 active:scale-95 transition bg-gradient-to-r from-pink-500 via-rose-400 to-pink-500 border border-pink-400/20 px-10 py-6 rounded-full text-white text-sm md:text-base tracking-wide"
          >
            ✿ {hasBloomed ? "Mekarkan Lagi" : "Mekarkan"} ✿
          </Button>
          <p className="text-pink-200/30 text-xs font-light tracking-wider">
            Klik di mana saja untuk menambah bunga
          </p>
        </div>
      </div>
    </div>
  )
}
