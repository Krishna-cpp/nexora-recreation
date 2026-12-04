// Port of `Hs` (texts/publicapp.txt 817–1491)
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion'
import { ArrowUpRight, ChevronDown, CornerDownLeft, Heart, LogOut, Menu, Package, Search, ShoppingBag, User, X } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { productsApi } from '../lib/api'
import { CATEGORIES, EASE, EASE_IN_OUT, inr, useDebounced } from './shared'

const LogoMark = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 19V5l14 14V5" />
  </svg>
)

export default function Navbar({ overlay = false }) {
  const { user, logout, cartItemCount, wishlistIds } = useApp()
  const navigate = useNavigate()
  const location = useLocation()
  const [query, setQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [results, setResults] = useState([])
  const [activeResult, setActiveResult] = useState(-1)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [shopOpen, setShopOpen] = useState(false)
  const [shopIndex, setShopIndex] = useState(0)
  const [userOpen, setUserOpen] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const shopRef = useRef(null)
  const userRef = useRef(null)
  const searchRef = useRef(null)
  const inputRef = useRef(null)
  const closeTimer = useRef()
  const navRef = useRef(null)
  const [menuTop, setMenuTop] = useState(72)
  const debounced = useDebounced(query.trim(), 180)
  const { scrollY } = useScroll()

  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0
    setScrolled(y > 40)
    setHidden(!(shopOpen || userOpen || mobileOpen || searchOpen) && y > prev && y > 240)
  })

  useEffect(() => {
    setShopOpen(false)
    setUserOpen(false)
    setMobileOpen(false)
    setSearchOpen(false)
  }, [location.pathname, location.search])

  useEffect(() => {
    const onDown = (e) => {
      const t = e.target
      if (shopRef.current && !shopRef.current.contains(t)) setShopOpen(false)
      if (userRef.current && !userRef.current.contains(t)) setUserOpen(false)
      if (searchRef.current && !searchRef.current.contains(t)) setSearchOpen(false)
    }
    const onKey = (e) => {
      const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target?.tagName)
      if ((e.key === '/' && !typing) || (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey))) {
        e.preventDefault()
        inputRef.current?.focus()
        setSearchOpen(true)
      }
      if (e.key === 'Escape') {
        setShopOpen(false)
        setUserOpen(false)
        setSearchOpen(false)
        inputRef.current?.blur()
      }
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    if (debounced.length < 2) {
      setResults([])
      return
    }
    productsApi
      .getProducts({ search: debounced, limit: 5 })
      .then((r) => {
        if (cancelled) return
        setResults(r.products.slice(0, 5))
        setActiveResult(-1)
      })
      .catch(() => !cancelled && setResults([]))
    return () => {
      cancelled = true
    }
  }, [debounced])

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [mobileOpen])

  const submit = (e) => {
    e?.preventDefault()
    if (activeResult >= 0 && results[activeResult]) navigate(`/products/${results[activeResult].slug}`)
    else if (query.trim()) navigate(`/products?search=${encodeURIComponent(query.trim())}`)
    else return
    setQuery('')
    setSearchOpen(false)
    inputRef.current?.blur()
  }
  const onSearchKey = (e) => {
    if (!results.length) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveResult((i) => (i + 1) % results.length)
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveResult((i) => (i <= 0 ? results.length - 1 : i - 1))
    }
  }
  const openShop = () => {
    clearTimeout(closeTimer.current)
    setShopOpen(true)
  }
  const closeShopSoon = () => {
    closeTimer.current = setTimeout(() => setShopOpen(false), 160)
  }

  const onDark = overlay && !scrolled && !shopOpen
  const showResults = searchOpen && query.trim().length >= 2
  const iconBtn = `relative p-2.5 rounded-full transition-colors ${onDark ? 'text-white/80 hover:text-white hover:bg-white/10' : 'text-[#15151B]/70 hover:text-[#15151B] hover:bg-[#15151B]/5'}`
  const linkTone = onDark ? 'text-white/75 hover:text-white' : 'text-[#15151B]/70 hover:text-[#15151B]'
  const cat = CATEGORIES[shopIndex]

  return (
    <motion.nav
      ref={navRef}
      animate={{ y: hidden ? -96 : 0 }}
      transition={{ duration: 0.4, ease: EASE }}
      className={`sticky top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-500 border-b ${onDark ? 'bg-transparent border-transparent' : 'bg-white/80 backdrop-blur-2xl backdrop-saturate-150 border-[#15151B]/[0.06]'}`}
    >
      <div className="container mx-auto px-4">
        <div className="flex items-center gap-3 lg:gap-6 h-[72px]">
          <Link to="/" className="flex items-center gap-2.5 flex-shrink-0 group" aria-label="NEXORA home">
            <span className={`relative w-8 h-8 rounded-[10px] flex items-center justify-center overflow-hidden transition-colors ${onDark ? 'bg-white text-[#0A0A0F]' : 'bg-[#15151B] text-white'}`}>
              <LogoMark />
              <span className="absolute inset-0 flex items-center justify-center bg-[#7557F6] text-white translate-y-full group-hover:translate-y-0 transition-transform duration-500">
                <LogoMark />
              </span>
            </span>
            <span className={`display text-[19px] tracking-[-0.03em] transition-colors ${onDark ? 'text-white' : 'text-[#15151B]'}`}>nexora</span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            <div ref={shopRef} className="relative" onMouseEnter={openShop} onMouseLeave={closeShopSoon}>
              <button onClick={() => setShopOpen((o) => !o)} aria-expanded={shopOpen} className={`flex items-center gap-1 px-3 py-2 text-sm font-medium transition-colors ${linkTone}`}>
                Shop
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-300 ${shopOpen ? 'rotate-180' : ''}`} />
              </button>
              <AnimatePresence>
                {shopOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.25, ease: EASE }}
                    className="absolute left-0 top-full mt-3 w-[640px] bg-white rounded-3xl shadow-[0_30px_80px_-20px_rgba(10,10,15,0.35)] border border-[#15151B]/[0.06] overflow-hidden z-50 grid grid-cols-[1fr_260px]"
                  >
                    <div className="p-3">
                      <p className="mono-label text-[#777783] px-3 pt-2 pb-3">Categories</p>
                      {CATEGORIES.map((c, i) => {
                        const Icon = c.icon
                        return (
                          <Link
                            key={c.slug}
                            to={`/products?category=${c.slug}`}
                            onMouseEnter={() => setShopIndex(i)}
                            className="group flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-[#F4F4F7] transition-colors"
                          >
                            <span className="w-9 h-9 rounded-lg bg-[#F4F4F7] group-hover:bg-white flex items-center justify-center transition-colors" style={{ color: c.accent }}>
                              <Icon className="w-4 h-4" />
                            </span>
                            <span className="flex-1">
                              <span className="block text-sm font-semibold text-[#15151B]">{c.name}</span>
                              <span className="block text-xs text-[#777783] line-clamp-1">{c.tagline}</span>
                            </span>
                            <ArrowUpRight className="w-4 h-4 text-[#15151B]/30 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                          </Link>
                        )
                      })}
                    </div>
                    <Link to={`/products?category=${cat.slug}`} className="relative block bg-[#0A0A0F] overflow-hidden">
                      <AnimatePresence mode="popLayout">
                        <motion.img
                          key={shopIndex}
                          src={cat.image}
                          alt=""
                          initial={{ opacity: 0, scale: 1.12 }}
                          animate={{ opacity: 0.85, scale: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.6, ease: EASE }}
                          className="absolute inset-0 w-full h-full object-cover"
                        />
                      </AnimatePresence>
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                      <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
                        <p className="mono-label text-white/60 mb-1">{cat.index} / 06</p>
                        <p className="display text-2xl">{cat.name}</p>
                        <p className="text-xs text-white/70 mt-1 flex items-center gap-1">
                          Browse collection <ArrowUpRight className="w-3 h-3" />
                        </p>
                      </div>
                    </Link>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <NavLink to="/products?newArrival=true" className={`px-3 py-2 text-sm font-medium transition-colors ${linkTone}`}>
              New in
            </NavLink>
            <NavLink to="/pc-builder" className={`px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${linkTone}`}>
              PC Builder
            </NavLink>
            <NavLink to="/offers" className={`px-3 py-2 text-sm font-medium transition-colors ${linkTone}`}>
              Offers
            </NavLink>
          </div>

          <div ref={searchRef} className="relative flex-1 max-w-md ml-auto hidden md:block">
            <form onSubmit={submit} role="search">
              <div
                className={`relative flex items-center rounded-full border transition-all duration-300 ${
                  searchOpen ? 'bg-white border-[#7557F6]/40 shadow-[0_0_0_4px_rgba(117,87,246,0.12)]' : onDark ? 'bg-white/10 border-white/15' : 'bg-[#15151B]/[0.04] border-transparent'
                }`}
              >
                <Search className={`absolute left-3.5 w-4 h-4 ${searchOpen || !onDark ? 'text-[#777783]' : 'text-white/60'}`} />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onFocus={() => setSearchOpen(true)}
                  onKeyDown={onSearchKey}
                  placeholder="Search devices, brands…"
                  aria-label="Search products"
                  aria-autocomplete="list"
                  className={`w-full bg-transparent pl-10 pr-14 py-2.5 text-sm focus:outline-none ${searchOpen || !onDark ? 'text-[#15151B] placeholder-[#777783]' : 'text-white placeholder-white/50'}`}
                />
                {query ? (
                  <button type="button" onClick={() => setQuery('')} className="absolute right-3 p-1" aria-label="Clear search">
                    <X className="w-3.5 h-3.5 text-[#777783]" />
                  </button>
                ) : (
                  <kbd className={`absolute right-3 font-mono text-[10px] px-1.5 py-0.5 rounded border ${onDark && !searchOpen ? 'border-white/20 text-white/50' : 'border-[#15151B]/10 text-[#777783]'}`}>/</kbd>
                )}
              </div>
            </form>
            <AnimatePresence>
              {showResults && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.2 }}
                  className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-[0_30px_80px_-20px_rgba(10,10,15,0.35)] border border-[#15151B]/[0.06] overflow-hidden z-50"
                  role="listbox"
                >
                  {results.length === 0 ? (
                    <p className="px-4 py-5 text-sm text-[#777783]">No direct matches. Press Enter to search all products.</p>
                  ) : (
                    <ul className="p-2">
                      {results.map((p, i) => (
                        <li key={p._id}>
                          <Link
                            to={`/products/${p.slug}`}
                            onMouseEnter={() => setActiveResult(i)}
                            onClick={() => {
                              setQuery('')
                              setSearchOpen(false)
                            }}
                            className={`flex items-center gap-3 p-2 rounded-xl transition-colors ${activeResult === i ? 'bg-[#F4F4F7]' : ''}`}
                            role="option"
                            aria-selected={activeResult === i}
                          >
                            <img src={p.images?.[0]} alt="" className="w-11 h-11 rounded-lg object-cover bg-[#F4F4F7]" />
                            <span className="flex-1 min-w-0">
                              <span className="block text-sm font-semibold text-[#15151B] truncate">{p.name}</span>
                              <span className="block text-xs text-[#777783]">{typeof p.brand === 'object' ? p.brand.name : ''}</span>
                            </span>
                            <span className="text-sm font-semibold text-[#15151B] tabular-nums">{inr(p.price)}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                  <button type="button" onClick={() => submit()} className="w-full flex items-center justify-between px-4 py-3 border-t border-[#15151B]/[0.06] text-xs text-[#777783] hover:bg-[#F7F7F9]">
                    <span>
                      See all results for “<span className="text-[#15151B] font-medium">{query.trim()}</span>”
                    </span>
                    <CornerDownLeft className="w-3.5 h-3.5" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex items-center gap-0.5 ml-auto md:ml-0">
            <Link to="/wishlist" className={iconBtn} aria-label="Wishlist">
              <Heart className="w-[19px] h-[19px]" />
              {wishlistIds.size > 0 && <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#F6A855] ring-2 ring-white" />}
            </Link>
            <Link to="/cart" className={iconBtn} aria-label={`Cart, ${cartItemCount} items`}>
              <ShoppingBag className="w-[19px] h-[19px]" />
              <AnimatePresence>
                {cartItemCount > 0 && (
                  <motion.span
                    key={cartItemCount}
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 18 }}
                    className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 bg-[#7557F6] text-white text-[10px] font-bold rounded-full flex items-center justify-center tabular-nums"
                  >
                    {cartItemCount > 99 ? '99+' : cartItemCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>
            {user ? (
              <div className="relative" ref={userRef}>
                <button
                  onClick={() => setUserOpen((o) => !o)}
                  aria-expanded={userOpen}
                  className={`flex items-center gap-2 pl-1 pr-2.5 py-1 ml-1 rounded-full border transition-colors ${onDark ? 'border-white/15 hover:bg-white/10' : 'border-[#15151B]/10 hover:bg-[#15151B]/[0.04]'}`}
                >
                  <span className="w-7 h-7 rounded-full bg-[#7557F6] flex items-center justify-center text-white text-xs font-bold">{user.name.charAt(0).toUpperCase()}</span>
                  <span className={`text-sm font-medium hidden lg:block ${onDark ? 'text-white' : 'text-[#15151B]'}`}>{user.name.split(' ')[0]}</span>
                  <ChevronDown className={`w-3 h-3 hidden lg:block ${onDark ? 'text-white/60' : 'text-[#777783]'}`} />
                </button>
                <AnimatePresence>
                  {userOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.98 }}
                      transition={{ duration: 0.2, ease: EASE }}
                      className="absolute right-0 top-full mt-3 w-60 bg-white rounded-2xl shadow-[0_30px_80px_-20px_rgba(10,10,15,0.35)] border border-[#15151B]/[0.06] overflow-hidden z-50 p-1.5"
                    >
                      <div className="px-3 py-3 mb-1">
                        <p className="font-semibold text-[#15151B] text-sm">{user.name}</p>
                        <p className="text-xs text-[#777783] truncate">{user.email}</p>
                      </div>
                      {[
                        { to: '/profile', icon: User, label: 'Profile' },
                        { to: '/orders', icon: Package, label: 'Orders' },
                        { to: '/wishlist', icon: Heart, label: 'Wishlist' },
                      ].map(({ to, icon: Icon, label }) => (
                        <Link key={to} to={to} className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-[#F4F4F7] text-sm text-[#15151B] transition-colors">
                          <Icon className="w-4 h-4 text-[#777783]" />
                          {label}
                        </Link>
                      ))}
                      <button
                        onClick={() => {
                          logout()
                          setUserOpen(false)
                          navigate('/')
                        }}
                        className="flex items-center gap-3 px-3 py-2.5 mt-1 rounded-xl hover:bg-red-50 text-sm text-red-600 transition-colors w-full text-left border-t border-[#15151B]/[0.06]"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link
                to="/login"
                className={`ml-1 flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all ${onDark ? 'bg-white text-[#0A0A0F] hover:bg-[#B5A4FF]' : 'bg-[#15151B] text-white hover:bg-[#7557F6]'}`}
              >
                <User className="w-4 h-4 sm:hidden" />
                <span className="hidden sm:block">Sign in</span>
              </Link>
            )}
            <button
              onClick={() => {
                setMenuTop(navRef.current?.getBoundingClientRect().bottom ?? 72)
                setMobileOpen((o) => !o)
              }}
              className={`${iconBtn} md:hidden`}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.5, ease: EASE_IN_OUT }}
            style={{ top: menuTop }}
            className="md:hidden fixed inset-x-0 bottom-0 bg-[#0A0A0F] text-white overflow-y-auto z-40"
            data-lenis-prevent
          >
            <div className="px-5 py-6 space-y-8">
              <form onSubmit={submit} role="search">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/50" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search devices, brands…"
                    aria-label="Search products"
                    className="w-full pl-11 pr-4 py-3.5 rounded-full bg-white/10 border border-white/10 text-sm text-white placeholder-white/40 focus:outline-none focus:border-[#7557F6]"
                  />
                </div>
              </form>
              <div>
                <p className="mono-label text-white/40 mb-3">Shop</p>
                <ul>
                  {CATEGORIES.map((c, i) => (
                    <motion.li key={c.slug} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.05, ease: EASE, duration: 0.5 }}>
                      <Link to={`/products?category=${c.slug}`} className="flex items-baseline justify-between py-3 border-b border-white/10">
                        <span className="display text-3xl">{c.name}</span>
                        <span className="mono-label text-white/30">{c.index}</span>
                      </Link>
                    </motion.li>
                  ))}
                </ul>
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm">
                {[
                  { to: '/products?newArrival=true', label: 'New in' },
                  { to: '/pc-builder', label: 'PC Builder' },
                  { to: '/offers', label: 'Offers' },
                  { to: '/about', label: 'About' },
                  { to: '/contact', label: 'Contact' },
                  { to: '/faq', label: 'FAQ' },
                  { to: user ? '/orders' : '/login', label: user ? 'Orders' : 'Sign in' },
                ].map((l) => (
                  <Link key={l.to + l.label} to={l.to} className="px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors">
                    {l.label}
                  </Link>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  )
}
