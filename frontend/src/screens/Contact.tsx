import { useState } from "react"
import { submitContact, ApiError } from "../api"
import { ArrowLeftIcon, CheckIcon, SpinnerIcon, HomeIcon } from "../components/icons"

interface ContactProps {
  onHome: () => void
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function Contact({ onHome }: ContactProps) {
  const [fullName, setFullName] = useState("")
  const [email, setEmail] = useState("")
  const [message, setMessage] = useState("")
  const [errors, setErrors] = useState<{ fullName?: string; email?: string; message?: string }>({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState("")
  const [done, setDone] = useState(false)

  function validate() {
    const e: typeof errors = {}
    if (!fullName.trim()) e.fullName = "Please enter your full name."
    if (!EMAIL_RE.test(email.trim())) e.email = "Please enter a valid email address."
    if (message.trim().length < 5) e.message = "Please write a short message."
    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function handleSubmit() {
    if (!validate()) return
    setSubmitError("")
    setSubmitting(true)
    try {
      await submitContact({ full_name: fullName.trim(), email: email.trim(), message: message.trim() })
      setDone(true)
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Something went wrong. Please try again."
      setSubmitError(msg)
    } finally {
      setSubmitting(false)
    }
  }

  if (done) {
    return (
      <div className="fade-in center stack" style={{ flex: 1, justifyContent: "center", paddingTop: 40, paddingBottom: 40 }}>
        <div
          style={{
            width: 76,
            height: 76,
            borderRadius: 999,
            background: "var(--amber)",
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 20px",
            boxShadow: "0 10px 26px rgba(245,166,35,0.4)",
          }}
        >
          <CheckIcon size={38} />
        </div>
        <h1 style={{ fontSize: "1.9rem" }}>Thanks!</h1>
        <p style={{ fontSize: "1.08rem", color: "var(--charcoal-soft)", marginTop: 10, maxWidth: 360 }}>
          We will send you the answer to your email.
        </p>
        <button type="button" className="btn btn-primary" style={{ marginTop: 30, maxWidth: 320 }} onClick={onHome}>
          Back to homepage
        </button>
      </div>
    )
  }

  return (
    <div className="fade-in" style={{ flex: 1, display: "flex", flexDirection: "column" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, paddingTop: 8, paddingBottom: 18 }}>
        <button
          type="button"
          onClick={onHome}
          aria-label="Go back to homepage"
          style={{ background: "#fff", border: "1.5px solid var(--line)", borderRadius: 999, width: 40, height: 40, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}
        >
          <ArrowLeftIcon size={20} />
        </button>
        <h1 style={{ fontSize: "1.5rem", flex: 1 }}>Contact us</h1>
        <button
          type="button"
          onClick={onHome}
          aria-label="Go to homepage"
          style={{ background: "#fff", border: "1.5px solid var(--line)", borderRadius: 999, width: 40, height: 40, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}
        >
          <HomeIcon size={20} />
        </button>
      </div>

      <p style={{ color: "var(--charcoal-soft)", marginBottom: 22 }}>
        Have a question or an idea? Send us a note and we&apos;ll reply by email.
      </p>

      <div className="stack" style={{ gap: 18 }}>
        <div>
          <label className="field-label" htmlFor="c-name">Full name</label>
          <input id="c-name" className="input" type="text" autoComplete="name" placeholder="Jane Doe" value={fullName} onChange={(e) => setFullName(e.target.value)} />
          {errors.fullName && <p className="error-text">{errors.fullName}</p>}
        </div>
        <div>
          <label className="field-label" htmlFor="c-email">Email</label>
          <input id="c-email" className="input" type="email" inputMode="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          {errors.email && <p className="error-text">{errors.email}</p>}
        </div>
        <div>
          <label className="field-label" htmlFor="c-message">Message</label>
          <textarea id="c-message" className="textarea" placeholder="Tell us what's on your mind..." value={message} onChange={(e) => setMessage(e.target.value)} />
          {errors.message && <p className="error-text">{errors.message}</p>}
        </div>
        {submitError && <p className="error-text">{submitError}</p>}
        <button type="button" className="btn btn-primary" disabled={submitting} onClick={handleSubmit}>
          {submitting ? (
            <>
              <SpinnerIcon size={20} className="spin" />
              Sending&hellip;
            </>
          ) : (
            "Send message"
          )}
        </button>
      </div>
    </div>
  )
}
