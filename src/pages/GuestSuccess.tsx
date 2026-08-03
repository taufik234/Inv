"use client"

import { useSearchParams, Link } from "react-router-dom"
import { useState } from "react"
import { useQuery } from "convex/react"
import { Heart, Check, Copy, Share2, ArrowLeft, Loader2, Sparkles } from "lucide-react"
import { Button } from "../components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/ui/card"
import { TicketCard } from "../components/ticket-card"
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

  // Bug #3: null (tak ada/telah dihapus) & undefined (loading) sama-sama di-handle.
  if (invitation === undefined) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-rose-500" />
      </div>
    )
  }

  if (invitation === null) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4">
        <div className="max-w-sm text-center">
          <Heart className="mx-auto mb-4 h-10 w-10 text-zinc-600" />
          <h1 className="mb-2 text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            Undangan tidak ditemukan
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Undangan mungkin sudah dihapus. Buat yang baru dan bagikan lagi.
          </p>
        </div>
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
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          Undangan{" "}
          <span className="text-rose-400" style={{ fontFamily: "var(--font-great-vibes)", fontWeight: 400 }}>Siap!</span>
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Tinggal bagikan tautan ini ke <span className="font-semibold text-zinc-900 dark:text-zinc-100">{name || "doi"}</span>
        </p>
      </div>

      {/* Ticket preview */}
      {invitation && (
        <div className="mb-6">
          <TicketCard
            invitation={{
              _id: id as Id<"invitations">,
              senderName: invitation.senderName,
              inviteeName: invitation.inviteeName,
              dateSelected: invitation.dateSelected,
              timeSelected: invitation.timeSelected,
              locationName: invitation.locationName,
              locationUrl: invitation.locationUrl,
              activities: invitation.activities,
              dressCode: invitation.dressCode,
              message: invitation.message,
              photoUrl: invitation.photoUrl,
              template: invitation.template,
            }}
          />
        </div>
      )}

      {/* Share box */}
      <Card className="border-zinc-200 dark:border-zinc-800 dark:bg-[#111113]">
        <CardContent className="space-y-4 p-5">
          <div className="flex items-center gap-2 rounded-lg border border-zinc-300 bg-zinc-100 p-3 dark:border-zinc-700 dark:bg-zinc-900">
            <code className="flex-1 truncate text-sm text-zinc-300">{link}</code>
            <Button variant="ghost" size="icon" onClick={copyLink} className="shrink-0 text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100">
              {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
            </Button>
          </div>

          <Button className="w-full text-base" size="lg" onClick={shareLink}>
            <Share2 className="mr-1 h-4 w-4" />
            Bagikan ke {name || "doi"}
          </Button>

          <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-4 text-center dark:border-zinc-800 dark:bg-zinc-900/50">
            <Sparkles className="mx-auto mb-2 h-5 w-5 text-rose-400" />
            <p className="text-xs text-zinc-600 dark:text-zinc-500">
              Penerima buka link → liat proposal → klik "Mau banget!" → langsung dapet tiket ini.
            </p>
          </div>

          <Button variant="ghost" className="w-full text-zinc-600 dark:text-zinc-400" asChild>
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
