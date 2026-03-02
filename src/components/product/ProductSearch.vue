<template>
  <div class="product-search">
    <!-- Search Input -->
    <div class="search-container" ref="searchContainer">
      <div class="search-input-wrapper">
        <Icon name="search" :size="20" class="search-icon" />
        
        <input
          ref="searchInput"
          v-model="searchQuery"
          type="text"
          class="search-input"
          :placeholder="placeholder"
          @input="handleInput"
          @focus="handleFocus"
          @blur="handleBlur"
          @keydown.down.prevent="navigateResults(1)"
          @keydown.up.prevent="navigateResults(-1)"
          @keydown.enter="selectResult"
          @keydown.escape="closeResults"
        />
        
        <button
          v-if="searchQuery"
          class="search-clear"
          @click="clearSearch"
        >
          <Icon name="close" :size="20" />
        </button>
        
        <button
          v-if="showScanner"
          class="search-scan"
          @click="$emit('scan-click')"
        >
          <Icon name="scan" :size="20" />
        </button>
      </div>

      <!-- Autocomplete Results -->
      <Transition name="dropdown">
        <div
          v-if="showResults && (results.length || recentSearches.length)"
          class="search-results"
        >
          <!-- Recent Searches -->
          <div v-if="!searchQuery && recentSearches.length" class="search-section">
            <div class="search-section-header">
              <span class="search-section-title">Recent Searches</span>
              <button class="search-clear-history" @click="clearHistory">
                Clear
              </button>
            </div>
            <button
              v-for="(search, index) in recentSearches"
              :key="`recent-${index}`"
              class="search-result-item recent"
              @click="selectRecent(search)"
            >
              <Icon name="search" :size="16" />
              <span>{{ search }}</span>
            </button>
          </div>

          <!-- Search Results -->
          <div v-if="searchQuery && results.length" class="search-section">
            <div class="search-section-header">
              <span class="search-section-title">Products</span>
              <span class="search-count">{{ results.length }} found</span>
            </div>
            <button
              v-for="(product, index) in results"
              :key="product.id || product.slug"
              :class="['search-result-item', { active: selectedIndex === index }]"
              @mouseenter="selectedIndex = index"
              @click="selectProduct(product)"
            >
              <img
                v-if="product.thumbnail"
                :src="product.thumbnail"
                :alt="product.title"
                class="result-image"
              />
              <div class="result-info">
                <span class="result-title">{{ product.title }}</span>
                <div class="result-meta">
                  <span class="result-price">€{{ formatPrice(product.price) }}</span>
                  <Badge
                    :variant="getStockVariant(product.stock)"
                    size="sm"
                  >
                    {{ getStockText(product.stock) }}
                  </Badge>
                </div>
              </div>
            </button>
          </div>

          <!-- No Results -->
          <div v-if="searchQuery && !results.length && !loading" class="search-empty">
            <Icon name="search" :size="32" color="var(--text-tertiary)" />
            <p>No products found for "{{ searchQuery }}"</p>
            <p class="search-hint">Try different keywords or check spelling</p>
          </div>

          <!-- Loading -->
          <div v-if="loading" class="search-loading">
            <Spinner size="sm" />
            <span>Searching...</span>
          </div>
        </div>
      </Transition>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import Icon from '../common/Icon.vue'
import Badge from '../common/Badge.vue'
import Spinner from '../common/Spinner.vue'

const props = defineProps({
  placeholder: {
    type: String,
    default: 'Search products...'
  },
  results: {
    type: Array,
    default: () => []
  },
  loading: {
    type: Boolean,
    default: false
  },
  showScanner: {
    type: Boolean,
    default: true
  },
  debounceMs: {
    type: Number,
    default: 300
  }
})

const emit = defineEmits(['search', 'select', 'scan-click', 'clear'])

const searchInput = ref(null)
const searchContainer = ref(null)
const searchQuery = ref('')
const showResults = ref(false)
const selectedIndex = ref(-1)
const recentSearches = ref([])
const debounceTimer = ref(null)

// Load recent searches from localStorage
onMounted(() => {
  const saved = localStorage.getItem('museum-shop-recent-searches')
  if (saved) {
    try {
      recentSearches.value = JSON.parse(saved)
    } catch (e) {
      recentSearches.value = []
    }
  }
})

const handleInput = () => {
  selectedIndex.value = -1
  
  // Debounce search
  clearTimeout(debounceTimer.value)
  debounceTimer.value = setTimeout(() => {
    if (searchQuery.value.trim()) {
      emit('search', searchQuery.value)
    }
  }, props.debounceMs)
}

const handleFocus = () => {
  showResults.value = true
}

const handleBlur = () => {
  // Delay to allow click events on results
  setTimeout(() => {
    showResults.value = false
  }, 200)
}

const clearSearch = () => {
  searchQuery.value = ''
  selectedIndex.value = -1
  emit('clear')
  searchInput.value?.focus()
}

const closeResults = () => {
  showResults.value = false
  searchInput.value?.blur()
}

const navigateResults = (direction) => {
  const maxIndex = props.results.length - 1
  selectedIndex.value = Math.max(-1, Math.min(maxIndex, selectedIndex.value + direction))
}

const selectResult = () => {
  if (selectedIndex.value >= 0 && props.results[selectedIndex.value]) {
    selectProduct(props.results[selectedIndex.value])
  }
}

const selectProduct = (product) => {
  addToRecentSearches(searchQuery.value)
  emit('select', product)
  closeResults()
}

const selectRecent = (search) => {
  searchQuery.value = search
  emit('search', search)
}

const addToRecentSearches = (query) => {
  if (!query.trim()) return
  
  // Remove if already exists
  const filtered = recentSearches.value.filter(s => s !== query)
  
  // Add to beginning
  recentSearches.value = [query, ...filtered].slice(0, 5)
  
  // Save to localStorage
  localStorage.setItem('museum-shop-recent-searches', JSON.stringify(recentSearches.value))
}

const clearHistory = () => {
  recentSearches.value = []
  localStorage.removeItem('museum-shop-recent-searches')
}

const formatPrice = (price) => {
  return Number(price).toFixed(2)
}

const getStockVariant = (stock) => {
  if (stock === 0) return 'neutral'
  if (stock <= 3) return 'danger'
  if (stock <= 10) return 'warning'
  return 'success'
}

const getStockText = (stock) => {
  if (stock === 0) return 'Out'
  if (stock <= 3) return `${stock} left`
  return 'In stock'
}

// Click outside to close
const handleClickOutside = (e) => {
  if (searchContainer.value && !searchContainer.value.contains(e.target)) {
    showResults.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
  clearTimeout(debounceTimer.value)
})

defineExpose({
  focus: () => searchInput.value?.focus(),
  clear: clearSearch
})
</script>

<style scoped>
.product-search {
  position: relative;
  width: 100%;
}

.search-container {
  position: relative;
}

/* Search Input */
.search-input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  transition: all var(--transition-fast);
}

.search-input-wrapper:focus-within {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px var(--primary-light);
}

.search-icon {
  position: absolute;
  left: var(--space-4);
  color: var(--text-secondary);
  pointer-events: none;
}

.search-input {
  flex: 1;
  height: var(--touch-comfortable);
  padding: 0 var(--space-4);
  padding-left: calc(var(--space-4) * 2 + 20px);
  font-size: 16px; /* Prevent iOS zoom */
  color: var(--text-primary);
  background: transparent;
}

.search-input::placeholder {
  color: var(--text-tertiary);
}

.search-clear,
.search-scan {
  width: var(--touch-min);
  height: var(--touch-min);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
  border-radius: var(--radius-md);
  transition: all var(--transition-fast);
  flex-shrink: 0;
}

.search-clear:active,
.search-scan:active {
  background: var(--gray-100);
  transform: scale(0.95);
}

.search-scan {
  color: var(--primary);
}

/* Results Dropdown */
.search-results {
  position: absolute;
  top: calc(100% + var(--space-2));
  left: 0;
  right: 0;
  z-index: var(--z-dropdown);
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-xl);
  max-height: 400px;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
}

.search-section {
  padding: var(--space-2);
}

.search-section + .search-section {
  border-top: 1px solid var(--border-color);
}

.search-section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-2) var(--space-3);
}

.search-section-title {
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.search-count {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
}

.search-clear-history {
  font-size: var(--text-xs);
  color: var(--primary);
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-sm);
  transition: all var(--transition-fast);
}

.search-clear-history:active {
  background: var(--primary-light);
}

/* Result Items */
.search-result-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3);
  border-radius: var(--radius-lg);
  text-align: left;
  transition: all var(--transition-fast);
  cursor: pointer;
}

.search-result-item:active,
.search-result-item.active {
  background: var(--gray-50);
}

.search-result-item.recent {
  color: var(--text-secondary);
}

.result-image {
  width: 48px;
  height: 48px;
  object-fit: cover;
  border-radius: var(--radius-md);
  background: var(--gray-100);
  flex-shrink: 0;
}

.result-info {
  flex: 1;
  min-width: 0;
}

.result-title {
  display: block;
  font-size: var(--text-base);
  font-weight: var(--font-medium);
  color: var(--text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.result-meta {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin-top: var(--space-1);
}

.result-price {
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
}

/* Empty State */
.search-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-8) var(--space-4);
  text-align: center;
}

.search-empty p {
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.search-hint {
  font-size: var(--text-xs) !important;
  color: var(--text-tertiary) !important;
}

/* Loading */
.search-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-3);
  padding: var(--space-6);
  color: var(--text-secondary);
  font-size: var(--text-sm);
}

/* Dropdown Animation */
.dropdown-enter-active,
.dropdown-leave-active {
  transition: all var(--transition-base);
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>
