import { useState, useEffect } from "react"
import { Landing } from "./screens/Landing"
import { Quiz } from "./screens/Quiz"
import { Contact } from "./screens/Contact"

type Route = "home" | "quiz" | "contact"

export default function App() {
  const [route, setRoute] = useState<Route>("home")

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" })
  }, [route])

  return (
    <div className={route === "home" ? "app-shell app-shell--wide" : "app-shell"}>
      {route === "home" && <Landing onTryIt={() => setRoute("quiz")} onContact={() => setRoute("contact")} />}
      {route === "quiz" && <Quiz onHome={() => setRoute("home")} />}
      {route === "contact" && <Contact onHome={() => setRoute("home")} />}
    </div>
  )
}
