<template>
  <div class="product-detail">
    <!-- Image Gallery -->
    <div class="product-detail-images">
      <ProductImage
        :images="product.images || [product.image]"
        :alt="product.title"
        :zoomable="true"
      />
    </div>

    <!-- Product Info -->
    <div class="product-detail-info">
      <!-- Title & Category -->
      <div class="product-detail-header">
        <div>
          <h1 class="product-detail-title">{{ product.title }}</h1>
          <p v-if="product.subtitle" class="product-detail-subtitle">
            {{ product.subtitle }}
          </p>
        </div>
        
        <Badge v-if="product.category" variant="neutral">
          {{ product.category }}
        </Badge>
      </div>

      <!-- Price -->
      <div class="product-detail-price">
        <div class="price-main">
          <span class="price-current">€{{ formatPrice(product.price) }}</span>
          <span v-if="product.originalPrice" class="price-original">
            €{{ formatPrice(product.originalPrice) }}
          </span>
        </div>
        
        <Badge v-if="product.onSale" variant="danger">
          Save {{ calculateDiscount }}%
        </Badge>
      </div>

      <!-- Stock -->
      <div class="product-detail-stock">
        <ProductStock
          :stock="product.stock"
          :basement-stock="product.basementStock || 0"
          :show-badge="true"
        />
      </div>

      <!-- Member Discount -->
      <Card v-if="product.memberDiscount" padding="md" class="member-discount-card">
        <div class="member-discount">
          <Icon name="user" :size="24" color="var(--info)" />
          <div>
            <strong>Member Discount Available</strong>
            <p>Save {{ product.memberDiscount }}% with museum membership</p>
          </div>
        </div>
      </Card>

      <!-- Description -->
      <div v-if="product.description" class="product-detail-description">
        <h3>Description</h3>
        <p>{{ product.description }}</p>
      </div>

      <!-- Size/Variant Selection -->
      <div v-if="product.sizes && product.sizes.length" class="product-detail-sizes">
        <h3>Select Size</h3>
        <div class="size-options">
          <button
            v-for="size in product.sizes"
            :key="size.value"
            :class="['size-option', { 
              active: selectedSize === size.value,
              disabled: size.stock === 0
            }]"
            :disabled="size.stock === 0"
            @click="selectedSize = size.value"
          >
            {{ size.label }}
            <span v-if="size.stock === 0" class="size-stock">Out</span>
            <span v-else-if="size.stock < 5" class="size-stock low">{{ size.stock }}</span>
          </button>
        </div>
      </div>

      <!-- Quantity Selector -->
      <div class="product-detail-quantity">
        <h3>Quantity</h3>
        <div class="quantity-selector">
          <button
            class="quantity-btn"
            :disabled="quantity <= 1"
            @click="decrementQuantity"
          >
            <Icon name="minus" :size="20" />
          </button>
          
          <input
            v-model.number="quantity"
            type="number"
            min="1"
            :max="maxQuantity"
            class="quantity-input"
            @input="validateQuantity"
          />
          
          <button
            class="quantity-btn"
            :disabled="quantity >= maxQuantity"
            @click="incrementQuantity"
          >
            <Icon name="plus" :size="20" />
          </button>
        </div>
        <p class="quantity-hint">Maximum: {{ maxQuantity }}</p>
      </div>

      <!-- Actions -->
      <div class="product-detail-actions">
        <Button
          variant="primary"
          size="xl"
          full-width
          :disabled="isOutOfStock"
          @click="handleAddToCart"
        >
          <Icon name="cart" :size="24" />
          {{ isOutOfStock ? 'Out of Stock' : `Add to Cart - €${totalPrice}` }}
        </Button>
      </div>

      <!-- Additional Info -->
      <div v-if="product.additionalInfo" class="product-detail-additional">
        <details class="info-accordion">
          <summary>Additional Information</summary>
          <div class="info-content">
            <p>{{ product.additionalInfo }}</p>
          </div>
        </details>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import ProductImage from './ProductImage.vue'
import ProductStock from './ProductStock.vue'
import Card from '../common/Card.vue'
import Badge from '../common/Badge.vue'
import Button from '../common/Button.vue'
import Icon from '../common/Icon.vue'

const props = defineProps({
  product: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['add-to-cart'])

const selectedSize = ref(props.product.sizes?.[0]?.value || null)
const quantity = ref(1)

const isOutOfStock = computed(() => props.product.stock === 0)

const maxQuantity = computed(() => {
  if (props.product.sizes && selectedSize.value) {
    const size = props.product.sizes.find(s => s.value === selectedSize.value)
    return size?.stock || 0
  }
  return props.product.stock || 0
})

const calculateDiscount = computed(() => {
  if (!props.product.originalPrice) return 0
  const discount = ((props.product.originalPrice - props.product.price) / props.product.originalPrice) * 100
  return Math.round(discount)
})

const totalPrice = computed(() => {
  return formatPrice(props.product.price * quantity.value)
})

const formatPrice = (price) => {
  return Number(price).toFixed(2)
}

const incrementQuantity = () => {
  if (quantity.value < maxQuantity.value) {
    quantity.value++
  }
}

const decrementQuantity = () => {
  if (quantity.value > 1) {
    quantity.value--
  }
}

const validateQuantity = () => {
  if (quantity.value < 1) quantity.value = 1
  if (quantity.value > maxQuantity.value) quantity.value = maxQuantity.value
}

const handleAddToCart = () => {
  if (!isOutOfStock.value) {
    emit('add-to-cart', {
      product: props.product,
      size: selectedSize.value,
      quantity: quantity.value
    })
  }
}
</script>

<style scoped>
.product-detail {
  display: grid;
  gap: var(--space-6);
}

/* Images */
.product-detail-images {
  width: 100%;
}

/* Info */
.product-detail-info {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}

.product-detail-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: var(--space-4);
}

.product-detail-title {
  font-size: var(--text-3xl);
  font-weight: var(--font-bold);
  color: var(--text-primary);
  line-height: var(--leading-tight);
}

.product-detail-subtitle {
  font-size: var(--text-lg);
  color: var(--text-secondary);
  margin-top: var(--space-2);
}

/* Price */
.product-detail-price {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
}

.price-main {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.price-current {
  font-size: var(--text-4xl);
  font-weight: var(--font-bold);
  color: var(--text-primary);
}

.price-original {
  font-size: var(--text-2xl);
  color: var(--text-tertiary);
  text-decoration: line-through;
}

/* Member Discount */
.member-discount-card {
  background: var(--info-light);
  border-color: var(--info);
}

.member-discount {
  display: flex;
  gap: var(--space-3);
  align-items: flex-start;
}

.member-discount strong {
  display: block;
  color: var(--info-dark);
  margin-bottom: var(--space-1);
}

.member-discount p {
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

/* Description */
.product-detail-description h3 {
  font-size: var(--text-lg);
  font-weight: var(--font-semibold);
  margin-bottom: var(--space-3);
}

.product-detail-description p {
  font-size: var(--text-base);
  color: var(--text-secondary);
  line-height: var(--leading-relaxed);
}

/* Sizes */
.product-detail-sizes h3 {
  font-size: var(--text-lg);
  font-weight: var(--font-semibold);
  margin-bottom: var(--space-3);
}

.size-options {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.size-option {
  position: relative;
  min-width: 80px;
  height: var(--touch-comfortable);
  padding: 0 var(--space-4);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  background: var(--bg-primary);
  border: 2px solid var(--border-color);
  border-radius: var(--radius-lg);
  font-size: var(--text-base);
  font-weight: var(--font-medium);
  color: var(--text-primary);
  transition: all var(--transition-fast);
  cursor: pointer;
}

.size-option:active:not(:disabled) {
  transform: scale(0.95);
}

.size-option.active {
  border-color: var(--primary);
  background: var(--primary-light);
  color: var(--primary);
}

.size-option:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.size-stock {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
}

.size-stock.low {
  color: var(--warning);
}

/* Quantity */
.product-detail-quantity h3 {
  font-size: var(--text-lg);
  font-weight: var(--font-semibold);
  margin-bottom: var(--space-3);
}

.quantity-selector {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.quantity-btn {
  width: var(--touch-comfortable);
  height: var(--touch-comfortable);
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--gray-100);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  color: var(--text-primary);
  transition: all var(--transition-fast);
  cursor: pointer;
}

.quantity-btn:active:not(:disabled) {
  background: var(--gray-200);
  transform: scale(0.95);
}

.quantity-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.quantity-input {
  width: 80px;
  height: var(--touch-comfortable);
  text-align: center;
  font-size: var(--text-xl);
  font-weight: var(--font-semibold);
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
}

.quantity-hint {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  margin-top: var(--space-2);
}

/* Actions */
.product-detail-actions {
  position: sticky;
  bottom: var(--space-4);
  padding-top: var(--space-4);
  background: var(--bg-primary);
}

/* Additional Info */
.info-accordion {
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  overflow: hidden;
}

.info-accordion summary {
  padding: var(--space-4);
  font-weight: var(--font-semibold);
  cursor: pointer;
  user-select: none;
  background: var(--bg-secondary);
}

.info-accordion summary:active {
  background: var(--gray-200);
}

.info-content {
  padding: var(--space-4);
  font-size: var(--text-sm);
  color: var(--text-secondary);
  line-height: var(--leading-relaxed);
}

/* Tablet landscape - side-by-side layout */
@media (min-width: 1024px) {
  .product-detail {
    grid-template-columns: 1fr 1fr;
    gap: var(--space-12);
  }
}
</style>
