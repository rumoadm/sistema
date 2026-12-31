import { useEffect, useLayoutEffect, useRef, useState } from 'react'

function holdScroll(duration) {
  const y = window.scrollY
  const start = performance.now()
  let frame = 0
  const tick = (now) => {
    if (window.scrollY !== y) window.scrollTo(0, y)
    if (now - start < duration) frame = window.requestAnimationFrame(tick)
  }
  frame = window.requestAnimationFrame(tick)
  return () => window.cancelAnimationFrame(frame)
}

export function HelpReveal({ open, children }) {
  const cached = useRef(children)
  const [shown, setShown] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const ref = useRef(null)

  if (open && children) cached.current = children

  useLayoutEffect(() => {
    const y = window.scrollY
    if (open) {
      setShown(true)
      setExpanded(false)
    } else {
      setExpanded(false)
    }
    window.scrollTo(0, y)
  }, [open])

  useEffect(() => {
    if (!open || !shown) return undefined
    const frame = window.requestAnimationFrame(() => setExpanded(true))
    return () => window.cancelAnimationFrame(frame)
  }, [open, shown])

  useEffect(() => {
    if (open) return undefined
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const timer = window.setTimeout(() => setShown(false), reduce ? 0 : 280)
    return () => window.clearTimeout(timer)
  }, [open])

  useLayoutEffect(() => {
    const host = ref.current?.closest('li')
    if (!host) return undefined
    const y = window.scrollY
    host.classList.toggle('is-open', shown)
    window.scrollTo(0, y)
    return () => host.classList.remove('is-open')
  }, [shown])

  useLayoutEffect(() => {
    if (!shown) return undefined
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    return holdScroll(reduce ? 0 : 320)
  }, [shown, expanded])

  if (!shown) return null

  return (
    <div ref={ref} className={expanded ? 'dash-help-reveal is-open' : 'dash-help-reveal'}>
      <div className="dash-help-reveal-inner">{cached.current}</div>
    </div>
  )
}
