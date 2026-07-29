import { Heart, Sparkles, Share2, MessageCircle, ArrowRight } from "lucide-react"
import { Button } from "../components/ui/button"
import { Card, CardContent } from "../components/ui/card"
import { Link } from "react-router-dom"

const features = [
  {
    icon: Heart,
    title: "100% Gratis",
    desc: "Buat undangan kencan tanpa biaya. Tidak perlu kartu kredit.",
  },
  {
    icon: Sparkles,
    title: "Kustomisasi Aesthetic",
    desc: "Pilih foto, pesan, dan gaya yang mencerminkan kepribadianmu.",
  },
  {
    icon: Share2,
    title: "Tautan Unik",
    desc: "Bagikan tautan pendek ke doi via WhatsApp, Instagram, atau DM.",
  },
  {
    icon: MessageCircle,
    title: "Respon Real-time",
    desc: "Lihat langsung jawaban mereka — diterima, ditolak, atau pilih jadwal.",
  },
]

export default function Landing() {
  return (
    <>
      {/* Hero */}
      <section className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4">
        <div className="pointer-events-none absolute -top-40 right-0 h-[500px] w-[500px] rounded-full bg-rose-500/10 blur-[120px]" />
        <div className="pointer-events-none absolute -bottom-40 left-0 h-[400px] w-[400px] rounded-full bg-rose-500/5 blur-[100px]" />

        <div className="relative z-10 mx-auto max-w-3xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-zinc-700 bg-zinc-900/50 px-4 py-1.5 text-xs text-zinc-400">
            <Heart className="h-3 w-3 fill-rose-500 text-rose-500" />
            Undangan Kencan Interaktif
          </div>

          <h1 className="mb-6 text-4xl font-bold leading-tight tracking-tight text-zinc-50 sm:text-5xl md:text-6xl">
            Ajak{" "}
            <span className="bg-gradient-to-r from-rose-400 to-rose-500 bg-clip-text text-transparent">
              Doi
            </span>{" "}
            Kencan dengan Cara yang{" "}
            <span
              className="text-rose-400"
              style={{ fontFamily: "var(--font-great-vibes)", fontWeight: 400 }}
            >
              Berbeda
            </span>
          </h1>

          <p className="mx-auto mb-8 max-w-xl text-base text-zinc-400 sm:text-lg">
            Buat undangan kencan digital yang aesthetic dan interaktif.
            Kirim tautannya, dan mereka bisa merespon langsung — menentukan jadwal,
            aktivitas, dan dress code favorit mereka.
          </p>

          <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Button size="lg" className="text-base" asChild>
              <Link to="/guest">
                Buat Undangan Sekarang
                <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <a href="#features">Lihat Fitur</a>
            </Button>
          </div>
        </div>

        <div className="absolute bottom-8 flex animate-bounce flex-col items-center gap-1 text-zinc-600">
          <span className="text-xs">Scroll</span>
          <div className="h-8 w-5 rounded-full border border-zinc-700 p-1">
            <div className="mx-auto h-2 w-1 rounded-full bg-zinc-600" />
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-t border-zinc-800 px-4 py-24">
        <div className="mx-auto max-w-6xl">
          <div className="mb-16 text-center">
            <h2 className="mb-4 text-3xl font-bold text-zinc-50 sm:text-4xl">
              Kenapa Pilih{" "}
              <span
                className="text-rose-400"
                style={{ fontFamily: "var(--font-great-vibes)", fontWeight: 400 }}
              >
                Date Invitation
              </span>
              ?
            </h2>
            <p className="mx-auto max-w-lg text-zinc-400">
              Cara modern dan romantis untuk mengajak kencan — tanpa awkwardness.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f, i) => (
              <Card key={i} className="group border-zinc-800 bg-[#111113] transition-all duration-300 hover:border-rose-500/30 hover:shadow-lg hover:shadow-rose-500/5">
                <CardContent className="flex flex-col items-center p-6 text-center">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-rose-500/10 group-hover:bg-rose-500/20 transition-colors">
                    <f.icon className="h-6 w-6 text-rose-400" />
                  </div>
                  <h3 className="mb-2 text-lg font-semibold text-zinc-50">{f.title}</h3>
                  <p className="text-sm text-zinc-400">{f.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-zinc-800 px-4 py-24">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="mb-4 text-3xl font-bold text-zinc-50 sm:text-4xl">
            Siap Buat{" "}
            <span
              className="text-rose-400"
              style={{ fontFamily: "var(--font-great-vibes)", fontWeight: 400 }}
            >
              Momen Spesial
            </span>
            ?
          </h2>
          <p className="mb-8 text-zinc-400">
            Tidak perlu login atau daftar. Langsung buat undangan dan bagikan ke doi.
          </p>
          <Button size="lg" className="text-base" asChild>
            <Link to="/guest">
              Buat Undangan Gratis
              <Heart className="ml-2 h-4 w-4 fill-current" />
            </Link>
          </Button>
        </div>
      </section>
    </>
  )
}
