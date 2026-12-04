// Port of the reference AppContext (texts/appcontent.txt → `oa` provider, `aa` hook = useApp).
import { createContext, useCallback, useContext, useEffect, useReducer } from 'react'
import { cartApi, wishlistApi } from '../lib/api'

const initial = { user: null, token: null, cart: { items: [] }, wishlistIds: new Set(), websiteStatus: null, isAuthLoading: true }

function reducer(state, action) {
  switch (action.type) {
    case 'SET_USER':
      return { ...state, user: action.payload.user, token: action.payload.token, isAuthLoading: false }
    case 'LOGOUT':
      return { ...state, user: null, token: null, cart: { items: [] }, wishlistIds: new Set(), isAuthLoading: false }
    case 'SET_CART':
      return { ...state, cart: action.payload }
    case 'SET_WISHLIST_IDS':
      return { ...state, wishlistIds: action.payload }
    case 'SET_WEBSITE_STATUS':
      return { ...state, websiteStatus: action.payload }
    case 'SET_AUTH_LOADING':
      return { ...state, isAuthLoading: action.payload }
    default:
      return state
  }
}

const AppCtx = createContext(null)

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initial)

  const login = useCallback((user, token) => {
    localStorage.setItem('nexora_token', token)
    localStorage.setItem('nexora_user', JSON.stringify(user))
    dispatch({ type: 'SET_USER', payload: { user, token } })
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('nexora_token')
    localStorage.removeItem('nexora_user')
    dispatch({ type: 'LOGOUT' })
  }, [])

  const refreshCart = useCallback(async () => {
    try {
      const cart = await cartApi.getCart()
      dispatch({ type: 'SET_CART', payload: cart || { items: [] } })
    } catch {
      /* ignore */
    }
  }, [])

  useEffect(() => {
    const token = localStorage.getItem('nexora_token')
    const user = localStorage.getItem('nexora_user')
    if (token && user) {
      try {
        dispatch({ type: 'SET_USER', payload: { user: JSON.parse(user), token } })
      } catch {
        dispatch({ type: 'SET_AUTH_LOADING', payload: false })
      }
    } else dispatch({ type: 'SET_AUTH_LOADING', payload: false })
  }, [])

  useEffect(() => {
    if (state.isAuthLoading) return
    refreshCart()
    if (state.user?.role === 'user' && state.token)
      wishlistApi
        .getWishlist()
        .then((list) => dispatch({ type: 'SET_WISHLIST_IDS', payload: new Set((list || []).map((w) => (typeof w === 'string' ? w : w._id))) }))
        .catch(() => {})
  }, [state.user, state.token, state.isAuthLoading, refreshCart])

  const cartItemCount = state.cart.items.reduce((n, i) => n + i.quantity, 0)

  return <AppCtx.Provider value={{ ...state, dispatch, login, logout, refreshCart, cartItemCount, isAdmin: false }}>{children}</AppCtx.Provider>
}

export function useApp() {
  const ctx = useContext(AppCtx)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
