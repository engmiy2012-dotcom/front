<template>
  <div class="cart-empty">
    <div class="empty-icon">
      <Icon name="cart" :size="64" color="var(--text-tertiary)" />
    </div>
    
    <h3 class="empty-title">{{ title }}</h3>
    <p class="empty-message">{{ message }}</p>
    
    <Button
      v-if="showButton"
      variant="primary"
      size="lg"
      @click="$emit('action-click')"
    >
      {{ buttonText }}
    </Button>
  </div>
</template>

<script setup>
import Icon from '../common/Icon.vue'
import Button from '../common/Button.vue'

defineProps({
  title: {
    type: String,
    default: 'Your cart is empty'
  },
  message: {
    type: String,
    default: 'Add some products to get started'
  },
  buttonText: {
    type: String,
    default: 'Browse Products'
  },
  showButton: {
    type: Boolean,
    default: true
  }
})

defineEmits(['action-click'])
</script>

<style scoped>
.cart-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-4);
  padding: var(--space-16) var(--space-4);
  text-align: center;
}

.empty-icon {
  width: 120px;
  height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--gray-100);
  border-radius: var(--radius-full);
}

.empty-title {
  font-size: var(--text-2xl);
  font-weight: var(--font-bold);
  color: var(--text-primary);
}

.empty-message {
  font-size: var(--text-base);
  color: var(--text-secondary);
  max-width: 300px;
}
</style>
