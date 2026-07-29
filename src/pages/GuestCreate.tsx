"use client"

import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useMutation, useQuery } from "convex/react"
import { Heart, Upload, ArrowRight } from "lucide-react"
import { Button } from "../components/ui/button"
import { Input } from "../components/ui/input"
import { Label } from "../components/ui/label"
import { Textarea } from "../components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/ui/card"
import { api } from "../../convex/_generated/api"

const MAX_BYTES = 1 * 1024 * 1024 // 1 MiB Convex limit

export default function GuestCreate() {
  const navigate = useNavigate()
  const createInvitation = useMutation(api.invitations.create)
  const currentUser = useQuery(api.users.getCurrentUser)
  const [loading, setLoading] = useState(false)
  const [photoError, setPhotoError] = useState<string | null>(null)
  const [form, setForm] = useState({
    inviteeName: "",
    message: "",
  })
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setPhotoError(null)

    if (file.size > MAX_BYTES) {
      const mb = (file.size / (1024 * 1024)).toFixed(1)
      setPhotoError(`Ukuran gambar ${mb} MB — maksimal 1 MB. Perkecil dulu ya.`)
      e.target.value = ""
      return
    }

    const reader = new FileReader()
    reader.onload = (ev) => setPhotoPreview(ev.target?.result as string)
    reader.readAsDataURL(file)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.inviteeName.trim()) return

    setLoading(true)

    try {
      const userId = currentUser?._id
      const id = await createInvitation({
        inviteeName: form.inviteeName.trim(),
        message: form.message.trim() || undefined,
        photoUrl: photoPreview || undefined,
        userId,
      })

      const local = JSON.parse(localStorage.getItem("invitations") || "[]")
      local.push({ id, inviteeName: form.inviteeName, createdAt: new Date().toISOString() })
      localStorage.setItem("invitations", JSON.stringify(local))

      navigate(`/guest/success?id=${id}&name=${encodeURIComponent(form.inviteeName)}`)
    } catch {
      const fallbackId = crypto.randomUUID().slice(0, 8)
      const local = JSON.parse(localStorage.getItem("invitations") || "[]")
      local.push({ id: fallbackId, inviteeName: form.inviteeName, createdAt: new Date().toISOString() })
      localStorage.setItem("invitations", JSON.stringify(local))
      navigate(`/guest/success?id=${fallbackId}&name=${encodeURIComponent(form.inviteeName)}`)
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <div className="pointer-events-none fixed inset-0 flex items-center justify-center">
        <div className="h-[600px] w-[600px] rounded-full bg-rose-500/5 blur-[120px]" />
      </div>

      <Card className="relative z-10 w-full max-w-lg border-zinc-800 bg-[#111113]">
        <CardHeader className="text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-rose-500/10">
            <Heart className="h-6 w-6 fill-rose-500 text-rose-500" />
          </div>
          <CardTitle className="text-2xl text-zinc-50">
            Buat Undangan{" "}
            <span
              className="text-rose-400"
              style={{ fontFamily: "var(--font-great-vibes)", fontWeight: 400 }}
            >
              Kencan
            </span>
          </CardTitle>
          <CardDescription className="text-zinc-400">
            Isi nama doi dan pesan singkat. Langsung dapat tautan untuk dikirim!
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <Label htmlFor="photo">Foto (opsional)</Label>
              <div className="mt-1.5">
                {photoPreview ? (
                  <div className="relative overflow-hidden rounded-lg">
                    <img
                      src={photoPreview}
                      alt="Preview"
                      loading="lazy"
                      className="h-40 w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setPhotoPreview(null)}
                      className="absolute top-2 right-2 rounded-full bg-zinc-900/80 px-2 py-0.5 text-xs text-zinc-400 hover:text-zinc-100"
                    >
                      Hapus
                    </button>
                  </div>
                ) : (
                  <label className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-dashed border-zinc-700 py-6 text-zinc-500 transition-colors hover:border-zinc-500 hover:text-zinc-400">
                    <Upload className="h-5 w-5" />
                    <span className="text-xs">Klik untuk upload foto (maks 1 MB)</span>
                    <input
                      id="photo"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handlePhoto}
                    />
                  </label>
                )}
                {photoError && (
                  <p className="mt-1.5 text-xs text-rose-400">{photoError}</p>
                )}
              </div>
            </div>

            <div>
              <Label htmlFor="inviteeName">
                Nama Doi <span className="text-rose-500">*</span>
              </Label>
              <Input
                id="inviteeName"
                placeholder="Masukkan nama doi..."
                value={form.inviteeName}
                onChange={(e) => setForm({ ...form, inviteeName: e.target.value })}
                required
                className="mt-1.5"
              />
            </div>

            <div>
              <Label htmlFor="message">Pesan (opsional)</Label>
              <Textarea
                id="message"
                placeholder="Mau kencan? 😊"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="mt-1.5"
                rows={3}
              />
            </div>

            <Button
              type="submit"
              className="w-full text-base"
              size="lg"
              disabled={loading || !form.inviteeName.trim()}
            >
              {loading ? "Menyimpan..." : "Buat Undangan"}
              <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
