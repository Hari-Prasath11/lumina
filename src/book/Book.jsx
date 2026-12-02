import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { profile } from '../data/content'
import { ArrowLeft, ArrowRight, ArrowUpRight } from '../icons'

const FLIP_MS = 850
const STAGGER = 120
const SINGLE_MQ = '(max-width: 760px)'

function useSinglePage() {
  const [single, setSingle] = useState(() => window.matchMedia(SINGLE_MQ).matches)
  useEffect(() => {
    const mq = window.matchMedia(SINGLE_MQ)
    const onChange = () => setSingle(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return single
}

/* True when the element can still scroll in the direction of the gesture. */
function canScroll(el, dy) {
  if (!el || el.scrollHeight <= el.clientHeight + 1) return false
  return dy > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0
}

/*
 * A two-page book on desktop, one page at a time on phones.
 * Desktop: leaf i carries page 2i on its front and 2i+1 on its back.
 * Phone:   leaf i carries page i on its front only.
 * `flipped` = number of leaves turned over to the left.
 */
export default function Book({ renderPages, chapters }) {
  const single = useSinglePage()
  const [page, setPage] = useState(0)
  const [delays, setDelays] = useState({})
  const busy = useRef(false)

  const goToPageRef = useRef(() => {})
  const pages = renderPages((p) => goToPageRef.current(p))
  const total = pages.length
  const leafCount = single ? total : total / 2
  const maxFlipped = single ? total - 1 : leafCount

  const toFlipped = useCallback((p) => (single ? p : Math.ceil(p / 2)), [single])
  const toPage = useCallback((f) => (single ? f : Math.max(0, 2 * f - 1)), [single])
  const flipped = toFlipped(page)

  const state = useRef({})
  state.current = { flipped, maxFlipped, toFlipped, toPage }

  const pending = useRef(0)
  const flipRef = useRef(null)
  flipRef.current = (target) => {
    const { flipped: from, maxFlipped: max, toPage: tp } = state.current
    const to = Math.max(0, Math.min(max, target))
    if (to === from || busy.current) return false
    const lo = Math.min(from, to)
    const hi = Math.max(from, to)
    const next = {}
    for (let i = lo; i < hi; i++) next[i] = (to > from ? i - lo : hi - 1 - i) * STAGGER
    setDelays(next)
    setPage(tp(to))
    busy.current = true
    setTimeout(() => {
      busy.current = false
      // A turn asked for mid-animation runs as soon as this one lands.
      const d = pending.current
      pending.current = 0
      if (d) flipRef.current(state.current.flipped + d)
    }, FLIP_MS + (hi - lo - 1) * STAGGER)
    return true
  }
  const flipTo = useCallback((target) => {
    pending.current = 0
    return flipRef.current(target)
  }, [])

  goToPageRef.current = (p) => flipTo(state.current.toFlipped(p))
  /* Turn one page; if a turn is already animating, queue this one. */
  const turn = useCallback((dir) => {
    if (busy.current) {
      pending.current = dir
      return
    }
    flipRef.current(state.current.flipped + dir)
  }, [])
  const next = useCallback(() => turn(1), [turn])
  const prev = useCallback(() => turn(-1), [turn])

  // Shrink the type a little on any page whose text doesn't fit, so pages never scroll inside.
  useLayoutEffect(() => {
    const fit = () =>
      document.querySelectorAll('.page').forEach((pg) => {
        const body = pg.querySelector('.page__body')
        if (!body) return
        let scale = 1
        pg.style.setProperty('--fit', scale)
        while (body.scrollHeight > body.clientHeight + 1 && scale > 0.7) {
          scale -= 0.03
          pg.style.setProperty('--fit', scale)
        }
      })
    fit()
    document.fonts?.ready.then(fit)
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [single])

  /*
   * Wheel / trackpad: one scroll = one page, turned on the first event of the scroll.
   * A trackpad keeps sending shrinking deltas after the fingers lift (inertia); those are
   * ignored. A new scroll is recognised by a pause, a change of direction, or deltas
   * growing again while the previous scroll is still coasting.
   */
  useEffect(() => {
    let lastT = 0
    let lastDir = 0
    let peak = 0
    let trough = Infinity
    let decaying = false
    const onWheel = (e) => {
      const dy = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX
      if (canScroll(e.target.closest?.('.page__body'), dy)) return
      e.preventDefault()
      const dir = Math.sign(dy)
      if (!dir) return
      const a = Math.abs(dy)
      const now = performance.now()
      let fresh = now - lastT > 160 || dir !== lastDir
      lastT = now
      lastDir = dir
      if (!fresh) {
        if (!decaying) {
          if (a > peak) peak = a
          else if (a < peak * 0.7) {
            decaying = true
            trough = a
          }
        } else if (a < trough) trough = a
        else if (a > Math.max(trough * 2, trough + 12)) fresh = true
      }
      if (!fresh) return
      peak = a
      trough = Infinity
      decaying = false
      turn(dir)
    }
    window.addEventListener('wheel', onWheel, { passive: false })
    return () => window.removeEventListener('wheel', onWheel)
  }, [turn])

  // Keyboard.
  useEffect(() => {
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const k = e.key
      if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(k)) next()
      else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(k)) prev()
      else if (k === 'Home') flipTo(0)
      else if (k === 'End') flipTo(state.current.maxFlipped)
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [next, prev, flipTo])

  /*
   * Touch.
   * Phone: the page follows the finger horizontally and turns at the spine; let go past a
   *        third of the way (or flick) to turn it, otherwise it falls back.
   * Both:  a vertical swipe turns the page once the page has no more to scroll.
   * Tablet (two-page spread): a horizontal swipe turns the page.
   */
  const bookRef = useRef(null)
  useEffect(() => {
    let s = null
    const leafAt = (i) => bookRef.current?.querySelectorAll(':scope > .leaf')[i]
    const release = (el) => {
      el.style.transitionProperty = ''
      el.classList.remove('is-dragging')
      el.style.transform = ''
      el.style.setProperty('--drag', '')
      setTimeout(() => (el.style.zIndex = ''), FLIP_MS)
    }
    const onStart = (e) => {
      if (e.touches.length > 1 || busy.current) return (s = null)
      const t = e.touches[0]
      s = { x: t.clientX, y: t.clientY, t: performance.now(), mode: null, p: 0, body: e.target.closest?.('.page__body') }
    }
    const onMove = (e) => {
      if (!s) return
      const t = e.touches[0]
      const dx = t.clientX - s.x
      const dy = t.clientY - s.y
      if (!s.mode) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return
        s.mode = Math.abs(dx) > Math.abs(dy) ? 'horizontal' : 'vertical'
        if (s.mode === 'horizontal' && single) {
          const { flipped: f, maxFlipped: max } = state.current
          s.dir = dx < 0 ? 1 : -1
          const idx = s.dir > 0 ? f : f - 1
          if ((s.dir > 0 && f >= max) || (s.dir < 0 && f <= 0) || busy.current) s.mode = 'blocked'
          else {
            s.mode = 'drag'
            s.f = f
            s.el = leafAt(idx)
            s.w = s.el.getBoundingClientRect().width
            s.el.style.transitionProperty = 'none'
            s.el.classList.add('is-dragging')
            s.el.style.zIndex = 999
          }
        }
      }
      if (s.mode === 'drag' || s.mode === 'blocked') e.preventDefault()
      if (s.mode !== 'drag') return
      s.p = Math.max(0, Math.min(1, (s.dir > 0 ? -dx : dx) / s.w))
      const angle = s.dir > 0 ? -180 * s.p : -180 * (1 - s.p)
      s.el.style.transform = `rotateY(${angle}deg)`
      s.el.style.setProperty('--drag', s.dir > 0 ? s.p : 1 - s.p)
    }
    const onEnd = (e) => {
      if (!s) return
      const t = e.changedTouches[0]
      const dx = t.clientX - s.x
      const dy = t.clientY - s.y
      const quick = performance.now() - s.t < 300
      if (s.mode === 'drag') {
        const commit = s.p > 0.33 || (quick && s.p > 0.05)
        release(s.el)
        if (commit) flipRef.current(s.f + s.dir)
      } else if (s.mode === 'horizontal' && Math.abs(dx) > 50) dx < 0 ? next() : prev()
      else if (s.mode === 'vertical' && Math.abs(dy) > 70 && !canScroll(s.body, -dy)) dy < 0 ? next() : prev()
      s = null
    }
    const onCancel = () => {
      if (s?.mode === 'drag') release(s.el)
      s = null
    }
    window.addEventListener('touchstart', onStart, { passive: true })
    window.addEventListener('touchmove', onMove, { passive: false })
    window.addEventListener('touchend', onEnd, { passive: true })
    window.addEventListener('touchcancel', onCancel, { passive: true })
    return () => {
      window.removeEventListener('touchstart', onStart)
      window.removeEventListener('touchmove', onMove)
      window.removeEventListener('touchend', onEnd)
      window.removeEventListener('touchcancel', onCancel)
    }
  }, [next, prev, single])

  const visible = single ? [page] : [2 * flipped - 1, 2 * flipped].filter((p) => p >= 0 && p < total)
  const isVisible = (p) => visible.includes(p)
  const lastVisible = Math.max(...visible)
  const chapter = [...chapters].reverse().find((c) => c.page <= lastVisible) ?? chapters[0]
  const numbered = visible.filter((p) => p > 0 && p < total - 1)

  let shift = 'none'
  if (!single && flipped === 0) shift = 'translateX(-25%)'
  if (!single && flipped === leafCount) shift = 'translateX(25%)'

  const face = (p, side) => {
    const hidden = !isVisible(p)
    return (
      <div className={`face face--${side}`} aria-hidden={hidden || undefined} {...(hidden ? { inert: '' } : {})}>
        {pages[p]}
      </div>
    )
  }

  // Phone: the reverse of each page, seen while it turns and as the sliver on the left.
  const verso = (i) => (
    <div className="face face--back" aria-hidden="true" inert="">
      <div className={`page ${i === 0 ? 'page--cover page--inside' : 'page--paper page--verso'}`} />
    </div>
  )

  const bookState = flipped === 0 ? ' is-closed' : flipped === maxFlipped ? ' is-end' : ' is-open'

  return (
    <div
      className={`reader${single ? ' reader--single' : ''}${bookState}`}
      style={{ '--remaining': (maxFlipped - flipped) / maxFlipped }}
    >
      <header className="topbar">
        <button className="brand" onClick={() => flipTo(0)}>
          Hari Prasath
        </button>
        <div className="topbar__right">
          <nav className="chapters" aria-label="Chapters">
            {chapters.slice(1).map((c) => (
              <button
                key={c.label}
                className={c === chapter && flipped > 0 ? 'is-active' : ''}
                onClick={() => goToPageRef.current(c.page)}
              >
                {c.label}
              </button>
            ))}
          </nav>
          <a className="resume-link" href={profile.resume} target="_blank" rel="noopener noreferrer">
            Résumé <ArrowUpRight />
          </a>
        </div>
      </header>

      <div className="stage">
        <div className="book" ref={bookRef} style={{ transform: shift }}>
          {Array.from({ length: leafCount }, (_, i) => {
            const isFlipped = i < flipped
            const delay = delays[i] ?? 0
            return (
              <div
                key={`${single}-${i}`}
                className={`leaf${isFlipped ? ' is-flipped' : ''}`}
                style={{
                  zIndex: isFlipped ? i + 1 : leafCount - i,
                  transitionDelay: `${delay}ms, ${delay + FLIP_MS / 2}ms`,
                }}
              >
                {face(single ? i : 2 * i, 'front')}
                {single ? verso(i) : face(2 * i + 1, 'back')}
              </div>
            )
          })}
          {single && flipped < maxFlipped && (
            <button className="peel" onClick={next} aria-label="Turn the page" tabIndex={-1} />
          )}
        </div>
      </div>

      <footer className="controls">
        <button className="ctrl" onClick={prev} disabled={flipped === 0} aria-label="Previous page">
          <ArrowLeft />
        </button>
        <p className="status" aria-live="polite">
          {flipped === 0 ? (
            <span className="hint">{single ? "Swipe" : "Scroll"} to open the book</span>
          ) : flipped === maxFlipped ? (
            <span className="hint">The end · {single ? "swipe back" : "scroll up"} to read again</span>
          ) : (
            <>
              <span className="status__chapter">{chapter.label}</span>
              <span className="status__page">
                {numbered.length ? `p. ${numbered.join('–')}` : ''}
              </span>
            </>
          )}
        </p>
        <button className="ctrl" onClick={next} disabled={flipped === maxFlipped} aria-label="Next page">
          <ArrowRight />
        </button>
      </footer>
    </div>
  )
}
