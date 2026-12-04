// Global chrome + animation primitives, ported from texts/publicapp.txt 2005–3000:
// ProgressBar (Qs), SmoothScroll (ia, Lenis lerp 0.1), Cursor (la),
// WordReveal (ct), FadeUp (Be), Tilt (Bt), Magnetic ($t), CountUp (da), PageTransition (xa).
import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { animate, motion, useInView, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion'
import Lenis from 'lenis'
import { EASE } from './shared'

export function ProgressBar() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 24, restDelta: 0.001 })
  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[3px] z-[9997] origin-left bg-gradient-to-r from-[#7557F6] via-[#B5A4FF] to-[#F6A855] pointer-events-none"
      style={{ scaleX }}
    />
  )
}

export function SmoothScroll() {
  const lenis = useRef(null)
  const { pathname } = useLocation()
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const coarse = window.matchMedia('(pointer: coarse)').matches
    if (reduce || coarse) return
    const l = new Lenis({ lerp: 0.1, wheelMultiplier: 1, smoothWheel: true })
    lenis.current = l
    let raf = 0
    const loop = (t) => {
      l.raf(t)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      l.destroy()
      lenis.current = null
    }
  }, [])
  useEffect(() => {
    if (lenis.current) lenis.current.scrollTo(0, { immediate: true })
    else window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export function Cursor() {
  const dotRef = useRef(null)
  const ringRef = useRef(null)
  const labelRef = useRef(null)
  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const dot = dotRef.current
    const ring = ringRef.current
    const label = labelRef.current
    if (!fine || reduce || !dot || !ring || !label) {
      dot?.classList.add('nx-cursor-hidden')
      ring?.classList.add('nx-cursor-hidden')
      return
    }
    let x = -100
    let y = -100
    let rx = -100
    let ry = -100
    let raf = 0
    const move = (e) => {
      x = e.clientX
      y = e.clientY
      dot.style.transform = `translate3d(${x}px, ${y}px, 0)`
      dot.classList.remove('nx-cursor-hidden')
      ring.classList.remove('nx-cursor-hidden')
    }
    const over = (e) => {
      const el = e.target?.closest('[data-cursor], a, button, [role="button"], input, textarea, select, label')
      const text = el?.dataset.cursor
      ring.classList.toggle('is-label', !!text)
      ring.classList.toggle('is-hover', !!el && !text)
      label.textContent = text || ''
    }
    const leave = () => {
      dot.classList.add('nx-cursor-hidden')
      ring.classList.add('nx-cursor-hidden')
    }
    const loop = () => {
      rx += (x - rx) * 0.18
      ry += (y - ry) * 0.18
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    window.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerover', over, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerover', over)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  }, [])
  return (
    <>
      <div ref={ringRef} className="nx-cursor-ring nx-cursor-hidden" aria-hidden="true">
        <span ref={labelRef} className="nx-cursor-label" />
      </div>
      <div ref={dotRef} className="nx-cursor-dot nx-cursor-hidden" aria-hidden="true" />
    </>
  )
}

/** ct — per-word masked reveal; words wrapped in *asterisks* render as <em> */
export function WordReveal({ text, className = '', delay = 0, as = 'h2', once = true }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once, margin: '0px 0px -10% 0px' })
  const Tag = motion[as]
  const words = text.split(' ')
  return (
    <Tag ref={ref} className={className} aria-label={text.replace(/\*/g, '')}>
      {words.map((w, i) => {
        const em = w.startsWith('*') && w.endsWith('*')
        const word = em ? w.slice(1, -1) : w
        return (
          <span key={i} aria-hidden="true" className="inline-block overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em]">
            <motion.span
              className="inline-block"
              initial={{ y: '110%', rotate: 4 }}
              animate={inView ? { y: '0%', rotate: 0 } : undefined}
              transition={{ duration: 0.9, ease: EASE, delay: delay + i * 0.06 }}
            >
              {em ? <em>{word}</em> : word}
              {i < words.length - 1 ? ' ' : ''}
            </motion.span>
          </span>
        )
      })}
    </Tag>
  )
}

/** Be — fade up on view */
export function FadeUp({ children, delay = 0, y = 32, className = '' }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 0.9, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  )
}

/** Bt — 3D tilt with glare */
export function Tilt({ children, className = '', max = 10, glare = true, style }) {
  const ref = useRef(null)
  const px = useMotionValue(0.5)
  const py = useMotionValue(0.5)
  const sx = useSpring(px, { stiffness: 180, damping: 18 })
  const sy = useSpring(py, { stiffness: 180, damping: 18 })
  const rotateY = useTransform(sx, [0, 1], [-max, max])
  const rotateX = useTransform(sy, [0, 1], [max, -max])
  const background = useTransform([sx, sy], ([a, b]) => `radial-gradient(circle at ${a * 100}% ${b * 100}%, rgba(255,255,255,0.55), rgba(255,255,255,0) 55%)`)
  const [hover, setHover] = useState(false)
  const onMove = (e) => {
    if (e.pointerType !== 'mouse') return
    const r = ref.current.getBoundingClientRect()
    px.set((e.clientX - r.left) / r.width)
    py.set((e.clientY - r.top) / r.height)
  }
  const onLeave = () => {
    px.set(0.5)
    py.set(0.5)
    setHover(false)
  }
  return (
    <div style={{ perspective: 1000, ...style }} className={className}>
      <motion.div
        ref={ref}
        onPointerMove={onMove}
        onPointerEnter={() => setHover(true)}
        onPointerLeave={onLeave}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className="relative h-full rounded-[inherit]"
      >
        {children}
        {glare && <motion.div className="tilt-glare z-20" style={{ background, opacity: hover ? 1 : 0 }} />}
      </motion.div>
    </div>
  )
}

/** $t — magnetic hover */
export function Magnetic({ children, strength = 0.35, className = '' }) {
  const ref = useRef(null)
  const x = useSpring(0, { stiffness: 220, damping: 16, mass: 0.4 })
  const y = useSpring(0, { stiffness: 220, damping: 16, mass: 0.4 })
  return (
    <motion.div
      ref={ref}
      className={`inline-block ${className}`}
      style={{ x, y }}
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return
        const r = ref.current.getBoundingClientRect()
        x.set((e.clientX - (r.left + r.width / 2)) * strength)
        y.set((e.clientY - (r.top + r.height / 2)) * strength)
      }}
      onPointerLeave={() => {
        x.set(0)
        y.set(0)
      }}
    >
      {children}
    </motion.div>
  )
}

/** da — count up when in view */
export function CountUp({ to, suffix = '', prefix = '', decimals = 0, duration = 1.8 }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })
  const [v, setV] = useState(0)
  useEffect(() => {
    if (!inView) return
    const c = animate(0, to, { duration, ease: EASE, onUpdate: setV })
    return () => c.stop()
  }, [inView, to, duration])
  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {v.toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
      {suffix}
    </span>
  )
}

/** xa — route enter transition */
export function PageTransition({ children, id }) {
  return (
    <motion.div key={id} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }}>
      {children}
    </motion.div>
  )
}
