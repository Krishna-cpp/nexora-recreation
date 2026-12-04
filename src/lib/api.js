// Local, front-end-only stand-in for the reference site's `/api` services (texts/appcontent.txt).
// Same method names and return shapes, backed by src/data/catalog.js + localStorage, so the ported
// page components can call it exactly like the reference calls its axios services.
import { allProducts, brandsData, categoriesData, findById, findBySlug } from '../data/catalog'

const wait = (ms = 120) => new Promise((r) => setTimeout(r, ms))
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
export class ApiError extends Error {
  constructor(message, status = 400) {
    super(message)
    this.response = { status, data: { message } }
  }
}
/** errorMessage(err, fallback) — reference `te` / `Ko` */
export const errorMessage = (e, fb) => e?.response?.data?.message || e?.message || fb

const HOLD_SECONDS = 15 * 60
const isUser = () => read('nexora_user', null)?.role === 'user' && !!localStorage.getItem('nexora_token')

/* ─────────────────────────────────────────────────────────── products ── */
const sorters = {
  '-createdAt': (a, b) => b.createdAt.localeCompare(a.createdAt),
  price_asc: (a, b) => a.price - b.price,
  price_desc: (a, b) => b.price - a.price,
  rating: (a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount,
  popular: (a, b) => b.soldCount - a.soldCount,
}

export const productsApi = {
  async getProducts(params = {}) {
    await wait()
    const { category, brand, minPrice, maxPrice, rating, sort, search, featured, trending, newArrival } = params
    const page = Number(params.page) || 1
    const limit = Number(params.limit) || 12
    const q = (search || '').trim().toLowerCase()
    let list = allProducts.filter(
      (p) =>
        (!category || p.category.slug === category) &&
        (!brand || p.brand.slug === String(brand).toLowerCase()) &&
        (minPrice == null || minPrice === '' || p.price >= Number(minPrice)) &&
        (maxPrice == null || maxPrice === '' || p.price <= Number(maxPrice)) &&
        (!rating || p.rating >= Number(rating)) &&
        (!featured || p.isFeatured) &&
        (!trending || p.isTrending) &&
        (!newArrival || p.isNewArrival) &&
        (!q || `${p.name} ${p.brand.name} ${p.category.name} ${p.tags.join(' ')}`.toLowerCase().includes(q)),
    )
    if (featured) list = [...list].sort((a, b) => a.featuredRank - b.featuredRank)
    else list = [...list].sort(sorters[sort] || sorters['-createdAt'])
    const total = list.length
    const pages = Math.max(1, Math.ceil(total / limit))
    return { products: list.slice((page - 1) * limit, page * limit), pagination: { page, limit, total, pages } }
  },
  async getProduct(slug) {
    await wait()
    return findBySlug(slug)
  },
  async getCategories() {
    return categoriesData.map((c) => ({ ...c, productCount: allProducts.filter((p) => p.category.slug === c.slug).length }))
  },
  async getBrands() {
    return brandsData
  },
}

/* ─────────────────────────────────────────────────────────────── promos ── */
export const promotions = [
  {
    _id: 'promo-1',
    code: 'NEXORA10',
    title: 'NEXORA Launch Special',
    description: 'Get 10% off on your first order.',
    discountType: 'percentage',
    discountValue: 10,
    minOrderAmount: 5000,
    maxDiscount: null,
    isActive: true,
    endDate: null, // live value unknown → the bundle falls back to next Sunday 23:59:59
  },
  {
    _id: 'promo-2',
    code: 'FLAT2000',
    title: 'Flat 2000 Off',
    description: 'Get flat ₹2000 off on orders above ₹50,000',
    discountType: 'fixed',
    discountValue: 2000,
    minOrderAmount: 50000,
    maxDiscount: null,
    isActive: true,
    endDate: null,
  },
]
export const http = {
  async get(url) {
    await wait()
    if (url.startsWith('/promotions')) return { data: { promotions } }
    throw new ApiError('Not found', 404)
  },
}

/* ───────────────────────────────────────────────────────────────── cart ── */
const CART_KEY = 'nexora_guest_cart'
const cartItems = () => read(CART_KEY, [])
const saveCart = (items) => {
  write(CART_KEY, items)
  return { items }
}
const lineKey = (x) => (x.build ? JSON.stringify(Object.entries(x.build).sort()) : JSON.stringify([x.productId, x.color || '', x.variant || '']))

export const cartApi = {
  async getCart() {
    return { items: cartItems() }
  },
  async mergeLocalCart() {
    return { items: cartItems() }
  },
  async addToCart(product, quantity = 1, color, variant) {
    await wait(250)
    const p = findById(product._id) || product
    if (p.stock === 0) throw new ApiError('This device is sold out.')
    const items = cartItems()
    const key = lineKey({ productId: p._id, color, variant })
    const found = items.find((i) => lineKey({ productId: i.product._id, color: i.color, variant: i.variant, build: i.build }) === key)
    const holdUntil = Date.now() + HOLD_SECONDS * 1000
    if (found) Object.assign(found, { quantity: found.quantity + quantity, holdUntil })
    else
      items.push({
        _id: `local-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        product: { _id: p._id, name: p.name, slug: p.slug, images: p.images, price: p.price, originalPrice: p.originalPrice },
        quantity,
        color,
        variant,
        price: p.price,
        holdUntil,
      })
    return saveCart(items)
  },
  async addBuild(build) {
    const { builderApi } = await import('./services')
    const check = await builderApi.check(build)
    if (!check.ok) throw new ApiError('This build is not complete or has a compatibility problem.')
    const items = cartItems()
    items.push({
      _id: `local-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      product: { _id: '', name: 'Custom PC', slug: '', images: [], price: check.price, originalPrice: check.price },
      quantity: 1,
      build,
      variant: builderApi.summary(build),
      price: check.price,
      holdUntil: Date.now() + HOLD_SECONDS * 1000,
    })
    return saveCart(items)
  },
  async updateCart(itemId, quantity) {
    await wait(150)
    const items = cartItems()
    if (quantity <= 0) return saveCart(items.filter((i) => i._id !== itemId))
    const it = items.find((i) => i._id === itemId)
    if (it) Object.assign(it, { quantity, holdUntil: Date.now() + HOLD_SECONDS * 1000 })
    return saveCart(items)
  },
  async removeFromCart(itemId) {
    return this.updateCart(itemId, 0)
  },
  async renewHold(itemId) {
    const items = cartItems()
    const it = items.find((i) => i._id === itemId)
    if (it) it.holdUntil = Date.now() + HOLD_SECONDS * 1000
    return saveCart(items)
  },
  async clearCart() {
    return saveCart([])
  },
}

/* ──────────────────────────────────────────────────────────── wishlist ── */
const WL_KEY = 'nexora_wishlist'
export const wishlistApi = {
  async getWishlist() {
    return read(WL_KEY, []).map(findById).filter(Boolean)
  },
  async toggleWishlist(id) {
    await wait(150)
    const ids = read(WL_KEY, [])
    const added = !ids.includes(id)
    write(WL_KEY, added ? [...ids, id] : ids.filter((x) => x !== id))
    return { added }
  },
}

/* ─────────────────────────────────────────────────────────────── auth ── */
const ACCOUNTS_KEY = 'nexora_accounts'
// Demo account printed on the reference login page ("arjun@example.com | User@123"); name is an assumption.
export const DEMO_USER = { email: 'arjun@example.com', password: 'User@123', name: 'Arjun Sharma', phone: '9876543210' }
const accounts = () => {
  const a = read(ACCOUNTS_KEY, {})
  if (!a[DEMO_USER.email]) a[DEMO_USER.email] = { ...DEMO_USER, addresses: [] }
  return a
}
const publicUser = (a) => ({ _id: `user-${a.email}`, name: a.name, email: a.email, phone: a.phone || '', role: 'user', addresses: a.addresses || [] })

export const authApi = {
  async login(email, password) {
    await wait(400)
    const a = accounts()[String(email).toLowerCase()]
    if (!a || a.password !== password) throw new ApiError('Invalid email or password', 401)
    return { user: publicUser(a), token: `mock-${Date.now()}` }
  },
  async register(name, email, password, phone) {
    await wait(400)
    const all = accounts()
    const key = String(email).toLowerCase()
    if (all[key]) throw new ApiError('An account with this email already exists')
    all[key] = { name, email: key, password, phone, addresses: [] }
    write(ACCOUNTS_KEY, all)
    return { user: publicUser(all[key]), token: `mock-${Date.now()}` }
  },
  async getMe() {
    const u = read('nexora_user', null)
    const a = u && accounts()[u.email]
    return { user: a ? publicUser(a) : u }
  },
  async updateProfile(data) {
    await wait(300)
    const u = read('nexora_user', null)
    const all = accounts()
    const a = all[u.email]
    Object.assign(a, data)
    write(ACCOUNTS_KEY, all)
    return { user: publicUser(a) }
  },
  async changePassword(current, next) {
    await wait(300)
    const u = read('nexora_user', null)
    const all = accounts()
    if (all[u.email].password !== current) throw new ApiError('Current password is incorrect')
    all[u.email].password = next
    write(ACCOUNTS_KEY, all)
    return { message: 'Password updated' }
  },
}

/* ─────────────────────────────────────────────────────────── reviews ── */
const REV_KEY = 'nexora_reviews'
export const reviewsApi = {
  async getReviews(productId) {
    return read(REV_KEY, []).filter((r) => r.productId === productId)
  },
  async submitReview(review) {
    await wait(300)
    const u = read('nexora_user', null)
    const all = read(REV_KEY, [])
    const r = { _id: `rev-${Date.now()}`, ...review, userName: u?.name || 'Customer', createdAt: new Date().toISOString() }
    write(REV_KEY, [r, ...all])
    return { review: r }
  },
}

export { isUser }
