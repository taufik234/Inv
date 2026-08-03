"use client"

import { useSearchParams, Link } from "react-router-dom"
import { useInvitationData } from "../lib/use-invitation-data"
import { Heart, Check, ArrowLeft, Loader2, Sparkles } from "lucide-react"
import { Button } from "../components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/ui/card"
import { TicketCard } from "../components/ticket-card"
import { ShareBox } from "../components/share-box"
import { api } from "../../convex/_generated/api"
import type { Id, Doc } from "../../convex/_generated/dataModel"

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
  const { invitation, loading, missing } = useInvitationData(id)
  const name = invitation?.inviteeName || "Doi"

  // #8: hook memberi loading/missing — null & undefined sama-sama di-handle.
  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-rose-500" />
      </div>
    )
  }

  if (missing || !invitation) {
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

function SuccessContent({ id, name, invitation }: { id: string; name: string; invitation?: Doc<"invitations"> }) {
  const link = `${window.location.origin}/i/${id}`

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

      {/* Share box — QR + multi share (Fase 4) */}
      <ShareBox url={link} inviteeName={name || "doi"} />

      <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-4 text-center dark:border-zinc-800 dark:bg-zinc-900/50">
        <Sparkles className="mx-auto mb-2 h-5 w-5 text-rose-400" />
        <p className="text-xs text-zinc-600 dark:text-zinc-500">
          Penerima buka link → liat proposal → klik "Mau banget!" → langsung dapet tiket ini.
        </p>
      </div>

      <Button variant="ghost" className="mt-3 w-full text-zinc-600 dark:text-zinc-400" asChild>
        <Link to="/guest">
          <ArrowLeft className="mr-1 h-4 w-4" />
          Buat Undangan Lain
        </Link>
      </Button>
    </div>
  )
}
