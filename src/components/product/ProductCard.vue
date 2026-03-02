<template>
  <Card
    :clickable="true"
    :hoverable="true"
    padding="none"
    class="product-card"
    @click="handleClick"
  >
    <!-- Product Image -->
    <div class="product-image-container">
      <img
        :src="product.thumbnail || product.image"
        :alt="product.title"
        class="product-image"
        loading="lazy"
      />
      
      <!-- Quick Add Button (Overlay) -->
      <button
        v-if="!isOutOfStock"
        class="product-quick-add"
        @click.stop="handleQuickAdd"
      >
        <Icon name="plus" :size="20" />
      </button>

      <!-- Sale Badge -->
      <Badge
        v-if="product.onSale"
        variant="danger"
        class="product-sale-badge"
      >
        Sale
      </Badge>
    </div>

    <!-- Product Info -->
    <div class="product-info">
      <!-- Title -->
      <h3 class="product-title">{{ product.title }}</h3>
      
      <!-- Subtitle/Category -->
      <p v-if="product.subtitle || product.category" class="product-subtitle">
        {{ product.subtitle || product.category }}
      </p>

      <!-- Price -->
      <div class="product-price">
        <span class="price-current">€{{ formatPrice(product.price) }}</span>
        <span v-if="product.originalPrice" class="price-original">
          €{{ formatPrice(product.originalPrice) }}
        </span>
      </div>

      <!-- Stock Indicator -->
      <ProductStock
        :stock="product.stock"
        :basement-stock="product.basementStock || 0"
        :show-badge="false"
      />

      <!-- Member Discount Badge -->
      <Badge
        v-if="product.memberDiscount"
        variant="info"
        size="sm"
        class="product-discount-badge"
      >
        -{{ product.memberDiscount }}% member
      </Badge>
    </div>
  </Card>
</template>

<script setup>
import { computed } from 'vue'
import Card from '../common/Card.vue'
import Badge from '../common/Badge.vue'
import Icon from '../common/Icon.vue'
import ProductStock from './ProductStock.vue'

const props = defineProps({
  product: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['click', 'quick-add'])

const isOutOfStock = computed(() => props.product.stock === 0)

const formatPrice = (price) => {
  return Number(price).toFixed(2)
}

const handleClick = () => {
  emit('click', props.product)
}

const handleQuickAdd = () => {
  if (!isOutOfStock.value) {
    emit('quick-add', props.product)
  }
}
</script>

<style scoped>
.product-card {
  display: flex;
  flex-direction: column;
  height: 100%;
  transition: all var(--transition-base);
}

.product-card:active {
  transform: scale(0.98);
}

/* Image Container */
.product-image-container {
  position: relative;
  width: 100%;
  padding-top: 100%; /* 1:1 aspect ratio */
  background: var(--gray-100);
  overflow: hidden;
}

.product-image {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform var(--transition-slow);
}

.product-card:hover .product-image {
  transform: scale(1.05);
}

/* Quick Add Button */
.product-quick-add {
  position: absolute;
  bottom: var(--space-3);
  right: var(--space-3);
  width: var(--touch-min);
  height: var(--touch-min);
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--primary);
  color: var(--text-inverse);
  border-radius: var(--radius-full);
  box-shadow: var(--shadow-lg);
  opacity: 0;
  transform: scale(0.8);
  transition: all var(--transition-base);
  z-index: 2;
}

.product-card:hover .product-quick-add,
.product-card:active .product-quick-add {
  opacity: 1;
  transform: scale(1);
}

.product-quick-add:active {
  transform: scale(0.9);
  background: var(--primary-dark);
}

/* Sale Badge */
.product-sale-badge {
  position: absolute;
  top: var(--space-3);
  left: var(--space-3);
  z-index: 2;
}

/* Product Info */
.product-info {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: var(--space-4);
  flex: 1;
}

.product-title {
  font-size: var(--text-base);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  line-height: var(--leading-tight);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.product-subtitle {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  line-height: var(--leading-normal);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Price */
.product-price {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.price-current {
  font-size: var(--text-xl);
  font-weight: var(--font-bold);
  color: var(--text-primary);
}

.price-original {
  font-size: var(--text-base);
  color: var(--text-tertiary);
  text-decoration: line-through;
}

.product-discount-badge {
  align-self: flex-start;
}

/* Out of stock overlay */
.product-card:has(.stock-available.out-of-stock) {
  opacity: 0.6;
}

.product-card:has(.stock-available.out-of-stock) .product-image {
  filter: grayscale(50%);
}

/* Tablet landscape - larger cards */
@media (min-width: 1024px) {
  .product-title {
    font-size: var(--text-lg);
  }
  
  .price-current {
    font-size: var(--text-2xl);
  }
}
</style>
