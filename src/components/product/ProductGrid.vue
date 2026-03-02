<template>
  <div class="product-grid-container">
    <!-- Filters -->
    <div v-if="showFilters" class="product-filters">
      <div class="filter-chips">
        <button
          v-for="category in categories"
          :key="category.value"
          :class="['filter-chip', { active: activeCategory === category.value }]"
          @click="handleCategoryChange(category.value)"
        >
          {{ category.label }}
          <span v-if="category.count" class="filter-count">{{ category.count }}</span>
        </button>
      </div>

      <!-- Sort -->
      <div v-if="showSort" class="filter-sort">
        <select v-model="sortBy" class="sort-select" @change="handleSortChange">
          <option value="name">Name</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="stock">Stock Level</option>
        </select>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="product-grid-loading">
      <div v-for="i in 6" :key="i" class="product-skeleton">
        <div class="skeleton" style="padding-top: 100%;"></div>
        <div class="skeleton" style="height: 20px; margin-top: 12px;"></div>
        <div class="skeleton" style="height: 16px; width: 60%; margin-top: 8px;"></div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else-if="!products.length" class="product-grid-empty">
      <Icon name="search" :size="64" color="var(--text-tertiary)" />
      <h3>No products found</h3>
      <p>Try adjusting your filters or search query</p>
    </div>

    <!-- Product Grid -->
    <div v-else class="product-grid">
      <ProductCard
        v-for="product in products"
        :key="product.id || product.slug"
        :product="product"
        @click="handleProductClick(product)"
        @quick-add="handleQuickAdd(product)"
      />
    </div>

    <!-- Load More -->
    <div v-if="hasMore && !loading" class="product-grid-footer">
      <Button
        variant="secondary"
        size="lg"
        :loading="loadingMore"
        @click="handleLoadMore"
      >
        Load More Products
      </Button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import ProductCard from './ProductCard.vue'
import Button from '../common/Button.vue'
import Icon from '../common/Icon.vue'

const props = defineProps({
  products: {
    type: Array,
    required: true
  },
  categories: {
    type: Array,
    default: () => [
      { label: 'All', value: 'all', count: 0 },
      { label: 'Books', value: 'books', count: 0 },
      { label: 'Merch', value: 'merch', count: 0 },
      { label: 'Jewelry', value: 'jewelry', count: 0 }
    ]
  },
  loading: {
    type: Boolean,
    default: false
  },
  loadingMore: {
    type: Boolean,
    default: false
  },
  hasMore: {
    type: Boolean,
    default: false
  },
  showFilters: {
    type: Boolean,
    default: true
  },
  showSort: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits(['product-click', 'quick-add', 'category-change', 'sort-change', 'load-more'])

const activeCategory = ref('all')
const sortBy = ref('name')

const handleCategoryChange = (category) => {
  activeCategory.value = category
  emit('category-change', category)
}

const handleSortChange = () => {
  emit('sort-change', sortBy.value)
}

const handleProductClick = (product) => {
  emit('product-click', product)
}

const handleQuickAdd = (product) => {
  emit('quick-add', product)
}

const handleLoadMore = () => {
  emit('load-more')
}
</script>

<style scoped>
.product-grid-container {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}

/* Filters */
.product-filters {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.filter-chips {
  display: flex;
  gap: var(--space-2);
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  padding-bottom: var(--space-2);
}

.filter-chips::-webkit-scrollbar {
  display: none;
}

.filter-chip {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  height: var(--touch-min);
  padding: 0 var(--space-4);
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-full);
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  color: var(--text-primary);
  white-space: nowrap;
  transition: all var(--transition-fast);
  cursor: pointer;
}

.filter-chip:active {
  transform: scale(0.95);
}

.filter-chip.active {
  background: var(--primary);
  color: var(--text-inverse);
  border-color: var(--primary);
}

.filter-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 20px;
  padding: 0 var(--space-1);
  background: rgba(0, 0, 0, 0.1);
  border-radius: var(--radius-full);
  font-size: var(--text-xs);
  font-weight: var(--font-bold);
}

.filter-chip.active .filter-count {
  background: rgba(255, 255, 255, 0.2);
}

/* Sort */
.filter-sort {
  display: flex;
  justify-content: flex-end;
}

.sort-select {
  height: var(--touch-min);
  padding: 0 var(--space-4);
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  font-size: var(--text-sm);
  color: var(--text-primary);
  cursor: pointer;
}

/* Product Grid */
.product-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-4);
}

/* Loading State */
.product-grid-loading {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-4);
}

.product-skeleton {
  background: var(--bg-primary);
  border-radius: var(--radius-xl);
  padding: var(--space-4);
  overflow: hidden;
}

/* Empty State */
.product-grid-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-4);
  padding: var(--space-16) var(--space-4);
  text-align: center;
}

.product-grid-empty h3 {
  font-size: var(--text-xl);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
}

.product-grid-empty p {
  font-size: var(--text-base);
  color: var(--text-secondary);
}

/* Footer */
.product-grid-footer {
  display: flex;
  justify-content: center;
  padding: var(--space-4) 0;
}

/* Tablet portrait - 3 columns */
@media (min-width: 768px) {
  .product-grid,
  .product-grid-loading {
    grid-template-columns: repeat(3, 1fr);
  }
}

/* Tablet landscape - 4 columns */
@media (min-width: 1024px) {
  .product-grid,
  .product-grid-loading {
    grid-template-columns: repeat(4, 1fr);
    gap: var(--space-6);
  }

  .filter-chips {
    overflow-x: visible;
  }
}
</style>
