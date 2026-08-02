import { Heart } from "lucide-react"
import { Link } from "react-router-dom"

export function Footer() {
  return (
    <footer className="border-t border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="flex flex-col items-center gap-4 md:flex-row md:justify-between">
          <Link to="/" className="flex items-center gap-2">
            <Heart className="h-4 w-4 fill-rose-500 text-rose-500" />
            <span
              className="text-lg tracking-wide text-zinc-900 dark:text-zinc-50"
              style={{ fontFamily: "var(--font-great-vibes)" }}
            >
              Date Invitation
            </span>
          </Link>
          <p className="text-sm text-zinc-500">
            &copy; {new Date().getFullYear()} Date Invitation. Dibuat dengan{" "}
            <span className="text-rose-500 dark:text-rose-400">&hearts;</span> untuk momen spesial.
          </p>
        </div>
      </div>
    </footer>
  )
}
