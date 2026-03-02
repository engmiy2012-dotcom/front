import { createRouter, createWebHistory } from 'vue-router'
import { api } from './services/api'

// Views - Lazy loaded for better performance
const LoginView = () => import('./views/LoginView.vue')
const ShopView = () => import('./views/ShopView.vue')
const VolunteerNameView = () => import('./views/VolunteerNameView.vue')
const CheckoutView = () => import('./views/CheckoutView.vue')
const TransactionsView = () => import('./views/TransactionsView.vue')
const TransactionDetailView = () => import('./views/TransactionDetailView.vue')

const routes = [
  {
    path: '/',
    name: 'volunteer-name',
    component: VolunteerNameView,
    meta: { requiresAuth: false }
  },
  {
    path: '/shop',
    name: 'shop',
    component: ShopView,
    meta: { requiresAuth: true }
  },
  {
    path: '/checkout',
    name: 'checkout',
    component: CheckoutView,
    meta: { requiresAuth: true }
  },
  {
    path: '/transactions',
    name: 'transactions',
    component: TransactionsView,
    meta: { requiresAuth: true }
  },
  {
    path: '/transactions/:id',
    name: 'transaction-detail',
    component: TransactionDetailView,
    meta: { requiresAuth: true }
  }
]

const router = createRouter({
  history: createWebHistory('/museum-shop'),
  routes
})

// Validation cache
let lastValidation = null
let lastValidationTime = 0
const VALIDATION_CACHE_MS = 30000 // Cache for 30 seconds

// Clear validation cache (called on logout via event)
export function clearValidationCache() {
  lastValidation = null
  lastValidationTime = 0
}

// Listen for logout events from api.js (avoids circular import)
window.addEventListener('museum-shop-logout', clearValidationCache)

// Navigation guard
router.beforeEach(async (to, from, next) => {
  const token = sessionStorage.getItem('museum-shop-token')

  if (to.meta.requiresAuth) {
    if (!token) {
      next('/')
      return
    }

    // Use cached validation if recent
    const now = Date.now()
    if (!lastValidation || now - lastValidationTime > VALIDATION_CACHE_MS) {
      lastValidation = await api.validateToken(token)
      lastValidationTime = now
    }

    const validation = lastValidation

    if (!validation.valid) {
      lastValidation = null
      sessionStorage.removeItem('museum-shop-token')
      sessionStorage.removeItem('museum-shop-mode')
      sessionStorage.removeItem('museum-shop-cart')
      next('/')
      return
    }

    next()
  } else {
    // Root path - if already has valid token, go to shop
    if (token && to.path === '/') {
      const now = Date.now()
      if (!lastValidation || now - lastValidationTime > VALIDATION_CACHE_MS) {
        lastValidation = await api.validateToken(token)
        lastValidationTime = now
      }
      const validation = lastValidation
      if (validation.valid) {
        next('/shop')
        return
      }
    }
    next()
  }
})

export default router
