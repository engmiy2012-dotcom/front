<template>
  <div class="payment-qr">
    <!-- QR Code Display -->
    <div class="qr-display">
      <div class="qr-header">
        <Icon name="scan" :size="32" />
        <h3 class="qr-title">Scan to Pay</h3>
        <p class="qr-subtitle">Customer scans QR code with their mobile device</p>
      </div>

      <!-- QR Code Container -->
      <div class="qr-container">
        <!-- Loading State -->
        <div v-if="loading" class="qr-skeleton">
          <div class="qr-skeleton-inner"></div>
          <span class="qr-loading-text">Generating QR code...</span>
        </div>

        <!-- QR Code Image -->
        <div v-else-if="qrUrl" class="qr-code-wrapper">
          <img :src="qrUrl" alt="Payment QR Code" class="qr-code-image">
        </div>

        <!-- Error State -->
        <div v-else-if="error" class="qr-error">
          <Icon name="alert" :size="48" />
          <span class="qr-error-text">{{ error }}</span>
          <Button variant="secondary" size="md" @click="handleRetry">
            Try Again
          </Button>
        </div>

        <!-- Initial State -->
        <div v-else class="qr-placeholder" @click="handleGenerate">
          <Icon name="scan" :size="64" />
          <span class="qr-placeholder-text">Tap to generate QR code</span>
        </div>
      </div>

      <!-- Amount Display -->
      <div v-if="qrUrl" class="amount-display">
        <span class="amount-label">Amount to Pay</span>
        <span class="amount-value">€{{ formatAmount(amount) }}</span>
      </div>

      <!-- Status Badge -->
      <div v-if="qrUrl" class="status-badge" :class="statusClass">
        <div v-if="status === 'waiting'" class="status-spinner-small"></div>
        <Icon v-else-if="status === 'success'" name="check" :size="20" />
        <Icon v-else-if="status === 'failed'" name="close" :size="20" />
        <span class="status-text">{{ statusText }}</span>
      </div>
    </div>

    <!-- Instructions -->
    <div class="qr-instructions">
      <div class="instruction-item">
        <div class="instruction-number">1</div>
        <span class="instruction-text">Open your banking app or payment app</span>
      </div>
      <div class="instruction-item">
        <div class="instruction-number">2</div>
        <span class="instruction-text">Scan the QR code above</span>
      </div>
      <div class="instruction-item">
        <div class="instruction-number">3</div>
        <span class="instruction-text">Confirm the payment in your app</span>
      </div>
    </div>

    <!-- Actions -->
    <div class="qr-actions">
      <Button
        variant="ghost"
        size="lg"
        full-width
        @click="handleCancel"
      >
        Cancel Payment
      </Button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import Button from '../common/Button.vue'
import Icon from '../common/Icon.vue'

const props = defineProps({
  qrUrl: {
    type: String,
    default: ''
  },
  amount: {
    type: Number,
    required: true
  },
  loading: {
    type: Boolean,
    default: false
  },
  error: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    default: 'waiting',
    validator: (value) => ['waiting', 'success', 'failed'].includes(value)
  },
  statusText: {
    type: String,
    default: 'Waiting for payment...'
  }
})

const emit = defineEmits(['generate', 'retry', 'cancel'])

const statusClass = computed(() => {
  return `status-${props.status}`
})

const formatAmount = (amount) => {
  if (amount === null || amount === undefined || isNaN(amount)) return '0.00'
  return parseFloat(amount).toFixed(2)
}

const handleGenerate = () => {
  emit('generate')
}

const handleRetry = () => {
  emit('retry')
}

const handleCancel = () => {
  emit('cancel')
}
</script>

<style scoped>
.payment-qr {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
  padding: var(--space-6);
}

/* QR Display */
.qr-display {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-6);
  padding: var(--space-8);
  background: linear-gradient(135deg, var(--bg-secondary), var(--bg-tertiary));
  border-radius: var(--radius-2xl);
  border: 2px solid var(--border-color);
}

.qr-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-2);
  text-align: center;
  color: var(--primary);
}

.qr-title {
  font-size: var(--text-2xl);
  font-weight: var(--font-bold);
  color: var(--text-primary);
  margin: 0;
}

.qr-subtitle {
  font-size: var(--text-base);
  color: var(--text-secondary);
  margin: 0;
  line-height: var(--leading-normal);
}

/* QR Container */
.qr-container {
  width: 100%;
  max-width: 320px;
  aspect-ratio: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-primary);
  border-radius: var(--radius-xl);
  border: 2px solid var(--border-color);
  overflow: hidden;
  position: relative;
}

/* QR Code Image */
.qr-code-wrapper {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-4);
}

.qr-code-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
  border-radius: var(--radius-md);
}

/* Loading Skeleton */
.qr-skeleton {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-4);
}

.qr-skeleton-inner {
  width: 80%;
  height: 80%;
  background: linear-gradient(
    90deg,
    var(--gray-200) 25%,
    var(--gray-100) 50%,
    var(--gray-200) 75%
  );
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
  border-radius: var(--radius-md);
}

@keyframes shimmer {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

.qr-loading-text {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  font-weight: var(--font-medium);
}

/* Placeholder */
.qr-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-4);
  cursor: pointer;
  transition: all var(--transition-base);
  color: var(--text-tertiary);
}

.qr-placeholder:active {
  transform: scale(0.98);
  background: var(--bg-secondary);
}

.qr-placeholder-text {
  font-size: var(--text-base);
  font-weight: var(--font-medium);
  color: var(--text-secondary);
}

/* Error State */
.qr-error {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-4);
  padding: var(--space-6);
  color: var(--danger);
}

.qr-error-text {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  text-align: center;
}

/* Amount Display */
.amount-display {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-4) var(--space-6);
  background: var(--bg-primary);
  border-radius: var(--radius-lg);
  border: 2px solid var(--primary-light);
}

.amount-label {
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.amount-value {
  font-size: var(--text-3xl);
  font-weight: var(--font-bold);
  color: var(--primary);
}

/* Status Badge */
.status-badge {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-6);
  border-radius: var(--radius-full);
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
}

.status-badge.status-waiting {
  background: var(--info-light);
  color: var(--info-dark);
}

.status-badge.status-success {
  background: var(--success-light);
  color: var(--success-dark);
}

.status-badge.status-failed {
  background: var(--danger-light);
  color: var(--danger-dark);
}

.status-spinner-small {
  width: 16px;
  height: 16px;
  border: 2px solid currentColor;
  border-top-color: transparent;
  border-radius: var(--radius-full);
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Instructions */
.qr-instructions {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-6);
  background: var(--bg-primary);
  border-radius: var(--radius-xl);
  border: 1px solid var(--border-color);
}

.instruction-item {
  display: flex;
  align-items: center;
  gap: var(--space-4);
}

.instruction-number {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--primary);
  color: var(--text-inverse);
  border-radius: var(--radius-full);
  font-size: var(--text-sm);
  font-weight: var(--font-bold);
  flex-shrink: 0;
}

.instruction-text {
  font-size: var(--text-base);
  color: var(--text-primary);
  line-height: var(--leading-normal);
}

/* Actions */
.qr-actions {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

/* Tablet landscape */
@media (min-width: 1024px) {
  .qr-container {
    max-width: 400px;
  }
}
</style>
