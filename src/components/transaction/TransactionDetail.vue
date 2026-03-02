<template>
  <div class="transaction-detail">
    <!-- Header -->
    <div class="detail-header">
      <div class="header-left">
        <h2 class="transaction-id">Transaction #{{ transaction.id }}</h2>
        <div class="transaction-meta">
          <span class="meta-time">{{ formatDateTime(transaction.created_at) }}</span>
          <Badge :variant="statusVariant" size="md">
            {{ statusLabel }}
          </Badge>
        </div>
      </div>
      <div class="header-right">
        <div class="total-amount">€{{ formatAmount(transaction.total) }}</div>
      </div>
    </div>

    <!-- Payment Info -->
    <Card padding="lg">
      <div class="info-section">
        <h3 class="section-title">Payment Information</h3>
        <div class="info-grid">
          <div class="info-item">
            <span class="info-label">Payment Method</span>
            <div class="info-value">
              <Icon :name="paymentIcon" :size="20" />
              <span>{{ paymentMethodLabel }}</span>
            </div>
          </div>
          <div class="info-item">
            <span class="info-label">Status</span>
            <Badge :variant="statusVariant" size="md">
              {{ statusLabel }}
            </Badge>
          </div>
          <div v-if="transaction.volunteer_name" class="info-item">
            <span class="info-label">Volunteer</span>
            <span class="info-value">{{ transaction.volunteer_name }}</span>
          </div>
          <div v-if="transaction.payment_id" class="info-item">
            <span class="info-label">Payment ID</span>
            <span class="info-value mono">{{ transaction.payment_id }}</span>
          </div>
        </div>
      </div>
    </Card>

    <!-- Items -->
    <Card padding="lg">
      <div class="info-section">
        <h3 class="section-title">Items ({{ transaction.items?.length || 0 }})</h3>
        <div class="items-list">
          <div
            v-for="(item, index) in transaction.items"
            :key="index"
            class="item-row"
          >
            <div class="item-info">
              <div class="item-name">{{ item.title }}</div>
              <div class="item-meta">
                <span v-if="item.size">Size: {{ item.size }}</span>
                <span v-if="item.color">Color: {{ item.color }}</span>
              </div>
            </div>
            <div class="item-quantity">×{{ item.quantity }}</div>
            <div class="item-price">€{{ formatAmount(item.price * item.quantity) }}</div>
          </div>
        </div>
      </div>
    </Card>

    <!-- Price Breakdown -->
    <Card padding="lg">
      <div class="info-section">
        <h3 class="section-title">Price Breakdown</h3>
        <div class="breakdown-list">
          <div class="breakdown-row">
            <span class="breakdown-label">Subtotal</span>
            <span class="breakdown-value">€{{ formatAmount(transaction.subtotal || transaction.total) }}</span>
          </div>
          <div v-if="transaction.discount > 0" class="breakdown-row discount">
            <span class="breakdown-label">Discount</span>
            <span class="breakdown-value">-€{{ formatAmount(transaction.discount) }}</span>
          </div>
          <div v-if="transaction.vat" class="breakdown-row">
            <span class="breakdown-label">VAT (incl.)</span>
            <span class="breakdown-value">€{{ formatAmount(transaction.vat) }}</span>
          </div>
          <div class="breakdown-divider"></div>
          <div class="breakdown-row total">
            <span class="breakdown-label">Total</span>
            <span class="breakdown-value">€{{ formatAmount(transaction.total) }}</span>
          </div>
        </div>
      </div>
    </Card>

    <!-- Actions -->
    <div class="detail-actions">
      <Button
        variant="primary"
        size="lg"
        full-width
        @click="handleDownloadReceipt"
      >
        <Icon name="arrow-left" :size="20" />
        Download Receipt
      </Button>
      <Button
        variant="secondary"
        size="lg"
        full-width
        @click="handleClose"
      >
        Close
      </Button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import Card from '../common/Card.vue'
import Badge from '../common/Badge.vue'
import Button from '../common/Button.vue'
import Icon from '../common/Icon.vue'

const props = defineProps({
  transaction: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['close', 'download-receipt'])

const paymentIcon = computed(() => {
  const method = props.transaction.payment_method?.toLowerCase() || ''
  if (method.includes('terminal') || method.includes('card')) return 'cart'
  if (method.includes('qr') || method.includes('mollie')) return 'scan'
  return 'cart'
})

const paymentMethodLabel = computed(() => {
  const method = props.transaction.payment_method || 'Unknown'
  if (method.toLowerCase().includes('terminal')) return 'Card Terminal'
  if (method.toLowerCase().includes('qr') || method.toLowerCase().includes('mollie')) return 'QR Code (Mollie)'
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

const formatAmount = (amount) => {
  if (amount === null || amount === undefined || isNaN(amount)) return '0.00'
  return parseFloat(amount).toFixed(2)
}

const formatDateTime = (timestamp) => {
  if (!timestamp) return ''
  const date = new Date(timestamp)
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const handleClose = () => {
  emit('close')
}

const handleDownloadReceipt = () => {
  emit('download-receipt', props.transaction)
}
</script>

<style scoped>
.transaction-detail {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}

/* Header */
.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: var(--space-4);
  padding: var(--space-6);
  background: linear-gradient(135deg, var(--primary-light), var(--bg-secondary));
  border-radius: var(--radius-xl);
  border: 1px solid var(--border-color);
}

.header-left {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.transaction-id {
  font-size: var(--text-2xl);
  font-weight: var(--font-bold);
  color: var(--text-primary);
  margin: 0;
  font-family: 'Courier New', monospace;
}

.transaction-meta {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  flex-wrap: wrap;
}

.meta-time {
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.header-right {
  text-align: right;
}

.total-amount {
  font-size: var(--text-3xl);
  font-weight: var(--font-bold);
  color: var(--primary);
}

/* Info Section */
.info-section {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.section-title {
  font-size: var(--text-lg);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  margin: 0;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: var(--space-4);
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.info-label {
  font-size: var(--text-xs);
  font-weight: var(--font-medium);
  color: var(--text-tertiary);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.info-value {
  font-size: var(--text-base);
  font-weight: var(--font-medium);
  color: var(--text-primary);
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.info-value.mono {
  font-family: 'Courier New', monospace;
}

/* Items List */
.items-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.item-row {
  display: grid;
  grid-template-columns: 1fr auto auto;
  gap: var(--space-4);
  align-items: center;
  padding: var(--space-3);
  background: var(--bg-secondary);
  border-radius: var(--radius-lg);
}

.item-info {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.item-name {
  font-size: var(--text-base);
  font-weight: var(--font-medium);
  color: var(--text-primary);
}

.item-meta {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  display: flex;
  gap: var(--space-2);
}

.item-quantity {
  font-size: var(--text-base);
  color: var(--text-secondary);
}

.item-price {
  font-size: var(--text-base);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
}

/* Breakdown */
.breakdown-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.breakdown-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-2) 0;
}

.breakdown-row.discount {
  color: var(--success);
}

.breakdown-row.total {
  padding-top: var(--space-3);
}

.breakdown-label {
  font-size: var(--text-base);
  color: var(--text-secondary);
}

.breakdown-row.total .breakdown-label {
  font-size: var(--text-lg);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
}

.breakdown-value {
  font-size: var(--text-base);
  font-weight: var(--font-medium);
  color: var(--text-primary);
}

.breakdown-row.total .breakdown-value {
  font-size: var(--text-2xl);
  font-weight: var(--font-bold);
  color: var(--primary);
}

.breakdown-divider {
  height: 1px;
  background: var(--border-color);
  margin: var(--space-2) 0;
}

/* Actions */
.detail-actions {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

/* Tablet landscape */
@media (min-width: 1024px) {
  .detail-actions {
    flex-direction: row;
  }
}
</style>
