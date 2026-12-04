// Router — port of `or` + `ze` (texts/publicapp.txt 8411–8499)
import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useApp } from './context/AppContext'
import Layout from './nx/Layout'
import Home from './nx/pages/Home'

const Catalogue = lazy(() => import('./nx/pages/Catalogue'))
const Product = lazy(() => import('./nx/pages/Product'))
const shop = () => import('./nx/pages/Shop')
const account = () => import('./nx/pages/Account')
const info = () => import('./nx/pages/Info')
const PcBuilder = lazy(() => shop().then((m) => ({ default: m.PcBuilder })))
const Cart = lazy(() => shop().then((m) => ({ default: m.Cart })))
const Checkout = lazy(() => shop().then((m) => ({ default: m.Checkout })))
const OrderDetail = lazy(() => shop().then((m) => ({ default: m.OrderDetail })))
const Login = lazy(() => account().then((m) => ({ default: m.Login })))
const Register = lazy(() => account().then((m) => ({ default: m.Register })))
const Profile = lazy(() => account().then((m) => ({ default: m.Profile })))
const Wishlist = lazy(() => account().then((m) => ({ default: m.Wishlist })))
const Orders = lazy(() => account().then((m) => ({ default: m.Orders })))
const About = lazy(() => info().then((m) => ({ default: m.About })))
const Contact = lazy(() => info().then((m) => ({ default: m.Contact })))
const Faq = lazy(() => info().then((m) => ({ default: m.Faq })))
const Offers = lazy(() => info().then((m) => ({ default: m.Offers })))
const NotFound = lazy(() => info().then((m) => ({ default: m.NotFound })))

/** ze — signed-in users only */
function RequireUser({ children }) {
  const { user, isAuthLoading } = useApp()
  const location = useLocation()
  if (isAuthLoading) return null
  if (user?.role !== 'user') return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return children
}

const page = (el) => <Suspense fallback={<div className="min-h-[60vh]" />}>{el}</Suspense>

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="products" element={page(<Catalogue />)} />
        <Route path="products/:slug" element={page(<Product />)} />
        <Route path="pc-builder" element={page(<PcBuilder />)} />
        <Route path="cart" element={page(<Cart />)} />
        <Route path="checkout" element={<RequireUser>{page(<Checkout />)}</RequireUser>} />
        <Route path="orders" element={<RequireUser>{page(<Orders />)}</RequireUser>} />
        <Route path="orders/:orderId" element={<RequireUser>{page(<OrderDetail />)}</RequireUser>} />
        <Route path="profile" element={<RequireUser>{page(<Profile />)}</RequireUser>} />
        <Route path="wishlist" element={page(<Wishlist />)} />
        <Route path="login" element={page(<Login />)} />
        <Route path="register" element={page(<Register />)} />
        <Route path="about" element={page(<About />)} />
        <Route path="contact" element={page(<Contact />)} />
        <Route path="faq" element={page(<Faq />)} />
        <Route path="offers" element={page(<Offers />)} />
        <Route path="*" element={page(<NotFound />)} />
      </Route>
    </Routes>
  )
}
