"use client"

import { useState, useEffect } from "react"
import { useNavigate, Link } from "react-router-dom"
import { useQuery, useMutation } from "convex/react"
import { useConvexAuth } from "convex/react"
import { useCallback } from "react"
import { authClient } from "../lib/auth-client"
import {
  Heart,
  Plus,
  Trash2,
  ExternalLink,
  Copy,
  Check,
  Clock,
  CheckCircle,
  XCircle,
  Loader2,
  Inbox,
  LogOut,
  Pencil,
} from "lucide-react"
import { Button } from "../components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/ui/card"
import { api } from "../../convex/_generated/api"
import type { Id } from "../../convex/_generated/dataModel"

const STATUS_MAP = {
  PENDING: { label: "Menunggu", icon: Clock, class: "text-amber-400 bg-amber-500/10" },
  ACCEPTED: { label: "Diterima", icon: CheckCircle, class: "text-emerald-400 bg-emerald-500/10" },
  REJECTED: { label: "Ditolak", icon: XCircle, class: "text-rose-400 bg-rose-500/10" },
} as const

export default function Dashboard() {
  const navigate = useNavigate()
  const { isLoading: authLoading, isAuthenticated } = useConvexAuth()
  const currentUser = useQuery(api.users.getCurrentUser)
  const deleteInvitation = useMutation(api.invitations.remove)
  const claimLocal = useMutation(api.invitations.claimLocal)

  const invitations = useQuery(
    api.invitations.listByUser,
    currentUser?._id ? { userId: currentUser._id } : "skip"
  )

  // #5: sync undangan guest (localStorage) ke user login, lalu bersihkan local.
  const syncLocalInvitations = useCallback(async (userIds: string[]) => {
    if (!userIds.length) return
    try {
      await claimLocal({ ids: userIds as never })
      localStorage.removeItem("invitations")
    } catch { /* silent — biar tak blokir dashboard */ }
  }, [claimLocal])

  const [copiedId, setCopiedId] = useState<string | null>(null)

  // Saat login & sudah render, klaim undangan local sekali.
  useEffect(() => {
    if (!isAuthenticated || !currentUser?._id) return
    try {
      const raw = localStorage.getItem("invitations")
      if (raw) {
        const items = JSON.parse(raw)
        const ids = Array.isArray(items) ? items.map(i => i.id).filter(Boolean) : []
        if (ids.length) syncLocalInvitations(ids)
      }
    } catch { /* silent */ }
  }, [isAuthenticated, currentUser?._id, syncLocalInvitations])

  const handleDelete = async (id: Id<"invitations">) => {
    if (!confirm("Hapus undangan ini?")) return
    try { await deleteInvitation({ id }) } catch { /* silent */ }
  }

  const handleCopyLink = async (id: string) => {
    const url = `${window.location.origin}/i/${id}`
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url)
      } else {
        const ta = document.createElement("textarea")
        ta.value = url
        document.body.appendChild(ta)
        ta.select()
        document.execCommand("copy")
        document.body.removeChild(ta)
      }
      setCopiedId(id)
      setTimeout(() => setCopiedId(null), 2000)
    } catch { /* silent */ }
  }

  const handleSignOut = async () => {
    await authClient.signOut()
    navigate("/")
  }

  if (authLoading) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-rose-500" />
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md border-zinc-200 dark:border-zinc-800 dark:bg-[#111113]">
          <CardContent className="flex flex-col items-center p-8 text-center">
            <Inbox className="mb-4 h-12 w-12 text-zinc-600" />
            <h1 className="mb-2 text-xl font-semibold text-zinc-900 dark:text-zinc-100">Belum masuk</h1>
            <p className="mb-6 text-sm text-zinc-600 dark:text-zinc-400">
              Masuk atau daftar untuk melihat undangan kamu.
            </p>
            <div className="flex gap-3">
              <Button asChild>
                <Link to="/login">Masuk</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link to="/signup">Daftar</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!currentUser || invitations === undefined) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-rose-500" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 sm:text-3xl">
            Dashboard{" "}
            <span
              className="text-rose-400"
              style={{ fontFamily: "var(--font-great-vibes)", fontWeight: 400 }}
            >
              Undangan
            </span>
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            {currentUser.email ?? "Selamat datang"} — kelola semua undangan kamu
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button asChild>
            <Link to="/guest">
              <Plus className="h-4 w-4" />
              Buat Undangan
            </Link>
          </Button>
          <Button variant="ghost" size="icon" onClick={handleSignOut} title="Keluar">
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Empty state */}
      {invitations.length === 0 ? (
        <Card className="border-zinc-200 dark:border-zinc-800 dark:bg-[#111113]">
          <CardContent className="flex flex-col items-center py-16 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-zinc-200/60 dark:bg-zinc-800/50">
              <Heart className="h-8 w-8 text-zinc-600" />
            </div>
            <h2 className="mb-2 text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              Belum ada undangan
            </h2>
            <p className="mb-6 max-w-sm text-sm text-zinc-600 dark:text-zinc-400">
              Buat undangan pertamamu dan bagikan ke doi!
            </p>
            <Button asChild>
              <Link to="/guest">
                <Plus className="h-4 w-4" />
                Buat Undangan Pertama
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        /* Table */
        <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#111113]">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-200 text-left text-xs uppercase tracking-wider text-zinc-500 dark:border-zinc-800 dark:text-zinc-500">
                  <th className="px-4 py-3 font-medium">Nama Doi</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Dibuat</th>
                  <th className="px-4 py-3 font-medium text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {invitations.map((inv) => {
                  const status = STATUS_MAP[inv.status]
                  const StatusIcon = status.icon
                  return (
                    <tr
                      key={inv._id}
                      className="border-b border-zinc-200/60 transition-colors last:border-0 hover:bg-zinc-50 dark:border-zinc-800/50 dark:hover:bg-zinc-900/50"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {inv.photoUrl ? (
                            <img
                              src={inv.photoUrl}
                              alt=""
                              loading="lazy"
                              className="h-8 w-8 rounded-full object-cover"
                            />
                          ) : (
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-200 dark:bg-zinc-800">
                              <Heart className="h-4 w-4 text-zinc-500" />
                            </div>
                          )}
                          <span className="font-medium text-zinc-900 dark:text-zinc-100">
                            {inv.inviteeName}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${status.class}`}
                        >
                          <StatusIcon className="h-3 w-3" />
                          {status.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                        {new Date(inv.createdAt).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-zinc-500 hover:text-rose-400"
                            title={copiedId === inv._id ? "Tersalin!" : "Salin link undangan"}
                            onClick={() => handleCopyLink(inv._id)}
                          >
                            {copiedId === inv._id ? (
                              <Check className="h-4 w-4 text-emerald-400" />
                            ) : (
                              <Copy className="h-4 w-4" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
                            title="Buka undangan"
                            asChild
                          >
                            <a href={`/i/${inv._id}`} target="_blank" rel="noopener noreferrer">
                              <ExternalLink className="h-4 w-4" />
                            </a>
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
                            title="Edit undangan"
                            asChild
                          >
                            <a href={`/guest/${inv._id}/edit`}>
                              <Pencil className="h-4 w-4" />
                            </a>
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-zinc-500 hover:text-rose-400"
                            title="Hapus"
                            onClick={() => handleDelete(inv._id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <div className="border-t border-zinc-200 px-4 py-3 text-xs text-zinc-500 dark:border-zinc-800">
            {invitations.length} undangan
          </div>
        </div>
      )}

      {/* Guest invitations from localStorage */}
      <LocalInvitations />
    </div>
  )
}

function LocalInvitations() {
  const [items, setItems] = useState<{ id: string; inviteeName: string; createdAt: string }[]>([])

  useEffect(() => {
    const raw = localStorage.getItem("invitations")
    if (raw) setItems(JSON.parse(raw))
  }, [])

  if (items.length === 0) return null

  return (
    <Card className="mt-6 border-zinc-200 dark:border-zinc-800 dark:bg-[#111113]">
      <CardHeader>
        <CardTitle className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
          Undangan Offline
        </CardTitle>
        <CardDescription className="text-xs text-zinc-600 dark:text-zinc-500">
          Undangan yang dibuat sebelum login (tersimpan di perangkat ini)
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-2">
          {items.map((item) => (
            <Button key={item.id} variant="outline" size="sm" className="text-xs" asChild>
              <a href={`/i/${item.id}`} target="_blank" rel="noopener noreferrer">
                <Heart className="h-3 w-3 text-rose-400" />
                {item.inviteeName}
              </a>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
