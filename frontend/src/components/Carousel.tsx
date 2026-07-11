import { useEffect, useState } from "react"

const IMAGES = [
  { src: "/outdoor-1.jpg", alt: "A hiker with open arms on a sunlit mountain trail" },
  { src: "/outdoor-2.jpg", alt: "A runner on a scenic coastal path in the morning sun" },
  { src: "/outdoor-3.jpg", alt: "A cyclist riding through open sunny countryside" },
  { src: "/outdoor-4.jpg", alt: "A calm natural lake surrounded by green mountains" },
]

export function Carousel() {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const t = setInterval(() => setIndex((i) => (i + 1) % IMAGES.length), 4000)
    return () => clearInterval(t)
  }, [])

  return (
    <div style={{ marginTop: 8 }}>
      <div
        style={{
          position: "relative",
          width: "100%",
          aspectRatio: "4 / 3",
          borderRadius: 20,
          overflow: "hidden",
          boxShadow: "var(--shadow)",
          border: "1px solid var(--line)",
        }}
      >
        {IMAGES.map((img, i) => (
          <img
            key={img.src}
            src={img.src || "/placeholder.svg"}
            alt={img.alt}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              opacity: i === index ? 1 : 0,
              transition: "opacity 0.9s ease",
            }}
          />
        ))}
      </div>
      <div style={{ display: "flex", justifyContent: "center", gap: 8, marginTop: 14 }}>
        {IMAGES.map((_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Show image ${i + 1}`}
            onClick={() => setIndex(i)}
            style={{
              width: i === index ? 26 : 9,
              height: 9,
              borderRadius: 999,
              border: "none",
              background: i === index ? "var(--amber)" : "var(--amber-soft)",
              transition: "all 0.3s ease",
              padding: 0,
            }}
          />
        ))}
      </div>
    </div>
  )
}
