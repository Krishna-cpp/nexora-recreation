// Port of `dt` (texts/publicapp.txt 3317–3561)
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Heart, Plus, Star } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { cartApi, wishlistApi } from '../lib/api'
import { Tilt } from './fx'
import { errorMessage, inr, onImgError } from './shared'

export default function ProductCard({ product: p, onWishlistChange }) {
  const { user, wishlistIds, dispatch, refreshCart } = useApp()
  const navigate = useNavigate()
  const location = useLocation()
  const wished = wishlistIds.has(p._id)
  const [adding, setAdding] = useState(false)
  const [added, setAdded] = useState(false)
  const [error, setError] = useState('')

  const toLogin = () => navigate('/login', { state: { from: location.pathname + location.search } })

  const addToCart = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    setAdding(true)
    setError('')
    try {
      await cartApi.addToCart(p, 1, p.colors?.[0], p.variants?.[0]?.options?.[0])
      await refreshCart()
      setAdded(true)
      setTimeout(() => setAdded(false), 1800)
    } catch (err) {
      setError(errorMessage(err, 'Could not add — try again'))
      setTimeout(() => setError(''), 2500)
    } finally {
      setAdding(false)
    }
  }

  const toggleWish = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (user?.role !== 'user') return toLogin()
    const optimistic = new Set(wishlistIds)
    wished ? optimistic.delete(p._id) : optimistic.add(p._id)
    dispatch({ type: 'SET_WISHLIST_IDS', payload: optimistic })
    try {
      const r = await wishlistApi.toggleWishlist(p._id)
      const next = new Set(optimistic)
      r.added ? next.add(p._id) : next.delete(p._id)
      dispatch({ type: 'SET_WISHLIST_IDS', payload: next })
      onWishlistChange?.()
    } catch {
      dispatch({ type: 'SET_WISHLIST_IDS', payload: wishlistIds })
    }
  }

  const img = p.images?.[0]
  const img2 = p.images?.[1]
  const brand = typeof p.brand === 'object' ? p.brand?.name : ''
  const soldOut = p.stock === 0

  return (
    <Tilt max={6} className="rounded-[22px] h-full">
      <div className="group relative h-full flex flex-col bg-white rounded-[22px] border border-[#15151B]/[0.06] overflow-hidden transition-shadow duration-500 hover:shadow-[0_30px_60px_-25px_rgba(21,21,27,0.35)]">
        <Link to={`/products/${p.slug}`} className="block" data-cursor="View">
          <div className="relative overflow-hidden bg-[#F2F2F5] aspect-[4/4.4]">
            <img
              src={img}
              alt={p.name}
              loading="lazy"
              onError={onImgError}
              className={`absolute inset-0 w-full h-full object-cover transition-all duration-[900ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.06] ${img2 ? 'group-hover:opacity-0' : ''}`}
            />
            {img2 && (
              <img
                src={img2}
                onError={onImgError}
                alt=""
                aria-hidden="true"
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover opacity-0 scale-[1.08] transition-all duration-[900ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:opacity-100 group-hover:scale-100"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="absolute top-3 left-3 flex flex-wrap gap-1.5" style={{ transform: 'translateZ(30px)' }}>
              {p.discountPercentage > 0 && <span className="mono-label px-2 py-1 bg-[#15151B] text-white rounded-full text-[10px] tracking-[0.06em]">−{p.discountPercentage}%</span>}
              {p.isNewArrival && <span className="mono-label px-2 py-1 bg-white/90 backdrop-blur text-[#15151B] rounded-full text-[10px] tracking-[0.06em]">New</span>}
            </div>
            <button
              onClick={toggleWish}
              aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
              aria-pressed={wished}
              className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center backdrop-blur transition-all duration-300 ${wished ? 'bg-[#15151B] text-[#F6A855]' : 'bg-white/90 text-[#15151B] hover:bg-[#15151B] hover:text-white'}`}
            >
              <motion.span key={String(wished)} initial={{ scale: 0.5 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 600, damping: 14 }}>
                <Heart className={`w-4 h-4 ${wished ? 'fill-current' : ''}`} />
              </motion.span>
            </button>
            {p.stock > 0 && p.stock < 10 && (
              <span className="absolute bottom-3 left-3 mono-label text-[10px] tracking-[0.06em] px-2 py-1 rounded-full bg-[#F6A855] text-[#15151B]">Only {p.stock} left</span>
            )}
            {soldOut && <span className="absolute bottom-3 left-3 mono-label text-[10px] tracking-[0.06em] px-2 py-1 rounded-full bg-white text-[#777783]">Sold out</span>}
          </div>
          <div className="px-4 pt-4 pb-2">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <p className="mono-label text-[10px] text-[#777783]">{brand}</p>
              <span className="flex items-center gap-1 text-xs text-[#15151B]/70">
                <Star className="w-3 h-3 fill-[#F6A855] text-[#F6A855]" />
                <span className="tabular-nums font-medium">{p.rating?.toFixed(1)}</span>
                <span className="text-[#777783]">({p.reviewCount})</span>
              </span>
            </div>
            <h3 className="font-display font-semibold text-[16px] leading-snug tracking-[-0.01em] text-[#15151B] line-clamp-2 min-h-[2.6em]">{p.name}</h3>
          </div>
        </Link>
        <div className="mt-auto px-4 pb-4 pt-1 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="font-display text-xl font-semibold tracking-[-0.02em] text-[#15151B] tabular-nums">{inr(p.price)}</p>
            {p.originalPrice > p.price ? (
              <p className="text-xs text-[#777783] line-through tabular-nums">{inr(p.originalPrice)}</p>
            ) : (
              <p className="text-xs text-transparent select-none">.</p>
            )}
          </div>
          <button
            onClick={addToCart}
            disabled={adding || soldOut}
            aria-label={soldOut ? 'Out of stock' : `Add ${p.name} to cart`}
            className={`relative h-11 rounded-full flex items-center justify-center overflow-hidden transition-all duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${
              soldOut ? 'w-11 bg-[#F2F2F5] text-[#B0B0BA] cursor-not-allowed' : added ? 'w-[108px] bg-[#16A34A] text-white' : 'w-11 group-hover:w-[108px] bg-[#15151B] hover:bg-[#7557F6] text-white'
            }`}
          >
            <AnimatePresence mode="wait" initial={false}>
              {adding ? (
                <motion.span key="load" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <span className="block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                </motion.span>
              ) : added ? (
                <motion.span key="ok" initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap">
                  <Check className="w-4 h-4" /> Added
                </motion.span>
              ) : (
                <motion.span key="add" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap">
                  <Plus className="w-4 h-4 flex-shrink-0" />
                  <span className="hidden group-hover:inline">Add</span>
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
        <AnimatePresence>
          {error && (
            <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="absolute bottom-[70px] right-4 text-[11px] font-medium bg-red-600 text-white px-2.5 py-1 rounded-full">
              {error}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </Tilt>
  )
}
