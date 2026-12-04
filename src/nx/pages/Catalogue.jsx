// Port of `_a` (texts/publicapp.txt 4443–4878)
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArrowUpDown, Check, Filter, RotateCcw, Search, SlidersHorizontal } from 'lucide-react'
import { productsApi } from '../../lib/api'
import ProductCard from '../ProductCard'

const EMPTY_PAGE = { page: 1, limit: 12, total: 0, pages: 1 }

export default function Catalogue() {
  const [params, setParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [brands, setBrands] = useState([])
  const [pagination, setPagination] = useState(EMPTY_PAGE)
  const [loading, setLoading] = useState(true)
  const [mobileFilters, setMobileFilters] = useState(false)
  const [category, setCategory] = useState(params.get('category') || '')
  const [brand, setBrand] = useState(params.get('brand') || '')
  const [minPrice, setMinPrice] = useState(params.get('minPrice') || '')
  const [maxPrice, setMaxPrice] = useState(params.get('maxPrice') || '')
  const [rating, setRating] = useState(params.get('rating') || '')
  const [failed, setFailed] = useState(false)
  const [sort, setSort] = useState(params.get('sort') || '-createdAt')
  const [search, setSearch] = useState(params.get('search') || '')

  useEffect(() => {
    Promise.all([productsApi.getCategories(), productsApi.getBrands()])
      .then(([c, b]) => {
        setCategories(c || [])
        setBrands(b || [])
      })
      .catch(console.error)
  }, [])

  useEffect(() => {
    setCategory(params.get('category') || '')
    setBrand(params.get('brand') || '')
    setMinPrice(params.get('minPrice') || '')
    setMaxPrice(params.get('maxPrice') || '')
    setRating(params.get('rating') || '')
    setSort(params.get('sort') || '-createdAt')
    setSearch(params.get('search') || '')
    let cancelled = false
    ;(async () => {
      setLoading(true)
      setFailed(false)
      try {
        const res = await productsApi.getProducts({
          category: params.get('category') || undefined,
          brand: params.get('brand') || undefined,
          minPrice: params.get('minPrice') ? Number(params.get('minPrice')) : undefined,
          maxPrice: params.get('maxPrice') ? Number(params.get('maxPrice')) : undefined,
          rating: params.get('rating') ? Number(params.get('rating')) : undefined,
          sort: params.get('sort') || undefined,
          search: params.get('search') || undefined,
          page: params.get('page') ? Number(params.get('page')) : 1,
          featured: params.get('featured') === 'true' ? true : undefined,
          trending: params.get('trending') === 'true' ? true : undefined,
          newArrival: params.get('newArrival') === 'true' ? true : undefined,
          limit: 12,
        })
        if (cancelled) return
        setProducts(res.products || [])
        setPagination(res.pagination || EMPTY_PAGE)
      } catch (e) {
        console.error('Failed to load products', e)
        if (!cancelled) {
          setProducts([])
          setFailed(true)
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [params])

  const apply = () => {
    const q = new URLSearchParams()
    if (category) q.set('category', category)
    if (brand) q.set('brand', brand)
    if (minPrice) q.set('minPrice', minPrice)
    if (maxPrice) q.set('maxPrice', maxPrice)
    if (rating) q.set('rating', rating)
    if (sort) q.set('sort', sort)
    if (search) q.set('search', search)
    q.set('page', '1')
    setParams(q)
    setMobileFilters(false)
  }
  const reset = () => {
    setCategory('')
    setBrand('')
    setMinPrice('')
    setMaxPrice('')
    setRating('')
    setSort('-createdAt')
    setSearch('')
    setParams(new URLSearchParams())
    setMobileFilters(false)
  }
  const goPage = (n) => {
    const q = new URLSearchParams(params)
    q.set('page', String(n))
    setParams(q)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="container mx-auto px-4 py-10 md:py-14">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-10 pb-8 border-b border-[#E8E8EE]">
        <div>
          <p className="editorial-kicker mb-3">All collections</p>
          <h1 className="catalogue-heading text-4xl md:text-5xl font-bold text-[#1A1A22]">Explore Catalogue</h1>
          <p className="text-[#777783] text-sm mt-1">
            {failed && <span className="text-red-600 font-medium">Could not load products. Check your connection and try again. </span>}
            Showing {products.length} of {pagination.total} premium electronics
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative flex-1 md:w-64">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && apply()}
              placeholder="Search in catalogue..."
              className="w-full px-3 py-2.5 pl-9 bg-white border border-[#E8E8EE] rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#7557F6]/30"
            />
            <Search className="w-4 h-4 text-[#777783] absolute left-3 top-1/2 -translate-y-1/2" />
          </div>
          <div className="relative">
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value)
                const q = new URLSearchParams(params)
                q.set('sort', e.target.value)
                q.delete('page')
                setParams(q)
              }}
              className="px-3 py-2.5 bg-white border border-[#E8E8EE] rounded-md text-sm font-medium text-[#1A1A22] focus:outline-none focus:ring-2 focus:ring-[#7557F6]/30 appearance-none pr-8 cursor-pointer"
            >
              <option value="-createdAt">Newest First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="popular">Most Popular</option>
            </select>
            <ArrowUpDown className="w-3.5 h-3.5 text-[#777783] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
          <button onClick={() => setMobileFilters(!mobileFilters)} className="md:hidden p-2.5 bg-white border border-[#E8E8EE] rounded-md text-[#1A1A22] flex items-center justify-center">
            <SlidersHorizontal className="w-4 h-4 text-[#7557F6]" />
          </button>
        </div>
      </div>

      <div className="flex gap-8 lg:gap-10 items-start">
        <aside className="hidden md:block w-64 surface-panel rounded-xl p-5 sticky top-24 space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-[#E8E8EE]">
            <span className="font-semibold text-[#1A1A22] flex items-center gap-2">
              <Filter className="w-4 h-4 text-[#7557F6]" /> Filters
            </span>
            <button onClick={reset} className="text-xs text-[#7557F6] hover:underline flex items-center gap-1 font-medium">
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
          </div>
          <div>
            <h4 className="text-xs font-bold text-[#777783] uppercase tracking-wider mb-3">Category</h4>
            <div className="space-y-2">
              <label className="flex items-center gap-2.5 text-sm cursor-pointer group">
                <input type="radio" name="category" checked={!category} onChange={() => setCategory('')} className="accent-[#7557F6]" />
                <span className={category ? 'text-[#1A1A22]' : 'font-semibold text-[#7557F6]'}>All Categories</span>
              </label>
              {categories.map((c) => (
                <label key={c._id} className="flex items-center gap-2.5 text-sm cursor-pointer group">
                  <input type="radio" name="category" checked={category === c.slug} onChange={() => setCategory(c.slug)} className="accent-[#7557F6]" />
                  <span className={category === c.slug ? 'font-semibold text-[#7557F6]' : 'text-[#1A1A22]'}>{c.name}</span>
                </label>
              ))}
            </div>
          </div>
          <div>
            <h4 className="text-xs font-bold text-[#777783] uppercase tracking-wider mb-3">Brand</h4>
            <div className="space-y-2 max-h-40 overflow-y-auto pr-1" data-lenis-prevent>
              <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                <input type="radio" name="brand" checked={!brand} onChange={() => setBrand('')} className="accent-[#7557F6]" />
                <span className={brand ? 'text-[#1A1A22]' : 'font-semibold text-[#7557F6]'}>All Brands</span>
              </label>
              {brands.map((b) => (
                <label key={b._id} className="flex items-center gap-2.5 text-sm cursor-pointer">
                  <input type="radio" name="brand" checked={brand === b.slug} onChange={() => setBrand(b.slug)} className="accent-[#7557F6]" />
                  <span className={brand === b.slug ? 'font-semibold text-[#7557F6]' : 'text-[#1A1A22]'}>{b.name}</span>
                </label>
              ))}
            </div>
          </div>
          <div>
            <h4 className="text-xs font-bold text-[#777783] uppercase tracking-wider mb-3">Price Range (₹)</h4>
            <div className="grid grid-cols-2 gap-2">
              <input type="number" placeholder="Min" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} className="w-full px-2.5 py-1.5 bg-[#F7F7F9] border border-[#E8E8EE] rounded-lg text-xs" />
              <input type="number" placeholder="Max" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} className="w-full px-2.5 py-1.5 bg-[#F7F7F9] border border-[#E8E8EE] rounded-lg text-xs" />
            </div>
          </div>
          <div>
            <h4 className="text-xs font-bold text-[#777783] uppercase tracking-wider mb-3">Customer Rating</h4>
            <div className="space-y-1.5">
              {[4, 3, 2].map((n) => (
                <button
                  key={n}
                  onClick={() => setRating(rating === String(n) ? '' : String(n))}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors ${rating === String(n) ? 'bg-[#7557F6] text-white font-medium' : 'hover:bg-[#F7F7F9] text-[#1A1A22]'}`}
                >
                  <span>{n} Stars &amp; Above</span>
                  {rating === String(n) && <Check className="w-3.5 h-3.5" />}
                </button>
              ))}
            </div>
          </div>
          <button onClick={apply} className="w-full py-2.5 bg-[#7557F6] hover:bg-[#6344e8] text-white rounded-md text-sm font-semibold transition-all shadow-md shadow-[#7557F6]/20">
            Apply Filters
          </button>
        </aside>

        {mobileFilters && (
          <div className="fixed inset-0 z-50 bg-black/50 flex justify-end md:hidden">
            <div className="w-4/5 max-w-sm bg-white h-full p-6 overflow-y-auto space-y-6 shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#E8E8EE] pb-4">
                <span className="font-bold text-lg text-[#1A1A22]">Filter Products</span>
                <button onClick={() => setMobileFilters(false)} className="text-gray-500 font-semibold text-lg">
                  ✕
                </button>
              </div>
              <div>
                <h4 className="font-semibold text-sm mb-2 text-[#777783]">Categories</h4>
                <div className="space-y-1">
                  <button onClick={() => setCategory('')} className={`block w-full text-left px-3 py-1.5 text-sm rounded-lg ${category ? 'text-gray-700' : 'bg-[#7557F6] text-white'}`}>
                    All Categories
                  </button>
                  {categories.map((c) => (
                    <button key={c._id} onClick={() => setCategory(c.slug)} className={`block w-full text-left px-3 py-1.5 text-sm rounded-lg ${category === c.slug ? 'bg-[#7557F6] text-white' : 'text-gray-700'}`}>
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>
              <div className="pt-4 flex gap-3">
                <button onClick={reset} className="flex-1 py-2.5 border border-[#E8E8EE] rounded-md text-sm font-medium">
                  Reset
                </button>
                <button onClick={apply} className="flex-1 py-2.5 bg-[#7557F6] text-white rounded-md text-sm font-semibold">
                  Apply
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="flex-1 min-w-0">
          {loading ? (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="bg-white rounded-2xl border border-[#E8E8EE] overflow-hidden">
                  <div className="shimmer h-60" />
                  <div className="p-4 space-y-3">
                    <div className="shimmer h-4 rounded-full w-3/4" />
                    <div className="shimmer h-4 rounded-full w-1/2" />
                    <div className="shimmer h-8 rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="surface-panel rounded-xl p-12 text-center">
              <div className="w-16 h-16 bg-[#7557F6]/10 text-[#7557F6] rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-[#1A1A22] mb-2">No products found</h3>
              <p className="text-[#777783] text-sm max-w-md mx-auto mb-6">We couldn't find any items matching your selected criteria. Try adjusting or clearing your filters.</p>
              <button onClick={reset} className="px-6 py-2.5 bg-[#7557F6] text-white rounded-md text-sm font-semibold hover:bg-[#6344e8] transition-colors">
                Clear All Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
                {products.map((p) => (
                  <ProductCard key={p._id} product={p} />
                ))}
              </div>
              {pagination.pages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-12">
                  <button
                    disabled={pagination.page <= 1}
                    onClick={() => goPage(pagination.page - 1)}
                    className="px-4 py-2 bg-white border border-[#E8E8EE] rounded-xl text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#F7F7F9]"
                  >
                    Previous
                  </button>
                  {Array.from({ length: pagination.pages }).map((_, i) => {
                    const n = i + 1
                    return (
                      <button
                        key={n}
                        onClick={() => goPage(n)}
                        className={`w-10 h-10 rounded-xl text-sm font-semibold transition-colors ${
                          pagination.page === n ? 'bg-[#7557F6] text-white shadow-md shadow-[#7557F6]/30' : 'bg-white border border-[#E8E8EE] text-[#1A1A22] hover:bg-[#F7F7F9]'
                        }`}
                      >
                        {n}
                      </button>
                    )
                  })}
                  <button
                    disabled={pagination.page >= pagination.pages}
                    onClick={() => goPage(pagination.page + 1)}
                    className="px-4 py-2 bg-white border border-[#E8E8EE] rounded-xl text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#F7F7F9]"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
