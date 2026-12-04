// Ports from texts/publicapp.txt 5598–7102:
// PcBuilder (Ha), useQuote (zt), QuoteLines (qt), HoldTimer (Wt/Ua), Cart (Xa), Checkout (Ya),
// OrderActions (Ka), OrderDetail (Qa)
import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle,
  Clock,
  Cpu,
  CreditCard,
  FileText,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Smartphone,
  Tag,
  Trash2,
  Truck,
  User,
  X,
  XCircle,
  Zap,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { cartApi } from '../../lib/api'
import { builderApi, ordersApi, pricingApi } from '../../lib/services'
import { errorMessage, inr, onImgError } from '../shared'

const Viewer3D = lazy(() => import('../Viewer3D'))

/** $e — inputs that mask their value without type=password (reference helper) */
export const maskedInput = (masked) => ({
  type: 'text',
  autoComplete: 'off',
  autoCorrect: 'off',
  autoCapitalize: 'off',
  spellCheck: false,
  'data-lpignore': 'true',
  'data-1p-ignore': 'true',
  'data-form-type': 'other',
  style: { WebkitTextSecurity: masked ? 'disc' : 'none' },
})

/* ─────────────────────────────────────────────────────────── PC builder ── */
const SLOT_NAMES = { cpu: 'Processor', motherboard: 'Motherboard', ram: 'Memory', gpu: 'Graphics card', cooler: 'Cooler', psu: 'Power supply', case: 'Case', storage: 'Storage' }
const BUILD_KEY = 'nexora_pc_build'

export function PcBuilder() {
  const { refreshCart } = useApp()
  const [parts, setParts] = useState([])
  const [slots, setSlots] = useState([])
  const [slot, setSlot] = useState('cpu')
  const [build, setBuild] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem(BUILD_KEY) || '{}') || {}
    } catch {
      return {}
    }
  })
  const [check, setCheck] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [notice, setNotice] = useState(null)
  const [adding, setAdding] = useState(false)

  useEffect(() => {
    builderApi
      .parts()
      .then((r) => {
        setParts(r.parts)
        setSlots(r.slots)
      })
      .catch((e) => setLoadError(errorMessage(e, 'Could not load the parts.')))
  }, [])

  useEffect(() => {
    sessionStorage.setItem(BUILD_KEY, JSON.stringify(build))
    let cancelled = false
    setNotice(null)
    setCheck(null)
    builderApi
      .check(build)
      .then((r) => !cancelled && setCheck(r))
      .catch((e) => !cancelled && setNotice({ ok: false, text: errorMessage(e, 'Could not check this build.') }))
    return () => {
      cancelled = true
    }
  }, [build])

  const problemSlots = useMemo(() => new Set(check?.problems.flatMap((p) => p.slots) || []), [check])
  const nameOf = (id) => parts.find((p) => p.id === id)?.name

  const addPc = async () => {
    setAdding(true)
    setNotice(null)
    try {
      await cartApi.addBuild(build)
      await refreshCart()
      setNotice({ ok: true, text: 'Your PC is in the cart.' })
    } catch (e) {
      setNotice({ ok: false, text: errorMessage(e, 'Could not add this PC.') })
    } finally {
      setAdding(false)
    }
  }

  if (loadError) return <div className="container mx-auto px-4 py-20 text-center text-red-600">{loadError}</div>

  return (
    <div className="container mx-auto px-4 py-10 md:py-14">
      <p className="editorial-kicker mb-3">Custom PC</p>
      <h1 className="catalogue-heading text-4xl md:text-5xl font-bold text-[#1A1A22] mb-8">Build your PC</h1>
      <div className="grid grid-cols-1 lg:grid-cols-[200px_1fr_360px] gap-6 items-start">
        <nav className="grid grid-cols-2 lg:grid-cols-1 gap-2" aria-label="PC parts">
          {slots.map((s) => (
            <button
              key={s}
              onClick={() => setSlot(s)}
              aria-pressed={slot === s}
              className={`text-left px-4 py-3 rounded-2xl border transition-colors ${slot === s ? 'border-[#7557F6] bg-[#7557F6]/5' : 'border-[#E8E8EE] bg-white'} ${problemSlots.has(s) ? '!border-red-400' : ''}`}
            >
              <span className="flex items-center justify-between text-xs font-bold text-[#1A1A22]">
                {SLOT_NAMES[s] || s}
                {problemSlots.has(s) ? <AlertTriangle className="w-3.5 h-3.5 text-red-500" /> : build[s] ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : null}
              </span>
              <span className="block text-[11px] text-[#777783] truncate">{nameOf(build[s]) || 'Not chosen'}</span>
            </button>
          ))}
        </nav>
        <div className="grid sm:grid-cols-2 gap-3">
          {parts
            .filter((p) => p.slot === slot)
            .map((p) => {
              const selected = build[slot] === p.id
              return (
                <button
                  key={p.id}
                  disabled={p.available === 0 && !selected}
                  aria-pressed={selected}
                  onClick={() => setBuild((b) => ({ ...b, [slot]: selected ? undefined : p.id }))}
                  className={`text-left p-5 rounded-2xl border-2 bg-white transition-colors disabled:opacity-50 ${selected ? 'border-[#7557F6]' : 'border-[#E8E8EE] hover:border-gray-400'}`}
                >
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#7557F6]">{p.brand}</span>
                  <span className="block font-bold text-[#1A1A22] mt-1">{p.name}</span>
                  <span className="flex flex-wrap gap-1.5 mt-2">
                    {p.specs.map((s) => (
                      <span key={s} className="text-[11px] px-2 py-0.5 rounded-md bg-[#F7F7F9] border border-[#E8E8EE] text-[#777783]">
                        {s}
                      </span>
                    ))}
                  </span>
                  <span className="flex items-center justify-between mt-4">
                    <span className="font-black text-[#1A1A22]">{inr(p.price)}</span>
                    <span className={`text-[11px] font-semibold ${p.available ? 'text-emerald-600' : 'text-red-600'}`}>{p.available ? `${p.available} left` : 'Sold out'}</span>
                  </span>
                </button>
              )
            })}
        </div>
        <aside className="bg-white rounded-3xl border border-[#E8E8EE] shadow-sm overflow-hidden lg:sticky lg:top-24">
          <Suspense fallback={<div className="h-[380px] bg-[#F2F2F5]" />}>
            <Viewer3D build={build} className="h-[420px] bg-[#F2F2F5]" />
          </Suspense>
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-1.5 text-[#777783]">
                <Zap className="w-4 h-4 text-[#F6A855]" /> Power use
              </span>
              <span className="font-bold text-[#1A1A22] tabular-nums" data-testid="power">
                {check ? `${check.power} W` : '…'}
              </span>
            </div>
            <div className="text-sm space-y-2 border-t border-[#E8E8EE] pt-4">
              <div className="flex justify-between text-[#777783]">
                <span>Parts</span>
                <span>{check ? inr(check.partsPrice) : '…'}</span>
              </div>
              {check && check.adjustment !== 0 && (
                <div className={`flex justify-between font-semibold ${check.adjustment < 0 ? 'text-green-600' : 'text-amber-600'}`}>
                  <span>Build adjustment</span>
                  <span>
                    {check.adjustment < 0 ? '-' : '+'}
                    {inr(Math.abs(check.adjustment))}
                  </span>
                </div>
              )}
              <div className="flex justify-between font-black text-[#1A1A22]">
                <span>Price</span>
                <span className="text-xl text-[#7557F6]">{check ? inr(check.price) : '…'}</span>
              </div>
            </div>
            <div aria-live="polite" className="space-y-2">
              {check?.problems.map((p) => (
                <p key={p.message} className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {p.message}
                </p>
              ))}
              {check?.notes.map((n) => (
                <p key={n} className="text-xs font-medium text-[#7557F6] bg-[#7557F6]/5 rounded-lg px-3 py-2">
                  {n}
                </p>
              ))}
              {check && !check.complete && !check.problems.length && <p className="text-xs text-[#777783]">Choose a part for every slot.</p>}
              {check?.ok && <p className="text-xs font-semibold text-emerald-600">All parts work together.</p>}
            </div>
            <button
              onClick={addPc}
              disabled={!check?.ok || adding}
              className="w-full py-4 rounded-full bg-[#15151B] hover:bg-[#7557F6] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-40"
            >
              <ShoppingCart className="w-4 h-4" /> {adding ? 'Adding...' : 'Add PC to Cart'}
            </button>
            {notice && (
              <p role="status" className={`text-sm font-medium ${notice.ok ? 'text-emerald-600' : 'text-red-600'}`}>
                {notice.text}{' '}
                {notice.ok && (
                  <Link to="/cart" className="underline">
                    View cart
                  </Link>
                )}
              </p>
            )}
            <button onClick={() => setBuild({})} className="text-xs text-[#777783] hover:underline">
              Start again
            </button>
          </div>
        </aside>
      </div>
    </div>
  )
}

/* ────────────────────────────────────────────────────── quote helpers ── */
const COUPONS_KEY = 'nexora_coupons'
const readCoupons = () => {
  try {
    const v = JSON.parse(sessionStorage.getItem(COUPONS_KEY) || '[]')
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}
const writeCoupons = (v) => sessionStorage.setItem(COUPONS_KEY, JSON.stringify(v))

function useQuote(items, deliveryMethod = 'standard') {
  const [coupons, setCouponsState] = useState(readCoupons)
  const [quote, setQuote] = useState(null)
  const [error, setError] = useState('')
  const [couponError, setCouponError] = useState('')
  const setCoupons = useCallback((v) => {
    writeCoupons(v)
    setCouponsState(v)
  }, [])
  const key = JSON.stringify(items.map((i) => [i.product._id, i.color, i.variant, i.build, i.quantity]))
  useEffect(() => {
    if (!items.length) {
      setQuote(null)
      return
    }
    let cancelled = false
    pricingApi
      .quote(items, coupons, deliveryMethod)
      .then((q) => {
        if (cancelled) return
        setQuote(q)
        setError('')
        if (q.couponErrors.length) {
          setCouponError(`${q.couponErrors[0].code}: ${q.couponErrors[0].message}`)
          setCoupons(q.coupons.map((c) => c.code))
        }
      })
      .catch((e) => {
        if (cancelled) return
        setQuote(null)
        setError(errorMessage(e, 'Could not work out the price.'))
      })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, coupons, deliveryMethod])
  return { quote, error, coupons, setCoupons, couponError, setCouponError }
}

function QuoteLines({ quote }) {
  const row = (label, value, saving = false) => (
    <div key={label} className={`flex justify-between ${saving ? 'text-green-600 font-semibold' : 'text-[#777783]'}`}>
      <span>{label}</span>
      <span className={saving ? '' : 'font-semibold text-[#1A1A22]'}>{value}</span>
    </div>
  )
  return (
    <div className="space-y-3 text-sm">
      {row('Subtotal', inr(quote.subtotal))}
      {quote.quantityDiscount > 0 && row('Quantity saving', `-${inr(quote.quantityDiscount)}`, true)}
      {quote.bundleDiscount > 0 && row('Bundle saving', `-${inr(quote.bundleDiscount)}`, true)}
      {quote.coupons.map((c) => row(`Coupon ${c.code}`, `-${inr(c.discount)}`, true))}
      {row('Shipping', quote.shipping === 0 ? 'Free' : inr(quote.shipping))}
      {row('Tax (GST 18%)', inr(quote.tax))}
      <div className="flex justify-between text-base font-black text-[#1A1A22] border-t border-[#E8E8EE] pt-3">
        <span>Total Payable</span>
        <span className="text-xl text-[#7557F6]">{inr(quote.total)}</span>
      </div>
    </div>
  )
}

function useSecondsLeft(until) {
  const calc = () => Math.max(0, Math.ceil(((until || 0) - Date.now()) / 1000))
  const [s, setS] = useState(calc)
  useEffect(() => {
    setS(calc())
    const t = setInterval(() => setS(calc()), 500)
    return () => clearInterval(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [until])
  return s
}

function HoldTimer({ until, onRenew, busy }) {
  const s = useSecondsLeft(until)
  return s > 0 ? (
    <span className={`inline-flex items-center gap-1 text-xs font-semibold tabular-nums ${s <= 60 ? 'text-amber-600' : 'text-emerald-600'}`}>
      <Clock className="w-3 h-3" /> Held for {Math.floor(s / 60)}:{String(s % 60).padStart(2, '0')}
    </span>
  ) : (
    <span className="inline-flex items-center gap-2 text-xs font-semibold text-red-600">
      Hold ended
      <button type="button" onClick={onRenew} disabled={busy} className="underline disabled:opacity-50">
        Hold again
      </button>
    </span>
  )
}

/* ──────────────────────────────────────────────────────────────── Cart ── */
export function Cart() {
  const { cart, refreshCart } = useApp()
  const navigate = useNavigate()
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(null)
  const items = cart?.items || []
  const { quote, error, coupons, setCoupons, couponError, setCouponError } = useQuote(items)
  const [actionError, setActionError] = useState('')

  const update = async (id, qty) => {
    setBusy(id)
    setActionError('')
    try {
      await cartApi.updateCart(id, qty)
      await refreshCart()
    } catch (e) {
      setActionError(errorMessage(e, 'Could not update the cart.'))
    } finally {
      setBusy(null)
    }
  }
  const remove = async (id) => {
    setActionError('')
    try {
      await cartApi.removeFromCart(id)
      await refreshCart()
    } catch (e) {
      setActionError(errorMessage(e, 'Could not remove the item.'))
    }
  }
  const applyCode = (e) => {
    e.preventDefault()
    const c = code.trim().toUpperCase()
    if (!c) return
    setCouponError('')
    setCoupons([...coupons, c])
    setCode('')
  }

  if (items.length === 0)
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 bg-[#7557F6]/10 text-[#7557F6] rounded-full flex items-center justify-center mx-auto mb-6">
          <ShoppingBag className="w-10 h-10" />
        </div>
        <h2 className="text-3xl font-black text-[#1A1A22] mb-3">Your Cart is Empty</h2>
        <p className="text-[#777783] max-w-md mx-auto mb-8">Explore our wide range of premium electronics and find the gear that powers your world.</p>
        <Link to="/products" className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#7557F6] hover:bg-[#6344e8] text-white font-bold rounded-2xl shadow-lg shadow-[#7557F6]/30 transition-all">
          Explore Catalogue <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    )

  return (
    <div className="container mx-auto px-4 py-10">
      <h1 className="text-3xl font-black text-[#1A1A22] mb-8">Shopping Cart ({items.length} items)</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
        <div className="lg:col-span-2 space-y-4">
          {actionError && (
            <p role="alert" className="px-4 py-3 rounded-lg bg-rose-50 border border-rose-200 text-sm font-medium text-rose-700">
              {actionError}
            </p>
          )}
          {items.map((it) => {
            const p = it.product
            const img = p?.images?.[0]
            const name = p?.name || 'Electronics Product'
            const href = it.build ? '/pc-builder' : `/products/${p?.slug}`
            return (
              <div key={it._id} className="bg-white rounded-2xl border border-[#E8E8EE] p-5 flex flex-col sm:flex-row items-center gap-5 shadow-sm">
                <Link to={href} className="w-24 h-24 rounded-xl bg-[#F7F7F9] overflow-hidden flex-shrink-0 flex items-center justify-center">
                  {it.build ? <Cpu className="w-9 h-9 text-[#7557F6]" /> : <img onError={onImgError} src={img} alt={name} className="w-full h-full object-cover" />}
                </Link>
                <div className="flex-1 min-w-0 text-center sm:text-left">
                  <Link to={href} className="font-bold text-[#1A1A22] hover:text-[#7557F6] text-base truncate block">
                    {name}
                  </Link>
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mt-1">
                    {it.color && <span className="text-xs text-[#777783] bg-[#F7F7F9] px-2 py-0.5 rounded-md border border-[#E8E8EE]">Color: {it.color}</span>}
                    {it.variant && (
                      <span className="text-xs text-[#777783] bg-[#F7F7F9] px-2 py-0.5 rounded-md border border-[#E8E8EE]">
                        {it.build ? '' : 'Variant: '}
                        {it.variant}
                      </span>
                    )}
                  </div>
                  <div className="text-lg font-black text-[#1A1A22] mt-3">₹{it.price.toLocaleString('en-IN')}</div>
                  <HoldTimer until={it.holdUntil} busy={busy === it._id} onRenew={() => update(it._id, it.quantity)} />
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center border border-[#E8E8EE] rounded-xl overflow-hidden bg-[#F7F7F9]">
                    <button onClick={() => update(it._id, it.quantity - 1)} disabled={busy === it._id} className="p-2 text-gray-600 hover:bg-gray-200">
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-3 text-sm font-bold text-[#1A1A22]">{it.quantity}</span>
                    <button onClick={() => update(it._id, it.quantity + 1)} disabled={busy === it._id} className="p-2 text-gray-600 hover:bg-gray-200">
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <button onClick={() => remove(it._id)} className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition-colors" title="Remove item">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
        <div className="bg-white rounded-3xl border border-[#E8E8EE] p-6 lg:p-8 space-y-6 shadow-sm sticky top-24">
          <h2 className="text-xl font-black text-[#1A1A22] pb-4 border-b border-[#E8E8EE]">Order Summary</h2>
          <form onSubmit={applyCode} className="space-y-2">
            <label className="text-xs font-bold text-[#777783] uppercase tracking-wider block">Promo Code</label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="e.g. NEXORA10"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                className="flex-1 px-3 py-2 bg-[#F7F7F9] border border-[#E8E8EE] rounded-xl text-xs uppercase font-medium focus:ring-2 focus:ring-[#7557F6] focus:outline-none"
              />
              <button type="submit" className="px-4 py-2 bg-[#15151B] text-white text-xs font-bold rounded-xl hover:bg-black transition-colors">
                Apply
              </button>
            </div>
            {quote?.coupons.map((c) => (
              <p key={c.code} className="text-xs text-green-600 font-semibold flex items-center gap-1">
                <Tag className="w-3 h-3" /> {c.code}: ₹{c.discount.toLocaleString('en-IN')} off
                <button type="button" aria-label={`Remove ${c.code}`} onClick={() => setCoupons(coupons.filter((x) => x !== c.code))} className="ml-auto p-1 text-[#777783] hover:text-red-600">
                  <X className="w-3 h-3" />
                </button>
              </p>
            ))}
            {couponError && <p className="text-xs text-red-600">{couponError}</p>}
          </form>
          <div className="border-t border-[#E8E8EE] pt-4">{quote ? <QuoteLines quote={quote} /> : <p className={`text-sm ${error ? 'text-red-600' : 'text-[#777783]'}`}>{error || 'Working out the price...'}</p>}</div>
          <button
            onClick={() => navigate('/checkout')}
            className="w-full py-4 rounded-2xl bg-[#7557F6] hover:bg-[#6344e8] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#7557F6]/30 transition-all"
          >
            Proceed to Checkout <ArrowRight className="w-4 h-4" />
          </button>
          <div className="flex items-center justify-center gap-2 text-xs text-[#777783] pt-2">
            <ShieldCheck className="w-4 h-4 text-[#7557F6]" />
            <span>256-bit Secure Simulated Checkout</span>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ──────────────────────────────────────────────────────────── Checkout ── */
function Field({ label, className = '', children }) {
  return (
    <div className={className}>
      <label className="text-xs font-bold text-[#777783] block mb-1">{label}</label>
      {children}
    </div>
  )
}

export function Checkout() {
  const { cart, user, refreshCart } = useApp()
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [placing, setPlacing] = useState(false)
  const [err, setErr] = useState(null)
  const [contact, setContact] = useState({ name: user?.name || '', email: user?.email || '', phone: user?.phone || '9876543210' })
  const [address, setAddress] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '9876543210',
    addressLine1: '42, Cyber Park Avenue',
    addressLine2: 'Tech Zone Phase 2',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560100',
    country: 'India',
  })
  const [delivery, setDelivery] = useState('standard')
  const [payment, setPayment] = useState('upi')
  const [vpa, setVpa] = useState('nexora.customer@okhdfcbank')
  const [card, setCard] = useState({ number: '4111 2222 3333 4444', name: user?.name || 'Authorized Buyer', expiry: '12/28', cvv: '888' })
  const items = cart?.items || []
  const { quote, error, coupons } = useQuote(items, delivery)
  const standardPrice = quote && delivery === 'standard' ? (quote.shipping === 0 ? 'FREE' : `₹${quote.shipping}`) : ''
  const soonest = items.reduce((a, b) => ((b.holdUntil || 0) < (a.holdUntil || 0) ? b : a), items[0])

  const next = (n) => {
    const bad =
      n === 1
        ? !contact.name.trim() || !/^\S+@\S+\.\S+$/.test(contact.email.trim()) || !/^[+\d][\d\s-]{8,}$/.test(contact.phone.trim())
        : !address.addressLine1.trim() || !address.city.trim() || !address.state.trim() || !/^\d{6}$/.test(address.pincode.trim())
    if (bad) {
      setErr(n === 1 ? 'Enter your name, a valid email and phone number.' : 'Complete the address, with a 6-digit PIN code.')
      return
    }
    setErr(null)
    setStep(n + 1)
  }

  const place = async () => {
    if (payment === 'upi' && !/^\S+@\S+$/.test(vpa.trim())) {
      setErr('Enter a valid UPI ID.')
      return
    }
    if (payment === 'card' && (card.number.replace(/\D/g, '').length < 12 || !/^\d{2}\/\d{2}$/.test(card.expiry.trim()) || !/^\d{3,4}$/.test(card.cvv))) {
      setErr('Enter valid card details.')
      return
    }
    setPlacing(true)
    setErr(null)
    try {
      const res = await ordersApi.createOrder({
        items: items.map((i) => ({ product: i.product._id, quantity: i.quantity, color: i.color, variant: i.variant, build: i.build })),
        shippingAddress: { ...address, fullName: contact.name.trim(), phone: contact.phone.trim() },
        paymentMethod: payment,
        deliveryMethod: delivery,
        coupons: quote?.coupons.map((c) => c.code) || coupons,
      })
      if (res.success && res.order) {
        writeCoupons([])
        await cartApi.clearCart().catch(() => {})
        await refreshCart()
        navigate(`/orders/${res.order.orderId}`)
      }
    } catch (e) {
      console.error('Order creation failed', e)
      setErr(errorMessage(e, 'Could not complete order. Please try again.'))
    } finally {
      setPlacing(false)
    }
  }

  if (items.length === 0)
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-[#1A1A22] mb-4">No items to checkout</h2>
        <button onClick={() => navigate('/products')} className="btn-primary">
          Browse Catalogue
        </button>
      </div>
    )

  const deliveryOption = (id, title, sub, price) => (
    <label
      onClick={() => setDelivery(id)}
      className={`flex items-center justify-between p-4 rounded-2xl border-2 cursor-pointer transition-all ${delivery === id ? 'border-[#7557F6] bg-[#7557F6]/5' : 'border-[#E8E8EE] hover:bg-[#F7F7F9]'}`}
    >
      <div className="flex items-center gap-4">
        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${delivery === id ? 'border-[#7557F6] bg-[#7557F6]' : 'border-gray-400'}`}>
          {delivery === id && <div className="w-2 h-2 rounded-full bg-white" />}
        </div>
        <div>
          <p className="font-bold text-sm text-[#1A1A22]">{title}</p>
          <p className="text-xs text-[#777783]">{sub}</p>
        </div>
      </div>
      <span className="font-bold text-sm text-[#1A1A22]">{price}</span>
    </label>
  )

  return (
    <div className="container mx-auto px-4 py-10 max-w-4xl">
      <div className="flex justify-end mb-4">
        <HoldTimer until={soonest?.holdUntil} onRenew={() => navigate('/cart')} />
      </div>
      <div className="flex items-center justify-between mb-10 relative">
        <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-0.5 bg-[#E8E8EE] -z-0" />
        {[1, 2, 3, 4].map((n) => {
          const done = step > n
          const current = step === n
          const labels = ['Contact', 'Shipping', 'Delivery', 'Payment']
          return (
            <div key={n} className="relative z-10 flex flex-col items-center bg-[#F7F7F9] px-2">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all ${
                  done ? 'bg-emerald-500 text-white' : current ? 'bg-[#7557F6] text-white ring-4 ring-[#7557F6]/20' : 'bg-white border border-[#E8E8EE] text-[#777783]'
                }`}
              >
                {done ? <Check className="w-5 h-5" /> : n}
              </div>
              <span className={`text-xs mt-2 font-semibold ${current ? 'text-[#7557F6]' : 'text-[#777783]'}`}>{labels[n - 1]}</span>
            </div>
          )
        })}
      </div>
      <div className="bg-white rounded-3xl border border-[#E8E8EE] p-8 shadow-sm">
        {err && (
          <p role="alert" className="mt-4 px-4 py-3 rounded-lg bg-rose-50 border border-rose-200 text-sm font-medium text-rose-700">
            {err}
          </p>
        )}
        {step === 1 && (
          <div className="space-y-6">
            <h2 className="text-xl font-black text-[#1A1A22] flex items-center gap-2">
              <User className="w-5 h-5 text-[#7557F6]" /> Customer Details
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Full Name">
                <input type="text" value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} className="input-field" required />
              </Field>
              <Field label="Email Address">
                <input type="email" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} className="input-field" required />
              </Field>
              <Field label="Phone Number" className="md:col-span-2">
                <input type="tel" value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} className="input-field" required />
              </Field>
            </div>
            <div className="flex justify-end pt-4">
              <button onClick={() => next(1)} className="btn-primary flex items-center gap-2">
                Next: Shipping Address <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
        {step === 2 && (
          <div className="space-y-6">
            <h2 className="text-xl font-black text-[#1A1A22] flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#7557F6]" /> Shipping Address
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Street Address Line 1" className="md:col-span-2">
                <input type="text" value={address.addressLine1} onChange={(e) => setAddress({ ...address, addressLine1: e.target.value })} className="input-field" required />
              </Field>
              <Field label="Apartment, Suite, Unit (Optional)" className="md:col-span-2">
                <input type="text" value={address.addressLine2} onChange={(e) => setAddress({ ...address, addressLine2: e.target.value })} className="input-field" />
              </Field>
              <Field label="City">
                <input type="text" value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} className="input-field" required />
              </Field>
              <Field label="State">
                <input type="text" value={address.state} onChange={(e) => setAddress({ ...address, state: e.target.value })} className="input-field" required />
              </Field>
              <Field label="PIN Code">
                <input type="text" value={address.pincode} onChange={(e) => setAddress({ ...address, pincode: e.target.value })} className="input-field" required />
              </Field>
              <Field label="Country">
                <input type="text" value={address.country} disabled className="input-field bg-gray-100" />
              </Field>
            </div>
            <div className="flex justify-between pt-4">
              <button onClick={() => setStep(1)} className="btn-secondary flex items-center gap-2">
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <button onClick={() => next(2)} className="btn-primary flex items-center gap-2">
                Next: Delivery Method <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
        {step === 3 && (
          <div className="space-y-6">
            <h2 className="text-xl font-black text-[#1A1A22] flex items-center gap-2">
              <Truck className="w-5 h-5 text-[#7557F6]" /> Choose Delivery Speed
            </h2>
            <div className="space-y-3">
              {deliveryOption('standard', 'Standard Delivery (3-5 Business Days)', 'Free on orders above ₹5000', standardPrice)}
              {deliveryOption('express', 'Express Priority Air (Next Day)', 'Priority dispatch via BlueDart Air', '₹299')}
            </div>
            <div className="flex justify-between pt-4">
              <button onClick={() => setStep(2)} className="btn-secondary flex items-center gap-2">
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <button onClick={() => setStep(4)} className="btn-primary flex items-center gap-2">
                Next: Payment <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
        {step === 4 && (
          <div className="space-y-6">
            <h2 className="text-xl font-black text-[#1A1A22] flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-[#7557F6]" /> Simulated Payment
            </h2>
            <div className="grid grid-cols-3 gap-3">
              {[
                { id: 'upi', label: 'UPI / QR', icon: Smartphone },
                { id: 'card', label: 'Credit / Debit', icon: CreditCard },
                { id: 'cod', label: 'Cash on Delivery', icon: Truck },
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setPayment(id)}
                  className={`p-3.5 rounded-2xl border-2 flex flex-col items-center gap-2 text-xs font-bold transition-all ${payment === id ? 'border-[#7557F6] bg-[#7557F6]/10 text-[#7557F6]' : 'border-[#E8E8EE] hover:bg-[#F7F7F9] text-[#777783]'}`}
                >
                  <Icon className="w-5 h-5" />
                  {label}
                </button>
              ))}
            </div>
            {payment === 'upi' && (
              <div className="p-4 rounded-2xl bg-[#F7F7F9] border border-[#E8E8EE] space-y-3">
                <label className="text-xs font-bold text-[#777783] block">Virtual Payment Address (VPA)</label>
                <input type="text" value={vpa} onChange={(e) => setVpa(e.target.value)} className="input-field" placeholder="username@bank" />
                <p className="text-[11px] text-[#777783]">Simulated transaction: Instant confirmation will be issued.</p>
              </div>
            )}
            {payment === 'card' && (
              <div className="p-4 rounded-2xl bg-[#F7F7F9] border border-[#E8E8EE] space-y-3">
                <Field label="Card Number">
                  <input type="text" value={card.number} onChange={(e) => setCard({ ...card, number: e.target.value })} className="input-field font-mono" />
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Expiry">
                    <input type="text" value={card.expiry} onChange={(e) => setCard({ ...card, expiry: e.target.value })} className="input-field font-mono" />
                  </Field>
                  <Field label="CVV">
                    <input {...maskedInput(card.cvv)} value={card.cvv} onChange={(e) => setCard({ ...card, cvv: e.target.value })} className="input-field font-mono" />
                  </Field>
                </div>
              </div>
            )}
            <div className="p-5 rounded-2xl bg-white border border-[#E8E8EE] space-y-4">
              {quote ? <QuoteLines quote={quote} /> : <p className={`text-sm ${error ? 'text-red-600' : 'text-[#777783]'}`}>{error || 'Working out the price...'}</p>}
              {quote && <p className="text-xs text-[#777783]">Expected delivery: {new Date(quote.deliveryDate).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</p>}
              <div className="inline-flex items-center gap-2 text-xs text-emerald-600 font-semibold bg-emerald-50 px-3 py-1.5 rounded-xl">
                <ShieldCheck className="w-4 h-4" /> Secure Sandbox Payment
              </div>
            </div>
            <div className="flex justify-between pt-4">
              <button onClick={() => setStep(3)} className="btn-secondary flex items-center gap-2">
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <button onClick={place} disabled={placing || !quote} className="btn-primary flex items-center gap-2 px-8 py-4 text-base">
                {placing ? 'Placing Order...' : 'Confirm & Place Order'} <CheckCircle className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

/* ──────────────────────────────────────────────────────── Order detail ── */
function OrderActions({ order, onChange }) {
  const [mode, setMode] = useState(null)
  const [qty, setQty] = useState({})
  const [preview, setPreview] = useState(null)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const picked = Object.entries(qty)
    .filter(([, n]) => n > 0)
    .map(([itemId, quantity]) => ({ itemId, quantity }))
  const type = mode === 'return' ? 'return' : 'cancel'
  const ready = mode === 'cancel' || picked.length > 0
  const key = JSON.stringify([mode, picked, order.orderStatus])

  useEffect(() => {
    setPreview(null)
    setErr('')
    if (!mode || !ready) return
    let cancelled = false
    ordersApi
      .action(order.orderId, { type, items: mode === 'cancel' ? undefined : picked, preview: true })
      .then((r) => !cancelled && setPreview({ refund: r.refund, fee: r.fee }))
      .catch((e) => !cancelled && setErr(errorMessage(e, 'This is not possible.')))
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  const open = (m) => {
    setMode(m)
    setQty({})
    setErr('')
  }
  const confirm = async () => {
    setBusy(true)
    setErr('')
    try {
      const r = await ordersApi.action(order.orderId, { type, items: mode === 'cancel' ? undefined : picked })
      onChange(r.order)
      open(null)
    } catch (e) {
      setErr(errorMessage(e, 'Could not change this order.'))
    } finally {
      setBusy(false)
    }
  }

  const actions = order.actions
  const refunds = order.refunds || []
  if (!actions?.cancel && !actions?.returnItems && !refunds.length) return null
  const btn = 'px-4 py-2 rounded-xl border border-[#E8E8EE] text-xs font-bold text-[#1A1A22] hover:border-[#7557F6] hover:text-[#7557F6] inline-flex items-center gap-1.5'

  return (
    <div className="bg-white rounded-3xl border border-[#E8E8EE] p-6 lg:p-8 shadow-sm space-y-5 mb-8">
      {(actions?.cancel || actions?.returnItems) && (
        <>
          <h3 className="text-lg font-black text-[#1A1A22]">Change this order</h3>
          <div className="flex flex-wrap gap-2">
            {actions.cancel && (
              <button className={btn} onClick={() => open('cancel')}>
                <XCircle className="w-4 h-4" /> Cancel order
              </button>
            )}
            {actions.cancelItems && (
              <button className={btn} onClick={() => open('cancelItems')}>
                <XCircle className="w-4 h-4" /> Cancel items
              </button>
            )}
            {actions.returnItems && (
              <button className={btn} onClick={() => open('return')}>
                <RotateCcw className="w-4 h-4" /> Return items
              </button>
            )}
          </div>
        </>
      )}
      {mode && (
        <div className="rounded-2xl bg-[#F7F7F9] border border-[#E8E8EE] p-4 space-y-4">
          {mode !== 'cancel' &&
            order.items.map((it) => {
              const left = it.quantity - (it.cancelledQuantity || 0) - (it.returnedQuantity || 0)
              return left <= 0 ? null : (
                <label key={it._id} className="flex items-center justify-between gap-4 text-sm text-[#1A1A22]">
                  <span className="min-w-0 truncate">
                    {it.name}
                    {it.color ? ` · ${it.color}` : ''}
                  </span>
                  <select value={qty[it._id] || 0} onChange={(e) => setQty((q) => ({ ...q, [it._id]: Number(e.target.value) }))} className="px-3 py-1.5 rounded-lg border border-[#E8E8EE] bg-white text-xs font-semibold">
                    {Array.from({ length: left + 1 }, (_, n) => (
                      <option key={n} value={n}>
                        {n} of {left}
                      </option>
                    ))}
                  </select>
                </label>
              )
            })}
          {preview && (
            <div className="text-sm space-y-1 border-t border-[#E8E8EE] pt-3">
              {preview.fee > 0 && (
                <div className="flex justify-between text-amber-600">
                  <span>Fee</span>
                  <span>{inr(preview.fee)}</span>
                </div>
              )}
              <div className="flex justify-between font-black text-[#1A1A22]">
                <span>Refund</span>
                <span data-testid="refund">{inr(preview.refund)}</span>
              </div>
            </div>
          )}
          {err && (
            <p role="alert" className="text-sm font-medium text-red-600">
              {err}
            </p>
          )}
          <div className="flex gap-2">
            <button onClick={confirm} disabled={busy || !preview} className="btn-primary text-xs px-5 py-2.5 disabled:opacity-40">
              {busy ? 'Please wait...' : mode === 'return' ? 'Confirm return' : 'Confirm cancellation'}
            </button>
            <button onClick={() => open(null)} className={btn}>
              Close
            </button>
          </div>
        </div>
      )}
      {refunds.length > 0 && (
        <div>
          <h4 className="text-xs font-bold text-[#777783] uppercase tracking-wider mb-2">Refunds</h4>
          {refunds.map((r, i) => (
            <div key={i} className="flex justify-between gap-4 py-2 text-sm border-b border-gray-100 last:border-none">
              <span className="text-[#1A1A22]">
                {r.type === 'return' ? 'Return' : 'Cancellation'}: {r.items.map((x) => `${x.name} × ${x.quantity}`).join(', ')}
                <span className="block text-xs text-[#777783]">
                  {r.status === 'refunded' ? 'Completed' : 'Waiting for the return'}
                  {r.fee > 0 ? ` · fee ${inr(r.fee)}` : ''}
                </span>
              </span>
              <span className="font-bold whitespace-nowrap">{inr(r.amount)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

const STEPS = [
  { key: 'placed', label: 'Order Placed', desc: 'Received & logged' },
  { key: 'confirmed', label: 'Confirmed', desc: 'Inventory verified' },
  { key: 'shipped', label: 'Shipped', desc: 'Dispatched from hub' },
  { key: 'out_for_delivery', label: 'Out for Delivery', desc: 'Courier on the way' },
  { key: 'delivered', label: 'Delivered', desc: 'Handed over' },
]

export function OrderDetail() {
  const { orderId } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    ;(async () => {
      if (!orderId) return
      setLoading(true)
      try {
        setOrder(await ordersApi.getOrder(orderId))
      } catch (e) {
        console.error('Failed to load order', e)
      } finally {
        setLoading(false)
      }
    })()
  }, [orderId])
  useEffect(() => {
    if (!orderId) return
    const t = setInterval(() => {
      ordersApi.getOrder(orderId).then(setOrder).catch(() => {})
    }, 8000)
    return () => clearInterval(t)
  }, [orderId])

  if (loading)
    return (
      <div className="container mx-auto px-4 py-20 flex justify-center">
        <div className="w-10 h-10 border-4 border-[#7557F6] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  if (!order)
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-[#1A1A22]">Order Not Found</h2>
        <p className="text-[#777783] mt-2 mb-6">We couldn't locate details for Order #{orderId}.</p>
        <Link to="/orders" className="btn-primary">
          View My Orders
        </Link>
      </div>
    )

  const o = order
  const at = { placed: 0, confirmed: 1, shipped: 2, out_for_delivery: 3, delivered: 4, cancelled: -1, returned: 4 }[o.orderStatus] ?? 0

  return (
    <div className="container mx-auto px-4 py-10 max-w-4xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <Link to="/orders" className="inline-flex items-center gap-1.5 text-xs text-[#7557F6] font-bold mb-2 hover:underline">
            <ArrowLeft className="w-3.5 h-3.5" /> All Orders
          </Link>
          <h1 className="text-2xl lg:text-3xl font-black text-[#1A1A22]">Order #{o.orderId}</h1>
          <p className="text-xs text-[#777783] mt-1">Placed on {new Date(o.createdAt).toLocaleDateString('en-IN', { dateStyle: 'long' })}</p>
        </div>
        <span
          className={`px-3 py-1.5 rounded-full text-xs font-bold uppercase ${
            o.orderStatus === 'delivered' ? 'bg-emerald-100 text-emerald-800' : o.orderStatus === 'cancelled' ? 'bg-red-100 text-red-800' : 'bg-[#7557F6]/10 text-[#7557F6]'
          }`}
        >
          {o.orderStatus.replace(/_/g, ' ')}
        </span>
      </div>

      <div className="bg-white rounded-3xl border border-[#E8E8EE] p-6 lg:p-8 mb-8 shadow-sm">
        <h2 className="text-base font-bold text-[#1A1A22] mb-6 flex items-center gap-2">
          <Truck className="w-5 h-5 text-[#7557F6]" /> Delivery Progress
        </h2>
        <div className="grid grid-cols-5 gap-2 relative">
          <div className="absolute top-5 left-6 right-6 h-0.5 bg-[#E8E8EE] -z-0" />
          {STEPS.map((s, i) => {
            const done = at >= i
            const current = at === i
            return (
              <div key={s.key} className="flex flex-col items-center text-center relative z-10">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs transition-all ${
                    done ? 'bg-emerald-500 text-white' : current ? 'bg-[#7557F6] text-white ring-4 ring-[#7557F6]/20' : 'bg-white border-2 border-[#E8E8EE] text-[#777783]'
                  }`}
                >
                  {done ? <CheckCircle className="w-5 h-5" /> : i + 1}
                </div>
                <span className={`text-xs font-bold mt-2.5 ${current ? 'text-[#7557F6]' : 'text-[#1A1A22]'}`}>{s.label}</span>
                <span className="text-[10px] text-[#777783] hidden md:block">{s.desc}</span>
              </div>
            )
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-2xl border border-[#E8E8EE] p-5 shadow-sm space-y-2">
          <span className="text-xs font-bold text-[#777783] uppercase tracking-wider flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-[#7557F6]" /> Shipping To
          </span>
          <p className="font-bold text-sm text-[#1A1A22]">{o.shippingAddress.fullName}</p>
          <p className="text-xs text-[#777783] leading-relaxed">
            {o.shippingAddress.addressLine1}, {o.shippingAddress.city}, {o.shippingAddress.state} - {o.shippingAddress.pincode}
          </p>
          <p className="text-xs text-[#777783]">Phone: {o.shippingAddress.phone}</p>
        </div>
        <div className="bg-white rounded-2xl border border-[#E8E8EE] p-5 shadow-sm space-y-2">
          <span className="text-xs font-bold text-[#777783] uppercase tracking-wider flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-[#7557F6]" /> Payment Info
          </span>
          <div className="flex justify-between text-xs">
            <span className="text-[#777783]">Method:</span>
            <span className="font-bold uppercase text-[#1A1A22]">{o.paymentMethod}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-[#777783]">Status:</span>
            <span className="font-bold text-emerald-600 uppercase">{o.paymentStatus.replace(/_/g, ' ')}</span>
          </div>
          <div className="flex justify-between text-xs pt-1 border-t border-[#E8E8EE]">
            <span className="font-bold text-[#1A1A22]">{o.paymentStatus === 'pending' ? 'To Pay:' : 'Total Paid:'}</span>
            <span className="font-black text-[#7557F6] text-sm">₹{o.total.toLocaleString('en-IN')}</span>
          </div>
          {!!o.refundedTotal && (
            <div className="flex justify-between text-xs">
              <span className="text-[#777783]">Refunds:</span>
              <span className="font-bold text-[#1A1A22]">₹{o.refundedTotal.toLocaleString('en-IN')}</span>
            </div>
          )}
        </div>
        <div className="bg-white rounded-2xl border border-[#E8E8EE] p-5 shadow-sm space-y-2">
          <span className="text-xs font-bold text-[#777783] uppercase tracking-wider flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-[#7557F6]" /> Delivery Date
          </span>
          <p className="font-bold text-sm text-[#1A1A22]">{o.estimatedDelivery ? new Date(o.estimatedDelivery).toLocaleDateString('en-IN', { dateStyle: 'medium' }) : 'Within 3-5 Business Days'}</p>
          <p className="text-xs text-[#777783]">Carrier: BlueDart Express Air</p>
        </div>
      </div>

      <OrderActions order={o} onChange={setOrder} />

      <div className="bg-white rounded-3xl border border-[#E8E8EE] p-6 lg:p-8 shadow-sm space-y-4">
        <h3 className="text-lg font-black text-[#1A1A22] pb-3 border-b border-[#E8E8EE]">Items in this Shipment</h3>
        {o.items.map((it, i) => (
          <div key={i} className="flex items-center gap-4 py-2 border-b border-gray-100 last:border-none">
            <img onError={onImgError} src={it.image} alt={it.name} className="w-16 h-16 rounded-xl object-cover bg-gray-50 border border-[#E8E8EE]" />
            <div className="flex-1 min-w-0">
              <h4 className="font-bold text-sm text-[#1A1A22] truncate">{it.name}</h4>
              <p className="text-xs text-[#777783] mt-0.5">
                Qty: {it.quantity} {it.color && `• Color: ${it.color}`} {it.variant && `• ${it.variant}`}
                {!!it.cancelledQuantity && ` • ${it.cancelledQuantity} cancelled`}
                {!!it.returnedQuantity && ` • ${it.returnedQuantity} returned`}
              </p>
            </div>
            <div className="text-right">
              <span className="font-bold text-sm text-[#1A1A22]">₹{(it.price * it.quantity).toLocaleString('en-IN')}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
