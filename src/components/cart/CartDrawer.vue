<template>
  <Sidebar
    v-model:show="isOpen"
    title="Shopping Cart"
    position="right"
    width="480px"
    @close="handleClose"
  >
    <!-- Cart Items -->
    <div v-if="items.length" class="cart-drawer-content">
      <div class="cart-items">
        <CartItem
          v-for="(item, index) in items"
          :key="`${item.product.id}-${item.size || 'default'}`"
          :item="item"
          @update-quantity="(qty) => handleUpdateQuantity(index, qty)"
          @remove="handleRemove(index)"
        />
      </div>
    </div>

    <!-- Empty State -->
    <CartEmpty
      v-else
      @action-click="handleClose"
    />

    <!-- Footer with Summary -->
    <template v-if="items.length" #footer>
      <div class="cart-drawer-footer">
        <CartSummary
          :subtotal="subtotal"
          :item-count="totalItems"
          :member-discount="memberDiscount"
          :custom-discount="customDiscount"
          :discount-note="discountNote"
          :vat-breakdown="vatBreakdown"
          :show-vat-breakdown="false"
        >
          <template #actions>
            <Button
              v-if="showRequestDiscount"
              variant="secondary"
              full-width
              @click="$emit('request-discount')"
            >
              Request Discount
            </Button>
            
            <Button
              variant="primary"
              size="lg"
              full-width
              @click="handleCheckout"
            >
              Proceed to Checkout
            </Button>
          </template>
        </CartSummary>
      </div>
    </template>
  </Sidebar>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import Sidebar from '../layout/Sidebar.vue'
import CartItem from './CartItem.vue'
import CartEmpty from './CartEmpty.vue'
import CartSummary from './CartSummary.vue'
import Button from '../common/Button.vue'

const props = defineProps({
  show: {
    type: Boolean,
    required: true
  },
  items: {
    type: Array,
    default: () => []
  },
  memberDiscount: {
    type: Number,
    default: 0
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
  },
  showRequestDiscount: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits([
  'close',
  'update:show',
  'update-quantity',
  'remove-item',
  'checkout',
  'request-discount'
])

const isOpen = ref(props.show)

watch(() => props.show, (newVal) => {
  isOpen.value = newVal
})

watch(isOpen, (newVal) => {
  if (!newVal) {
    emit('close')
    emit('update:show', false)
  }
})

const subtotal = computed(() => {
  return props.items.reduce((sum, item) => {
    return sum + (item.product.price * item.quantity)
  }, 0)
})

const totalItems = computed(() => {
  return props.items.reduce((sum, item) => sum + item.quantity, 0)
})

const handleUpdateQuantity = (index, quantity) => {
  emit('update-quantity', { index, quantity })
}

const handleRemove = (index) => {
  emit('remove-item', index)
}

const handleCheckout = () => {
  emit('checkout')
}

const handleClose = () => {
  isOpen.value = false
}
</script>

<style scoped>
.cart-drawer-content {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.cart-items {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.cart-drawer-footer {
  position: sticky;
  bottom: 0;
  background: var(--bg-primary);
}
</style>
