import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { BrowserRouter } from "react-router-dom"
import { ConvexReactClient } from "convex/react"
import { ConvexBetterAuthProvider } from "@convex-dev/better-auth/react"
import App from "./App"
import { authClient } from "./lib/auth-client"
import { registerSW } from "virtual:pwa-register"
import "./globals.css"

// Fase 5: PWA — register service worker (autoUpdate).
registerSW({ immediate: true })

const convex = new ConvexReactClient(import.meta.env.VITE_CONVEX_URL!)

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <ConvexBetterAuthProvider client={convex} authClient={authClient as any}>
        <App />
      </ConvexBetterAuthProvider>
    </BrowserRouter>
  </StrictMode>
)
