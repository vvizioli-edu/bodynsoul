import { useState, useEffect } from "react"
import { QUIZ_QUESTIONS } from "../quizData"
import { submitActivityQuiz, ApiError } from "../api"
import { ArrowLeftIcon, CheckIcon, SpinnerIcon, MapPinIcon, HomeIcon } from "../components/icons"

interface QuizProps {
  onHome: () => void
}

type Answers = Record<string, string>

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function Quiz({ onHome }: QuizProps) {
  // step 0..2 = questions, 3 = email, 4 = done
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Answers>({})
  const [email, setEmail] = useState("")
  const [emailError, setEmailError] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState("")
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null)
  const [geoStatus, setGeoStatus] = useState<"idle" | "prompting" | "granted" | "denied">("idle")

  const totalSteps = QUIZ_QUESTIONS.length + 1 // questions + email
  const progress = Math.min(step, totalSteps) / totalSteps

  // Capture the browser location once the user reaches the email (last) step.
  useEffect(() => {
    if (step !== QUIZ_QUESTIONS.length) return
    if (coords || geoStatus !== "idle") return
    if (!("geolocation" in navigator)) {
      setGeoStatus("denied")
      return
    }
    setGeoStatus("prompting")
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        setGeoStatus("granted")
      },
      () => setGeoStatus("denied"),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    )
  }, [step, coords, geoStatus])

  function selectOption(key: string, value: string) {
    setAnswers((a) => ({ ...a, [key]: value }))
    // auto-advance shortly after selecting
    setTimeout(() => setStep((s) => s + 1), 220)
  }

  function goBack() {
    setSubmitError("")
    if (step === 0) {
      onHome()
    } else {
      setStep((s) => s - 1)
    }
  }

  async function handleSubmit() {
    if (!EMAIL_RE.test(email.trim())) {
      setEmailError("Please enter a valid email address.")
      return
    }
    setEmailError("")
    setSubmitError("")
    setSubmitting(true)
    try {
      await submitActivityQuiz({
        email: email.trim(),
        activity_choice: answers.activity_choice,
        available_time: answers.available_time,
        mobility_option: answers.mobility_option,
        latitude: coords?.lat ?? null,
        longitude: coords?.lng ?? null,
      })
      setStep(totalSteps) // done
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Something went wrong. Please try again."
      setSubmitError(msg)
    } finally {
      setSubmitting(false)
    }
  }

  // Confirmation screen
  if (step === totalSteps) {
    return (
      <div className="fade-in center stack" style={{ flex: 1, justifyContent: "center", paddingTop: 40, paddingBottom: 40, gap: 6 }}>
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
        <h1 style={{ fontSize: "1.9rem" }}>Congratulations!</h1>
        <p style={{ fontSize: "1.08rem", color: "var(--charcoal-soft)", marginTop: 10, maxWidth: 360 }}>
          Your personalized outdoor plan will be sent to your email.
        </p>
        <button type="button" className="btn btn-primary" style={{ marginTop: 30, maxWidth: 320 }} onClick={onHome}>
          Back to homepage
        </button>
      </div>
    )
  }

  const isEmailStep = step === QUIZ_QUESTIONS.length
  const question = QUIZ_QUESTIONS[step]

  return (
    <div className="fade-in" style={{ flex: 1, display: "flex", flexDirection: "column" }}>
      {/* Top bar with back + progress */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, paddingTop: 8, paddingBottom: 18 }}>
        <button
          type="button"
          onClick={goBack}
          aria-label="Go back"
          style={{ background: "#fff", border: "1.5px solid var(--line)", borderRadius: 999, width: 40, height: 40, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}
        >
          <ArrowLeftIcon size={20} />
        </button>
        <div style={{ flex: 1, height: 8, background: "var(--amber-soft)", borderRadius: 999, overflow: "hidden" }}>
          <div style={{ width: `${progress * 100}%`, height: "100%", background: "var(--amber)", borderRadius: 999, transition: "width 0.35s ease" }} />
        </div>
        <button
          type="button"
          onClick={onHome}
          aria-label="Go to homepage"
          style={{ background: "#fff", border: "1.5px solid var(--line)", borderRadius: 999, width: 40, height: 40, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}
        >
          <HomeIcon size={20} />
        </button>
      </div>

      {isEmailStep ? (
        <div className="stack" style={{ gap: 4 }}>
          <span style={{ fontWeight: 800, color: "var(--amber-dark)", fontSize: "0.85rem", letterSpacing: "0.04em", textTransform: "uppercase" }}>
            Last step
          </span>
          <h1 style={{ fontSize: "1.7rem", marginTop: 6 }}>Where should we send your plan?</h1>
          <p style={{ color: "var(--charcoal-soft)", marginTop: 10 }}>
            Please give us your email so that your personalized outdoor plan will be sent to you.
          </p>
          <div style={{ marginTop: 22 }}>
            <label className="field-label" htmlFor="quiz-email">
              Email address
            </label>
            <input
              id="quiz-email"
              className="input"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.nativeEvent.isComposing && e.keyCode !== 229) handleSubmit()
              }}
            />
            {emailError && <p className="error-text">{emailError}</p>}
            {submitError && <p className="error-text">{submitError}</p>}
          </div>
          <button type="button" className="btn btn-primary" style={{ marginTop: 22 }} disabled={submitting} onClick={handleSubmit}>
            {submitting ? (
              <>
                <SpinnerIcon size={20} className="spin" />
                Sending&hellip;
              </>
            ) : (
              "Get my outdoor plan"
            )}
          </button>
          <div
            className="panel"
            style={{ marginTop: 18, background: "#fff7e9", border: "1px solid var(--amber-soft)", display: "flex", gap: 12, alignItems: "flex-start" }}
          >
            <span style={{ color: "var(--amber-dark)", flexShrink: 0, display: "flex", marginTop: 1 }}>
              {geoStatus === "prompting" ? <SpinnerIcon size={18} className="spin" /> : <MapPinIcon size={18} />}
            </span>
            <p style={{ fontSize: "0.85rem", color: "var(--charcoal-soft)" }}>
              {geoStatus === "prompting" && "Detecting your location so your plan starts from where you are…"}
              {geoStatus === "granted" && "Location detected. Your outdoor plan will start from where you are right now."}
              {geoStatus === "denied" &&
                "We couldn't access your location, so we'll start from our alpha point in Colledimezzo, Italy. You can enable location access and try again."}
              {geoStatus === "idle" && "We'll use your current location as the starting point for your plan."}
            </p>
          </div>
        </div>
      ) : (
        <div className="stack">
          <span style={{ fontWeight: 800, color: "var(--amber-dark)", fontSize: "0.85rem", letterSpacing: "0.04em" }}>
            Question {step + 1} of {QUIZ_QUESTIONS.length}
          </span>
          <h1 style={{ fontSize: "1.7rem", marginTop: 8, marginBottom: 22 }}>{question.title}</h1>
          <div className="option-grid" role="group" aria-label={question.title}>
            {question.options.map((opt) => {
              const selected = answers[question.key] === opt.value
              return (
                <button
                  key={opt.value}
                  type="button"
                  className={`option-btn${selected ? " selected" : ""}`}
                  onClick={() => selectOption(question.key, opt.value)}
                  aria-pressed={selected}
                >
                  <span className="option-icon">{opt.icon}</span>
                  {opt.value}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
