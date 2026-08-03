"use client"

import { useState, useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { useMutation } from "convex/react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Heart, Upload, ArrowRight, ArrowLeft, Sun, Sunset, Moon, Coffee,
  Film, Music, Pizza, Gamepad2, BookHeart, Laugh, Baby,
  Shirt, ShirtIcon, Glasses, Gem, Sparkles,
} from "lucide-react"
import { Button } from "../components/ui/button"
import { Input } from "../components/ui/input"
import { Label } from "../components/ui/label"
import { Textarea } from "../components/ui/textarea"
import { useInvitationData } from "../lib/use-invitation-data"
import { api } from "../../convex/_generated/api"
import type { Id } from "../../convex/_generated/dataModel"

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
  { icon: Coffee, label: "Pagi", value: "Pagi", hours: [6, 7, 8, 9, 10] },
  { icon: Sun, label: "Siang", value: "Siang", hours: [11, 12, 13, 14] },
  { icon: Sunset, label: "Sore", value: "Sore", hours: [15, 16, 17] },
  { icon: Moon, label: "Malam", value: "Malam", hours: [18, 19, 20, 21, 22] },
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

const slide = { enter: { opacity: 0, x: 40 }, center: { opacity: 1, x: 0 }, exit: { opacity: 0, x: -40 } }
const STEPS = ["Foto & Nama", "Jadwal", "Aktivitas", "Template", "Dress Code", "Selesai"]

const TEMPLATES = [
  { id: "modern", name: "Modern", desc: "Bersih, minimalis, rose", dot: "bg-rose-500" },
  { id: "luxury", name: "Luxury", desc: "Mewah amber/gold, serif", dot: "bg-amber-400" },
  { id: "brut", name: "Brut", desc: "Neobrutalism, warna tegas", dot: "bg-[#FF2D00]" },
  { id: "tech", name: "Tech", desc: "Dark terminal, neon cyan", dot: "bg-cyan-400" },
] as const satisfies readonly { id: "modern" | "luxury" | "brut" | "tech"; name: string; desc: string; dot: string }[]

// Miniature visual tiap template (skeuomorphic, bukan teks)
function TemplatePreview({ id }: { id: "modern" | "luxury" | "brut" | "tech" }) {
  if (id === "tech") {
    return (
      <div className="relative h-20 overflow-hidden rounded-lg border border-cyan-500/30 bg-zinc-950 p-2 text-zinc-100">
        <div className="mb-1 flex items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
          <span className="text-[6px] font-bold uppercase tracking-widest text-cyan-400" style={{ fontFamily: "var(--font-jbmono)" }}>~/undangan</span>
        </div>
        <div className="text-[9px] font-bold" style={{ fontFamily: "var(--font-grotesk)" }}>Nama Doi</div>
        <div className="mt-1 flex items-center gap-1">
          <span className="flex h-3.5 w-3.5 items-center justify-center rounded bg-cyan-500/20"><Heart className="h-2 w-2 text-cyan-400" /></span>
          <div className="h-1 flex-1 rounded-sm bg-cyan-500/20" />
          <div className="h-1 flex-1 rounded-sm bg-fuchsia-500/20" />
        </div>
      </div>
    )
  }
  if (id === "brut") {
    return (
      <div className="relative h-20 overflow-hidden rounded-lg border-2 border-black bg-white p-2 text-black" style={{ boxShadow: "3px 3px 0 0 #000" }}>
        <div className="mb-1 flex items-center gap-1">
          <span className="h-2 w-2 bg-black" />
          <span className="text-[6px] font-bold uppercase tracking-widest text-black/60" style={{ fontFamily: "var(--font-jbmono)" }}>ID: NEO-0001</span>
        </div>
        <div className="text-[9px] font-bold leading-tight" style={{ fontFamily: "var(--font-grotesk)" }}>Nama Doi</div>
        <div className="mt-1 flex items-center gap-1">
          <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#FF2D00]"><Heart className="h-2 w-2 fill-white text-white" /></span>
          <div className="h-1 flex-1 rounded-sm bg-[#FFE500] border border-black/20" />
        </div>
        <div className="mt-1 flex h-2.5 w-[60px] gap-[1px]">
          {[1, 3, 1, 2, 4, 1, 5, 2, 1].map((w, i) => (
            <div key={i} className="h-full bg-black" style={{ width: `${w}px` }} />
          ))}
        </div>
      </div>
    )
  }
  if (id === "luxury") {
    return (
      <div className="relative h-20 overflow-hidden rounded-lg border border-amber-400/30 bg-gradient-to-br from-stone-950 to-[#1a1410] p-2 text-amber-50">
        <div className="mb-0.5 text-[6px] uppercase tracking-[0.2em] text-amber-200/50">Cordially Invited</div>
        <div className="text-[9px] font-bold tracking-tight" style={{ fontFamily: "var(--font-playfair)" }}>Aurora Wijaya</div>
        <div className="mt-1 flex items-center gap-1">
          <span className="h-3 w-3 rounded-full bg-amber-400/20"><Heart className="h-2 w-2 text-amber-300" style={{ margin: 2 }} /></span>
          <div className="h-1 flex-1 rounded-sm bg-amber-400/20" />
          <div className="h-1 flex-1 rounded-sm bg-amber-400/20" />
        </div>
        <div className="barcode mt-1 h-2.5 w-[60px] rounded-[1px] opacity-70" />
      </div>
    )
  }
  return (
    <div className="relative h-20 overflow-hidden rounded-lg border border-zinc-200 bg-white p-2 text-zinc-900 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100">
      <div className="text-[6px] font-mono uppercase tracking-widest text-zinc-400">Invitation For</div>
      <div className="text-[9px] font-bold tracking-tight">Nama Doi</div>
      <div className="mt-1 flex items-center gap-1">
        <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-rose-500 text-white"><Heart className="h-2 w-2 fill-current" /></span>
        <div className="h-1 flex-1 rounded-sm bg-rose-100 dark:bg-rose-900/40" />
        <div className="h-1 flex-1 rounded-sm bg-rose-100 dark:bg-rose-900/40" />
      </div>
      <div className="mt-1 h-2.5 w-[60px] rounded-[1px] bg-zinc-200 dark:bg-zinc-700 [background-image:repeating-linear-gradient(to_right,#a1a1aa_0,#a1a1aa_1px,transparent_1px,transparent_2px)]" />
    </div>
  )
}

type Step = 0 | 1 | 2 | 3 | 4 | 5

export default function GuestCreate() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const isEdit = Boolean(id)
  const createInvitation = useMutation(api.invitations.create)
  const updateInvitation = useMutation(api.invitations.update)
  const { invitation, loading: fetching } = useInvitationData(isEdit ? id as Id<"invitations"> : undefined)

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
  const [specificTime, setSpecificTime] = useState("")
  const [locationName, setLocationName] = useState("")
  const [locationUrl, setLocationUrl] = useState("")

  const [activities, setActivities] = useState<string[]>([])

  const [dressCode, setDressCode] = useState("")
  const [template, setTemplate] = useState<"modern" | "luxury" | "brut" | "tech">("modern")

  // Edit mode: prefill form dari data undangan yang ada.
  useEffect(() => {
    if (!isEdit || !invitation) return
    setStep(4) // langsung ke langkah terakhir utk edit cepat
    setInviteeName(invitation.inviteeName || "")
    setSenderName(invitation.senderName || "")
    setMessage(invitation.message || "")
    setPhotoPreview(invitation.photoUrl || null)
    setDate(invitation.dateSelected || today())
    setLocationName(invitation.locationName || "")
    setLocationUrl(invitation.locationUrl || "")
    setDressCode(invitation.dressCode || "")
    setTemplate(invitation.template || "modern")
    // time split •
    if (invitation.timeSelected?.includes("•")) {
      const [slot, jam] = invitation.timeSelected.split("•").map(s => s.trim())
      setTimeSlot(slot || "")
      setSpecificTime(jam || "")
    }
    // activities comma → array
    setActivities(invitation.activities ? invitation.activities.split(",").map(a => a.trim()).filter(Boolean) : [])
  }, [isEdit, invitation])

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
    window.scrollTo({ top: 0, behavior: "auto" })
  }

  const payload = {
    inviteeName: inviteeName.trim(),
    senderName: senderName.trim() || undefined,
    photoUrl: photoPreview || undefined,
    message: message.trim() || undefined,
    dateSelected: date || undefined,
    timeSelected: timeSlot && specificTime ? `${timeSlot} • ${specificTime}` : undefined,
    locationName: locationName.trim() || undefined,
    locationUrl: locationUrl.trim() || undefined,
    activities: activities.length ? activities.join(", ") : undefined,
    dressCode: dressCode || undefined,
    template,
  }

  const handleSubmit = async () => {
    setLoading(true)
    try {
      if (isEdit && id) {
        // Fase 3: update undangan existing.
        await updateInvitation({ ...payload, id: id as Id<"invitations"> })
        navigate(`/guest/success?id=${id}&name=${encodeURIComponent(inviteeName)}&edited=1`)
        return
      }
      // #9: userId ditentukan server (auth). Client tak kirim userId.
      const created = await createInvitation(payload as never)

      const local = JSON.parse(localStorage.getItem("invitations") || "[]")
      local.push({ id: created, inviteeName, createdAt: new Date().toISOString() })
      localStorage.setItem("invitations", JSON.stringify(local))

      navigate(`/guest/success?id=${created}&name=${encodeURIComponent(inviteeName)}`)
    } catch (e) {
      // Ambil pesan error dari convex mutation (validasi server), fallback generic.
      const msg = e instanceof Error ? e.message : ""
      setError(
        msg && !msg.includes("Cannot read") && !msg.includes("Error invoking")
          ? msg
          : "Gagal menyimpan ke server. Coba lagi atau refresh."
      )
    }
  }

  // Edit mode: tunggu fetch. Kalau undangan tak ada → error.
  if (isEdit) {
    if (fetching) {
      return (
        <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-300 border-t-rose-500 dark:border-zinc-700 dark:border-t-rose-400" />
        </div>
      )
    }
    if (!invitation) {
      return (
        <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4">
          <div className="max-w-sm text-center">
            <Heart className="mx-auto mb-4 h-10 w-10 text-zinc-600" />
            <h1 className="mb-2 text-lg font-semibold text-zinc-900 dark:text-zinc-100">Undangan tidak ditemukan</h1>
            <Button onClick={() => navigate("/guest")}>Buat Undangan Baru</Button>
          </div>
        </div>
      )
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
        <div className="mt-2 h-1 rounded-full bg-zinc-200 dark:bg-zinc-800">
          <div className="h-1 rounded-full bg-rose-500 transition-all duration-300" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className="relative rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-[#111113]">
        <AnimatePresence mode="wait">
          {/* ═══ STEP 0: Foto & Nama ═══ */}
          {step === 0 && (
            <motion.div key="s0" variants={slide} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }}>
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-500/10">
                  <Heart className="h-5 w-5 fill-rose-500 text-rose-500" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">{isEdit ? "Edit Undangan" : "Buat Undangan"}</h2>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400">Isi data diri dulu yuk</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="photo">Foto (opsional)</Label>
                  <div className="mt-1.5">
                    {photoPreview ? (
                      <div className="relative overflow-hidden rounded-lg">
                        <img src={photoPreview} alt="Pratinjau foto doi" className="h-36 w-full object-cover" />
                        <button type="button" onClick={() => setPhotoPreview(null)} className="absolute right-2 top-2 rounded-full bg-zinc-900/80 px-3 py-1.5 text-xs text-zinc-100 hover:text-zinc-50 dark:text-zinc-400 dark:hover:text-zinc-100">
                          Hapus
                        </button>
                      </div>
                    ) : (
                      <label htmlFor="photo" className="flex min-h-14 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-zinc-300 py-6 text-zinc-500 hover:border-zinc-500 dark:border-zinc-700">
                        <Upload className="h-5 w-5" />
                        <span className="text-xs">Upload foto doi (maks 1 MB)</span>
                        <input id="photo" type="file" accept="image/*" className="hidden" onChange={handlePhoto} />
                      </label>
                    )}
                    {photoError && <p className="mt-1 text-xs text-rose-400">{photoError}</p>}
                  </div>
                </div>

                <div>
                  <Label htmlFor="inviteeName">Nama doi <span className="text-rose-500">*</span></Label>
                  <Input id="inviteeName" value={inviteeName} onChange={e => setInviteeName(e.target.value)} placeholder="Contoh: Raka" className="mt-1" />
                </div>

                <div>
                  <Label htmlFor="senderName">Nama kamu</Label>
                  <Input id="senderName" value={senderName} onChange={e => setSenderName(e.target.value)} placeholder="Contoh: Nora" className="mt-1" />
                </div>

                <div>
                  <Label htmlFor="message">Pesan (opsional)</Label>
                  <Textarea id="message" value={message} onChange={e => setMessage(e.target.value)} placeholder="Tulis pesan manis di sini..." className="mt-1" rows={2} />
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
              <h2 className="mb-1 text-lg font-semibold text-zinc-900 dark:text-zinc-50">Atur Jadwal</h2>
              <p className="mb-5 text-xs text-zinc-600 dark:text-zinc-400">Kapan kamu mau ngajak kencan?</p>

              <div className="mb-4">
                <Label htmlFor="date">Tanggal</Label>
                <input id="date" type="date" value={date} onChange={e => setDate(e.target.value)} min={today()}
                  className="mt-1 w-full rounded-md border border-zinc-300 bg-zinc-100 px-3 py-2 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 [color-scheme:dark]" />
              </div>

              <div className="mb-4">
                <Label>Waktu (pilih slot dulu)</Label>
                <div className="mt-1 grid grid-cols-2 gap-2">
                  {TIMES.map(t => {
                    const active = timeSlot === t.value
                    return (
                      <button key={t.value} onClick={() => { setTimeSlot(active ? "" : t.value); setSpecificTime("") }}
                        aria-pressed={active}
                        className={`flex min-h-12 flex-col items-center justify-center rounded-lg border p-2.5 text-xs transition-all ${active ? "border-rose-500/40 bg-rose-500/10 text-rose-400" : "border-zinc-300 bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800"}`}>
                        <t.icon className="mb-1 h-4 w-4" />
                        {t.label}
                      </button>
                    )
                  })}
                </div>
              </div>

              {timeSlot && (
                <div className="mb-4">
                  <Label htmlFor="specificTime">Jam spesifik</Label>
                  <select
                    id="specificTime"
                    value={specificTime}
                    onChange={e => setSpecificTime(e.target.value)}
                    className="mt-1 w-full rounded-md border border-zinc-300 bg-zinc-100 px-3 py-2 text-sm text-zinc-900 focus:border-rose-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
                  >
                    <option value="">Pilih jam...</option>
                    {TIMES.find(t => t.value === timeSlot)?.hours.map(h => (
                      <option key={h} value={`${h}:00`}>{`${String(h).padStart(2, "0")}:00`}</option>
                    ))}
                  </select>
                  {timeSlot === "Pagi" && <p className="mt-1 text-xs text-zinc-500">Jam 06:00 - 10:00</p>}
                  {timeSlot === "Siang" && <p className="mt-1 text-xs text-zinc-500">Jam 11:00 - 14:00</p>}
                  {timeSlot === "Sore" && <p className="mt-1 text-xs text-zinc-500">Jam 15:00 - 17:00</p>}
                  {timeSlot === "Malam" && <p className="mt-1 text-xs text-zinc-500">Jam 18:00 - 22:00</p>}
                </div>
              )}

              <div className="mb-4 space-y-3">
                <div>
                  <Label htmlFor="locationName">Nama Lokasi</Label>
                  <Input
                    id="locationName"
                    value={locationName}
                    onChange={e => setLocationName(e.target.value)}
                    placeholder="Contoh: Kafe Senja, Bandung"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="locationUrl">Link Google Maps <span className="text-zinc-500">(opsional)</span></Label>
                  <Input
                    id="locationUrl"
                    value={locationUrl}
                    onChange={e => setLocationUrl(e.target.value)}
                    placeholder="https://maps.google.com/?q=..."
                    className="mt-1"
                  />
                </div>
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
              <h2 className="mb-1 text-lg font-semibold text-zinc-900 dark:text-zinc-50">Mau Ngapain?</h2>
              <p className="mb-5 text-xs text-zinc-600 dark:text-zinc-400">Pilih aktivitas yang udah kamu rencanakan</p>

              <div className="mb-5 grid grid-cols-2 gap-2">
                {ACTIVITIES.map(a => {
                  const active = activities.includes(a.label)
                  return (
                    <button key={a.label} onClick={() => toggleActivity(a.label)}
                      aria-pressed={active}
                      className={`relative flex min-h-14 flex-col items-center justify-center rounded-lg border p-3 text-center text-xs transition-all ${active ? "border-rose-500/40 bg-rose-500/10 text-rose-400" : "border-zinc-300 bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800"}`}>
                      {active && <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[8px] text-white">✓</span>}
                      <a.icon className="mb-1 h-5 w-5" />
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

          {/* ═══ STEP 3: Template ═══ */}
          {step === 3 && (
            <motion.div key="s3" variants={slide} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }}>
              <h2 className="mb-1 text-lg font-semibold text-zinc-900 dark:text-zinc-50">Pilih Template Tiket</h2>
              <p className="mb-5 text-xs text-zinc-600 dark:text-zinc-400">Gaya tiket yang kamu mau</p>

              <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {TEMPLATES.map(t => {
                  const active = template === t.id
                  return (
                    <button
                      key={t.id}
                      onClick={() => setTemplate(t.id)}
                      aria-pressed={active}
                      className={`relative flex flex-col gap-2 rounded-xl border p-3 text-left transition-all ${active ? "border-rose-500/50 ring-1 ring-rose-500/30" : "border-zinc-300 hover:border-zinc-400 dark:border-zinc-700 dark:hover:border-zinc-600"}`}
                    >
                      <TemplatePreview id={t.id} />
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <span className={`h-2 w-2 rounded-full ${t.dot}`} />
                          <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{t.name}</span>
                        </div>
                        {active && <span className="flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[8px] text-white">✓</span>}
                      </div>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400">{t.desc}</p>
                    </button>
                  )
                })}
              </div>

              <div className="flex gap-2">
                <Button variant="ghost" onClick={() => goTo(2)}><ArrowLeft className="h-4 w-4" /> Kembali</Button>
                <Button className="flex-1" onClick={() => goTo(4)}>Lanjut <ArrowRight className="h-4 w-4" /></Button>
              </div>
            </motion.div>
          )}

          {/* ═══ STEP 4: Dress Code ═══ */}
          {step === 4 && (
            <motion.div key="s4" variants={slide} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }}>
              <h2 className="mb-1 text-lg font-semibold text-zinc-900 dark:text-zinc-50">Dress Code</h2>
              <p className="mb-5 text-xs text-zinc-600 dark:text-zinc-400">Biar kamu dan doi kompak</p>

              <div className="mb-4 space-y-2">
                {DRESS_ITEMS.map(d => {
                  const active = dressCode === d.label
                  return (
                    <button key={d.label} onClick={() => setDressCode(active ? "" : d.label)}
                      aria-pressed={active}
                      className={`flex min-h-12 w-full items-center gap-3 rounded-lg border p-3 text-sm transition-all ${active ? "border-rose-500/40 bg-rose-500/10" : "border-zinc-300 bg-zinc-100 hover:bg-zinc-200 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:bg-zinc-800"}`}>
                      <d.icon className={`h-5 w-5 ${active ? "text-rose-500 dark:text-rose-400" : "text-zinc-500 dark:text-zinc-400"}`} />
                      <span className={`flex-1 ${active ? "text-zinc-900 dark:text-zinc-100" : "text-zinc-600 dark:text-zinc-400"}`}>{d.label}</span>
                      <div className={`flex h-4 w-4 items-center justify-center rounded-full border ${active ? "border-rose-500 bg-rose-500" : "border-zinc-600"}`}>
                        {active && <div className="h-1.5 w-1.5 rounded-full bg-white" />}
                      </div>
                    </button>
                  )
                })}
              </div>

              <div>
                <Label htmlFor="customDress">Atau tulis sendiri</Label>
                <Input id="customDress" value={dressCode} onChange={e => setDressCode(e.target.value)} placeholder="Contoh: Batik, Kebaya..." className="mt-1 mb-5" />
              </div>

              {error && <p className="mb-3 text-center text-sm text-rose-400">{error}</p>}

              <div className="flex gap-2">
                <Button variant="ghost" onClick={() => goTo(3)}><ArrowLeft className="h-4 w-4" /> Kembali</Button>
                <Button className="flex-1" onClick={handleSubmit} disabled={loading}>
                  {loading ? "Menyimpan..." : isEdit ? "Simpan Perubahan!" : "Buat Undangan!"} {!loading && <Sparkles className="h-4 w-4" />}
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
