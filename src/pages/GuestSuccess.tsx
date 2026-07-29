"use client"

import { useSearchParams, Link } from "react-router-dom"
import { useState } from "react"
import { Heart, Check, Copy, Share2, ArrowLeft } from "lucide-react"
import { Button } from "../components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/ui/card"

export default function GuestSuccess() {
  const [searchParams] = useSearchParams()
  const id = searchParams.get("id") || ""
  const name = searchParams.get("name") || "Doi"
  const link = `${window.location.origin}/i/${id}`

  const [copied, setCopied] = useState(false)

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // fallback
    }
  }

  const shareLink = async () => {
    if (navigator.share) {
      await navigator.share({ title: "Date Invitation", text: `Ajak ${name} kencan!`, url: link })
    } else {
      copyLink()
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <div className="pointer-events-none fixed inset-0 flex items-center justify-center">
        <div className="h-[600px] w-[600px] rounded-full bg-rose-500/5 blur-[120px]" />
      </div>

      <Card className="relative z-10 w-full max-w-lg border-zinc-800 bg-[#111113]">
        <CardHeader className="text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/10">
            <Check className="h-7 w-7 text-emerald-400" />
          </div>
          <CardTitle className="text-2xl text-zinc-50">
            Undangan{" "}
            <span
              className="text-rose-400"
              style={{ fontFamily: "var(--font-great-vibes)", fontWeight: 400 }}
            >
              Siap!
            </span>
          </CardTitle>
          <CardDescription className="text-zinc-400">
            Tinggal bagikan tautan ini ke <span className="font-semibold text-zinc-100">{name}</span>
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          <div className="flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 p-3">
            <code className="flex-1 truncate text-sm text-zinc-300">{link}</code>
            <Button variant="ghost" size="icon" onClick={copyLink} className="shrink-0 text-zinc-400 hover:text-zinc-100">
              {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
            </Button>
          </div>

          <Button className="w-full text-base" size="lg" onClick={shareLink}>
            <Share2 className="mr-1 h-4 w-4" />
            Bagikan ke {name}
          </Button>

          <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4 text-center">
            <Heart className="mx-auto mb-2 h-5 w-5 fill-rose-500 text-rose-500" />
            <p className="text-sm text-zinc-400">
              Mereka bisa memilih jadwal, aktivitas, dan dress code favorit — langsung lewat tautan ini!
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
