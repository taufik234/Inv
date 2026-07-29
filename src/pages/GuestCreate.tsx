"use client"

import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useMutation, useQuery } from "convex/react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Heart, Upload, ArrowRight, ArrowLeft, Sun, Sunset, Moon, Coffee,
  Film, Music, Pizza, Gamepad2, BookHeart, Laugh, Baby,
  Shirt, ShirtIcon, Glasses, Gem, Check, Sparkles,
} from "lucide-react"
import { Button } from "../components/ui/button"
import { Input } from "../components/ui/input"
import { Label } from "../components/ui/label"
import { Textarea } from "../components/ui/textarea"
import { api } from "../../convex/_generated/api"

const MAX_BYTES = 1 * 1024 * 1024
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
const TIMES = [
  { icon: Coffee, label: "Pagi", value: "Pagi (07:00-11:00)" },
  { icon: Sun, label: "Siang", value: "Siang (11:00-15:00)" },
  { icon: Sunset, label: "Sore", value: "Sore (15:00-18:00)" },
  { icon: Moon, label: "Malam", value: "Malam (18:00-22:00)" },
]
const DRESS_ITEMS = [
  { icon: Shirt, label: "Casual" },
  { icon: ShirtIcon, label: "Formal" },
  { icon: Glasses, label: "Smart Casual" },
  { icon: Gem, label: "Wedding Guest" },
]

function today() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`
}
function now() {
  const d = new Date()
  return `${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`
}

const slide = { enter: { opacity: 0, x: 40 }, center: { opacity: 1, x: 0 }, exit: { opacity: 0, x: -40 } }
const STEPS = ["Foto & Nama", "Jadwal", "Aktivitas", "Dress Code", "Selesai"]

type Step = 0 | 1 | 2 | 3 | 4

export default function GuestCreate() {
  const navigate = useNavigate()
  const createInvitation = useMutation(api.invitations.create)
  const currentUser = useQuery(api.users.getCurrentUser)

  const [step, setStep] = useState<Step>(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [photoError, setPhotoError] = useState<string | null>(null)

  // Form data — all filled by creator
  const [inviteeName, setInviteeName] = useState("")
  const [senderName, setSenderName] = useState("")
  const [message, setMessage] = useState("")
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)

  const [date, setDate] = useState(today())
  const [timeSlot, setTimeSlot] = useState("")
  const [customTime, setCustomTime] = useState(now())

  const [activities, setActivities] = useState<string[]>([])

  const [dressCode, setDressCode] = useState("")

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setPhotoError(null)
    if (file.size > MAX_BYTES) {
      setPhotoError(`Ukuran gambar ${(file.size/(1024*1024)).toFixed(1)} MB — maksimal 1 MB`)
      e.target.value = ""
      return
    }
    const reader = new FileReader()
    reader.onload = (ev) => setPhotoPreview(ev.target?.result as string)
    reader.readAsDataURL(file)
  }

  const toggleActivity = (label: string) => {
    setActivities((p) => p.includes(label) ? p.filter(a => a !== label) : [...p, label])
  }

  const goTo = (s: Step) => {
    setStep(s)
    window.scrollTo({ top: 0, behavior: "instant" })
  }

  const handleSubmit = async () => {
    setLoading(true)
    try {
      const userId = currentUser?._id
      const id = await createInvitation({
        inviteeName: inviteeName.trim(),
        senderName: senderName.trim() || undefined,
        photoUrl: photoPreview || undefined,
        message: message.trim() || undefined,
        dateSelected: date || undefined,
        timeSelected: timeSlot || customTime || undefined,
        activities: activities.length ? activities.join(", ") : undefined,
        dressCode: dressCode || undefined,
        userId,
      })

      const local = JSON.parse(localStorage.getItem("invitations") || "[]")
      local.push({ id, inviteeName, createdAt: new Date().toISOString() })
      localStorage.setItem("invitations", JSON.stringify(local))

      navigate(`/guest/success?id=${id}&name=${encodeURIComponent(inviteeName)}`)
    } catch {
      setError("Gagal menyimpan ke server. Coba lagi atau refresh.")
    }
  }

  const progress = ((step) / (STEPS.length - 1)) * 100

  return (
    <div className="mx-auto min-h-[calc(100vh-4rem)] max-w-lg px-4 py-12">
      {/* Progress bar */}
      <div className="mb-8">
        <div className="flex items-center justify-between text-xs text-zinc-500">
          {STEPS.map((s, i) => (
            <span key={s} className={i <= step ? "text-rose-400" : ""}>{s}</span>
          ))}
        </div>
        <div className="mt-2 h-1 rounded-full bg-zinc-800">
          <div className="h-1 rounded-full bg-rose-500 transition-all duration-300" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className="relative rounded-xl border border-zinc-800 bg-[#111113] p-6">
        <AnimatePresence mode="wait">
          {/* ═══ STEP 0: Foto & Nama ═══ */}
          {step === 0 && (
            <motion.div key="s0" variants={slide} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }}>
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-500/10">
                  <Heart className="h-5 w-5 fill-rose-500 text-rose-500" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-zinc-50">Buat Undangan</h2>
                  <p className="text-xs text-zinc-400">Isi data diri dulu yuk</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <Label>Foto (opsional)</Label>
                  <div className="mt-1.5">
                    {photoPreview ? (
                      <div className="relative overflow-hidden rounded-lg">
                        <img src={photoPreview} alt="Preview" loading="lazy" className="h-36 w-full object-cover" />
                        <button type="button" onClick={() => setPhotoPreview(null)} className="absolute right-2 top-2 rounded-full bg-zinc-900/80 px-2 py-0.5 text-xs text-zinc-400">Hapus</button>
                      </div>
                    ) : (
                      <label className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-dashed border-zinc-700 py-6 text-zinc-500 hover:border-zinc-500">
                        <Upload className="h-5 w-5" />
                        <span className="text-xs">Upload foto doi (maks 1 MB)</span>
                        <input type="file" accept="image/*" className="hidden" onChange={handlePhoto} />
                      </label>
                    )}
                    {photoError && <p className="mt-1 text-xs text-rose-400">{photoError}</p>}
                  </div>
                </div>

                <div>
                  <Label>Nama doi <span className="text-rose-500">*</span></Label>
                  <Input value={inviteeName} onChange={e => setInviteeName(e.target.value)} placeholder="Contoh: Raka" className="mt-1" />
                </div>

                <div>
                  <Label>Nama kamu</Label>
                  <Input value={senderName} onChange={e => setSenderName(e.target.value)} placeholder="Contoh: Nora" className="mt-1" />
                </div>

                <div>
                  <Label>Pesan (opsional)</Label>
                  <Textarea value={message} onChange={e => setMessage(e.target.value)} placeholder="Mau kencan? 😊" className="mt-1" rows={2} />
                </div>

                <Button className="w-full" size="lg" disabled={!inviteeName.trim()} onClick={() => goTo(1)}>
                  Lanjut <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </motion.div>
          )}

          {/* ═══ STEP 1: Jadwal ═══ */}
          {step === 1 && (
            <motion.div key="s1" variants={slide} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }}>
              <h2 className="mb-1 text-lg font-semibold text-zinc-50">Atur Jadwal</h2>
              <p className="mb-5 text-xs text-zinc-400">Kapan kamu mau ngajak kencan?</p>

              <div className="mb-4">
                <Label>Tanggal</Label>
                <input type="date" value={date} onChange={e => setDate(e.target.value)} min={today()}
                  className="mt-1 w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-50 [color-scheme:dark]" />
              </div>

              <div className="mb-4">
                <Label>Waktu</Label>
                <div className="mt-1 grid grid-cols-2 gap-2">
                  {TIMES.map(t => (
                    <button key={t.value} onClick={() => { setTimeSlot(t.value === timeSlot ? "" : t.value); setCustomTime("") }}
                      className={`rounded-lg border p-2.5 text-xs transition-all ${timeSlot === t.value ? "border-rose-500/40 bg-rose-500/10 text-rose-400" : "border-zinc-700 bg-zinc-900 text-zinc-400 hover:bg-zinc-800"}`}>
                      <t.icon className="mx-auto mb-1 h-4 w-4" />
                      {t.label}
                    </button>
                  ))}
                </div>
                <input type="time" value={customTime} onChange={e => { setCustomTime(e.target.value); setTimeSlot("") }}
                  className="mt-2 w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-50 [color-scheme:dark]" />
              </div>

              <div className="flex gap-2">
                <Button variant="ghost" onClick={() => goTo(0)}><ArrowLeft className="h-4 w-4" /> Kembali</Button>
                <Button className="flex-1" onClick={() => goTo(2)}>Lanjut <ArrowRight className="h-4 w-4" /></Button>
              </div>
            </motion.div>
          )}

          {/* ═══ STEP 2: Aktivitas ═══ */}
          {step === 2 && (
            <motion.div key="s2" variants={slide} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }}>
              <h2 className="mb-1 text-lg font-semibold text-zinc-50">Mau Ngapain?</h2>
              <p className="mb-5 text-xs text-zinc-400">Pilih aktivitas yang udah kamu rencanakan</p>

              <div className="mb-5 grid grid-cols-2 gap-2">
                {ACTIVITIES.map(a => {
                  const active = activities.includes(a.label)
                  return (
                    <button key={a.label} onClick={() => toggleActivity(a.label)}
                      className={`relative rounded-lg border p-3 text-center text-xs transition-all ${active ? "border-rose-500/40 bg-rose-500/10 text-rose-400" : "border-zinc-700 bg-zinc-900 text-zinc-400 hover:bg-zinc-800"}`}>
                      {active && <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[8px] text-white">✓</span>}
                      <a.icon className="mx-auto mb-1 h-5 w-5" />
                      {a.label}
                    </button>
                  )
                })}
              </div>

              <div className="flex gap-2">
                <Button variant="ghost" onClick={() => goTo(1)}><ArrowLeft className="h-4 w-4" /> Kembali</Button>
                <Button className="flex-1" onClick={() => goTo(3)}>Lanjut <ArrowRight className="h-4 w-4" /></Button>
              </div>
            </motion.div>
          )}

          {/* ═══ STEP 3: Dress Code ═══ */}
          {step === 3 && (
            <motion.div key="s3" variants={slide} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }}>
              <h2 className="mb-1 text-lg font-semibold text-zinc-50">Dress Code</h2>
              <p className="mb-5 text-xs text-zinc-400">Biar kamu dan doi kompak</p>

              <div className="mb-4 space-y-2">
                {DRESS_ITEMS.map(d => (
                  <button key={d.label} onClick={() => setDressCode(d.label === dressCode ? "" : d.label)}
                    className={`flex w-full items-center gap-3 rounded-lg border p-3 text-sm transition-all ${dressCode === d.label ? "border-rose-500/40 bg-rose-500/10" : "border-zinc-700 bg-zinc-900 hover:bg-zinc-800"}`}>
                    <d.icon className={`h-5 w-5 ${dressCode === d.label ? "text-rose-400" : "text-zinc-400"}`} />
                    <span className={`flex-1 ${dressCode === d.label ? "text-zinc-100" : "text-zinc-400"}`}>{d.label}</span>
                    <div className={`flex h-4 w-4 items-center justify-center rounded-full border ${dressCode === d.label ? "border-rose-500 bg-rose-500" : "border-zinc-600"}`}>
                      {dressCode === d.label && <div className="h-1.5 w-1.5 rounded-full bg-white" />}
                    </div>
                  </button>
                ))}
              </div>

              <Input value={dressCode} onChange={e => setDressCode(e.target.value)} placeholder="Atau tulis sendiri..." className="mb-5" />

              {error && <p className="mb-3 text-center text-sm text-rose-400">{error}</p>}

              <div className="flex gap-2">
                <Button variant="ghost" onClick={() => goTo(2)}><ArrowLeft className="h-4 w-4" /> Kembali</Button>
                <Button className="flex-1" onClick={handleSubmit} disabled={loading}>
                  {loading ? "Menyimpan..." : "Buat Undangan!"} {!loading && <Sparkles className="h-4 w-4" />}
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
