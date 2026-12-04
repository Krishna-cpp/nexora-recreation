// Home sections ported from texts/publicapp.txt 3914–4351:
// Spotlight (ka + vt + Ea), Promo (Fa + Sa + Aa), Trust (Pa), Partners (Ta), Customers (Ma)
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion'
import { ArrowRight, Check, Copy, LifeBuoy, Quote, RotateCcw, ShieldCheck, Truck } from 'lucide-react'
import { FadeUp } from '../fx'
import { EASE, PARTNER_BRANDS, inr } from '../shared'

function useIsDesktop() {
  const [v, setV] = useState(() => typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches)
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const on = () => setV(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return v
}

function SpotlightCard({ p, i }) {
  return (
    <Link
      to={`/products/${p.slug}`}
      data-cursor="Open"
      className="group relative flex-shrink-0 w-[82vw] sm:w-[60vw] lg:w-[46vw] xl:w-[40vw] h-[62vh] min-h-[420px] rounded-[32px] overflow-hidden bg-[#16161D] snap-center"
    >
      <img
        src={p.images?.[0]}
        alt={p.name}
        loading="lazy"
        className="absolute inset-0 w-full h-full object-cover opacity-80 transition-transform duration-[1400ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-black/10" />
      <div className="absolute top-6 left-6 right-6 flex justify-between items-start">
        <span className="mono-label text-white/70">{String(i + 1).padStart(2, '0')}</span>
        <span className="mono-label px-3 py-1.5 rounded-full bg-white/10 backdrop-blur border border-white/15 text-white">{typeof p.category === 'object' ? p.category.name : ''}</span>
      </div>
      <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8 text-white">
        <p className="mono-label text-white/60 mb-2">{typeof p.brand === 'object' ? p.brand.name : ''}</p>
        <h3 className="display text-3xl md:text-5xl mb-4">{p.name}</h3>
        <div className="flex flex-wrap gap-2 mb-6">
          {(p.specifications || []).slice(0, 3).map((s) => (
            <span key={s.key} className="text-xs px-3 py-1.5 rounded-full bg-white/10 border border-white/10 text-white/80">
              {s.value}
            </span>
          ))}
        </div>
        <div className="flex items-center justify-between">
          <p className="display text-2xl tabular-nums">{inr(p.price)}</p>
          <span className="w-12 h-12 rounded-full bg-white text-black flex items-center justify-center transition-transform duration-500 group-hover:rotate-[-45deg]">
            <ArrowRight className="w-5 h-5" />
          </span>
        </div>
      </div>
    </Link>
  )
}

export function Spotlight({ products }) {
  const desktop = useIsDesktop()
  const sectionRef = useRef(null)
  const trackRef = useRef(null)
  const [distance, setDistance] = useState(0)
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] })
  const x = useTransform(scrollYProgress, [0, 1], [0, -distance])
  const progress = useTransform(scrollYProgress, [0, 1], [0, 1])

  useLayoutEffect(() => {
    if (!desktop) return
    const measure = () => {
      const el = trackRef.current
      if (el) setDistance(Math.max(0, el.scrollWidth - window.innerWidth + 32))
    }
    measure()
    const ro = new ResizeObserver(measure)
    if (trackRef.current) ro.observe(trackRef.current)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [desktop, products.length])

  if (!products.length) return <section ref={sectionRef} className="relative h-px" aria-hidden="true" />

  const intro = (
    <div className="flex-shrink-0 w-[82vw] sm:w-[50vw] lg:w-[30vw] flex flex-col justify-between py-2 pr-4 text-white">
      <div>
        <p className="editorial-kicker text-[#B5A4FF] mb-6">Spotlight</p>
        <h2 className="display text-5xl md:text-7xl">
          Built to be <em className="text-[#B5A4FF]">held.</em>
        </h2>
      </div>
      <p className="text-white/55 max-w-xs leading-relaxed mt-6">The devices our team reaches for first. Scroll to move through them — each opens with full specs and live stock.</p>
    </div>
  )

  return desktop ? (
    <section ref={sectionRef} className="relative bg-[#0A0A0F] grain" style={{ height: `calc(100vh + ${distance}px)` }}>
      <div className="sticky top-0 h-screen overflow-hidden flex flex-col justify-center">
        <motion.div ref={trackRef} style={{ x }} className="relative z-[2] flex gap-6 pl-[max(1rem,calc((100vw-1400px)/2+1rem))] pr-8 items-stretch">
          {intro}
          {products.map((p, i) => (
            <SpotlightCard key={p._id} p={p} i={i} />
          ))}
        </motion.div>
        <div className="relative z-[2] container mx-auto px-4 mt-10">
          <div className="h-px bg-white/10 overflow-hidden">
            <motion.div className="h-full bg-[#B5A4FF] origin-left" style={{ scaleX: progress }} />
          </div>
        </div>
      </div>
    </section>
  ) : (
    <section ref={sectionRef} className="bg-[#0A0A0F] py-20 grain relative">
      <div className="relative z-[2] flex gap-4 overflow-x-auto snap-x snap-mandatory px-4 pb-4 [scrollbar-width:none]" data-lenis-prevent>
        {intro}
        {products.map((p, i) => (
          <SpotlightCard key={p._id} p={p} i={i} />
        ))}
      </div>
    </section>
  )
}

function useCountdown(target) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])
  const ms = Math.max(0, target - now)
  return { d: Math.floor(ms / 864e5), h: Math.floor((ms / 36e5) % 24), m: Math.floor((ms / 6e4) % 60), s: Math.floor((ms / 1e3) % 60) }
}
function nextSundayEnd() {
  const d = new Date()
  d.setDate(d.getDate() + ((7 - d.getDay()) % 7 || 7))
  d.setHours(23, 59, 59, 0)
  return d.getTime()
}

export function Promo({ promo }) {
  const code = promo?.code || 'NEXORA10'
  const amount = promo ? (promo.discountType === 'percentage' ? `${promo.discountValue}%` : inr(promo.discountValue)) : '10%'
  const target = promo?.endDate && new Date(promo.endDate).getTime() > Date.now() ? new Date(promo.endDate).getTime() : nextSundayEnd()
  const { d, h, m, s } = useCountdown(target)
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = code
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      ta.remove()
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  const unit = (value, label) => (
    <div className="text-center">
      <div className="relative h-[1.1em] overflow-hidden display text-4xl md:text-6xl tabular-nums">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={value} className="block" initial={{ y: '-100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ duration: 0.45, ease: EASE }}>
            {String(value).padStart(2, '0')}
          </motion.span>
        </AnimatePresence>
      </div>
      <p className="mono-label text-white/40 mt-2">{label}</p>
    </div>
  )
  return (
    <section className="container mx-auto px-4 py-24 md:py-32">
      <FadeUp>
        <div className="conic-border rounded-[36px]">
          <div className="relative rounded-[36px] bg-[#0A0A0F] text-white overflow-hidden grain">
            <div aria-hidden="true" className="absolute -top-1/2 -right-1/4 w-[70%] aspect-square rounded-full bg-[#7557F6]/25 blur-[120px]" />
            <div aria-hidden="true" className="absolute inset-0 dot-field opacity-30" />
            <div className="relative z-[2] grid lg:grid-cols-[1.2fr_1fr] gap-12 p-8 md:p-14 items-center">
              <div>
                <p className="editorial-kicker text-[#B5A4FF] mb-6">{promo?.title || 'First order'}</p>
                <h2 className="display text-5xl md:text-7xl lg:text-8xl">
                  {amount} off
                  <br />
                  <em className="text-[#B5A4FF]">your first device.</em>
                </h2>
                <p className="mt-6 text-white/60 max-w-md">
                  {promo?.description || 'Applied at checkout on any product in the store.'}
                  {promo?.minOrderAmount ? ` Minimum order ${inr(promo.minOrderAmount)}.` : ''}
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <button
                    onClick={copy}
                    className="group inline-flex items-center gap-4 pl-5 pr-2 py-2 rounded-full border border-dashed border-white/30 hover:border-white transition-colors"
                    aria-label={`Copy code ${code}`}
                  >
                    <span className="font-mono text-lg tracking-[0.2em]">{code}</span>
                    <span className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${copied ? 'bg-[#16A34A]' : 'bg-white text-black group-hover:bg-[#B5A4FF]'}`}>
                      {copied ? <Check className="w-4 h-4 text-white" /> : <Copy className="w-4 h-4" />}
                    </span>
                  </button>
                  <Link to="/products" className="link-underline text-sm font-medium text-white/80 hover:text-white px-2">
                    Start shopping
                  </Link>
                </div>
              </div>
              <div className="lg:border-l lg:border-white/10 lg:pl-12">
                <p className="mono-label text-white/40 mb-6">Offer closes in</p>
                <div className="grid grid-cols-4 gap-3" aria-live="off">
                  {unit(d, 'Days')}
                  {unit(h, 'Hrs')}
                  {unit(m, 'Min')}
                  {unit(s, 'Sec')}
                </div>
              </div>
            </div>
          </div>
        </div>
      </FadeUp>
    </section>
  )
}

const TRUST = [
  { icon: ShieldCheck, title: 'Sealed & genuine', body: 'Brand-sourced stock with serials you can verify with the manufacturer.' },
  { icon: Truck, title: 'Express by default', body: 'Free next-day delivery in metros on orders above ₹5,000.' },
  { icon: RotateCcw, title: '7-day replacement', body: 'Dead on arrival or damaged in transit? We swap it, no questions.' },
  { icon: LifeBuoy, title: 'Humans on call', body: 'Real specialists, 24/7, who can tell you which model to skip.' },
]

export function Trust() {
  return (
    <section className="container mx-auto px-4 pb-24 md:pb-32">
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-px bg-[#15151B]/[0.08] rounded-[28px] overflow-hidden border border-[#15151B]/[0.08]">
        {TRUST.map(({ icon: Icon, title, body }, i) => (
          <FadeUp key={title} delay={i * 0.06} className="bg-[#F7F7F9] h-full">
            <div className="group p-7 md:p-8 h-full hover:bg-white transition-colors duration-500">
              <span className="w-11 h-11 rounded-full border border-[#15151B]/10 flex items-center justify-center mb-10 text-[#15151B] group-hover:bg-[#7557F6] group-hover:text-white group-hover:border-transparent group-hover:rotate-[360deg] transition-all duration-700">
                <Icon className="w-[18px] h-[18px]" />
              </span>
              <h3 className="display text-xl text-[#15151B] mb-2">{title}</h3>
              <p className="text-sm text-[#777783] leading-relaxed">{body}</p>
            </div>
          </FadeUp>
        ))}
      </div>
    </section>
  )
}

export function Partners() {
  return (
    <section className="py-20 md:py-28 border-y border-[#15151B]/[0.06] bg-white overflow-hidden">
      <div className="container mx-auto px-4 mb-10 flex items-end justify-between gap-6">
        <p className="editorial-kicker">Authorised partners</p>
        <p className="text-sm text-[#777783] hidden md:block">Tap a brand to filter the catalogue.</p>
      </div>
      <div className="mg-marquee mg-marquee-slow">
        {[0, 1].map((k) => (
          <div key={k} className="flex items-center" aria-hidden={k === 1}>
            {PARTNER_BRANDS.map((b) => (
              <Link key={`${k}-${b}`} to={`/products?brand=${b.toLowerCase()}`} tabIndex={k === 1 ? -1 : 0} className="group flex items-center gap-10 px-10">
                <span className="display text-6xl md:text-8xl text-outline-dark group-hover:text-[#15151B] transition-colors duration-500 whitespace-nowrap">{b}</span>
                <span className="w-2 h-2 rounded-full bg-[#7557F6]" />
              </Link>
            ))}
          </div>
        ))}
      </div>
    </section>
  )
}

const REVIEWS = [
  { body: 'Ordered the XM6 at 11pm, it was on my desk before lunch the next day. Seal intact, serial matched Sony’s site.', name: 'Priya Mehta', meta: 'Bought Sony WH-1000XM6', initial: 'P' },
  { body: 'I asked support whether the M4 Max was overkill for Lightroom. They talked me down to the Pro and saved me forty thousand.', name: 'Arjun Sharma', meta: 'Bought MacBook Pro M4', initial: 'A' },
  { body: 'My watch strap arrived scratched. Replacement shipped the same afternoon — I didn’t even have to send a photo twice.', name: 'Rahul Verma', meta: 'Bought Apple Watch Series 10', initial: 'R' },
]

export function Customers() {
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    if (paused) return
    const t = setInterval(() => setI((n) => (n + 1) % REVIEWS.length), 6500)
    return () => clearInterval(t)
  }, [paused])
  const r = REVIEWS[i]
  return (
    <section className="container mx-auto px-4 py-24 md:py-36" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="grid lg:grid-cols-[200px_1fr] gap-8 lg:gap-16">
        <div>
          <p className="editorial-kicker mb-6">Customers</p>
          <div className="flex lg:flex-col gap-2">
            {REVIEWS.map((rv, k) => (
              <button
                key={rv.name}
                onClick={() => setI(k)}
                aria-label={`Show review from ${rv.name}`}
                className={`text-left flex items-center gap-3 py-2 transition-opacity ${k === i ? 'opacity-100' : 'opacity-35 hover:opacity-70'}`}
              >
                <span className="w-9 h-9 rounded-full bg-[#15151B] text-white text-sm font-semibold flex items-center justify-center">{rv.initial}</span>
                <span className="hidden lg:block text-sm font-medium text-[#15151B]">{rv.name}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="relative min-h-[300px] md:min-h-[340px]">
          <Quote className="w-10 h-10 text-[#7557F6] mb-6" />
          <AnimatePresence mode="wait">
            <motion.figure key={i} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.6, ease: EASE }}>
              <blockquote className="display text-3xl md:text-5xl text-[#15151B] tracking-[-0.03em] leading-[1.1]">{r.body}</blockquote>
              <figcaption className="mt-8 flex items-center gap-4">
                <span className="h-px w-10 bg-[#15151B]/20" />
                <span className="text-sm font-semibold text-[#15151B]">{r.name}</span>
                <span className="mono-label text-[#777783]">{r.meta}</span>
              </figcaption>
            </motion.figure>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
