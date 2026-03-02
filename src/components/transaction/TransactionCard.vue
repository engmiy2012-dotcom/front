<template>
  <Card
    :clickable="true"
    padding="none"
    class="transaction-card"
    @click="handleClick"
  >
    <div class="transaction-content">
      <!-- Left Section: ID & Time -->
      <div class="transaction-header">
        <div class="transaction-id">#{{ transaction.id }}</div>
        <div class="transaction-time">{{ formatTime(transaction.created_at) }}</div>
      </div>

      <!-- Middle Section: Details -->
      <div class="transaction-details">
        <div class="transaction-items">
          <Icon name="cart" :size="16" />
          <span>{{ transaction.item_count }} {{ transaction.item_count === 1 ? 'item' : 'items' }}</span>
        </div>
        
        <div class="transaction-method">
          <Icon :name="paymentIcon" :size="16" />
          <span>{{ paymentMethodLabel }}</span>
        </div>
        
        <Badge
          :variant="statusVariant"
          size="sm"
        >
          {{ statusLabel }}
        </Badge>
      </div>

      <!-- Right Section: Amount -->
      <div class="transaction-amount">
        <span class="amount-value">€{{ formatAmount(transaction.total) }}</span>
        <Icon name="chevron-right" :size="20" />
      </div>
    </div>
  </Card>
</template>

<script setup>
import { computed } from 'vue'
import Card from '../common/Card.vue'
import Badge from '../common/Badge.vue'
import Icon from '../common/Icon.vue'

const props = defineProps({
  transaction: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['click'])

const paymentIcon = computed(() => {
  const method = props.transaction.payment_method?.toLowerCase() || ''
  if (method.includes('terminal') || method.includes('card')) return 'cart'
  if (method.includes('qr') || method.includes('mollie')) return 'scan'
  return 'cart'
})

const paymentMethodLabel = computed(() => {
  const method = props.transaction.payment_method || 'Unknown'
  if (method.toLowerCase().includes('terminal')) return 'Terminal'
  if (method.toLowerCase().includes('qr') || method.toLowerCase().includes('mollie')) return 'QR Code'
  return method
})

const statusVariant = computed(() => {
  const status = props.transaction.status?.toLowerCase() || ''
  if (status === 'paid' || status === 'success' || status === 'completed') return 'success'
  if (status === 'pending' || status === 'processing') return 'warning'
  if (status === 'failed' || status === 'cancelled') return 'danger'
  return 'neutral'
})

const statusLabel = computed(() => {
  const status = props.transaction.status || 'Unknown'
  return status.charAt(0).toUpperCase() + status.slice(1)
})

const formatTime = (timestamp) => {
  if (!timestamp) return ''
  const date = new Date(timestamp)
  const now = new Date()
  const diffMs = now - date
  const diffMins = Math.floor(diffMs / 60000)
  
  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins}m ago`
  
  const diffHours = Math.floor(diffMins / 60)
  if (diffHours < 24) return `${diffHours}h ago`
  
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const txDate = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  
  if (txDate.getTime() === today.getTime()) {
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  }
  
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

const formatAmount = (amount) => {
  if (amount === null || amount === undefined || isNaN(amount)) return '0.00'
  return parseFloat(amount).toFixed(2)
}

const handleClick = () => {
  emit('click', props.transaction)
}
</script>

<style scoped>
.transaction-card {
  transition: all var(--transition-base);
}

.transaction-card:active {
  transform: scale(0.98);
}

.transaction-content {
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: var(--space-4);
  align-items: center;
  padding: var(--space-4);
  min-height: var(--touch-comfortable);
}

/* Header */
.transaction-header {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.transaction-id {
  font-size: var(--text-base);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  font-family: 'Courier New', monospace;
}

.transaction-time {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
}

/* Details */
.transaction-details {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
  align-items: center;
}

.transaction-items,
.transaction-method {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

/* Amount */
.transaction-amount {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.amount-value {
  font-size: var(--text-lg);
  font-weight: var(--font-bold);
  color: var(--text-primary);
}

/* Tablet portrait - stack vertically */
@media (max-width: 767px) {
  .transaction-content {
    grid-template-columns: 1fr;
    gap: var(--space-3);
  }
  
  .transaction-amount {
    justify-content: space-between;
    padding-top: var(--space-2);
    border-top: 1px solid var(--border-color);
  }
}
</style>
