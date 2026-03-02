<template>
  <div>
    <div class="overlay active" @click="$emit('close')"></div>
    <div class="modal pm active">
      <button class="modal-close" @click="$emit('close')">&times;</button>
      <div class="pm-gallery">
        <div class="pm-slides" :style="{ transform: `translateX(-${galleryIndex * 100}%)` }">
          <div class="pm-slide" v-for="(img, i) in images" :key="i">
            <img :src="img.url || img.thumb || img" :alt="'Image ' + (i + 1)" @click="zoomedImage = (img.url || img.thumb || img)" style="cursor: zoom-in;">
          </div>
        </div>
        <button class="pm-nav prev" v-if="images.length > 1"
          @click.stop="$emit('update:gallery-index', (galleryIndex - 1 + images.length) % images.length)">
          &#8249;
        </button>
        <button class="pm-nav next" v-if="images.length > 1"
          @click.stop="$emit('update:gallery-index', (galleryIndex + 1) % images.length)">
          &#8250;
        </button>
        <div class="pm-dots" v-if="images.length > 1">
          <button class="pm-dot" :class="{ on: i === galleryIndex }" v-for="(img, i) in images" :key="i"
            @click.stop="$emit('update:gallery-index', i)"></button>
        </div>
      </div>
      <div class="pm-zoom-overlay" v-if="zoomedImage" @click="zoomedImage = null">
        <img :src="zoomedImage" alt="Zoomed image">
      </div>
      <div class="pm-info">
        <h2 class="pm-title">{{ product.title }}</h2>
        <p class="pm-subtitle">{{ product.subtitle }}</p>
        <div class="pm-tags" v-if="product.tags && product.tags.length">
          <span class="pm-tag" v-for="t in product.tags" :key="t">#{{ t }}</span>
        </div>
        <div class="pm-barcode" v-if="product.barcode">
          <small>Barcode: {{ product.barcode }}</small>
        </div>
        <div class="pm-member-info" v-if="product.membershipEligible">
          <span class="pm-member-badge">Member discount: -10%</span>
        </div>
        <div class="pm-desc" v-if="product.description" v-html="product.description"></div>
        <div class="pm-price">
          &euro;{{ fmt(product.finalPrice * quantity) }}
          <small v-if="vatAmount > 0">incl. &euro;{{ fmt(vatAmount) }} VAT ({{ product.vatRate || 21 }}%)</small>
        </div>
        <div class="pm-stock-info">
          <div class="pm-stock" :class="{ 'out': !product.inStock, 'low': product.lowStock }">
            <strong>{{ product.stock }}</strong> available
            <span v-if="product.basementStock > 0" class="pm-basement">
              &middot; {{ product.basementStock }} in basement
            </span>
          </div>
        </div>
        <template v-if="product.hasSizes && product.sizes">
          <div class="pm-section-label">Select Size</div>
          <div class="pm-sizes">
            <button class="sz-btn" :class="{ selected: selectedSize === s.size }" :disabled="s.stock <= 0"
              v-for="s in product.sizes" :key="s.size" @click="$emit('select-size', s)">
              {{ s.size }}
              <small class="sz-stock">{{ s.stock }}</small>
              <small class="sz-basement" v-if="s.basementStock > 0">(+{{ s.basementStock }})</small>
            </button>
          </div>
          <p class="sz-warn" v-if="sizeWarning">Please select a size</p>
        </template>
        <div class="pm-section-label">Quantity</div>
        <div class="pm-qty">
          <div class="qty-ctrl">
            <button class="qty-btn" @click="updateQty(-1)">&minus;</button>
            <span class="qty-val">{{ quantity }}</span>
            <button class="qty-btn" @click="updateQty(1)">&plus;</button>
          </div>
        </div>
        <button class="pm-add" :disabled="!product.inStock" @click="$emit('add-to-cart')">
          {{ product.inStock ? 'Add to Cart' : 'Out of Stock' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  product: Object,
  quantity: Number,
  selectedSize: String,
  sizeWarning: Boolean,
  galleryIndex: Number
})

const emit = defineEmits(['close', 'update:quantity', 'update:gallery-index', 'select-size', 'add-to-cart'])

const zoomedImage = ref(null)

const images = computed(() => {
  if (!props.product) return []
  return props.product.images && props.product.images.length
    ? props.product.images
    : props.product.thumbnail
      ? [{ url: props.product.thumbnail }]
      : []
})

const maxStock = computed(() => {
  if (props.product.hasSizes && props.selectedSize) {
    const size = props.product.sizes?.find(s => s.size === props.selectedSize)
    return size?.stock || 0
  }
  return props.product.stock || 0
})

const vatAmount = computed(() => {
  const rate = props.product.vatRate || 21
  const total = props.product.finalPrice * props.quantity
  return (total * rate) / (100 + rate)
})

const fmt = (n) => {
  if (n === null || n === undefined || isNaN(n)) return '0.00'
  return parseFloat(n).toFixed(2)
}

const updateQty = (delta) => {
  const newQty = Math.max(1, Math.min(props.quantity + delta, maxStock.value))
  emit('update:quantity', newQty)
}
</script>

<style>
/* All styles moved to global styles.css */
</style>
