// Port of `fa` (texts/publicapp.txt 3043–3316) — WebGL ring (HeroScene) with category copy.
import { Component, Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion'
import { ArrowRight, ArrowUpRight, MousePointer2 } from 'lucide-react'
import { CATEGORIES, EASE } from '../shared'
import { Magnetic, WordReveal } from '../fx'

const HeroScene = lazy(() => import('../HeroScene'))
const AUTOPLAY = 6000

class SceneBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

export default function Hero() {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const [webgl, setWebgl] = useState(true)
  const [tick, setTick] = useState(0)
  const navigate = useNavigate()
  const cat = CATEGORIES[active]
  const items = useMemo(() => CATEGORIES.map((c) => ({ image: c.image, accent: c.accent })), [])

  useEffect(() => {
    setWebgl(hasWebGL())
  }, [])

  const go = useCallback((i) => {
    setActive(((i % CATEGORIES.length) + CATEGORIES.length) % CATEGORIES.length)
    setTick((t) => t + 1)
  }, [])

  useEffect(() => {
    if (paused) return
    const t = setTimeout(() => go(active + 1), AUTOPLAY)
    return () => clearTimeout(t)
  }, [active, paused, tick, go])

  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') go(active + 1)
    if (e.key === 'ArrowLeft') go(active - 1)
  }

  const { scrollY } = useScroll()
  const y = useTransform(scrollY, [0, 600], [0, -80])
  const opacity = useTransform(scrollY, [0, 450], [1, 0])

  const fallback = (
    <div className="absolute inset-0 flex items-center justify-center p-10">
      <AnimatePresence mode="wait">
        <motion.img
          key={cat.slug}
          src={cat.image}
          alt={cat.name}
          initial={{ opacity: 0, scale: 0.94, rotateY: -20 }}
          animate={{ opacity: 1, scale: 1, rotateY: 0 }}
          exit={{ opacity: 0, scale: 0.96 }}
          transition={{ duration: 0.8, ease: EASE }}
          className="max-h-[70%] rounded-[28px] object-cover shadow-2xl ring-1 ring-white/10"
        />
      </AnimatePresence>
    </div>
  )

  return (
    <section
      className="grain relative -mt-[72px] pt-[72px] min-h-[100svh] bg-[#0A0A0F] text-white overflow-hidden focus:outline-none"
      tabIndex={-1}
      onKeyDown={onKeyDown}
      aria-roledescription="carousel"
      aria-label="Featured categories"
    >
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        animate={{ background: `radial-gradient(60% 50% at 70% 45%, ${cat.accent}33 0%, transparent 70%), radial-gradient(40% 40% at 10% 90%, ${cat.accent}1f 0%, transparent 70%)` }}
        transition={{ duration: 1.2, ease: 'easeOut' }}
      />
      <div aria-hidden="true" className="absolute inset-0 dot-field opacity-40 [mask-image:radial-gradient(ellipse_at_center,#000_20%,transparent_75%)]" />
      <div className="absolute inset-x-0 top-[72px] h-[52svh] md:inset-0 md:top-0 md:h-auto md:left-[26%] z-[2] md:[mask-image:linear-gradient(to_right,transparent_0%,#000_28%)] [mask-image:linear-gradient(to_bottom,#000_70%,transparent)]">
        {webgl ? (
          <SceneBoundary fallback={fallback}>
            <Suspense fallback={null}>
              <HeroScene
                items={items}
                active={active}
                onSelect={go}
                onOpen={(i) => navigate(`/products?category=${CATEGORIES[i].slug}`)}
                onHoverChange={setPaused}
                onError={() => setWebgl(false)}
                className="w-full h-full"
              />
            </Suspense>
          </SceneBoundary>
        ) : (
          fallback
        )}
      </div>
      <div aria-hidden="true" className="hidden md:block absolute inset-y-0 left-0 w-[55%] z-[2] pointer-events-none bg-gradient-to-r from-[#0A0A0F] via-[#0A0A0F]/60 to-transparent" />
      <div aria-hidden="true" className="absolute -bottom-[3vw] left-0 right-0 text-center display text-[22vw] leading-none text-outline opacity-50 select-none pointer-events-none z-[1]">
        nexora
      </div>

      <div className="container mx-auto px-4 relative z-[3] min-h-[calc(100svh-72px)] flex flex-col pointer-events-none">
        <motion.div style={{ y, opacity }} className="flex-1 flex flex-col justify-end md:justify-center pt-[48svh] md:pt-0 pb-8 max-w-xl">
          <div className="flex items-center gap-3 mb-6">
            <span className="mono-label text-white/50">
              {cat.index} / {String(CATEGORIES.length).padStart(2, '0')}
            </span>
            <span className="h-px w-10 bg-white/20" />
            <AnimatePresence mode="wait">
              <motion.span key={cat.slug} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.35 }} className="mono-label" style={{ color: cat.accent }}>
                {cat.name}
              </motion.span>
            </AnimatePresence>
          </div>
          <div className="min-h-[2.1em] text-[13vw] sm:text-6xl lg:text-[5.6rem]">
            <WordReveal key={cat.slug} as="h1" text={cat.headline} className="display text-white" once={false} />
          </div>
          <AnimatePresence mode="wait">
            <motion.p
              key={cat.slug}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, delay: 0.25 }}
              className="mt-6 text-base md:text-lg text-white/60 max-w-md leading-relaxed"
            >
              {cat.tagline}
            </motion.p>
          </AnimatePresence>
          <div className="mt-9 flex flex-wrap items-center gap-3 pointer-events-auto">
            <Magnetic>
              <Link
                to={`/products?category=${cat.slug}`}
                className="group inline-flex items-center gap-3 pl-6 pr-2 py-2 rounded-full bg-white text-[#0A0A0F] font-semibold text-sm transition-colors hover:bg-[#F4F4F7]"
              >
                Shop {cat.name.toLowerCase()}
                <span className="w-9 h-9 rounded-full flex items-center justify-center text-white transition-transform duration-500 group-hover:rotate-[-45deg]" style={{ background: cat.accent }}>
                  <ArrowRight className="w-4 h-4" />
                </span>
              </Link>
            </Magnetic>
            <Link to="/products" className="link-underline text-sm font-medium text-white/80 hover:text-white px-2 py-1">
              Browse all 6 categories
            </Link>
          </div>
        </motion.div>

        <div className="pointer-events-auto pb-8 md:pb-10" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          <div className="flex items-end justify-between gap-6">
            <ol className="hidden md:grid grid-cols-6 gap-4 flex-1 max-w-4xl">
              {CATEGORIES.map((c, i) => (
                <li key={c.slug}>
                  <button onClick={() => go(i)} className="group w-full text-left" aria-current={i === active} aria-label={`Show ${c.name}`}>
                    <span className="block h-px bg-white/15 relative overflow-hidden mb-3">
                      {i === active && (
                        <motion.span
                          key={`${tick}-${paused}`}
                          className="absolute inset-0 origin-left"
                          style={{ background: c.accent }}
                          initial={{ scaleX: paused ? 1 : 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ duration: paused ? 0 : AUTOPLAY / 1000, ease: 'linear' }}
                        />
                      )}
                    </span>
                    <span className={`mono-label block transition-colors ${i === active ? 'text-white' : 'text-white/35 group-hover:text-white/70'}`}>{c.index}</span>
                    <span className={`block text-sm mt-1 transition-colors ${i === active ? 'text-white' : 'text-white/35 group-hover:text-white/70'}`}>{c.name}</span>
                  </button>
                </li>
              ))}
            </ol>
            <div className="flex md:hidden gap-1.5">
              {CATEGORIES.map((c, i) => (
                <button
                  key={c.slug}
                  onClick={() => go(i)}
                  aria-label={`Show ${c.name}`}
                  className={`h-1.5 rounded-full transition-all duration-500 ${i === active ? 'w-8' : 'w-1.5 bg-white/25'}`}
                  style={i === active ? { background: c.accent } : undefined}
                />
              ))}
            </div>
            <div className="hidden md:flex items-center gap-2 mono-label text-white/40">
              <MousePointer2 className="w-3.5 h-3.5" />
              Drag the ring
            </div>
            <div className="flex items-center gap-3 mono-label text-white/40">
              <span className="relative w-px h-10 bg-white/15 overflow-hidden">
                <span className="absolute inset-0 bg-white nx-scroll-cue" />
              </span>
              <span className="hidden sm:inline">Scroll</span>
            </div>
          </div>
        </div>
      </div>
      <Link to={`/products?category=${cat.slug}`} className="sr-only">
        Open {cat.name} <ArrowUpRight />
      </Link>
    </section>
  )
}
