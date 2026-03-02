/**
 * Favorites Composable
 * Manages frequently sold products per device using localStorage
 */

import { ref, computed } from 'vue'

const STORAGE_KEY = 'museum_shop_favorites'
const MAX_FAVORITES = 20

// Load favorites from localStorage
const loadFavorites = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored ? JSON.parse(stored) : {}
  } catch (e) {
    console.error('Failed to load favorites:', e)
    return {}
  }
}

// Save favorites to localStorage
const saveFavorites = (favorites) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites))
  } catch (e) {
    console.error('Failed to save favorites:', e)
  }
}

// Reactive favorites state
const favorites = ref(loadFavorites())

/**
 * Track a product sale to update favorites
 * @param {string} productSlug - Product slug
 */
export function trackProductSale(productSlug) {
  if (!productSlug) return
  
  const current = favorites.value[productSlug] || { count: 0, lastSold: null }
  
  favorites.value[productSlug] = {
    count: current.count + 1,
    lastSold: new Date().toISOString()
  }
  
  saveFavorites(favorites.value)
}

/**
 * Get favorite products sorted by frequency
 * @param {Array} allProducts - All available products
 * @param {number} limit - Maximum number of favorites to return
 * @returns {Array} - Favorite products
 */
export function getFavoriteProducts(allProducts, limit = MAX_FAVORITES) {
  if (!allProducts || allProducts.length === 0) return []
  
  // Get products with favorite data
  const favoritesWithProducts = Object.entries(favorites.value)
    .map(([slug, data]) => {
      const product = allProducts.find(p => p.slug === slug)
      return product ? { ...product, favoriteCount: data.count, lastSold: data.lastSold } : null
    })
    .filter(Boolean)
  
  // Sort by count (descending) and then by last sold date
  return favoritesWithProducts
    .sort((a, b) => {
      if (b.favoriteCount !== a.favoriteCount) {
        return b.favoriteCount - a.favoriteCount
      }
      return new Date(b.lastSold) - new Date(a.lastSold)
    })
    .slice(0, limit)
}

/**
 * Check if a product is in favorites
 * @param {string} productSlug - Product slug
 * @returns {boolean}
 */
export function isFavorite(productSlug) {
  return !!favorites.value[productSlug]
}

/**
 * Get favorite count for a product
 * @param {string} productSlug - Product slug
 * @returns {number}
 */
export function getFavoriteCount(productSlug) {
  return favorites.value[productSlug]?.count || 0
}

/**
 * Clear all favorites
 */
export function clearFavorites() {
  favorites.value = {}
  saveFavorites(favorites.value)
}

/**
 * Composable for favorites functionality
 */
export function useFavorites() {
  return {
    favorites: computed(() => favorites.value),
    trackProductSale,
    getFavoriteProducts,
    isFavorite,
    getFavoriteCount,
    clearFavorites
  }
}
