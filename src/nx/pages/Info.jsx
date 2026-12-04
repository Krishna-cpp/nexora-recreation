// Ports from texts/publicapp.txt 8009–8410: About (sr), Contact (ar), FAQ (nr), Offers (ir), NotFound (lr)
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Award, Check, CheckCircle2, ChevronDown, Compass, Copy, HeartHandshake, Mail, MapPin, Phone, Send, ShieldCheck, Tag, Zap } from 'lucide-react'
import { http } from '../../lib/api'

export function About() {
  const cards = [
    { icon: Award, title: 'Uncompromising Quality', body: 'Every product showcased on NEXORA undergoes strict hardware verification to guarantee official origin, sealed warranty, and pristine build standards.' },
    { icon: Zap, title: 'Leading Edge Innovation', body: 'From M4 Silicon MacBooks to Snapdragon 8 Elite flagships, we bring breakthrough electronics into customer hands immediately upon launch.' },
    { icon: ShieldCheck, title: 'Genuine Peace of Mind', body: 'Direct brand partner agreements ensure comprehensive manufacturer guarantees, prompt warranty honoring, and dedicated priority support.' },
    { icon: HeartHandshake, title: 'Customer First', body: 'Complimentary express air transit on select orders, hassle-free 7-day returns, and 24/7 technical advisory.' },
  ]
  return (
    <div className="container mx-auto px-4 py-16 max-w-4xl space-y-12">
      <div className="text-center space-y-3">
        <span className="text-xs font-bold text-[#7557F6] uppercase tracking-widest">About Us</span>
        <h1 className="text-4xl font-black text-[#1A1A22]">Technology, Refined.</h1>
        <p className="text-[#777783] text-base max-w-xl mx-auto leading-relaxed">
          NEXORA was established with a singular mission: to curate the world’s most advanced consumer technology with an uncompromising standard of elegance, performance, and authenticity.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {cards.map(({ icon: Icon, title, body }) => (
          <div key={title} className="bg-white p-6 rounded-3xl border border-[#E8E8EE] space-y-3 shadow-sm">
            <div className="w-10 h-10 rounded-2xl bg-[#7557F6]/10 text-[#7557F6] flex items-center justify-center">
              <Icon className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-lg text-[#1A1A22]">{title}</h3>
            <p className="text-xs text-[#777783] leading-relaxed">{body}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

export function Contact() {
  const [sent, setSent] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const submit = (e) => {
    e.preventDefault()
    setSent(true)
    setForm({ name: '', email: '', subject: '', message: '' })
  }
  const info = [
    { icon: Phone, label: 'Call Us', value: '+91 1800-NEXORA', cls: 'text-sm' },
    { icon: Mail, label: 'Email Us', value: 'support@nexora.com', cls: 'text-sm' },
    { icon: MapPin, label: 'Headquarters', value: 'Koramangala 4th Block, Bangalore 560034', cls: 'text-xs' },
  ]
  return (
    <div className="container mx-auto px-4 py-16 max-w-4xl space-y-12">
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-black text-[#1A1A22]">Contact NEXORA</h1>
        <p className="text-sm text-[#777783] max-w-md mx-auto">Need assistance with an order, device specifications, or corporate bulk inquiries? Our specialists are available 24/7.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="space-y-4">
          {info.map(({ icon: Icon, label, value, cls }) => (
            <div key={label} className="bg-white p-5 rounded-2xl border border-[#E8E8EE] flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-[#7557F6]/10 text-[#7557F6] flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-[#777783]">{label}</p>
                <p className={`${cls} font-bold text-[#1A1A22]`}>{value}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="md:col-span-2 bg-white p-8 rounded-3xl border border-[#E8E8EE] shadow-sm">
          {sent ? (
            <div className="text-center py-10 space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
              <h3 className="text-lg font-bold text-[#1A1A22]">Message Dispatched</h3>
              <p className="text-xs text-[#777783]">A dedicated client advocate will respond to your email within 2 hours.</p>
              <button onClick={() => setSent(false)} className="btn-secondary text-xs">
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-[#777783] block mb-1">Your Name</label>
                  <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className="input-field" />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#777783] block mb-1">Email Address</label>
                  <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required className="input-field" />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-[#777783] block mb-1">Subject</label>
                <input type="text" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required className="input-field" />
              </div>
              <div>
                <label className="text-xs font-bold text-[#777783] block mb-1">Message</label>
                <textarea rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required className="input-field" />
              </div>
              <button type="submit" className="btn-primary flex items-center gap-2">
                <Send className="w-4 h-4" /> Send Message
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

const FAQS = [
  { q: 'Are all products sold on NEXORA genuine?', a: 'Yes, 100%. All devices on NEXORA are sourced directly from brand authorized distributors and come with official manufacturer warranty documents and valid serial numbers.' },
  { q: 'What is your replacement and return policy?', a: 'We offer a 7-day hassle-free replacement guarantee for any defective hardware or transit damages. Simply submit a request from your orders tracking page.' },
  { q: 'How long does shipping take?', a: 'Standard shipping takes 3-5 business days across major metro cities. Express Priority Air delivery ensures next-day arrival for orders confirmed before 2:00 PM.' },
  { q: 'Which payment options are supported?', a: 'We support simulated Instant UPI, RuPay/Visa/MasterCard credit & debit cards, as well as Cash on Delivery for eligible postcodes.' },
  { q: 'Can I cancel my order after placement?', a: "Orders can be cancelled before they enter the 'Shipped' state directly from your My Orders panel or by contacting our 24/7 support line." },
]

export function Faq() {
  const [open, setOpen] = useState(0)
  return (
    <div className="container mx-auto px-4 py-16 max-w-3xl space-y-8">
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-black text-[#1A1A22]">Frequently Asked Questions</h1>
        <p className="text-sm text-[#777783]">Find answers to common questions about shopping, warranties, and logistics.</p>
      </div>
      <div className="space-y-3">
        {FAQS.map((f, i) => (
          <div key={i} className="bg-white border border-[#E8E8EE] rounded-2xl overflow-hidden transition-shadow shadow-sm">
            <button onClick={() => setOpen(open === i ? null : i)} className="w-full p-5 text-left font-bold text-sm text-[#1A1A22] flex justify-between items-center gap-4 hover:bg-[#F7F7F9]">
              <span>{f.q}</span>
              <ChevronDown className={`w-4 h-4 text-[#7557F6] transition-transform ${open === i ? 'rotate-180' : ''}`} />
            </button>
            {open === i && <div className="p-5 pt-0 text-xs text-[#777783] leading-relaxed border-t border-gray-100 mt-2">{f.a}</div>}
          </div>
        ))}
      </div>
    </div>
  )
}

export function Offers() {
  const [promos, setPromos] = useState([])
  const [copied, setCopied] = useState(null)
  useEffect(() => {
    http
      .get('/promotions')
      .then((r) => setPromos(r.data?.promotions || []))
      .catch(console.error)
  }, [])
  const copy = async (code) => {
    try {
      await navigator.clipboard.writeText(code)
    } catch {
      return
    }
    setCopied(code)
    setTimeout(() => setCopied(null), 2000)
  }
  return (
    <div className="container mx-auto px-4 py-16 max-w-4xl space-y-8">
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-black text-[#1A1A22]">Deals &amp; Promotions</h1>
        <p className="text-sm text-[#777783]">Unlock promotional codes and store discounts on premium electronics.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {promos.map((p) => (
          <div key={p._id} className="bg-white rounded-3xl border border-[#E8E8EE] p-6 flex flex-col justify-between shadow-sm relative overflow-hidden">
            <div className="space-y-2">
              <span className="px-2.5 py-1 bg-[#7557F6]/10 text-[#7557F6] text-xs font-bold rounded-lg inline-flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5" /> Special Offer
              </span>
              <h3 className="text-xl font-black text-[#1A1A22]">{p.title}</h3>
              <p className="text-xs text-[#777783] leading-relaxed">{p.description}</p>
              {p.minOrderAmount > 0 && <p className="text-[11px] text-gray-500">Minimum Order: ₹{p.minOrderAmount.toLocaleString('en-IN')}</p>}
            </div>
            <div className="mt-6 pt-4 border-t border-[#E8E8EE] flex items-center justify-between">
              <div className="font-mono font-bold text-sm bg-[#F7F7F9] px-3 py-1.5 rounded-xl border border-[#E8E8EE] text-[#1A1A22]">{p.code}</div>
              <button onClick={() => copy(p.code)} className="flex items-center gap-1.5 px-3 py-1.5 bg-[#7557F6] text-white rounded-xl text-xs font-bold hover:bg-[#6344e8] transition-colors">
                {copied === p.code ? (
                  <>
                    <Check className="w-3.5 h-3.5" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" /> Copy Code
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function NotFound() {
  return (
    <div className="container mx-auto px-4 py-24 text-center max-w-lg">
      <div className="w-20 h-20 bg-[#7557F6]/10 text-[#7557F6] rounded-full flex items-center justify-center mx-auto mb-6">
        <Compass className="w-10 h-10 animate-spin-slow" />
      </div>
      <h1 className="text-6xl font-black text-[#1A1A22] mb-3">404</h1>
      <h2 className="text-xl font-bold text-[#1A1A22] mb-2">Page Not Found</h2>
      <p className="text-sm text-[#777783] mb-8 leading-relaxed">The destination you are attempting to reach does not exist, has moved, or is temporarily unavailable.</p>
      <Link to="/" className="btn-primary inline-flex items-center gap-2">
        Return to Homepage <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  )
}
