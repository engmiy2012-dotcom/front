<template>
  <div class="product-stock">
    <!-- Visual Stock Indicator (Dots) -->
    <div class="stock-dots">
      <span
        v-for="i in 5"
        :key="i"
        :class="['stock-dot', { filled: i <= stockLevel }]"
      ></span>
    </div>

    <!-- Stock Text -->
    <div class="stock-text">
      <span :class="['stock-available', stockClass]">
        {{ stockText }}
      </span>
      <span v-if="basementStock > 0" class="stock-basement">
        ({{ basementStock }} in basement)
      </span>
    </div>

    <!-- Status Badge -->
    <Badge
      v-if="showBadge"
      :variant="badgeVariant"
      size="sm"
    >
      {{ badgeText }}
    </Badge>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import Badge from '../common/Badge.vue'

const props = defineProps({
  stock: {
    type: Number,
    required: true
  },
  basementStock: {
    type: Number,
    default: 0
  },
  lowStockThreshold: {
    type: Number,
    default: 10
  },
  veryLowStockThreshold: {
    type: Number,
    default: 3
  },
  showBadge: {
    type: Boolean,
    default: true
  }
})

// Calculate stock level (1-5 dots)
const stockLevel = computed(() => {
  if (props.stock === 0) return 0
  if (props.stock <= props.veryLowStockThreshold) return 1
  if (props.stock <= props.lowStockThreshold) return 3
  return 5
})

// Stock status class
const stockClass = computed(() => {
  if (props.stock === 0) return 'out-of-stock'
  if (props.stock <= props.veryLowStockThreshold) return 'very-low'
  if (props.stock <= props.lowStockThreshold) return 'low'
  return 'in-stock'
})

// Stock text
const stockText = computed(() => {
  if (props.stock === 0) return 'Out of stock'
  return `${props.stock} available`
})

// Badge variant
const badgeVariant = computed(() => {
  if (props.stock === 0) return 'neutral'
  if (props.stock <= props.veryLowStockThreshold) return 'danger'
  if (props.stock <= props.lowStockThreshold) return 'warning'
  return 'success'
})

// Badge text
const badgeText = computed(() => {
  if (props.stock === 0) return 'Out of Stock'
  if (props.stock <= props.veryLowStockThreshold) return 'Very Low'
  if (props.stock <= props.lowStockThreshold) return 'Low Stock'
  return 'In Stock'
})
</script>

<style scoped>
.product-stock {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

/* Stock Dots */
.stock-dots {
  display: flex;
  gap: var(--space-1);
}

.stock-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--gray-200);
  transition: background var(--transition-fast);
}

.stock-dot.filled {
  background: var(--success);
}

/* Stock level colors */
.product-stock:has(.stock-available.very-low) .stock-dot.filled {
  background: var(--danger);
}

.product-stock:has(.stock-available.low) .stock-dot.filled {
  background: var(--warning);
}

.product-stock:has(.stock-available.out-of-stock) .stock-dot {
  background: var(--gray-300);
}

/* Stock Text */
.stock-text {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  flex-wrap: wrap;
}

.stock-available {
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
}

.stock-available.in-stock {
  color: var(--success-dark);
}

.stock-available.low {
  color: var(--warning-dark);
}

.stock-available.very-low {
  color: var(--danger-dark);
}

.stock-available.out-of-stock {
  color: var(--text-tertiary);
}

.stock-basement {
  font-size: var(--text-xs);
  color: var(--text-secondary);
}
</style>
