// Ports from texts/publicapp.txt 7103–8008: Login (Ga), Register (Za), Profile (Ja), Wishlist (er), Orders (tr)
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, ChevronRight, Heart, KeyRound, Lock, Mail, MapPin, Package, Phone, Plus, ShoppingCart, Trash2, User } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { authApi, cartApi, wishlistApi } from '../../lib/api'
import { addressApi, ordersApi } from '../../lib/services'
import { errorMessage, onImgError } from '../shared'
import { maskedInput } from './Shop'

const safeFrom = (from) => (from && from.startsWith('/') && !from.startsWith('//') ? from : '/')

function AuthCard({ title, sub, error, children }) {
  return (
    <div className="w-full max-w-md bg-white rounded-3xl border border-[#E8E8EE] p-8 lg:p-10 shadow-sm">
      <div className="text-center mb-8">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#7557F6] to-[#B5A4FF] flex items-center justify-center mx-auto mb-3 shadow-md shadow-[#7557F6]/20">
          <span className="text-white font-black text-xl">N</span>
        </div>
        <h1 className="text-2xl font-black text-[#1A1A22]">{title}</h1>
        <p className="text-xs text-[#777783] mt-1">{sub}</p>
      </div>
      {error && <div className="p-3 mb-6 bg-red-50 text-red-600 text-xs rounded-xl font-medium border border-red-100">{error}</div>}
      {children}
    </div>
  )
}

function IconInput({ label, icon: Icon, labelRight, ...props }) {
  return (
    <div>
      {labelRight ? (
        <div className="flex justify-between items-center mb-1.5">
          <label className="text-xs font-bold text-[#777783]">{label}</label>
          {labelRight}
        </div>
      ) : (
        <label className="text-xs font-bold text-[#777783] block mb-1.5">{label}</label>
      )}
      <div className="relative">
        <input {...props} className="input-field pl-10 text-sm" />
        <Icon className="w-4 h-4 text-[#777783] absolute left-3.5 top-1/2 -translate-y-1/2" />
      </div>
    </div>
  )
}

export function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [forgotOpen, setForgotOpen] = useState(false)
  const [sent, setSent] = useState(false)
  const { login } = useApp()
  const navigate = useNavigate()
  const from = useLocation().state?.from
  const target = safeFrom(from)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const r = await authApi.login(email, password)
      if (r.token && r.user) {
        login(r.user, r.token)
        navigate(target, { replace: true })
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password.')
    } finally {
      setLoading(false)
    }
  }
  const sendReset = (e) => {
    e.preventDefault()
    setSent(true)
    setTimeout(() => {
      setForgotOpen(false)
      setSent(false)
    }, 2500)
  }

  return (
    <div className="container mx-auto px-4 py-16 flex items-center justify-center min-h-[70vh]">
      <AuthCard title="Welcome Back" sub="Sign in to your NEXORA account" error={error}>
        <form onSubmit={submit} className="space-y-4">
          <IconInput label="Email Address" icon={Mail} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="arjun@example.com" required />
          <IconInput
            label="Password"
            icon={Lock}
            labelRight={
              <button type="button" onClick={() => setForgotOpen(true)} className="text-xs text-[#7557F6] font-semibold hover:underline">
                Forgot Password?
              </button>
            }
            {...maskedInput(password)}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-[#7557F6] hover:bg-[#6344e8] text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-[#7557F6]/30 transition-all disabled:opacity-50 mt-2"
          >
            {loading ? 'Authenticating...' : 'Sign In'} <ArrowRight className="w-4 h-4" />
          </button>
        </form>
        <div className="mt-6 pt-6 border-t border-[#E8E8EE] text-center">
          <p className="text-xs text-[#777783]">
            Don't have an account?{' '}
            <Link to="/register" state={{ from }} className="text-[#7557F6] font-bold hover:underline">
              Create an account
            </Link>
          </p>
        </div>
        <div className="mt-4 p-3 bg-[#F7F7F9] rounded-xl text-center border border-[#E8E8EE]">
          <p className="text-[11px] text-[#777783]">
            <strong>Demo User:</strong> arjun@example.com | <strong>Pass:</strong> User@123
          </p>
        </div>
      </AuthCard>
      {forgotOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full space-y-4">
            <h3 className="font-bold text-base text-[#1A1A22]">Reset Password</h3>
            {sent ? (
              <div className="p-3 bg-green-50 text-green-700 text-xs rounded-xl font-medium">Simulation: Reset instructions dispatched to your inbox!</div>
            ) : (
              <form onSubmit={sendReset} className="space-y-3">
                <p className="text-xs text-[#777783]">Enter your registered email to receive a password recovery link.</p>
                <input type="email" placeholder="you@domain.com" required className="input-field text-xs" />
                <div className="flex gap-2 justify-end pt-2">
                  <button type="button" onClick={() => setForgotOpen(false)} className="px-3 py-1.5 border border-[#E8E8EE] rounded-xl text-xs font-semibold">
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary py-1.5 text-xs">
                    Send Link
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export function Register() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useApp()
  const navigate = useNavigate()
  const target = safeFrom(useLocation().state?.from)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const r = await authApi.register(name, email, password, phone)
      if (r.token && r.user) {
        login(r.user, r.token)
        navigate(target, { replace: true })
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container mx-auto px-4 py-16 flex items-center justify-center min-h-[70vh]">
      <AuthCard title="Create Account" sub="Join NEXORA to access exclusive tech releases" error={error}>
        <form onSubmit={submit} className="space-y-4">
          <IconInput label="Full Name" icon={User} type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Rahul Verma" required />
          <IconInput label="Email Address" icon={Mail} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="rahul@example.com" required />
          <IconInput label="Phone (Optional)" icon={Phone} type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="9876543210" />
          <IconInput label="Password" icon={Lock} {...maskedInput(password)} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Minimum 6 characters" minLength={6} required />
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-[#7557F6] hover:bg-[#6344e8] text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-[#7557F6]/30 transition-all disabled:opacity-50 mt-2"
          >
            {loading ? 'Creating...' : 'Register'} <ArrowRight className="w-4 h-4" />
          </button>
        </form>
        <div className="mt-6 pt-6 border-t border-[#E8E8EE] text-center">
          <p className="text-xs text-[#777783]">
            Already have an account?{' '}
            <Link to="/login" className="text-[#7557F6] font-bold hover:underline">
              Sign In
            </Link>
          </p>
        </div>
      </AuthCard>
    </div>
  )
}

export function Profile() {
  const { user, login } = useApp()
  const [tab, setTab] = useState('profile')
  const [name, setName] = useState(user?.name || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [profileMsg, setProfileMsg] = useState('')
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [pwOk, setPwOk] = useState('')
  const [pwErr, setPwErr] = useState('')
  const [addresses, setAddresses] = useState([])
  const [adding, setAdding] = useState(false)
  const [form, setForm] = useState({
    label: 'Home',
    fullName: user?.name || '',
    phone: user?.phone || '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    pincode: '',
    country: 'India',
    isDefault: false,
  })

  useEffect(() => {
    if (!user) return
    setName(user.name)
    setPhone(user.phone || '')
    addressApi.list().then(setAddresses).catch(console.error)
  }, [user])

  const saveProfile = async (e) => {
    e.preventDefault()
    setProfileMsg('')
    try {
      const r = await authApi.updateProfile({ name, phone })
      if (r.user) {
        login(r.user, localStorage.getItem('nexora_token') || '')
        setProfileMsg('Profile updated successfully!')
      }
    } catch {
      setProfileMsg('Failed to update profile.')
    }
  }
  const changePassword = async (e) => {
    e.preventDefault()
    setPwOk('')
    setPwErr('')
    try {
      await authApi.changePassword(current, next)
      setPwOk('Password changed successfully!')
      setCurrent('')
      setNext('')
    } catch (err) {
      setPwErr(err.response?.data?.message || 'Failed to change password.')
    }
  }
  const saveAddress = async (e) => {
    e.preventDefault()
    try {
      setAddresses(await addressApi.add(form))
      setAdding(false)
    } catch (err) {
      console.error(err)
    }
  }
  const removeAddress = async (id) => {
    if (!id) return
    try {
      setAddresses(await addressApi.remove(id))
    } catch (err) {
      console.error(err)
    }
  }
  const field = (key, placeholder, extra = '') => (
    <input type="text" placeholder={placeholder} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className={`input-field ${extra}`} required />
  )

  return (
    <div className="container mx-auto px-4 py-10 max-w-4xl">
      <h1 className="text-3xl font-black text-[#1A1A22] mb-8">Account Settings</h1>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="space-y-1">
          {[
            { id: 'profile', label: 'Personal Info', icon: User },
            { id: 'addresses', label: 'Saved Addresses', icon: MapPin },
            { id: 'security', label: 'Security & Password', icon: KeyRound },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold text-left transition-all ${tab === id ? 'bg-[#7557F6] text-white shadow-md shadow-[#7557F6]/20' : 'bg-white border border-[#E8E8EE] text-[#777783] hover:text-[#1A1A22]'}`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>
        <div className="md:col-span-3 bg-white rounded-3xl border border-[#E8E8EE] p-6 lg:p-8 shadow-sm">
          {tab === 'profile' && (
            <form onSubmit={saveProfile} className="space-y-4 max-w-md">
              <h2 className="text-lg font-black text-[#1A1A22] mb-4">Personal Information</h2>
              {profileMsg && <div className="p-3 bg-emerald-50 text-emerald-700 text-xs rounded-xl font-medium">{profileMsg}</div>}
              <div>
                <label className="text-xs font-bold text-[#777783] block mb-1">Full Name</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="input-field" required />
              </div>
              <div>
                <label className="text-xs font-bold text-[#777783] block mb-1">Email (Read Only)</label>
                <input type="email" value={user?.email || ''} disabled className="input-field bg-gray-100 cursor-not-allowed" />
              </div>
              <div>
                <label className="text-xs font-bold text-[#777783] block mb-1">Phone Number</label>
                <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="input-field" />
              </div>
              <button type="submit" className="btn-primary mt-2">
                Save Changes
              </button>
            </form>
          )}
          {tab === 'addresses' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-black text-[#1A1A22]">Saved Addresses</h2>
                <button
                  onClick={() => setAdding(!adding)}
                  className="px-3 py-1.5 bg-[#7557F6]/10 text-[#7557F6] hover:bg-[#7557F6] hover:text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" /> Add New
                </button>
              </div>
              {adding && (
                <form onSubmit={saveAddress} className="p-5 border border-[#7557F6]/30 bg-[#7557F6]/5 rounded-2xl space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    {field('label', 'Address Label (Home / Work)')}
                    {field('fullName', 'Contact Full Name')}
                    {field('addressLine1', 'Address Line 1', 'col-span-2')}
                    {field('city', 'City')}
                    {field('state', 'State')}
                    {field('pincode', 'Pincode')}
                    {field('phone', 'Phone')}
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <button type="button" onClick={() => setAdding(false)} className="px-4 py-2 border border-[#E8E8EE] rounded-xl text-xs font-semibold">
                      Cancel
                    </button>
                    <button type="submit" className="btn-primary py-2 text-xs">
                      Save Address
                    </button>
                  </div>
                </form>
              )}
              <div className="space-y-3">
                {addresses.length === 0 ? (
                  <p className="text-xs text-[#777783]">No saved addresses yet.</p>
                ) : (
                  addresses.map((a) => (
                    <div key={a._id} className="p-4 rounded-2xl bg-[#F7F7F9] border border-[#E8E8EE] flex justify-between items-start">
                      <div>
                        <span className="px-2 py-0.5 bg-gray-200 text-gray-700 text-[10px] font-bold rounded-md uppercase">{a.label}</span>
                        <p className="font-bold text-sm text-[#1A1A22] mt-1">{a.fullName}</p>
                        <p className="text-xs text-[#777783]">
                          {a.addressLine1}, {a.city}, {a.state} - {a.pincode}
                        </p>
                        <p className="text-xs text-[#777783]">Phone: {a.phone}</p>
                      </div>
                      <button onClick={() => removeAddress(a._id)} className="text-red-500 hover:text-red-700 p-1" title="Delete">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
          {tab === 'security' && (
            <form onSubmit={changePassword} className="space-y-4 max-w-md">
              <h2 className="text-lg font-black text-[#1A1A22] mb-4">Security &amp; Password</h2>
              {pwOk && <div className="p-3 bg-emerald-50 text-emerald-700 text-xs rounded-xl font-medium">{pwOk}</div>}
              {pwErr && <div className="p-3 bg-red-50 text-red-600 text-xs rounded-xl font-medium">{pwErr}</div>}
              <div>
                <label className="text-xs font-bold text-[#777783] block mb-1">Current Password</label>
                <input {...maskedInput(current)} value={current} onChange={(e) => setCurrent(e.target.value)} className="input-field" required />
              </div>
              <div>
                <label className="text-xs font-bold text-[#777783] block mb-1">New Password</label>
                <input {...maskedInput(next)} value={next} onChange={(e) => setNext(e.target.value)} className="input-field" required />
              </div>
              <button type="submit" className="btn-primary mt-2">
                Update Password
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

export function Wishlist() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const { refreshCart, user, wishlistIds, dispatch } = useApp()
  const [error, setError] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      setItems((await wishlistApi.getWishlist()) || [])
    } catch (e) {
      console.error('Failed to load wishlist', e)
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => {
    if (user?.role === 'user') load()
    else setLoading(false)
  }, [user])

  const remove = async (id) => {
    try {
      await wishlistApi.toggleWishlist(id)
      setItems((list) => list.filter((p) => p._id !== id))
      const next = new Set(wishlistIds)
      next.delete(id)
      dispatch({ type: 'SET_WISHLIST_IDS', payload: next })
    } catch (e) {
      setError(errorMessage(e, 'Could not update the wishlist.'))
    }
  }
  const moveToCart = async (p) => {
    setError('')
    try {
      await cartApi.addToCart(p, 1)
      await refreshCart()
      await remove(p._id)
    } catch (e) {
      setError(errorMessage(e, 'Could not add this item.'))
    }
  }

  if (user?.role !== 'user')
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <Heart className="w-16 h-16 text-[#7557F6] mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-[#1A1A22] mb-2">Sign in to view your Wishlist</h2>
        <p className="text-[#777783] text-sm mb-6">Save your favorite devices and access them anywhere.</p>
        <Link to="/login" state={{ from: '/wishlist' }} className="btn-primary">
          Sign In
        </Link>
      </div>
    )
  if (loading)
    return (
      <div className="container mx-auto px-4 py-20 flex justify-center">
        <div className="w-10 h-10 border-4 border-[#7557F6] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  return (
    <div className="container mx-auto px-4 py-10 max-w-5xl">
      <h1 className="text-3xl font-black text-[#1A1A22] mb-8">My Wishlist ({items.length})</h1>
      {error && (
        <p role="alert" className="mb-4 text-sm font-medium text-red-600">
          {error}
        </p>
      )}
      {items.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#E8E8EE] p-12 text-center shadow-sm">
          <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-[#1A1A22] mb-2">Your wishlist is empty</h3>
          <p className="text-[#777783] text-sm max-w-sm mx-auto mb-6">Click the heart icon on any device to save it for later.</p>
          <Link to="/products" className="btn-primary">
            Browse Catalogue
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((p) => (
            <div key={p._id} className="bg-white rounded-2xl border border-[#E8E8EE] p-4 flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow">
              <div>
                <Link to={`/products/${p.slug}`} className="block aspect-square rounded-xl bg-gray-50 overflow-hidden mb-3">
                  <img onError={onImgError} src={p.images?.[0]} alt={p.name} className="w-full h-full object-cover" />
                </Link>
                <Link to={`/products/${p.slug}`} className="font-bold text-sm text-[#1A1A22] hover:text-[#7557F6] line-clamp-1">
                  {p.name}
                </Link>
                <div className="text-base font-black text-[#1A1A22] mt-1">₹{p.price.toLocaleString('en-IN')}</div>
              </div>
              <div className="flex gap-2 mt-4 pt-3 border-t border-[#E8E8EE]">
                <button onClick={() => moveToCart(p)} className="flex-1 py-2 bg-[#7557F6] hover:bg-[#6344e8] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors">
                  <ShoppingCart className="w-3.5 h-3.5" /> Move to Cart
                </button>
                <button onClick={() => remove(p._id)} className="p-2 border border-[#E8E8EE] hover:bg-red-50 text-red-500 rounded-xl transition-colors" title="Remove from wishlist">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function Orders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    ordersApi
      .getMyOrders()
      .then((o) => setOrders(o || []))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])
  if (loading)
    return (
      <div className="container mx-auto px-4 py-20 flex justify-center">
        <div className="w-10 h-10 border-4 border-[#7557F6] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  return (
    <div className="container mx-auto px-4 py-10 max-w-4xl">
      <h1 className="text-3xl font-black text-[#1A1A22] mb-8">My Orders</h1>
      {orders.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#E8E8EE] p-12 text-center shadow-sm">
          <div className="w-16 h-16 bg-[#7557F6]/10 text-[#7557F6] rounded-full flex items-center justify-center mx-auto mb-4">
            <Package className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-[#1A1A22] mb-2">No orders placed yet</h3>
          <p className="text-[#777783] text-sm max-w-sm mx-auto mb-6">When you purchase items from NEXORA, your tracking links and order summaries will appear here.</p>
          <Link to="/products" className="btn-primary">
            Browse Catalogue
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <div key={o._id} className="bg-white rounded-2xl border border-[#E8E8EE] p-6 hover:shadow-md transition-all shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#E8E8EE] gap-2">
                <div>
                  <span className="text-xs text-[#777783] block">Order ID</span>
                  <span className="font-bold text-sm text-[#1A1A22] font-mono">{o.orderId}</span>
                </div>
                <div>
                  <span className="text-xs text-[#777783] block">Placed On</span>
                  <span className="font-semibold text-xs text-[#1A1A22]">{new Date(o.createdAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</span>
                </div>
                <div>
                  <span className="text-xs text-[#777783] block">Total Amount</span>
                  <span className="font-black text-sm text-[#7557F6]">₹{o.total.toLocaleString('en-IN')}</span>
                </div>
                <div>
                  <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase ${o.orderStatus === 'delivered' ? 'bg-emerald-100 text-emerald-800' : 'bg-[#7557F6]/10 text-[#7557F6]'}`}>
                    {o.orderStatus.replace('_', ' ')}
                  </span>
                </div>
              </div>
              <div className="py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {o.items.slice(0, 3).map((it, i) => (
                    <img key={i} onError={onImgError} src={it.image} alt={it.name} className="w-12 h-12 rounded-xl object-cover border border-[#E8E8EE]" />
                  ))}
                  {o.items.length > 3 && <span className="text-xs font-bold text-[#777783] bg-gray-100 w-12 h-12 rounded-xl flex items-center justify-center">+{o.items.length - 3}</span>}
                  <span className="text-xs font-medium text-[#777783] ml-2">
                    {o.items.length} item{o.items.length > 1 ? 's' : ''}
                  </span>
                </div>
                <Link to={`/orders/${o.orderId}`} className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#F7F7F9] hover:bg-[#7557F6] hover:text-white rounded-xl text-xs font-bold text-[#1A1A22] transition-colors">
                  Track Order <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
