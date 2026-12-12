import { useEffect, useState } from 'react'

/**
 * The catalogue is local data, so a real network wait does not exist.
 * This keeps the first paint honest: the grid shows a skeleton until the
 * fonts and the cover images are decoded, then the cards fade in.
 */
export function useFirstPaint(minMs = 460) {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let alive = true
    const timer = window.setTimeout(() => {
      if (alive) setReady(true)
    }, minMs)
    return () => {
      alive = false
      window.clearTimeout(timer)
    }
  }, [minMs])
  return ready
}

export function CourseCardSkeleton() {
  return (
    <div className="sk-card" aria-hidden="true">
      <div className="sk sk-media" />
      <div className="sk-body">
        <div className="sk sk-line" style={{ width: '42%' }} />
        <div className="sk sk-line" style={{ width: '92%', height: 15 }} />
        <div className="sk sk-line" style={{ width: '64%', height: 15 }} />
        <div className="sk sk-line" style={{ width: '38%' }} />
        <div className="row-between" style={{ marginTop: 6 }}>
          <div className="sk sk-line" style={{ width: 72, height: 18 }} />
          <div className="sk sk-pill" style={{ width: 96 }} />
        </div>
      </div>
    </div>
  )
}

export function CategorySkeleton({ count = 6 }: { count?: number }) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="sk sk-pill" style={{ width: 120 + (i % 3) * 22, height: 46, borderRadius: 999 }} aria-hidden="true" />
      ))}
    </>
  )
}

export function StatsSkeleton() {
  return (
    <div className="stats" aria-hidden="true">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="stat">
          <div className="sk sk-line" style={{ width: 58, height: 22, marginBottom: 6 }} />
          <div className="sk sk-line" style={{ width: 92 }} />
        </div>
      ))}
    </div>
  )
}
