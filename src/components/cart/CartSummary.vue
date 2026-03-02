<template>
  <div class="cart-summary">
    <h3 class="cart-summary-title">Order Summary</h3>
    
    <div class="cart-summary-lines">
      <!-- Subtotal -->
      <div class="summary-line">
        <span class="summary-label">Subtotal ({{ itemCount }} items)</span>
        <span class="summary-value">€{{ formatPrice(subtotal) }}</span>
      </div>

      <!-- Member Discount -->
      <div v-if="memberDiscount > 0" class="summary-line discount">
        <span class="summary-label">
          <Icon name="user" :size="16" />
          Member Discount ({{ memberDiscountPercent }}%)
        </span>
        <span class="summary-value">-€{{ formatPrice(memberDiscount) }}</span>
      </div>

      <!-- Custom Discount -->
      <div v-if="customDiscount > 0" class="summary-line discount">
        <span class="summary-label">
          Discount
          <span v-if="discountNote" class="discount-note">({{ discountNote }})</span>
        </span>
        <span class="summary-value">-€{{ formatPrice(customDiscount) }}</span>
      </div>

      <!-- VAT Breakdown -->
      <div v-if="showVatBreakdown && vatBreakdown.length" class="summary-vat">
        <button
          class="vat-toggle"
          @click="showVatDetails = !showVatDetails"
        >
          <span>VAT included</span>
          <Icon :name="showVatDetails ? 'chevron-down' : 'chevron-right'" :size="16" />
        </button>
        
        <Transition name="slide">
          <div v-if="showVatDetails" class="vat-details">
            <div
              v-for="vat in vatBreakdown"
              :key="vat.rate"
              class="vat-line"
            >
              <span>VAT {{ vat.rate }}%</span>
              <span>€{{ formatPrice(vat.amount) }}</span>
            </div>
          </div>
        </Transition>
      </div>
    </div>

    <!-- Total -->
    <div class="cart-summary-total">
      <span class="total-label">Total</span>
      <span class="total-value">€{{ formatPrice(total) }}</span>
    </div>

    <!-- Savings Badge -->
    <div v-if="totalSavings > 0" class="cart-summary-savings">
      <Badge variant="success">
        You save €{{ formatPrice(totalSavings) }}!
      </Badge>
    </div>

    <!-- Actions -->
    <div v-if="$slots.actions" class="cart-summary-actions">
      <slot name="actions" />
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import Icon from '../common/Icon.vue'
import Badge from '../common/Badge.vue'

const props = defineProps({
  subtotal: {
    type: Number,
    required: true
  },
  itemCount: {
    type: Number,
    required: true
  },
  memberDiscount: {
    type: Number,
    default: 0
  },
  memberDiscountPercent: {
    type: Number,
    default: 10
  },
  customDiscount: {
    type: Number,
    default: 0
  },
  discountNote: {
    type: String,
    default: ''
  },
  vatBreakdown: {
    type: Array,
    default: () => []
    // Example: [{ rate: 21, amount: 10.50 }, { rate: 9, amount: 2.25 }]
  },
  showVatBreakdown: {
    type: Boolean,
    default: true
  }
})

const showVatDetails = ref(false)

const total = computed(() => {
  return props.subtotal - props.memberDiscount - props.customDiscount
})

const totalSavings = computed(() => {
  return props.memberDiscount + props.customDiscount
})

const formatPrice = (price) => {
  return Number(price).toFixed(2)
}
</script>

<style scoped>
.cart-summary {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-6);
  background: var(--bg-secondary);
  border-radius: var(--radius-xl);
}

.cart-summary-title {
  font-size: var(--text-lg);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
}

/* Summary Lines */
.cart-summary-lines {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.summary-line {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: var(--space-4);
}

.summary-label {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.summary-value {
  font-size: var(--text-base);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
}

.summary-line.discount .summary-label {
  color: var(--success-dark);
}

.summary-line.discount .summary-value {
  color: var(--success-dark);
}

.discount-note {
  font-size: var(--text-xs);
  font-style: italic;
  color: var(--text-tertiary);
}

/* VAT Breakdown */
.summary-vat {
  padding-top: var(--space-2);
  border-top: 1px solid var(--border-color);
}

.vat-toggle {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-2);
  font-size: var(--text-sm);
  color: var(--text-secondary);
  border-radius: var(--radius-md);
  transition: all var(--transition-fast);
}

.vat-toggle:active {
  background: var(--gray-100);
}

.vat-details {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: var(--space-3);
  margin-top: var(--space-2);
  background: var(--bg-primary);
  border-radius: var(--radius-md);
}

.vat-line {
  display: flex;
  justify-content: space-between;
  font-size: var(--text-xs);
  color: var(--text-tertiary);
}

/* Total */
.cart-summary-total {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: var(--space-4);
  border-top: 2px solid var(--border-color);
}

.total-label {
  font-size: var(--text-xl);
  font-weight: var(--font-bold);
  color: var(--text-primary);
}

.total-value {
  font-size: var(--text-2xl);
  font-weight: var(--font-bold);
  color: var(--primary);
}

/* Savings */
.cart-summary-savings {
  display: flex;
  justify-content: center;
}

/* Actions */
.cart-summary-actions {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

/* Slide Animation */
.slide-enter-active,
.slide-leave-active {
  transition: all var(--transition-base);
  overflow: hidden;
}

.slide-enter-from,
.slide-leave-to {
  max-height: 0;
  opacity: 0;
}

.slide-enter-to,
.slide-leave-from {
  max-height: 200px;
  opacity: 1;
}
</style>
