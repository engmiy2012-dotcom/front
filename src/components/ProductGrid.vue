<template>
  <!-- Loading State -->
  <div class="grid" v-if="loading">
    <div class="p-card skeleton" v-for="n in 12" :key="'skeleton-' + n">
      <div class="p-img skeleton-img"></div>
      <div class="p-body">
        <div class="skeleton-line skeleton-cat"></div>
        <div class="skeleton-line skeleton-title"></div>
        <div class="skeleton-line skeleton-subtitle"></div>
        <div class="skeleton-line skeleton-price"></div>
      </div>
    </div>
  </div>

  <!-- Products -->
  <div class="grid" v-else-if="products.length">
    <div class="p-card" :class="{ 'out-of-stock': !p.inStock }" v-for="p in products" :key="p.slug"
      @click="$emit('open-product', p.slug)">
      <img class="p-img" :src="getImageUrl(p.thumbnailThumb)" :srcset="p.thumbnailSrcset || ''" sizes="(max-width: 600px) 50vw, 25vw" :alt="p.title" loading="lazy">
      <div class="p-body">
        <div class="p-cat" v-if="p.category">{{ p.category }}</div>
        <div class="p-name">{{ p.title }}</div>
        <div class="p-sub" v-if="p.subtitle">{{ p.subtitle }}</div>
        <div class="p-price">
          &euro;{{ fmt(p.finalPrice) }}
          <span class="p-price-old" v-if="p.hasDiscount">&euro;{{ fmt(p.price) }}</span>
        </div>
        <span class="p-member-badge" v-if="p.membershipEligible" title="10% member discount">Member -10%</span>
        <div class="p-stock out" v-if="!p.inStock && p.basementStock > 0">
          Out of stock &middot; {{ p.basementStock }} in basement
        </div>
        <div class="p-stock out" v-else-if="!p.inStock">Out of stock</div>
        <div class="p-stock low" v-else-if="p.lowStock">
          Only {{ p.stock }} left
          <span v-if="p.basementStock > 0"> &middot; {{ p.basementStock }} in basement</span>
        </div>
        <div class="p-stock ok" v-else>
          {{ p.stock }} available
          <span v-if="p.basementStock > 0"> &middot; {{ p.basementStock }} in basement</span>
        </div>
        <div class="p-sizes" v-if="p.hasSizes && p.sizes">
          <span class="sz-badge" :class="s.stock <= 0 ? 'out' : s.stock <= (p.lowStockThreshold || 5) ? 'low' : 'ok'" v-for="s in p.sizes"
            :key="s.size" :title="s.size + ': ' + s.stock + ' available' + (s.basementStock ? ', ' + s.basementStock + ' in basement' : '')">
            {{ sizeLabel(s.size) }}
          </span>
        </div>
        <div class="p-tags" v-if="p.tags && p.tags.length">
          <span class="tag-badge" v-for="t in p.tags.slice(0, 3)" :key="t">#{{ t }}</span>
        </div>
      </div>
    </div>
  </div>

  <!-- No Results -->
  <div class="no-results" v-else>
    <div class="no-results-icon">
      <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
        <circle cx="11" cy="11" r="8" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
        <line x1="8" y1="11" x2="14" y2="11" />
      </svg>
    </div>
    <h3>No products found</h3>
    <p>Try a different search or category</p>
  </div>
</template>

<script setup>
defineProps({
  products: Array,
  loading: Boolean
})

defineEmits(['open-product'])

const fmt = (n) => {
  if (n === null || n === undefined || isNaN(n)) return '0.00'
  return parseFloat(n).toFixed(2)
}
const sizeMap = { XSmall: 'XS', Small: 'S', Medium: 'M', Large: 'L', XLarge: 'XL', XXLarge: 'XXL' }
const sizeLabel = (s) => sizeMap[s] || s.substring(0, 2)

const getImageUrl = (url) => {
  if (!url) return 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="200"%3E%3Crect fill="%23f0f2f5" width="200" height="200"/%3E%3Ctext fill="%2394a3b8" font-family="sans-serif" font-size="14" x="50%25" y="50%25" text-anchor="middle" dominant-baseline="middle"%3ENo Image%3C/text%3E%3C/svg%3E'
  return url
}
</script>
