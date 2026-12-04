// Port of `La` (texts/publicapp.txt 4352–4442)
import { useEffect, useState } from 'react'
import { http, productsApi } from '../../lib/api'
import Hero from '../home/Hero'
import { Departments, Manifesto, Marquee, TheEdit } from '../home/Sections1'
import { Customers, Partners, Promo, Spotlight, Trust } from '../home/Sections2'

export default function Home() {
  const [edit, setEdit] = useState({ featured: [], trending: [], new: [] })
  const [spotlight, setSpotlight] = useState([])
  const [counts, setCounts] = useState({})
  const [total, setTotal] = useState(0)
  const [promo, setPromo] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      setLoading(true)
      try {
        const [featured, trending, fresh, all] = await Promise.all([
          productsApi.getProducts({ featured: true, limit: 8 }),
          productsApi.getProducts({ trending: true, limit: 8 }),
          productsApi.getProducts({ newArrival: true, limit: 8 }),
          productsApi.getProducts({ limit: 50, sort: 'rating' }),
        ])
        if (cancelled) return
        setEdit({ featured: featured.products, trending: trending.products, new: fresh.products })
        setTotal(all.pagination?.total || all.products.length)
        const c = {}
        all.products.forEach((p) => {
          const slug = typeof p.category === 'object' ? p.category?.slug : undefined
          if (slug) c[slug] = (c[slug] || 0) + 1
        })
        setCounts(c)
        // one device per category, highest rated first
        const seen = new Set()
        const picks = all.products.filter((p) => {
          const slug = typeof p.category === 'object' ? p.category.slug : String(p.category)
          if (seen.has(slug)) return false
          seen.add(slug)
          return true
        })
        setSpotlight(picks.length >= 4 ? picks.slice(0, 6) : all.products.slice(0, 6))
      } catch (e) {
        console.error(e)
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    http
      .get('/promotions')
      .then((res) => {
        if (cancelled) return
        const active = (res.data?.promotions || []).find((p) => p.isActive !== false && (!p.endDate || new Date(p.endDate).getTime() > Date.now()))
        setPromo(active || null)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="overflow-x-clip">
      <Hero />
      <Marquee />
      <Manifesto productTotal={total} />
      <Departments counts={counts} />
      <TheEdit data={edit} loading={loading} />
      <Spotlight products={spotlight} />
      <Promo promo={promo} />
      <Trust />
      <Partners />
      <Customers />
    </div>
  )
}
