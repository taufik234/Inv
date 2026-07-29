"use client"

import { useState } from "react"
import { Heart, Menu, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { Link } from "react-router-dom"
import { useConvexAuth } from "convex/react"
import { authClient } from "@/lib/auth-client"

export function Navbar() {
  const [open, setOpen] = useState(false)
  const { isLoading, isAuthenticated } = useConvexAuth()

  const handleSignOut = async () => {
    await authClient.signOut()
    setOpen(false)
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2">
          <Heart className="h-5 w-5 fill-rose-500 text-rose-500" />
          <span
            className="text-xl tracking-wide text-zinc-50"
            style={{ fontFamily: "var(--font-great-vibes)" }}
          >
            Date Invitation
          </span>
        </Link>

        {/* Desktop */}
        <div className="hidden items-center gap-4 md:flex">
          <Button variant="ghost" size="sm" asChild>
            <Link to="/dashboard">Dashboard</Link>
          </Button>
          <Button variant="ghost" size="sm" asChild>
            <a href="/#features">Fitur</a>
          </Button>
          <Button size="sm" asChild>
            <Link to="/guest">Buat Undangan</Link>
          </Button>
          {!isLoading && (
            isAuthenticated ? (
              <Button variant="ghost" size="sm" onClick={handleSignOut}>
                Keluar
              </Button>
            ) : (
              <Button variant="outline" size="sm" asChild>
                <Link to="/login">Masuk</Link>
              </Button>
            )
          )}
        </div>

        {/* Mobile toggle */}
        <button
          onClick={() => setOpen(!open)}
          className="text-zinc-400 md:hidden"
          aria-label="Toggle menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      <div
        className={cn(
          "overflow-hidden border-t border-zinc-800 bg-zinc-950 transition-all duration-300 md:hidden",
          open ? "max-h-80" : "max-h-0"
        )}
      >
        <div className="flex flex-col gap-2 p-4">
          <Button variant="ghost" className="w-full justify-start" asChild>
            <Link to="/dashboard" onClick={() => setOpen(false)}>
              Dashboard
            </Link>
          </Button>
          <Button variant="ghost" className="w-full justify-start" asChild>
            <a href="/#features" onClick={() => setOpen(false)}>
              Fitur
            </a>
          </Button>
          <Button className="w-full" asChild>
            <Link to="/guest" onClick={() => setOpen(false)}>
              Buat Undangan
            </Link>
          </Button>
          {!isLoading && (
            isAuthenticated ? (
              <Button variant="ghost" className="w-full justify-start" onClick={handleSignOut}>
                Keluar
              </Button>
            ) : (
              <Button variant="outline" className="w-full" asChild>
                <Link to="/login" onClick={() => setOpen(false)}>
                  Masuk
                </Link>
              </Button>
            )
          )}
        </div>
      </div>
    </nav>
  )
}
