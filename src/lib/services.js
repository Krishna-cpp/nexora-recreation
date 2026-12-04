// Front-end stand-ins for the reference's server-side services that the bundle only calls over HTTP:
//   POST /pricing/quote   → pricingApi.quote(items, coupons, deliveryMethod)
//   GET  /builder/parts   → builderApi.parts()      POST /builder/check → builderApi.check(build)
//   /orders…              → ordersApi.{createOrder, getMyOrders, getOrder, action}
// The rules here are NOT in the provided code (they live on the reference server); they are the
// simplest rules consistent with the copy the UI shows (free standard delivery over ₹5,000,
// ₹299 express, GST 18%, NEXORA10 / FLAT2000 codes, socket/form-factor/PSU checks).
import { ApiError } from './api'
import { slots as legacySlots, parts as legacyParts, ASSEMBLY_FEE, checkPart, recommendedPsu } from '../data/pcParts'
import { findById } from '../data/catalog'

const wait = (ms = 150) => new Promise((r) => setTimeout(r, ms))
const read = (k, fb) => {
  try {
    const v = localStorage.getItem(k)
    return v ? JSON.parse(v) : fb
  } catch {
    return fb
  }
}
const write = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v))
  } catch {
    /* ignore */
  }
}
const DAY = 864e5

/* ───────────────────────────────────────────────────────────── builder ── */
// reference slot keys (Wa): cpu, motherboard, ram, gpu, cooler, psu, case, storage
const SLOT_KEYS = ['cpu', 'motherboard', 'ram', 'gpu', 'cooler', 'psu', 'case', 'storage']
const legacyKey = (k) => (k === 'ram' ? 'memory' : k)
const allParts = SLOT_KEYS.flatMap((slot) =>
  (legacyParts[legacyKey(slot)] || []).map((p) => ({ ...p, slot, specs: p.chips, available: p.stock })),
)
const partById = (id) => allParts.find((p) => p.id === id)
const chosenOf = (build) => Object.fromEntries(legacySlots.map((s) => [s.key, null]).concat(SLOT_KEYS.filter((k) => build[k]).map((k) => [legacyKey(k), partById(build[k])])))

export const BUILDER_PRODUCT_ID = 'custom-pc'

export const builderApi = {
  async parts() {
    await wait()
    return { parts: allParts, slots: SLOT_KEYS, productId: BUILDER_PRODUCT_ID }
  },
  async check(build = {}) {
    await wait(120)
    const chosen = chosenOf(build)
    const picked = SLOT_KEYS.filter((k) => build[k] && partById(build[k]))
    const problems = []
    for (const k of picked) {
      const part = partById(build[k])
      const r = checkPart(legacyKey(k), part, chosen)
      if (!r.ok) {
        const other = k === 'cpu' || k === 'motherboard' ? ['cpu', 'motherboard'] : k === 'cooler' ? ['cooler', 'cpu'] : ['case', 'motherboard']
        const message = `${part.name}: ${r.reason}.`
        if (!problems.some((p) => p.slots.join() === other.join())) problems.push({ slots: other, message })
      }
    }
    const need = recommendedPsu(chosen)
    if (chosen.psu && need > chosen.psu.capacity) problems.push({ slots: ['psu'], message: `${chosen.psu.name} is too small — this build needs at least ${need} W.` })
    const power = Object.entries(chosen).reduce((w, [k, p]) => (p && k !== 'psu' ? w + (p.watts || 0) : w), 0)
    const partsPrice = picked.reduce((s, k) => s + partById(build[k]).price, 0)
    const adjustment = picked.length ? ASSEMBLY_FEE : 0
    const notes = picked.length ? [`Includes assembly, cable management and a 24h burn-in test (₹${ASSEMBLY_FEE.toLocaleString('en-IN')}).`] : []
    const complete = picked.length === SLOT_KEYS.length
    return { power, partsPrice, adjustment, price: partsPrice + adjustment, problems, notes, complete, ok: complete && problems.length === 0 }
  },
  summary(build) {
    const cpu = partById(build.cpu)
    const gpu = partById(build.gpu)
    return [cpu?.name, gpu?.name].filter(Boolean).join(' · ')
  },
}

/* ───────────────────────────────────────────────────────────── pricing ── */
export const COUPONS = {
  NEXORA10: { min: 5000, apply: (sub) => Math.round(sub * 0.1) },
  FLAT2000: { min: 50000, apply: () => 2000 },
}
const inr = (n) => `₹${n.toLocaleString('en-IN')}`

export const pricingApi = {
  async quote(items, coupons = [], deliveryMethod = 'standard') {
    await wait(120)
    if (!items.length) throw new ApiError('Your cart is empty.')
    const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0)
    const applied = []
    const couponErrors = []
    let running = subtotal
    for (const raw of [...new Set(coupons.map((c) => String(c).toUpperCase()))]) {
      const c = COUPONS[raw]
      if (!c) couponErrors.push({ code: raw, message: 'This code does not exist.' })
      else if (subtotal < c.min) couponErrors.push({ code: raw, message: `Needs a minimum order of ${inr(c.min)}.` })
      else {
        const discount = Math.min(running, c.apply(subtotal))
        running -= discount
        applied.push({ code: raw, discount })
      }
    }
    const shipping = deliveryMethod === 'express' ? 299 : subtotal >= 5000 ? 0 : 199
    const tax = Math.round(running * 0.18)
    return {
      subtotal,
      quantityDiscount: 0,
      bundleDiscount: 0,
      coupons: applied,
      couponErrors,
      shipping,
      tax,
      total: running + shipping + tax,
      deliveryDate: new Date(Date.now() + (deliveryMethod === 'express' ? 1 : 4) * DAY).toISOString(),
    }
  },
}

/* ───────────────────────────────────────── saved addresses (/users/…) ── */
const ADDR_KEY = 'nexora_addresses'
export const addressApi = {
  async list() {
    await wait()
    return read(ADDR_KEY, {})[owner()] || []
  },
  async add(address) {
    await wait()
    const all = read(ADDR_KEY, {})
    const list = [...(all[owner()] || []), { ...address, _id: `addr-${Date.now()}` }]
    all[owner()] = list
    write(ADDR_KEY, all)
    return list
  },
  async remove(id) {
    await wait()
    const all = read(ADDR_KEY, {})
    const list = (all[owner()] || []).filter((a) => a._id !== id)
    all[owner()] = list
    write(ADDR_KEY, all)
    return list
  },
}

/* ────────────────────────────────────────────────────────────── orders ── */
const ORDERS_KEY = 'nexora_orders'
const owner = () => read('nexora_user', null)?.email || 'guest'
const allOrders = () => read(ORDERS_KEY, [])
const saveOrders = (o) => write(ORDERS_KEY, o)

const withActions = (o) => {
  const open = ['placed', 'confirmed'].includes(o.orderStatus)
  const live = o.items.some((i) => i.quantity - (i.cancelledQuantity || 0) - (i.returnedQuantity || 0) > 0)
  return { ...o, actions: { cancel: open && live, cancelItems: open && live && o.items.length > 1, returnItems: o.orderStatus === 'delivered' && live } }
}

export const ordersApi = {
  async createOrder(body) {
    await wait(500)
    const cartItems = read('nexora_guest_cart', [])
    const quote = await pricingApi.quote(cartItems, body.coupons || [], body.deliveryMethod)
    const orderId = `NX${Date.now().toString().slice(-8)}`
    const order = {
      _id: orderId,
      orderId,
      owner: owner(),
      items: cartItems.map((c, i) => {
        const p = c.product._id ? findById(c.product._id) : null
        return { _id: `it-${i}`, product: c.product._id, name: c.product.name, image: c.product.images?.[0] || p?.images?.[0], quantity: c.quantity, color: c.color, variant: c.variant, build: c.build, price: c.price }
      }),
      shippingAddress: body.shippingAddress,
      paymentMethod: body.paymentMethod,
      paymentStatus: body.paymentMethod === 'cod' ? 'pending' : 'paid',
      deliveryMethod: body.deliveryMethod,
      orderStatus: 'placed',
      subtotal: quote.subtotal,
      shipping: quote.shipping,
      tax: quote.tax,
      total: quote.total,
      coupons: quote.coupons,
      refunds: [],
      refundedTotal: 0,
      estimatedDelivery: quote.deliveryDate,
      createdAt: new Date().toISOString(),
    }
    saveOrders([order, ...allOrders()])
    return { success: true, order: withActions(order) }
  },
  async getMyOrders() {
    await wait()
    return allOrders()
      .filter((o) => o.owner === owner())
      .map(withActions)
  },
  async getOrder(id) {
    await wait()
    const o = allOrders().find((x) => x.orderId === id)
    if (!o) throw new ApiError('Order not found', 404)
    return withActions(o)
  },
  async action(id, { type, items, preview }) {
    await wait()
    const orders = allOrders()
    const o = orders.find((x) => x.orderId === id)
    if (!o) throw new ApiError('Order not found', 404)
    const lines =
      type === 'cancel' && !items
        ? o.items.map((i) => ({ itemId: i._id, quantity: i.quantity - (i.cancelledQuantity || 0) - (i.returnedQuantity || 0) })).filter((l) => l.quantity > 0)
        : items || []
    if (!lines.length) throw new ApiError('Choose at least one item.')
    const gross = lines.reduce((s, l) => s + o.items.find((i) => i._id === l.itemId).price * l.quantity, 0)
    const share = o.subtotal ? gross / o.subtotal : 0
    const refund = o.paymentStatus === 'paid' ? Math.round((o.total - o.shipping) * share) : 0
    const fee = 0
    if (preview) return { refund, fee }
    for (const l of lines) {
      const it = o.items.find((i) => i._id === l.itemId)
      if (type === 'return') it.returnedQuantity = (it.returnedQuantity || 0) + l.quantity
      else it.cancelledQuantity = (it.cancelledQuantity || 0) + l.quantity
    }
    o.refunds.push({ type, items: lines.map((l) => ({ name: o.items.find((i) => i._id === l.itemId).name, quantity: l.quantity })), amount: refund, fee, status: type === 'return' ? 'pending' : 'refunded' })
    o.refundedTotal = (o.refundedTotal || 0) + (type === 'return' ? 0 : refund)
    if (o.items.every((i) => i.quantity - (i.cancelledQuantity || 0) - (i.returnedQuantity || 0) <= 0)) o.orderStatus = type === 'return' ? 'returned' : 'cancelled'
    saveOrders(orders)
    return { order: withActions(o) }
  },
}
