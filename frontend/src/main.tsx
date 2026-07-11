import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { registerSW } from "virtual:pwa-register"
import App from "./App.tsx"
import "./index.css"

// The PWA (installable app + offline shell) is intended for mobile/tablet only.
// On desktop web we skip service-worker registration so it behaves as a plain website.
function isMobileOrTablet(): boolean {
  if (typeof navigator === "undefined") return false
  const ua = navigator.userAgent || ""
  const uaMatch = /Android|iPhone|iPad|iPod|Opera Mini|IEMobile|Mobile|Tablet|Silk|Kindle|PlayBook|BlackBerry/i.test(ua)
  const coarsePointer = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches
  return uaMatch || Boolean(coarsePointer)
}

if (isMobileOrTablet()) {
  registerSW({ immediate: true })
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
