// Port of `Xs` (texts/publicapp.txt 1492–1724)
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion'
import { ArrowRight, ArrowUp, Check, Mail, MapPin, Phone } from 'lucide-react'
import { Instagram, Linkedin, Twitter, Youtube } from './icons'
import { CATEGORIES } from './shared'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const NEWSLETTER_KEY = 'nexora_newsletter'
const SOCIALS = [
  { icon: Instagram, label: 'Instagram', href: 'https://instagram.com' },
  { icon: Twitter, label: 'X / Twitter', href: 'https://x.com' },
  { icon: Youtube, label: 'YouTube', href: 'https://youtube.com' },
  { icon: Linkedin, label: 'LinkedIn', href: 'https://linkedin.com' },
]

function Column({ title, links }) {
  return (
    <div>
      <p className="mono-label text-white/40 mb-5">{title}</p>
      <ul className="space-y-3">
        {links.map((l) => (
          <li key={l.to + l.label}>
            <Link to={l.to} className="link-underline text-sm text-white/70 hover:text-white transition-colors">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function Footer() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('idle')
  const [message, setMessage] = useState('')
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  const y = useTransform(scrollYProgress, [0, 1], ['40%', '0%'])

  const subscribe = (e) => {
    e.preventDefault()
    const value = email.trim().toLowerCase()
    if (!EMAIL_RE.test(value)) {
      setStatus('error')
      setMessage('That email doesn’t look right.')
      return
    }
    setStatus('loading')
    setTimeout(() => {
      let list = []
      try {
        list = JSON.parse(localStorage.getItem(NEWSLETTER_KEY) || '[]')
      } catch {
        /* ignore */
      }
      const already = list.includes(value)
      if (!already) {
        list.push(value)
        try {
          localStorage.setItem(NEWSLETTER_KEY, JSON.stringify(list))
        } catch {
          /* ignore */
        }
      }
      setStatus('done')
      setMessage(already ? 'You’re already on the list.' : 'You’re in. Watch your inbox for the next drop.')
      setEmail('')
    }, 700)
  }

  return (
    <footer ref={ref} className="relative bg-[#0A0A0F] text-white mt-24 overflow-hidden grain">
      <div className="relative z-[2] container mx-auto px-4 pt-20 md:pt-28">
        <div className="grid lg:grid-cols-2 gap-10 pb-16 md:pb-20 border-b border-white/10">
          <div>
            <p className="editorial-kicker text-[#B5A4FF] mb-6">The drop</p>
            <h3 className="display text-4xl md:text-6xl">
              One email a week.
              <br />
              <em className="text-white/50">Only when it’s worth it.</em>
            </h3>
          </div>
          <div className="lg:pt-14">
            <form onSubmit={subscribe} noValidate>
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <div className={`flex items-center gap-2 border-b pb-3 transition-colors ${status === 'error' ? 'border-red-400' : 'border-white/25 focus-within:border-white'}`}>
                <input
                  id="newsletter-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    if (status !== 'loading') setStatus('idle')
                  }}
                  placeholder="you@domain.com"
                  autoComplete="email"
                  className="flex-1 bg-transparent text-lg md:text-2xl placeholder-white/25 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={status === 'loading'}
                  aria-label="Subscribe"
                  className="w-12 h-12 rounded-full bg-white text-[#0A0A0F] flex items-center justify-center hover:bg-[#B5A4FF] transition-colors disabled:opacity-60 flex-shrink-0"
                >
                  {status === 'loading' ? (
                    <span className="w-4 h-4 border-2 border-[#0A0A0F] border-t-transparent rounded-full animate-spin" />
                  ) : status === 'done' ? (
                    <Check className="w-5 h-5" />
                  ) : (
                    <ArrowRight className="w-5 h-5" />
                  )}
                </button>
              </div>
              <AnimatePresence mode="wait">
                {(status === 'done' || status === 'error') && (
                  <motion.p
                    key={status}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    role="status"
                    className={`mt-3 text-sm ${status === 'error' ? 'text-red-300' : 'text-[#B5A4FF]'}`}
                  >
                    {message}
                  </motion.p>
                )}
              </AnimatePresence>
              <p className="mt-4 text-xs text-white/35">New launches, restocks and the occasional honest “skip this one”. Unsubscribe any time.</p>
            </form>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-[1.4fr_1fr_1fr_1fr] gap-10 py-16">
          <div className="col-span-2 md:col-span-4 lg:col-span-1 space-y-3 text-sm text-white/60">
            <p className="flex items-start gap-3">
              <MapPin className="w-4 h-4 mt-0.5 text-[#B5A4FF] flex-shrink-0" /> NEXORA HQ, Koramangala, Bangalore 560034
            </p>
            <p className="flex items-center gap-3">
              <Phone className="w-4 h-4 text-[#B5A4FF]" /> +91 1800-NEXORA
            </p>
            <a href="mailto:support@nexora.com" className="flex items-center gap-3 hover:text-white transition-colors">
              <Mail className="w-4 h-4 text-[#B5A4FF]" /> support@nexora.com
            </a>
            <div className="flex gap-2 pt-4">
              {SOCIALS.map(({ icon: Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-10 h-10 rounded-full border border-white/15 flex items-center justify-center text-white/70 hover:bg-white hover:text-[#0A0A0F] hover:border-white transition-all duration-300"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>
          <Column title="Shop" links={CATEGORIES.map((c) => ({ label: c.name, to: `/products?category=${c.slug}` }))} />
          <Column
            title="Account"
            links={[
              { label: 'Profile', to: '/profile' },
              { label: 'Orders', to: '/orders' },
              { label: 'Wishlist', to: '/wishlist' },
              { label: 'Cart', to: '/cart' },
              { label: 'Sign in', to: '/login' },
              { label: 'Create account', to: '/register' },
            ]}
          />
          <Column
            title="Company"
            links={[
              { label: 'About', to: '/about' },
              { label: 'Contact', to: '/contact' },
              { label: 'FAQ', to: '/faq' },
              { label: 'Offers', to: '/offers' },
            ]}
          />
        </div>
      </div>

      <div className="relative z-[2] overflow-hidden" aria-hidden="true">
        <motion.p
          style={{ y }}
          className="display text-[25vw] leading-[0.78] text-center tracking-[-0.06em] bg-gradient-to-b from-white/90 to-white/5 bg-clip-text text-transparent select-none"
        >
          nexora
        </motion.p>
      </div>

      <div className="relative z-[2] border-t border-white/10">
        <div className="container mx-auto px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="mono-label text-white/35">© {new Date().getFullYear()} Nexora Technologies Pvt. Ltd.</p>
          <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="group flex items-center gap-3 mono-label text-white/50 hover:text-white transition-colors">
            Back to top
            <span className="w-8 h-8 rounded-full border border-white/20 flex items-center justify-center group-hover:-translate-y-1 transition-transform">
              <ArrowUp className="w-3.5 h-3.5" />
            </span>
          </button>
        </div>
      </div>
    </footer>
  )
}
