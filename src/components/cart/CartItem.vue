<template>
  <div class="cart-item">
    <!-- Product Image -->
    <div class="cart-item-image">
      <img :src="item.product.thumbnail || item.product.image" :alt="item.product.title" />
    </div>

    <!-- Product Info -->
    <div class="cart-item-info">
      <h4 class="cart-item-title">{{ item.product.title }}</h4>
      
      <div class="cart-item-meta">
        <span v-if="item.size" class="cart-item-size">Size: {{ item.size }}</span>
        <span class="cart-item-price">€{{ formatPrice(item.product.price) }}</span>
      </div>

      <!-- Quantity Controls -->
      <div class="cart-item-quantity">
        <button
          class="quantity-btn"
          :disabled="item.quantity <= 1"
          @click="$emit('update-quantity', item.quantity - 1)"
        >
          <Icon name="minus" :size="16" />
        </button>
        
        <span class="quantity-value">{{ item.quantity }}</span>
        
        <button
          class="quantity-btn"
          :disabled="item.quantity >= maxQuantity"
          @click="$emit('update-quantity', item.quantity + 1)"
        >
          <Icon name="plus" :size="16" />
        </button>
      </div>
    </div>

    <!-- Total & Remove -->
    <div class="cart-item-actions">
      <div class="cart-item-total">
        €{{ formatPrice(item.product.price * item.quantity) }}
      </div>
      
      <button
        class="cart-item-remove"
        @click="$emit('remove')"
        aria-label="Remove item"
      >
        <Icon name="close" :size="20" />
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import Icon from '../common/Icon.vue'

const props = defineProps({
  item: {
    type: Object,
    required: true
  }
})

defineEmits(['update-quantity', 'remove'])

const maxQuantity = computed(() => {
  return props.item.product.stock || 99
})

const formatPrice = (price) => {
  return Number(price).toFixed(2)
}
</script>

<style scoped>
.cart-item {
  display: flex;
  gap: var(--space-3);
  padding: var(--space-4);
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  transition: all var(--transition-fast);
}

/* Image */
.cart-item-image {
  width: 80px;
  height: 80px;
  flex-shrink: 0;
  border-radius: var(--radius-md);
  overflow: hidden;
  background: var(--gray-100);
}

.cart-item-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* Info */
.cart-item-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.cart-item-title {
  font-size: var(--text-base);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  line-height: var(--leading-tight);
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.cart-item-meta {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.cart-item-size {
  padding: var(--space-1) var(--space-2);
  background: var(--gray-100);
  border-radius: var(--radius-sm);
  font-weight: var(--font-medium);
}

.cart-item-price {
  font-weight: var(--font-semibold);
  color: var(--text-primary);
}

/* Quantity */
.cart-item-quantity {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.quantity-btn {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--gray-100);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  color: var(--text-primary);
  transition: all var(--transition-fast);
}

.quantity-btn:active:not(:disabled) {
  background: var(--gray-200);
  transform: scale(0.95);
}

.quantity-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.quantity-value {
  min-width: 32px;
  text-align: center;
  font-size: var(--text-base);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
}

/* Actions */
.cart-item-actions {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--space-2);
  flex-shrink: 0;
}

.cart-item-total {
  font-size: var(--text-lg);
  font-weight: var(--font-bold);
  color: var(--text-primary);
}

.cart-item-remove {
  width: var(--touch-min);
  height: var(--touch-min);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
  border-radius: var(--radius-md);
  transition: all var(--transition-fast);
}

.cart-item-remove:active {
  background: var(--danger-light);
  color: var(--danger);
  transform: scale(0.95);
}

/* Tablet landscape */
@media (min-width: 1024px) {
  .cart-item-image {
    width: 96px;
    height: 96px;
  }
}
</style>
