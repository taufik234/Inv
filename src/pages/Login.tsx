"use client"

import { useState } from "react"
import { useNavigate, Link } from "react-router-dom"
import { authClient } from "../lib/auth-client"
import { Heart, Loader2, Mail, Lock, Eye, EyeOff } from "lucide-react"
import { Button } from "../components/ui/button"
import { Input } from "../components/ui/input"
import { Label } from "../components/ui/label"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/ui/card"

export default function Login() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState("")
  const [form, setForm] = useState({ email: "", password: "" })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      const { error: authErr } = await authClient.signIn.email({
        email: form.email,
        password: form.password,
      })
      if (authErr) {
        setError(authErr.message ?? "Email atau password salah")
        return
      }
      navigate("/dashboard")
    } catch {
      setError("Terjadi kesalahan. Coba lagi.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <div className="pointer-events-none fixed inset-0 flex items-center justify-center">
        <div className="h-[600px] w-[600px] rounded-full bg-rose-500/5 blur-[120px]" />
      </div>

      <Card className="relative z-10 w-full max-w-md border-zinc-200 dark:border-zinc-800 dark:bg-[#111113]">
        <CardHeader className="text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-rose-500/10">
            <Heart className="h-6 w-6 fill-rose-500 text-rose-500" />
          </div>
          <CardTitle className="text-2xl text-zinc-900 dark:text-zinc-50">
            Masuk ke{" "}
            <span
              className="text-rose-500 dark:text-rose-400"
              style={{ fontFamily: "var(--font-great-vibes)", fontWeight: 400 }}
            >
              Dashboard
            </span>
          </CardTitle>
          <CardDescription className="text-zinc-500 dark:text-zinc-400">
            Masuk dengan email dan password
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="email">Email</Label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <Input
                  id="email"
                  type="email"
                  placeholder="email@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                  className="pl-10"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="password">Password</Label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <Input
                  id="password"
                  type={showPw ? "text" : "password"}
                  placeholder="Min 8 karakter"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                  minLength={8}
                  className="pl-10 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
                  tabIndex={-1}
                >
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <p className="text-sm text-rose-400">{error}</p>
            )}

            <Button
              type="submit"
              className="w-full text-base"
              size="lg"
              disabled={loading}
            >
              {loading ? (
                <Loader2 className="mr-1 h-4 w-4 animate-spin" />
              ) : null}
              Masuk
            </Button>

            <p className="text-center text-sm text-zinc-500">
              Belum punya akun?{" "}
              <Link to="/signup" className="text-rose-400 underline underline-offset-2 hover:text-rose-300">
                Daftar
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
