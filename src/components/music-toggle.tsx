"use client"

import { useRef, useState, useEffect, useCallback } from "react"
import { Music, Music2 } from "lucide-react"

// Fase 5: audio latar. Placeholder royalty-free URL — ganti dengan asset nyata.
// Persist di localStorage; autoplay diblokir browser → user klik dulu.
const AUDIO_URL = "https://cdn.pixabay.com/download/audio/2022/03/10/audio_4f2e0f4a8b.mp3"

export function MusicToggle() {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [playing, setPlaying] = useState(false)

  // init elemen audio sekali
  useEffect(() => {
    const a = new Audio(AUDIO_URL)
    a.loop = true
    a.volume = 0.35
    audioRef.current = a
    // restore dari preferensi
    if (localStorage.getItem("music") === "on") {
      a.play().then(() => setPlaying(true)).catch(() => { /* autoplay block */ })
    }
    return () => {
      a.pause()
      a.src = ""
    }
  }, [])

  const toggle = useCallback(() => {
    const a = audioRef.current
    if (!a) return
    if (playing) {
      a.pause()
      localStorage.setItem("music", "off")
      setPlaying(false)
    } else {
      a.play().then(() => {
        localStorage.setItem("music", "on")
        setPlaying(true)
      }).catch(() => { /* silent */ })
    }
  }, [playing])

  return (
    <button
      onClick={toggle}
      aria-label={playing ? "Matikan musik" : "Putar musik"}
      title={playing ? "Matikan musik" : "Putar musik"}
      className="fixed bottom-5 right-5 z-50 flex h-11 w-11 items-center justify-center rounded-full border border-zinc-300 bg-white/90 text-zinc-700 shadow-lg backdrop-blur transition hover:scale-105 active:scale-95 dark:border-zinc-700 dark:bg-zinc-900/90 dark:text-zinc-300"
    >
      {playing ? <Music2 className="h-5 w-5 text-rose-500" /> : <Music className="h-5 w-5" />}
    </button>
  )
}
