"use client"

import { useState, useEffect, useCallback } from "react"

// Satu sumber kebenaran: `.dark` class di <html>.
// Semua instance hook ini subscribe ke DOM, jadi navbar & ticket selalu sync.
export function useTheme() {
  const [dark, setDark] = useState(false)

  useEffect(() => {
    // init dari localStorage + class
    const applyStored = () => {
      const stored = localStorage.getItem("theme")
      const isDark = stored === "dark"
      document.documentElement.classList.toggle("dark", isDark)
      setDark(isDark)
    }
    applyStored()

    // subscribe perubahan class .dark di html (dari komponen manapun)
    const el = document.documentElement
    const observer = new MutationObserver(() => {
      setDark(el.classList.contains("dark"))
    })
    observer.observe(el, { attributes: true, attributeFilter: ["class"] })
    return () => observer.disconnect()
  }, [])

  const toggle = useCallback(() => {
    const next = !document.documentElement.classList.contains("dark")
    document.documentElement.classList.toggle("dark", next)
    localStorage.setItem("theme", next ? "dark" : "light")
  }, [])

  return { dark, toggle }
}
