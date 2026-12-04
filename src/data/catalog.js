// Product catalogue in the REFERENCE record shape (texts/appcontent.txt → fallback `sn`, `qn`, `$n`).
// The 9 reference records are copied verbatim; the other 15 devices are converted from our earlier data
// so the per-category counts match what is live on the reference (6 / 2 / 5 / 2 / 2 / 7 = 24).
import { products as legacy } from './products'

export const categoriesData = [
  { _id: 'cat-1', name: 'Smartphones', slug: 'smartphones', description: 'Latest flagship and camera smartphones', icon: '📱' },
  { _id: 'cat-2', name: 'Laptops', slug: 'laptops', description: 'High-performance laptops and ultrabooks', icon: '💻' },
  { _id: 'cat-3', name: 'Headphones', slug: 'headphones', description: 'Noise cancelling headphones and earbuds', icon: '🎧' },
  { _id: 'cat-4', name: 'Smartwatches', slug: 'smartwatches', description: 'Health and fitness smart wearables', icon: '⌚' },
  { _id: 'cat-5', name: 'Tablets', slug: 'tablets', description: 'Creative and professional tablets', icon: '📱' },
  { _id: 'cat-6', name: 'Accessories', slug: 'accessories', description: 'Fast chargers, displays, audio and storage gear', icon: '🔌' },
]

const brandList = [
  { _id: 'br-1', name: 'Apple', slug: 'apple', logo: '🍎' },
  { _id: 'br-2', name: 'Samsung', slug: 'samsung', logo: '📱' },
  { _id: 'br-3', name: 'Sony', slug: 'sony', logo: '🎵' },
  { _id: 'br-4', name: 'OnePlus', slug: 'oneplus', logo: '🔴' },
  { _id: 'br-5', name: 'Bose', slug: 'bose', logo: '🎧' },
  { _id: 'br-6', name: 'Dell', slug: 'dell', logo: '💻' },
  { _id: 'br-7', name: 'Google', slug: 'google', logo: '🔍' },
  { _id: 'br-8', name: 'Anker', slug: 'anker', logo: '🔋' },
  { _id: 'br-9', name: 'Belkin', slug: 'belkin', logo: '🔌' },
]
export const brandsData = brandList

const cat = (slug) => {
  const c = categoriesData.find((x) => x.slug === slug)
  return { _id: c._id, name: c.name, slug: c.slug }
}
const brand = (name) => {
  const b = brandList.find((x) => x.name === name)
  return { _id: b._id, name: b.name, slug: b.slug }
}

/* ── Reference records (verbatim) ─────────────────────────────────────────── */
const reference = [
  {
    _id: 'prod-1',
    name: 'iPhone 16 Pro Max',
    slug: 'iphone-16-pro-max',
    description: 'The ultimate iPhone with A18 Pro chip, 48MP camera system, and titanium design. Features ProMotion display and all-day battery life.',
    shortDescription: 'Most powerful iPhone with A18 Pro chip and 48MP camera',
    price: 134900,
    originalPrice: 149900,
    discountPercentage: 10,
    images: [
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e2/IPhone_16_Pro_Max_Desert_Titanium_Rear.png/960px-IPhone_16_Pro_Max_Desert_Titanium_Rear.png',
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fe/Back_view_of_iPhone_16_Pro_Max_Natural_Titanium.jpg/960px-Back_view_of_iPhone_16_Pro_Max_Natural_Titanium.jpg',
    ],
    category: cat('smartphones'),
    brand: brand('Apple'),
    stock: 45,
    sku: 'NXR-IP16PM-001',
    rating: 4.9,
    reviewCount: 342,
    specifications: [
      { key: 'Processor', value: 'Apple A18 Pro' },
      { key: 'Display', value: '6.9" Super Retina XDR OLED, 120Hz' },
      { key: 'RAM', value: '8GB' },
      { key: 'Battery', value: '4685 mAh' },
    ],
    colors: ['Black Titanium', 'Desert Titanium', 'White Titanium'],
    variants: [{ label: 'Storage', options: ['256GB', '512GB', '1TB'] }],
    tags: ['flagship', 'premium', '5G'],
    isFeatured: true,
    isTrending: true,
    isNewArrival: true,
    soldCount: 1250,
  },
  {
    _id: 'prod-2',
    name: 'Samsung Galaxy S25 Ultra',
    slug: 'samsung-galaxy-s25-ultra',
    description: "Samsung's most advanced smartphone with Snapdragon 8 Elite processor, 200MP camera and built-in S Pen for ultimate productivity.",
    shortDescription: 'Ultimate Android flagship with 200MP camera and S Pen',
    price: 129999,
    originalPrice: 139999,
    discountPercentage: 7,
    images: [
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/25/Samsung_Galaxy_S25_Ultra_Titanium_Silverblue.jpg/960px-Samsung_Galaxy_S25_Ultra_Titanium_Silverblue.jpg',
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a3/S25_Ultra_Titanium_Silver_Blue.jpg/960px-S25_Ultra_Titanium_Silver_Blue.jpg',
    ],
    category: cat('smartphones'),
    brand: brand('Samsung'),
    stock: 38,
    sku: 'NXR-SGS25U-001',
    rating: 4.8,
    reviewCount: 287,
    specifications: [
      { key: 'Processor', value: 'Snapdragon 8 Elite' },
      { key: 'Display', value: '6.9" Dynamic AMOLED 2X, 120Hz' },
      { key: 'RAM', value: '12GB' },
      { key: 'Battery', value: '5000 mAh' },
    ],
    colors: ['Titanium Black', 'Titanium Violet'],
    variants: [{ label: 'Storage', options: ['256GB', '512GB', '1TB'] }],
    tags: ['flagship', 'android', 'S-Pen'],
    isFeatured: true,
    isTrending: true,
    isNewArrival: false,
    soldCount: 980,
  },
  {
    _id: 'prod-3',
    name: 'MacBook Pro 16" M4 Max',
    slug: 'macbook-pro-16-m4-max',
    description: 'The most powerful MacBook Pro ever, with M4 Max chip delivering extraordinary performance for demanding professionals.',
    shortDescription: 'Professional laptop with M4 Max chip',
    price: 299900,
    originalPrice: 329900,
    discountPercentage: 9,
    images: [
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/43/MacBook_Pro_%2816-inch%2C_M4_Pro%2C_Silver%29.jpg/960px-MacBook_Pro_%2816-inch%2C_M4_Pro%2C_Silver%29.jpg',
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/83/Apple_MacBook_Pro_16%22_M2Max.jpg/960px-Apple_MacBook_Pro_16%22_M2Max.jpg',
    ],
    category: cat('laptops'),
    brand: brand('Apple'),
    stock: 20,
    sku: 'NXR-MBP16M4-001',
    rating: 4.9,
    reviewCount: 156,
    specifications: [
      { key: 'Processor', value: 'Apple M4 Max' },
      { key: 'Display', value: '16.2" Liquid Retina XDR, 120Hz' },
      { key: 'RAM', value: '36GB' },
      { key: 'Storage', value: '1TB SSD' },
    ],
    colors: ['Space Black', 'Silver'],
    variants: [{ label: 'RAM', options: ['36GB', '48GB', '64GB'] }],
    tags: ['professional', 'M4', 'premium'],
    isFeatured: true,
    isTrending: false,
    isNewArrival: true,
    soldCount: 342,
  },
  {
    _id: 'prod-4',
    name: 'Sony WH-1000XM6',
    slug: 'sony-wh-1000xm6',
    description: 'Industry-leading noise canceling headphones with exceptional sound quality, 30-hour battery life, and Bluetooth 5.3.',
    shortDescription: 'Best-in-class ANC headphones with 30hr battery',
    price: 29990,
    originalPrice: 34990,
    discountPercentage: 14,
    images: ['https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=800&q=80'],
    category: cat('headphones'),
    brand: brand('Sony'),
    stock: 85,
    sku: 'NXR-SWHXM6-001',
    rating: 4.8,
    reviewCount: 523,
    specifications: [
      { key: 'Driver', value: '40mm HD' },
      { key: 'Battery', value: '30 hours (ANC on)' },
      { key: 'Bluetooth', value: '5.3, LDAC support' },
    ],
    colors: ['Midnight Black', 'Platinum Silver'],
    variants: [],
    tags: ['ANC', 'premium-audio', 'wireless'],
    isFeatured: true,
    isTrending: true,
    isNewArrival: false,
    soldCount: 1876,
  },
  {
    _id: 'prod-5',
    name: 'Apple Watch Series 10',
    slug: 'apple-watch-series-10',
    description: 'The most advanced Apple Watch yet with the thinnest design ever. Features advanced health sensors and S10 chip.',
    shortDescription: 'Most advanced Apple Watch with health monitoring',
    price: 45900,
    originalPrice: 49900,
    discountPercentage: 8,
    images: [
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d6/Apple_Watch_10.png/960px-Apple_Watch_10.png',
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/86/Apple_Watch_Series_10.jpg/960px-Apple_Watch_Series_10.jpg',
    ],
    category: cat('smartwatches'),
    brand: brand('Apple'),
    stock: 65,
    sku: 'NXR-AWS10-001',
    rating: 4.8,
    reviewCount: 445,
    specifications: [
      { key: 'Display', value: '46mm LTPO OLED Retina' },
      { key: 'Chip', value: 'Apple S10' },
      { key: 'Battery', value: 'Up to 18 hours' },
    ],
    colors: ['Midnight', 'Starlight', 'Silver'],
    variants: [{ label: 'Size', options: ['42mm', '46mm'] }],
    tags: ['smartwatch', 'health', 'Apple'],
    isFeatured: true,
    isTrending: true,
    isNewArrival: true,
    soldCount: 876,
  },
  {
    _id: 'prod-6',
    name: 'iPad Pro M4 12.9"',
    slug: 'ipad-pro-m4-129',
    description: 'The ultimate iPad experience with the M4 chip, stunning Ultra Retina XDR display, and Apple Pencil Pro support.',
    shortDescription: 'Professional tablet with M4 chip and Ultra Retina XDR',
    price: 109900,
    originalPrice: 119900,
    discountPercentage: 8,
    images: [
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4e/M4_iPad_Pro_series_-_2.jpg/960px-M4_iPad_Pro_series_-_2.jpg',
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/53/About_iPad_Pro_13-inch_%28M4%29.jpg/960px-About_iPad_Pro_13-inch_%28M4%29.jpg',
    ],
    category: cat('tablets'),
    brand: brand('Apple'),
    stock: 35,
    sku: 'NXR-IPPM4-001',
    rating: 4.9,
    reviewCount: 213,
    specifications: [
      { key: 'Processor', value: 'Apple M4' },
      { key: 'Display', value: '12.9" Ultra Retina XDR OLED' },
      { key: 'Storage', value: '256GB' },
    ],
    colors: ['Space Black', 'Silver'],
    variants: [{ label: 'Storage', options: ['256GB', '512GB', '1TB'] }],
    tags: ['iPad', 'M4', 'creative'],
    isFeatured: true,
    isTrending: false,
    isNewArrival: false,
    soldCount: 435,
  },
  {
    _id: 'prod-7',
    name: 'Dell XPS 15 (2025)',
    slug: 'dell-xps-15-2025',
    description: 'Stunning OLED display with Intel Core Ultra 9 and NVIDIA RTX 4070 for content creators and professionals.',
    shortDescription: 'Premium laptop with OLED display and RTX 4070',
    price: 189999,
    originalPrice: 209999,
    discountPercentage: 10,
    images: [
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/df/Dell_XPS_15_%282017%29.png/960px-Dell_XPS_15_%282017%29.png',
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/57/Dell_XPS_15_and_Microsoft_Surface_Pro_-_2020.jpg/960px-Dell_XPS_15_and_Microsoft_Surface_Pro_-_2020.jpg',
    ],
    category: cat('laptops'),
    brand: brand('Dell'),
    stock: 28,
    sku: 'NXR-DXPS15-001',
    rating: 4.7,
    reviewCount: 112,
    specifications: [
      { key: 'Processor', value: 'Intel Core Ultra 9 185H' },
      { key: 'GPU', value: 'NVIDIA RTX 4070 8GB' },
      { key: 'RAM', value: '32GB DDR5' },
    ],
    colors: ['Platinum Silver'],
    variants: [{ label: 'Storage', options: ['512GB', '1TB', '2TB'] }],
    tags: ['OLED', 'gaming', 'creative'],
    isFeatured: false,
    isTrending: true,
    isNewArrival: true,
    soldCount: 287,
  },
  {
    _id: 'prod-8',
    name: 'Bose QuietComfort 45',
    slug: 'bose-quietcomfort-45',
    description: 'World-class noise canceling technology with legendary Bose sound quality and plush comfort for all-day listening.',
    shortDescription: 'Legendary noise canceling with premium comfort',
    price: 32990,
    originalPrice: 39990,
    discountPercentage: 18,
    images: ['https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d6/Bose_QuietComfort_35_II_Wireless_Headphones.jpg/960px-Bose_QuietComfort_35_II_Wireless_Headphones.jpg'],
    category: cat('headphones'),
    brand: brand('Bose'),
    stock: 55,
    sku: 'NXR-BQC45-001',
    rating: 4.6,
    reviewCount: 318,
    specifications: [
      { key: 'Battery', value: '24 hours' },
      { key: 'Bluetooth', value: '5.1 LE' },
    ],
    colors: ['Triple Black', 'White Smoke'],
    variants: [],
    tags: ['Bose', 'ANC', 'comfort'],
    isFeatured: false,
    isTrending: true,
    isNewArrival: false,
    soldCount: 654,
  },
  {
    _id: 'prod-9',
    name: 'Apple MagSafe Charger 15W',
    slug: 'apple-magsafe-charger-15w',
    description: 'Official Apple MagSafe Charger with perfectly aligned magnets for fast and efficient wireless charging up to 15W.',
    shortDescription: 'Official Apple MagSafe 15W wireless charger',
    price: 4900,
    originalPrice: 5900,
    discountPercentage: 17,
    images: [
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/01/MagSafe_and_USB-C_Cable_Charger_for_iPhone.jpg/960px-MagSafe_and_USB-C_Cable_Charger_for_iPhone.jpg',
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bb/MagSafe_%28iPhone%29.png/960px-MagSafe_%28iPhone%29.png',
    ],
    category: cat('accessories'),
    brand: brand('Apple'),
    stock: 200,
    sku: 'NXR-AMSAFE-001',
    rating: 4.5,
    reviewCount: 456,
    specifications: [
      { key: 'Output', value: 'Up to 15W' },
      { key: 'Connection', value: 'USB-C' },
    ],
    colors: ['White'],
    variants: [],
    tags: ['MagSafe', 'wireless', 'charging'],
    isFeatured: false,
    isTrending: false,
    isNewArrival: false,
    soldCount: 2890,
  },
]

/* ── Our remaining 15 devices, converted to the reference shape ─────────────── */
// Legacy slugs replaced by a reference record:
const replaced = new Set([
  'apple-iphone-16-pro-max',
  'samsung-galaxy-s25-ultra',
  'apple-macbook-pro-16-m4-max',
  'dell-xps-14',
  'sony-wh-1000xm5',
  'bose-quietcomfort-ultra',
  'apple-watch-series-10',
  'apple-ipad-pro-m4',
  'apple-magsafe-charger',
])
// Home "edit" tabs (featured / trending / just landed) for the converted devices
const flags = {
  'samsung-galaxy-z-fold-6': { isFeatured: true, isTrending: true },
  'apple-iphone-16': { isFeatured: true, isTrending: true, isNewArrival: true },
  'samsung-galaxy-s25-plus': { isNewArrival: true },
  'oneplus-13': { isTrending: true, isNewArrival: true },
  'apple-airpods-pro-2': { isFeatured: true, isTrending: true },
  'oneplus-buds-pro-2': { isNewArrival: true },
  'samsung-galaxy-watch-ultra': { isTrending: true },
}

const converted = legacy
  .filter((p) => !replaced.has(p.slug))
  .map((p, i) => {
    const { Colour, ...rest } = p.options || {}
    return {
      _id: `prod-${10 + i}`,
      name: p.name,
      slug: p.slug,
      description: p.description,
      shortDescription: p.description,
      price: p.price,
      originalPrice: p.mrp,
      discountPercentage: p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0,
      images: p.images,
      category: cat(p.category),
      brand: brand(p.brand),
      stock: p.stock,
      sku: `NXR-${p.slug.slice(0, 10).toUpperCase()}`,
      rating: p.rating,
      reviewCount: p.reviews,
      specifications: Object.entries(p.specs).map(([key, value]) => ({ key, value })),
      colors: Colour || [],
      variants: Object.entries(rest).map(([label, options]) => ({ label, options })),
      tags: [],
      isFeatured: false,
      isTrending: false,
      isNewArrival: false,
      soldCount: 100 + ((p.reviews * 3) % 900),
      ...flags[p.slug],
    }
  })

// Editor's picks order observed on the reference home page: Fold 6, iPhone 16, iPad Pro, Watch S10, …
const featuredOrder = ['samsung-galaxy-z-fold-6', 'apple-iphone-16', 'ipad-pro-m4-129', 'apple-watch-series-10']
// createdAt (drives "Newest First"): reference records + converted, newest first in this order
const createdOrder = [
  'apple-iphone-16',
  'samsung-galaxy-s25-plus',
  'oneplus-13',
  'oneplus-buds-pro-2',
  'iphone-16-pro-max',
  'macbook-pro-16-m4-max',
  'apple-watch-series-10',
  'dell-xps-15-2025',
]

export const allProducts = [...reference, ...converted].map((p) => {
  const fi = featuredOrder.indexOf(p.slug)
  const ci = createdOrder.indexOf(p.slug)
  const day = ci >= 0 ? 30 - ci : Math.max(1, 20 - (parseInt(p._id.split('-')[1], 10) % 20))
  return {
    ...p,
    featuredRank: fi >= 0 ? fi : 99,
    createdAt: new Date(Date.UTC(2026, ci >= 0 ? 10 : 6, day)).toISOString(),
  }
})

export const findBySlug = (slug) => allProducts.find((p) => p.slug === slug) || null
export const findById = (id) => allProducts.find((p) => p._id === id) || null
