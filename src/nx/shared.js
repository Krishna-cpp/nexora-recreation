// Shared constants/helpers ported from texts/publicapp.txt (lines 749–816).
import { useEffect, useState } from 'react'
import { Smartphone, Laptop, Headphones, Watch, Tablet, Cable } from 'lucide-react'

/** Pe — unsplash URL builder */
export const unsplash = (id, w = 1200) => `https://images.unsplash.com/${id}?w=${w}&q=80&auto=format&fit=crop`

/** Z — category presentation data */
export const CATEGORIES = [
  { name: 'Smartphones', slug: 'smartphones', icon: Smartphone, index: '01', image: unsplash('photo-1511707171634-5f897ff02aa9'), accent: '#7557F6', tagline: 'Flagship cameras, titanium frames, all-day silicon.', headline: 'Pocket-sized *flagships*' },
  { name: 'Laptops', slug: 'laptops', icon: Laptop, index: '02', image: unsplash('photo-1517336714731-489689fd1ca8'), accent: '#4F8BFF', tagline: 'Workstation power that still fits in a backpack.', headline: 'Silicon that *thinks* faster' },
  { name: 'Headphones', slug: 'headphones', icon: Headphones, index: '03', image: unsplash('photo-1505740420928-5e560c06d30e'), accent: '#F6A855', tagline: 'Quiet when you want it. Detail when you need it.', headline: 'Silence, *engineered*' },
  { name: 'Smartwatches', slug: 'smartwatches', icon: Watch, index: '04', image: unsplash('photo-1546868871-7041f2a55e12'), accent: '#34D399', tagline: 'Health sensors and notifications, on your wrist.', headline: 'Time, *re-imagined*' },
  { name: 'Tablets', slug: 'tablets', icon: Tablet, index: '05', image: unsplash('photo-1544244015-0df4b3ffc6b0'), accent: '#F472B6', tagline: 'A sketchbook, a studio and a second screen.', headline: 'Canvas meets *compute*' },
  {
    name: 'Accessories',
    slug: 'accessories',
    icon: Cable,
    index: '06',
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/01/MagSafe_and_USB-C_Cable_Charger_for_iPhone.jpg/960px-MagSafe_and_USB-C_Cable_Charger_for_iPhone.jpg',
    accent: '#22D3EE',
    tagline: 'Chargers, cables and everything in between.',
    headline: 'The *details* that matter',
  },
]

/** qs — partner brands */
export const PARTNER_BRANDS = ['Apple', 'Samsung', 'Sony', 'OnePlus', 'Bose', 'Dell']

/** X — rupee formatter */
export const inr = (n) => `₹${n.toLocaleString('en-IN')}`

/** Te / fe — default easing; jt — preloader & mobile menu easing */
export const EASE = [0.22, 1, 0.36, 1]
export const EASE_IN_OUT = [0.76, 0, 0.24, 1]

/** Ws — debounced value */
export function useDebounced(value, delay) {
  const [v, setV] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay)
    return () => clearTimeout(t)
  }, [value, delay])
  return v
}

/** me — <img onError> fallback (imageFallback chunk was not provided; neutral grey placeholder) */
const FALLBACK =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400'%3E%3Crect width='400' height='400' fill='%23F2F2F5'/%3E%3Cpath d='M170 215l30-35 45 55H155z' fill='%23D6D6DE'/%3E%3Ccircle cx='235' cy='170' r='12' fill='%23D6D6DE'/%3E%3C/svg%3E"
export const onImgError = (e) => {
  const img = e.currentTarget
  if (img.dataset.fallback) return
  img.dataset.fallback = '1'
  img.src = FALLBACK
}

/** te — error message from an API error */
export { errorMessage } from '../lib/api'
