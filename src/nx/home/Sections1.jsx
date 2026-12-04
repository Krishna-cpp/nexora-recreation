// Home sections ported from texts/publicapp.txt 3562–3943:
// Marquee (ba), Manifesto (va + ya), Departments (Na), TheEdit (wa)
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import ProductCard from '../ProductCard'
import { CountUp, FadeUp, Magnetic, Tilt, WordReveal } from '../fx'
import { CATEGORIES, EASE } from '../shared'

const PROMISES = ['Sealed manufacturer warranty', 'Free express delivery over ₹5,000', '7-day replacement', 'Genuine serial numbers', 'No-cost EMI on cards', 'Ships in 24 hours']

export function Marquee() {
  const row = (reverse = false) => (
    <div className={`mg-marquee mg-marquee-slow ${reverse ? 'mg-marquee-rev' : ''}`}>
      {[0, 1].map((k) => (
        <div key={k} className="flex items-center">
          {PROMISES.map((t) => (
            <span key={`${k}-${t}`} className="flex items-center gap-8 px-8 whitespace-nowrap">
              <span className="display text-2xl md:text-4xl">{t}</span>
              <svg viewBox="0 0 24 24" className="w-5 h-5 text-[#7557F6] flex-shrink-0" fill="currentColor">
                <path d="M12 0l2.4 9.6L24 12l-9.6 2.4L12 24l-2.4-9.6L0 12l9.6-2.4z" />
              </svg>
            </span>
          ))}
        </div>
      ))}
    </div>
  )
  return (
    <div className="bg-[#F7F7F9] py-8 md:py-10 overflow-hidden border-b border-[#15151B]/[0.06] text-[#15151B]" aria-hidden="true">
      {row()}
      <div className="mt-4 text-[#15151B]/25">{row(true)}</div>
    </div>
  )
}

const MANIFESTO =
  'We carry fewer devices than a marketplace — on purpose. Every one is sourced from the brand, checked against its serial, and shipped sealed with the full warranty. Less scrolling. More certainty.'

function ScrollWord({ word, progress, range }) {
  const opacity = useTransform(progress, range, [0.14, 1])
  return (
    <motion.span style={{ opacity }} className="inline-block mr-[0.25em]">
      {word}
    </motion.span>
  )
}

export function Manifesto({ productTotal }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] })
  const words = MANIFESTO.split(' ')
  const stats = [
    { value: productTotal || 24, suffix: '', label: 'Flagship devices in stock' },
    { value: 6, suffix: '', label: 'Curated categories' },
    { value: 24, suffix: 'h', label: 'Dispatch window' },
    { value: 7, suffix: '-day', label: 'Replacement guarantee' },
  ]
  return (
    <section className="container mx-auto px-4 py-24 md:py-36">
      <div className="grid lg:grid-cols-[200px_1fr] gap-8 lg:gap-16">
        <p className="editorial-kicker h-fit">Why Nexora</p>
        <div>
          <p ref={ref} className="relative display text-[2rem] leading-[1.08] md:text-5xl lg:text-[3.6rem] text-[#15151B] tracking-[-0.035em]">
            {words.map((w, i) => (
              <ScrollWord key={i} word={w} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} />
            ))}
          </p>
          <div className="mt-16 md:mt-24 grid grid-cols-2 lg:grid-cols-4 border-t border-[#15151B]/10">
            {stats.map((s, i) => (
              <FadeUp key={s.label} delay={i * 0.08} className={`pt-6 pb-2 pr-4 ${i > 0 ? 'lg:border-l lg:pl-6' : ''} ${i % 2 === 1 ? 'border-l pl-6 lg:pl-6' : ''} border-[#15151B]/10`}>
                <p className="display text-5xl md:text-6xl text-[#15151B]">
                  <CountUp to={s.value} suffix={s.suffix} />
                </p>
                <p className="mt-2 text-sm text-[#777783]">{s.label}</p>
              </FadeUp>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

const SPANS = [
  'md:col-span-7 md:row-span-2 min-h-[340px] md:min-h-[560px]',
  'md:col-span-5 min-h-[260px]',
  'md:col-span-5 min-h-[260px]',
  'md:col-span-4 min-h-[260px]',
  'md:col-span-4 min-h-[260px]',
  'md:col-span-4 min-h-[260px]',
]

export function Departments({ counts }) {
  return (
    <section className="container mx-auto px-4 pb-24 md:pb-32">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div>
          <p className="editorial-kicker mb-5">The departments</p>
          <WordReveal text="Six aisles. *Nothing* filler." className="section-title max-w-2xl" />
        </div>
        <FadeUp delay={0.2}>
          <p className="text-[#777783] max-w-sm leading-relaxed">Pick a department to see every device we stock in it, with live prices and stock.</p>
        </FadeUp>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {CATEGORIES.map((c, i) => {
          const Icon = c.icon
          return (
            <FadeUp key={c.slug} delay={(i % 3) * 0.08} className={SPANS[i]}>
              <Tilt max={5} className="h-full rounded-[28px]">
                <Link to={`/products?category=${c.slug}`} data-cursor="Explore" className="group relative block h-full rounded-[28px] overflow-hidden bg-[#0A0A0F] isolate">
                  <img
                    src={c.image}
                    alt=""
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover opacity-75 transition-transform duration-[1400ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0F] via-[#0A0A0F]/30 to-transparent" />
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 mix-blend-soft-light"
                    style={{ background: `radial-gradient(circle at 30% 100%, ${c.accent}, transparent 70%)` }}
                  />
                  <div className="relative h-full flex flex-col justify-between p-6 md:p-7 text-white">
                    <div className="flex items-center justify-between">
                      <span className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-md border border-white/15 flex items-center justify-center">
                        <Icon className="w-4 h-4" />
                      </span>
                      <span className="mono-label text-white/60">{c.index}</span>
                    </div>
                    <div>
                      <p className="mono-label text-white/60 mb-2">{counts[c.slug] != null ? `${counts[c.slug]} devices` : c.tagline.split('.')[0]}</p>
                      <div className="flex items-end justify-between gap-4">
                        <h3 className={`display ${i === 0 ? 'text-5xl md:text-7xl' : 'text-3xl md:text-4xl'}`}>{c.name}</h3>
                        <span className="w-11 h-11 rounded-full bg-white text-[#0A0A0F] flex items-center justify-center flex-shrink-0 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500">
                          <ArrowUpRight className="w-4 h-4" />
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              </Tilt>
            </FadeUp>
          )
        })}
      </div>
    </section>
  )
}

const TABS = [
  { key: 'featured', label: 'Editor’s picks', href: '/products?featured=true' },
  { key: 'trending', label: 'Trending', href: '/products?trending=true' },
  { key: 'new', label: 'Just landed', href: '/products?newArrival=true' },
]

export function TheEdit({ data, loading }) {
  const [tab, setTab] = useState('featured')
  const current = TABS.find((t) => t.key === tab)
  return (
    <section className="bg-white border-y border-[#15151B]/[0.06] py-24 md:py-32">
      <div className="container mx-auto px-4">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
          <div>
            <p className="editorial-kicker mb-5">The edit</p>
            <WordReveal text="What people are *actually* buying" className="section-title max-w-3xl" />
          </div>
          <div className="flex items-center gap-1 p-1 rounded-full bg-[#F4F4F7] self-start lg:self-auto" role="tablist">
            {TABS.map((t) => (
              <button
                key={t.key}
                role="tab"
                aria-selected={tab === t.key}
                onClick={() => setTab(t.key)}
                className={`relative px-4 md:px-5 py-2.5 rounded-full text-sm font-medium transition-colors ${tab === t.key ? 'text-white' : 'text-[#15151B]/60 hover:text-[#15151B]'}`}
              >
                {tab === t.key && <motion.span layoutId="edit-tab" className="absolute inset-0 rounded-full bg-[#15151B]" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                <span className="relative">{t.label}</span>
              </button>
            ))}
          </div>
        </div>
        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="rounded-[22px] border border-[#15151B]/[0.06] overflow-hidden">
                <div className="shimmer aspect-[4/4.4]" />
                <div className="p-4 space-y-3">
                  <div className="shimmer h-3 rounded-full w-1/3" />
                  <div className="shimmer h-4 rounded-full" />
                  <div className="shimmer h-6 rounded-full w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6"
              initial="hidden"
              animate="show"
              exit={{ opacity: 0, transition: { duration: 0.2 } }}
              variants={{ hidden: {}, show: { transition: { staggerChildren: 0.07 } } }}
            >
              {data[tab].slice(0, 4).map((p) => (
                <motion.div key={p._id} variants={{ hidden: { opacity: 0, y: 30 }, show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } } }}>
                  <ProductCard product={p} />
                </motion.div>
              ))}
              {data[tab].length === 0 && <p className="col-span-full text-center text-[#777783] py-16">Nothing here yet — check back after the next drop.</p>}
            </motion.div>
          </AnimatePresence>
        )}
        <div className="mt-12 flex justify-center">
          <Magnetic>
            <Link
              to={current.href}
              className="group inline-flex items-center gap-3 pl-6 pr-2 py-2 rounded-full border border-[#15151B]/15 text-sm font-semibold text-[#15151B] hover:border-[#15151B] transition-colors"
            >
              See all {current.label.toLowerCase()}
              <span className="w-9 h-9 rounded-full bg-[#15151B] text-white flex items-center justify-center transition-transform duration-500 group-hover:rotate-[-45deg]">
                <ArrowRight className="w-4 h-4" />
              </span>
            </Link>
          </Magnetic>
        </div>
      </div>
    </section>
  )
}
