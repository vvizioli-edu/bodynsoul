import { Carousel } from "../components/Carousel"
import { LeafIcon, MapPinIcon, MailIcon } from "../components/icons"

interface LandingProps {
  onTryIt: () => void
  onContact: () => void
}

export function Landing({ onTryIt, onContact }: LandingProps) {
  return (
    <div className="fade-in">
      {/* Top nav */}
      <nav
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          paddingTop: "calc(18px + env(safe-area-inset-top))",
          paddingBottom: 10,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <img src="/logo.png" alt="Body and Soul Lab" style={{ width: 42, height: 42 }} />
          <span style={{ fontFamily: '"Fraunces", serif', fontWeight: 600, fontSize: "1.05rem" }}>Body &amp; Soul Lab</span>
        </div>
        <button
          type="button"
          className="btn-ghost"
          style={{ width: "auto", padding: "8px 16px", border: "1.5px solid var(--line)", borderRadius: 999, fontSize: "0.9rem" }}
          onClick={() => alert("Sign in will be available soon.")}
        >
          Sign in
        </button>
      </nav>

      {/* Hero */}
      <div className="hero-grid">
      <section className="hero-copy" style={{ paddingTop: 18, paddingBottom: 8 }}>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 7,
            background: "#fff7e9",
            border: "1px solid var(--amber-soft)",
            color: "var(--amber-dark)",
            padding: "6px 13px",
            borderRadius: 999,
            fontSize: "0.82rem",
            fontWeight: 800,
            marginBottom: 18,
          }}
        >
          <LeafIcon size={15} />
          Your Soul Is Outside
        </div>
        <h1 className="hero-title">Move your body. Free your soul.</h1>
        <p style={{ marginTop: 14, fontSize: "1.08rem", color: "var(--charcoal-soft)" }}>
          Answer three quick questions and get a personalized outdoor activity, sent straight to your inbox. No gym, no
          screens&nbsp;&mdash; just fresh air and movement made for you.
        </p>

        <div className="stack" style={{ gap: 12, marginTop: 26 }}>
          <button type="button" className="btn btn-primary" onClick={onTryIt}>
            Try it
          </button>
          <button
            type="button"
            className="btn"
            onClick={onContact}
            style={{ background: "#fff", color: "var(--charcoal)", border: "1.5px solid var(--line)" }}
          >
            Contact us
          </button>
        </div>
      </section>

      {/* Carousel */}
      <section className="hero-media">
        <Carousel />
      </section>
      </div>{/* /hero-grid */}

      {/* How it works */}
      <section style={{ marginTop: 40 }}>
        <h2 style={{ fontSize: "1.5rem", marginBottom: 18 }}>How it works</h2>
        <div className="how-grid">
          {[
            { icon: <LeafIcon size={20} />, title: "Tell us your mood", text: "Pick an activity, your free time, and how you like to move." },
            { icon: <MapPinIcon size={20} />, title: "We find your spot", text: "Get a real outdoor destination with directions from your start point." },
            { icon: <MailIcon size={20} />, title: "Check your inbox", text: "Your personalized outdoor plan lands in your email in seconds." },
          ].map((s, i) => (
            <div key={i} className="panel" style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
              <div
                style={{
                  flexShrink: 0,
                  width: 42,
                  height: 42,
                  borderRadius: 12,
                  background: "#fff7e9",
                  color: "var(--amber-dark)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {s.icon}
              </div>
              <div>
                <h3 style={{ fontSize: "1.08rem", fontFamily: '"Nunito Sans", sans-serif', fontWeight: 800 }}>{s.title}</h3>
                <p style={{ color: "var(--charcoal-soft)", fontSize: "0.95rem", marginTop: 2 }}>{s.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      <section
        style={{
          marginTop: 40,
          background: "var(--amber)",
          borderRadius: 20,
          padding: "30px 24px",
          textAlign: "center",
          boxShadow: "0 10px 30px rgba(245,166,35,0.35)",
        }}
      >
        <h2 style={{ color: "#fff", fontSize: "1.6rem" }}>Ready to get outside?</h2>
        <p style={{ color: "#fff", opacity: 0.95, marginTop: 8 }}>Your next adventure is three taps away.</p>
        <button
          type="button"
          className="btn"
          onClick={onTryIt}
          style={{ background: "#fff", color: "var(--amber-dark)", marginTop: 18 }}
        >
          Try it now
        </button>
      </section>

      {/* Footer */}
      <footer style={{ marginTop: 44, paddingTop: 24, borderTop: "1px solid var(--line)", textAlign: "center" }}>
        <img src="/logo.png" alt="Body and Soul Lab" style={{ width: 40, height: 40, margin: "0 auto 12px" }} />
        <div style={{ display: "flex", justifyContent: "center", gap: 18, marginBottom: 16 }}>
          {["Instagram", "Facebook", "YouTube"].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => alert(`${s} coming soon.`)}
              className="btn-ghost"
              style={{ width: "auto", fontSize: "0.85rem", padding: 4 }}
            >
              {s}
            </button>
          ))}
        </div>
        <div style={{ display: "flex", justifyContent: "center", gap: 16, marginBottom: 14, flexWrap: "wrap" }}>
          {["About", "Privacy", "Terms"].map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => alert(`${l} page coming soon.`)}
              className="btn-ghost"
              style={{ width: "auto", fontSize: "0.85rem", padding: 4, color: "var(--charcoal-soft)" }}
            >
              {l}
            </button>
          ))}
        </div>
        <p style={{ fontSize: "0.8rem", color: "var(--charcoal-soft)" }}>
          &copy; {new Date().getFullYear()} Body and Soul Lab. All rights reserved.
        </p>
      </footer>
    </div>
  )
}
