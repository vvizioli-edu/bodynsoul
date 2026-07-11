interface BrandHeaderProps {
  variant?: "banner" | "logo"
  onClick?: () => void
}

export function BrandHeader({ variant = "logo", onClick }: BrandHeaderProps) {
  return (
    <header
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        paddingTop: "calc(22px + env(safe-area-inset-top))",
        paddingBottom: "10px",
      }}
    >
      <button
        type="button"
        onClick={onClick}
        aria-label="Body and Soul Lab — go to home"
        style={{ background: "none", border: "none", padding: 0, cursor: onClick ? "pointer" : "default" }}
      >
        {variant === "banner" ? (
          <img src="/banner.png" alt="Body and Soul Lab — Your Soul Is Outside" style={{ width: "100%", maxWidth: 340, height: "auto", display: "block" }} />
        ) : (
          <img src="/logo.png" alt="Body and Soul Lab" style={{ width: 60, height: 60, display: "block" }} />
        )}
      </button>
    </header>
  )
}
