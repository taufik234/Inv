"use client"

import { useSearchParams, Link } from "react-router-dom"
import { useState } from "react"
import { useQuery } from "convex/react"
import { Heart, Check, Copy, Share2, ArrowLeft, Sparkles, Loader2 } from "lucide-react"
import { Button } from "../components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/ui/card"
import { api } from "../../convex/_generated/api"
import type { Id } from "../../convex/_generated/dataModel"

function isConvexId(id: string): id is Id<"invitations"> {
  return id.length >= 28
}

export default function GuestSuccess() {
  const [searchParams] = useSearchParams()
  const id = searchParams.get("id") || ""

  if (!isConvexId(id)) {
    return <SimpleSuccess id={id} />
  }

  return <TicketPreview id={id} />
}

function SimpleSuccess({ id }: { id: string }) {
  return <SuccessContent id={id} name={""} />
}

function TicketPreview({ id }: { id: Id<"invitations"> }) {
  const invitation = useQuery(api.invitations.get, { id })
  const name = invitation?.inviteeName || "Doi"

  if (invitation === undefined) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-rose-500" />
      </div>
    )
  }

  return <SuccessContent id={id} name={name} invitation={invitation} />
}

function SuccessContent({ id, name, invitation }: { id: string; name: string; invitation?: NonNullable<ReturnType<typeof useQuery<typeof api.invitations.get>>> }) {
  const link = `${window.location.origin}/i/${id}`
  const [copied, setCopied] = useState(false)

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch { /* fallback */ }
  }

  const shareLink = async () => {
    if (navigator.share) {
      await navigator.share({ title: "Date Invitation", text: `Ajak ${name || "doi"} kencan!`, url: link })
    } else {
      copyLink()
    }
  }

  return (
    <div className="mx-auto min-h-[calc(100vh-4rem)] max-w-lg px-4 py-12">
      {/* Header */}
      <div className="mb-6 text-center">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/10">
          <Check className="h-7 w-7 text-emerald-400" />
        </div>
        <h1 className="text-2xl font-bold text-zinc-50">
          Undangan{" "}
          <span className="text-rose-400" style={{ fontFamily: "var(--font-great-vibes)", fontWeight: 400 }}>Siap!</span>
        </h1>
        <p className="text-sm text-zinc-400">
          Tinggal bagikan tautan ini ke <span className="font-semibold text-zinc-100">{name || "doi"}</span>
        </p>
      </div>

      {/* Ticket preview */}
      {invitation && (
        <div className="mb-6 overflow-hidden rounded-xl border border-zinc-800 bg-[#111113]">
          <div className="h-0.5 bg-gradient-to-r from-transparent via-rose-500 to-transparent" />
          <div className="p-5">
            {/* Header */}
            <div className="mb-4 flex items-start gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-zinc-700 bg-zinc-900 shadow-[0_0_0_2px_#111113,0_0_0_3.5px_#27272a]">
                {invitation.photoUrl ? (
                  <img src={invitation.photoUrl} alt="" loading="lazy" className="h-full w-full object-cover" />
                ) : (
                  <Heart className="h-5 w-5 text-rose-500" />
                )}
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-500">Tiket Kencan</p>
                <p className="text-lg font-bold tracking-tight text-zinc-50">Date Night</p>
                <p className="text-sm text-zinc-400">
                  dengan <span className="font-semibold text-rose-400">{invitation.inviteeName}</span>
                </p>
              </div>
            </div>

            <hr className="my-4 border-dashed border-zinc-700" />

            {/* Details */}
            <div className="space-y-3">
              {invitation.dateSelected && (
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-500">Tanggal</p>
                  <p className="text-sm font-medium text-zinc-200">
                    {new Date(invitation.dateSelected + "T12:00:00").toLocaleDateString("id-ID", {
                      weekday: "long", year: "numeric", month: "long", day: "numeric"
                    })}
                  </p>
                </div>
              )}
              {invitation.timeSelected && (
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-500">Waktu</p>
                  <p className="text-sm font-medium text-zinc-200">{invitation.timeSelected}</p>
                </div>
              )}
              {invitation.activities && (
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-500">Aktivitas</p>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {invitation.activities.split(", ").map(a => (
                      <span key={a} className="inline-block rounded border border-zinc-700 bg-zinc-800/50 px-2 py-0.5 text-xs text-zinc-300">{a}</span>
                    ))}
                  </div>
                </div>
              )}
              {invitation.dressCode && (
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-500">Dress Code</p>
                  <p className="text-sm font-medium text-zinc-200">{invitation.dressCode}</p>
                </div>
              )}
            </div>

            <hr className="my-4 border-dashed border-zinc-700" />

            {/* Footer */}
            <div className="flex items-center justify-between text-xs">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-500">No. Tiket</p>
                <p className="font-mono font-semibold text-zinc-400">#{String(~~(Math.random() * 99999) + 1).padStart(5, "0")}</p>
              </div>
              <div className="flex items-center gap-1 text-rose-500">
                <Check className="h-4 w-4" />
                <span className="text-xs font-semibold">Siap dikirim</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Share box */}
      <Card className="border-zinc-800 bg-[#111113]">
        <CardContent className="space-y-4 p-5">
          <div className="flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 p-3">
            <code className="flex-1 truncate text-sm text-zinc-300">{link}</code>
            <Button variant="ghost" size="icon" onClick={copyLink} className="shrink-0 text-zinc-400 hover:text-zinc-100">
              {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
            </Button>
          </div>

          <Button className="w-full text-base" size="lg" onClick={shareLink}>
            <Share2 className="mr-1 h-4 w-4" />
            Bagikan ke {name || "doi"}
          </Button>

          <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4 text-center">
            <Sparkles className="mx-auto mb-2 h-5 w-5 text-rose-400" />
            <p className="text-xs text-zinc-500">
              Penerima buka link → liat proposal → klik "Mau banget!" → langsung dapet tiket ini.
            </p>
          </div>

          <Button variant="ghost" className="w-full text-zinc-400" asChild>
            <Link to="/guest">
              <ArrowLeft className="mr-1 h-4 w-4" />
              Buat Undangan Lain
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
