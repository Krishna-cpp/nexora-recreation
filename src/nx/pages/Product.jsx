// Port of `za` + `$a` zoom + `Da` tint (texts/publicapp.txt 4937–5598)
import { Suspense, lazy, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Box, Check, ChevronRight, Heart, Image, RotateCcw, ShieldCheck, ShoppingCart, Star, Truck } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { cartApi, productsApi, reviewsApi, wishlistApi } from '../../lib/api'
import ProductCard from '../ProductCard'
import { errorMessage, onImgError } from '../shared'

const Viewer3D = lazy(() => import('../Viewer3D'))

/** $a — image with hover zoom that follows the pointer */
function ZoomImage({ src, alt }) {
  const [zoom, setZoom] = useState(false)
  const [origin, setOrigin] = useState('50% 50%')
  const onMove = (e) => {
    if (e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`)
  }
  return (
    <div
      onPointerEnter={(e) => e.pointerType === 'mouse' && setZoom(true)}
      onPointerLeave={() => setZoom(false)}
      onPointerMove={onMove}
      data-cursor={zoom ? undefined : 'Zoom'}
      className="absolute inset-0 overflow-hidden cursor-zoom-in"
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.img
          key={src}
          onError={onImgError}
          src={src}
          alt={alt}
          initial={{ opacity: 0, scale: 1.06 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 w-full h-full object-cover"
          style={{ transformOrigin: origin }}
        />
      </AnimatePresence>
      <div
        className="absolute inset-0 bg-no-repeat transition-opacity duration-300 pointer-events-none"
        style={{ backgroundImage: `url(${src})`, backgroundSize: '220%', backgroundPosition: origin, opacity: zoom ? 1 : 0 }}
      />
    </div>
  )
}

/** Ia / Da — colour name → tint */
const TINTS = [
  [/ultramarine|blue|navy|ocean/i, '#3d5a98'],
  [/teal|mint|green|arbor/i, '#5f9a8c'],
  [/pink|rose|nova/i, '#d9a3ab'],
  [/red/i, '#b3283a'],
  [/violet/i, '#8172b5'],
  [/desert|gold|cream|beige|starlight/i, '#d8c3a0'],
  [/natural/i, '#a59c8f'],
  [/graphite|space|eclipse|obsidian|crafted/i, '#33343a'],
  [/black|midnight/i, '#1b1c21'],
  [/white|arctic/i, '#ececee'],
  [/silver|platinum/i, '#c3c6cb'],
]
export const tintFor = (name) => TINTS.find(([re]) => re.test(name || ''))?.[1] || '#7557F6'

export default function Product() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { user, refreshCart, wishlistIds, dispatch } = useApp()
  const [product, setProduct] = useState(null)
  const [reviews, setReviews] = useState([])
  const [related, setRelated] = useState([])
  const [image, setImage] = useState('')
  const [color, setColor] = useState('')
  const [variantSel, setVariantSel] = useState([])
  const [show3d, setShow3d] = useState(false)
  const [qty, setQty] = useState(1)
  const [loading, setLoading] = useState(true)
  const [notice, setNotice] = useState(null)
  const [adding, setAdding] = useState(false)
  const [tab, setTab] = useState('specs')
  const [rating, setRating] = useState(5)
  const [title, setTitle] = useState('')
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [reviewError, setReviewError] = useState('')
  const wished = product ? wishlistIds.has(product._id) : false

  useEffect(() => {
    ;(async () => {
      if (!slug) return
      setLoading(true)
      try {
        const p = await productsApi.getProduct(slug)
        setProduct(p)
        setQty(1)
        setNotice(null)
        setReviews([])
        setRelated([])
        setColor('')
        setVariantSel([])
        setShow3d(false)
        setSubmitted(false)
        setReviewError('')
        if (!p) return
        setImage(p.images?.[0] || '')
        if (p.colors?.length) setColor(p.colors[0])
        setVariantSel((p.variants || []).filter((v) => v.options?.length).map((v) => v.options[0]))
        const [revs, rel] = await Promise.all([
          reviewsApi.getReviews(p._id).catch(() => []),
          productsApi
            .getProducts({ category: typeof p.category === 'object' ? p.category.slug : undefined, limit: 4 })
            .then((r) => r.products.filter((x) => x._id !== p._id))
            .catch(() => []),
        ])
        setReviews(revs || [])
        setRelated(rel || [])
      } catch (e) {
        console.error('Failed to load product details', e)
        setProduct(null)
      } finally {
        setLoading(false)
      }
    })()
  }, [slug])

  const variants = (product?.variants || []).filter((v) => v.options?.length)
  const variant = variantSel.join(' / ')
  const price = product?.price ?? 0
  const original = product?.originalPrice ?? 0
  const available = product?.stock ?? 0
  const maxQty = Math.min(5, Math.max(1, available))

  useEffect(() => {
    setQty((q) => Math.min(q, maxQty))
  }, [maxQty])

  const addToCart = async () => {
    if (!product || adding) return false
    setAdding(true)
    setNotice(null)
    try {
      await cartApi.addToCart(product, qty, color, variant)
      await refreshCart()
      setNotice({ ok: true, text: 'Added to your cart.' })
      return true
    } catch (e) {
      setNotice({ ok: false, text: errorMessage(e, 'Could not add this item. Please try again.') })
      return false
    } finally {
      setAdding(false)
    }
  }
  const buyNow = async () => {
    if (await addToCart()) navigate('/checkout')
  }
  const toggleWish = async () => {
    if (!product) return
    if (user?.role !== 'user') {
      navigate('/login', { state: { from: `/products/${slug}` } })
      return
    }
    try {
      const r = await wishlistApi.toggleWishlist(product._id)
      const next = new Set(wishlistIds)
      r.added ? next.add(product._id) : next.delete(product._id)
      dispatch({ type: 'SET_WISHLIST_IDS', payload: next })
    } catch (e) {
      console.error(e)
    }
  }
  const submitReview = async (e) => {
    e.preventDefault()
    if (!product || !user) return
    setSubmitting(true)
    setReviewError('')
    try {
      await reviewsApi.submitReview({ productId: product._id, rating, title, comment })
      setSubmitted(true)
      setTitle('')
      setComment('')
      setReviews(await reviewsApi.getReviews(product._id))
    } catch (err) {
      setReviewError(err.response?.data?.message || 'Failed to submit review')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading)
    return (
      <div className="container mx-auto px-4 py-16 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-[#7557F6] border-t-transparent rounded-full animate-spin" />
      </div>
    )

  if (!product)
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-[#1A1A22]">Product Not Found</h2>
        <p className="text-[#777783] mt-2 mb-6">The product you are looking for does not exist or has been removed.</p>
        <Link to="/products" className="btn-primary">
          Back to Catalogue
        </Link>
      </div>
    )

  const p = product
  return (
    <div className="container mx-auto px-4 py-10 md:py-14">
      <nav className="flex items-center gap-2 text-xs text-[#777783] mb-6">
        <Link to="/" className="hover:text-[#7557F6]">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to="/products" className="hover:text-[#7557F6]">
          Products
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        {typeof p.category === 'object' && (
          <>
            <Link to={`/products?category=${p.category.slug}`} className="hover:text-[#7557F6]">
              {p.category.name}
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
          </>
        )}
        <span className="text-[#1A1A22] font-medium truncate max-w-xs">{p.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-[1.08fr_.92fr] gap-8 xl:gap-14 surface-panel rounded-[1.5rem] p-5 md:p-8 lg:p-10 mb-16">
        <div className="space-y-4">
          <div className="relative aspect-[4/4.15] rounded-[24px] bg-[#F2F2F5] overflow-hidden">
            {show3d ? (
              <Suspense fallback={null}>
                <Viewer3D category={typeof p.category === 'object' ? p.category.slug : undefined} color={color} className="h-full" />
              </Suspense>
            ) : (
              <>
                <ZoomImage src={image} alt={p.name} />
                {p.colors.length > p.images.length && (
                  <div
                    data-testid="tint"
                    className="absolute inset-0 pointer-events-none mix-blend-color opacity-40 transition-colors duration-500"
                    style={{ backgroundColor: tintFor(color) }}
                  />
                )}
              </>
            )}
            {!show3d && p.discountPercentage > 0 && (
              <span className="absolute top-4 left-4 mono-label px-3 py-1.5 bg-[#15151B] text-white rounded-full pointer-events-none">Save {p.discountPercentage}%</span>
            )}
          </div>
          <div className="flex gap-2">
            {[
              [false, 'Photos', Image],
              [true, '3D view', Box],
            ].map(([is3d, label, Icon]) => (
              <button
                key={label}
                onClick={() => setShow3d(is3d)}
                aria-pressed={show3d === is3d}
                className={`px-4 py-2 rounded-full text-xs font-semibold border inline-flex items-center gap-1.5 ${show3d === is3d ? 'bg-[#15151B] border-[#15151B] text-white' : 'border-[#E8E8EE] text-[#1A1A22] hover:border-gray-400'}`}
              >
                <Icon className="w-3.5 h-3.5" /> {label}
              </button>
            ))}
          </div>
          {p.images && p.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {p.images.map((src, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setImage(src)
                    setShow3d(false)
                  }}
                  aria-label={`Show image ${i + 1}`}
                  aria-pressed={image === src}
                  className={`w-20 h-20 rounded-2xl overflow-hidden ring-2 ring-offset-2 flex-shrink-0 transition-all duration-300 ${image === src ? 'ring-[#15151B]' : 'ring-transparent opacity-60 hover:opacity-100'}`}
                >
                  <img onError={onImgError} src={src} alt={`${p.name} thumbnail ${i}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6 lg:py-2">
          <div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs font-bold text-[#7557F6] uppercase tracking-wider">{typeof p.brand === 'object' ? p.brand.name : 'NEXORA'}</span>
              <button
                onClick={toggleWish}
                className={`p-2.5 rounded-md border border-[#E8E8EE] transition-all ${wished ? 'bg-red-50 border-red-200 text-red-500' : 'hover:bg-[#F7F7F9] text-[#777783]'}`}
                title="Wishlist"
              >
                <Heart className={`w-5 h-5 ${wished ? 'fill-current' : ''}`} />
              </button>
            </div>
            <h1 className="display text-4xl lg:text-6xl text-[#15151B] mt-2 leading-[.98]">{p.name}</h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className={`w-4 h-4 ${i < Math.floor(p.rating) ? 'fill-amber-400 text-amber-400' : 'text-[#E8E8EE] fill-[#E8E8EE]'}`} />
              ))}
            </div>
            <span className="text-sm font-semibold text-[#1A1A22]">{p.rating.toFixed(1)}</span>
            <span className="text-sm text-[#777783]">({p.reviewCount} customer reviews)</span>
          </div>
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2 py-5 border-y border-[#E8E8EE]">
            <span className="text-4xl font-black tracking-tight text-[#1A1A22]">₹{price.toLocaleString('en-IN')}</span>
            {original > price && <span className="text-lg text-[#777783] line-through">₹{original.toLocaleString('en-IN')}</span>}
            <span className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-1 rounded-md">+ 18% GST at checkout</span>
          </div>
          <p className="text-[#777783] text-sm leading-relaxed">{p.shortDescription || p.description}</p>
          {p.colors && p.colors.length > 0 && (
            <div>
              <span className="text-xs font-bold text-[#1A1A22] uppercase tracking-wider block mb-2">
                Color: <span className="font-semibold text-[#7557F6]">{color}</span>
              </span>
              <div className="flex flex-wrap gap-2.5">
                {p.colors.map((c) => (
                  <button
                    key={c}
                    onClick={() => setColor(c)}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-all ${color === c ? 'border-[#7557F6] bg-[#7557F6]/10 text-[#7557F6]' : 'border-[#E8E8EE] bg-white text-[#1A1A22] hover:border-gray-400'}`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}
          {variants.map((v, vi) => (
            <div key={v.label}>
              <span className="text-xs font-bold text-[#1A1A22] uppercase tracking-wider block mb-2">
                {v.label}: <span className="font-semibold text-[#7557F6]">{variantSel[vi]}</span>
              </span>
              <div className="flex flex-wrap gap-2.5">
                {v.options.map((o) => (
                  <button
                    key={o}
                    onClick={() => setVariantSel((s) => s.map((x, k) => (k === vi ? o : x)))}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-all ${
                      variantSel[vi] === o ? 'border-[#7557F6] bg-[#7557F6] text-white shadow-sm' : 'border-[#E8E8EE] bg-white text-[#1A1A22] hover:border-gray-400'
                    }`}
                  >
                    {o}
                  </button>
                ))}
              </div>
            </div>
          ))}
          <div className="flex items-center gap-6">
            <div>
              <span className="text-xs font-bold text-[#777783] uppercase tracking-wider block mb-1.5">Quantity</span>
              <div className="flex items-center border border-[#E8E8EE] rounded-md overflow-hidden bg-[#F7F7F9]">
                <button onClick={() => setQty(Math.max(1, qty - 1))} className="px-3 py-1.5 font-bold text-gray-600 hover:bg-gray-200">
                  -
                </button>
                <span className="px-4 py-1.5 font-semibold text-sm text-[#1A1A22]">{qty}</span>
                <button onClick={() => setQty(Math.min(maxQty, qty + 1))} className="px-3 py-1.5 font-bold text-gray-600 hover:bg-gray-200">
                  +
                </button>
              </div>
            </div>
            <div>
              <span className="text-xs font-bold text-[#777783] uppercase tracking-wider block mb-1.5">Availability</span>
              {available > 0 ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1.5 rounded-md">
                  <Check className="w-3.5 h-3.5" /> In Stock ({available} units)
                </span>
              ) : (
                <span className="text-xs font-semibold text-red-600 bg-red-50 px-2.5 py-1.5 rounded-md">Out of Stock</span>
              )}
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              onClick={addToCart}
              disabled={adding || available === 0}
              className="flex-1 py-4 px-6 rounded-full bg-[#15151B] hover:bg-[#7557F6] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-[0_14px_40px_-14px_rgba(21,21,27,0.6)] transition-all duration-300 active:scale-[.98] disabled:opacity-50"
            >
              <ShoppingCart className="w-4 h-4" />
              {adding ? 'Adding...' : 'Add to Cart'}
            </button>
            <button
              onClick={buyNow}
              disabled={adding || available === 0}
              className="flex-1 py-4 px-6 rounded-full border border-[#15151B] text-[#15151B] hover:bg-[#15151B] hover:text-white font-semibold text-sm transition-all duration-300 active:scale-[.98] disabled:opacity-50"
            >
              Buy Now
            </button>
          </div>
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
          <div className="grid grid-cols-3 gap-3 pt-4 border-t border-[#E8E8EE]">
            {[
              [Truck, 'Express Shipping'],
              [ShieldCheck, '1 Year Warranty'],
              [RotateCcw, 'Easy Returns'],
            ].map(([Icon, label]) => (
              <div key={label} className="flex flex-col items-center text-center p-2 rounded-md bg-[#F7F7F9]">
                <Icon className="w-5 h-5 text-[#7557F6] mb-1" />
                <span className="text-[11px] font-semibold text-[#1A1A22]">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="surface-panel rounded-[1.5rem] p-6 lg:p-10 mb-16">
        <div className="flex gap-8 border-b border-[#E8E8EE] pb-4 mb-6">
          <button onClick={() => setTab('specs')} className={`font-bold text-base transition-colors relative pb-4 ${tab === 'specs' ? 'text-[#7557F6]' : 'text-[#777783] hover:text-[#1A1A22]'}`}>
            Technical Specifications
            {tab === 'specs' && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#7557F6] rounded-full" />}
          </button>
          <button onClick={() => setTab('reviews')} className={`font-bold text-base transition-colors relative pb-4 ${tab === 'reviews' ? 'text-[#7557F6]' : 'text-[#777783] hover:text-[#1A1A22]'}`}>
            Customer Reviews ({reviews.length})
            {tab === 'reviews' && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#7557F6] rounded-full" />}
          </button>
        </div>
        {tab === 'specs' ? (
          <div>
            <h3 className="text-lg font-bold text-[#1A1A22] mb-4">Detailed Specifications</h3>
            {p.specifications && p.specifications.length > 0 ? (
              <div className="divide-y divide-[#E8E8EE] max-w-2xl border border-[#E8E8EE] rounded-2xl overflow-hidden">
                {p.specifications.map((s, i) => (
                  <div key={i} className="grid grid-cols-2 p-3.5 text-sm bg-white hover:bg-[#F7F7F9]">
                    <span className="font-semibold text-[#777783]">{s.key}</span>
                    <span className="text-[#1A1A22] font-medium">{s.value}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[#777783] text-sm">{p.description}</p>
            )}
          </div>
        ) : (
          <div className="space-y-8">
            <div className="space-y-4">
              {reviews.length === 0 ? (
                <p className="text-[#777783] text-sm">No reviews yet. Be the first to review this product!</p>
              ) : (
                reviews.map((r) => (
                  <div key={r._id} className="p-4 rounded-2xl bg-[#F7F7F9] border border-[#E8E8EE]">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-semibold text-sm text-[#1A1A22]">{r.userName}</span>
                      <div className="flex gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className={`w-3.5 h-3.5 ${i < r.rating ? 'fill-amber-400 text-amber-400' : 'text-gray-300 fill-gray-300'}`} />
                        ))}
                      </div>
                    </div>
                    <p className="font-semibold text-xs text-[#1A1A22] mb-1">{r.title}</p>
                    <p className="text-xs text-[#777783]">{r.comment}</p>
                  </div>
                ))
              )}
            </div>
            {user?.role === 'user' ? (
              <form onSubmit={submitReview} className="border-t border-[#E8E8EE] pt-6 max-w-xl space-y-4">
                <h4 className="font-bold text-sm text-[#1A1A22]">Write a Review</h4>
                {submitted && <div className="p-3 bg-green-50 text-green-700 text-xs rounded-xl font-medium">Thank you! Your review has been submitted.</div>}
                {reviewError && <div className="p-3 bg-red-50 text-red-600 text-xs rounded-xl font-medium">{reviewError}</div>}
                <div>
                  <span className="text-xs text-[#777783] block mb-1">Rating</span>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button key={n} type="button" onClick={() => setRating(n)} className="p-1 hover:scale-110 transition-transform">
                        <Star className={`w-5 h-5 ${n <= rating ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}`} />
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <input type="text" placeholder="Review headline / summary" value={title} onChange={(e) => setTitle(e.target.value)} required className="w-full px-3 py-2 border border-[#E8E8EE] rounded-xl text-sm" />
                </div>
                <div>
                  <textarea
                    placeholder="Write your honest experience with the product..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    required
                    rows={3}
                    className="w-full px-3 py-2 border border-[#E8E8EE] rounded-xl text-sm"
                  />
                </div>
                <button type="submit" disabled={submitting} className="px-6 py-2 bg-[#7557F6] text-white rounded-xl text-xs font-semibold hover:bg-[#6344e8] disabled:opacity-50">
                  {submitting ? 'Submitting...' : 'Post Review'}
                </button>
              </form>
            ) : (
              <div className="p-4 bg-[#F7F7F9] rounded-xl text-center text-xs text-[#777783]">
                Please{' '}
                <Link to="/login" className="text-[#7557F6] font-semibold underline">
                  sign in
                </Link>{' '}
                to write a review.
              </div>
            )}
          </div>
        )}
      </div>

      {related.length > 0 && (
        <section className="mb-16">
          <p className="editorial-kicker mb-3">Complete the set</p>
          <h2 className="section-title mb-8">
            You may also <em>like</em>
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {related.map((r) => (
              <ProductCard key={r._id} product={r} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
