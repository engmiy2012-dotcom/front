<template>
  <div class="payment-status" :class="`status-${status}`">
    <!-- Status Icon -->
    <div class="status-icon">
      <!-- Success -->
      <div v-if="status === 'success'" class="icon-wrapper success">
        <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      </div>

      <!-- Failed -->
      <div v-else-if="status === 'failed'" class="icon-wrapper failed">
        <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </div>

      <!-- Processing -->
      <div v-else-if="status === 'processing'" class="icon-wrapper processing">
        <div class="processing-spinner">
          <div class="spinner-ring"></div>
          <div class="spinner-ring"></div>
          <div class="spinner-ring"></div>
        </div>
      </div>

      <!-- Pending -->
      <div v-else class="icon-wrapper pending">
        <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      </div>
    </div>

    <!-- Status Content -->
    <div class="status-content">
      <h2 class="status-title">{{ title }}</h2>
      <p class="status-message">{{ message }}</p>

      <!-- Transaction ID -->
      <div v-if="transactionId" class="transaction-id">
        <span class="transaction-label">Transaction ID</span>
        <span class="transaction-value">#{{ transactionId }}</span>
      </div>

      <!-- Additional Info -->
      <div v-if="additionalInfo" class="additional-info">
        {{ additionalInfo }}
      </div>
    </div>

    <!-- Actions Slot -->
    <div v-if="$slots.actions" class="status-actions">
      <slot name="actions" />
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  status: {
    type: String,
    required: true,
    validator: (value) => ['success', 'failed', 'processing', 'pending'].includes(value)
  },
  title: {
    type: String,
    default: ''
  },
  message: {
    type: String,
    default: ''
  },
  transactionId: {
    type: String,
    default: ''
  },
  additionalInfo: {
    type: String,
    default: ''
  }
})
</script>

<style scoped>
.payment-status {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-8);
  padding: var(--space-8);
  text-align: center;
}

/* Status Icon */
.status-icon {
  display: flex;
  align-items: center;
  justify-content: center;
}

.icon-wrapper {
  width: 120px;
  height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-full);
  animation: scaleIn 0.4s ease-out;
}

@keyframes scaleIn {
  from {
    transform: scale(0);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}

.icon-wrapper.success {
  background: var(--success-light);
  color: var(--success);
}

.icon-wrapper.failed {
  background: var(--danger-light);
  color: var(--danger);
}

.icon-wrapper.processing {
  background: var(--info-light);
  color: var(--info);
}

.icon-wrapper.pending {
  background: var(--warning-light);
  color: var(--warning);
}

/* Processing Spinner */
.processing-spinner {
  position: relative;
  width: 64px;
  height: 64px;
}

.spinner-ring {
  position: absolute;
  width: 100%;
  height: 100%;
  border: 4px solid transparent;
  border-top-color: currentColor;
  border-radius: var(--radius-full);
  animation: spin 1.2s cubic-bezier(0.5, 0, 0.5, 1) infinite;
}

.spinner-ring:nth-child(1) {
  animation-delay: -0.45s;
}

.spinner-ring:nth-child(2) {
  animation-delay: -0.3s;
  opacity: 0.6;
}

.spinner-ring:nth-child(3) {
  animation-delay: -0.15s;
  opacity: 0.3;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

/* Status Content */
.status-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-4);
  max-width: 500px;
}

.status-title {
  font-size: var(--text-3xl);
  font-weight: var(--font-bold);
  color: var(--text-primary);
  margin: 0;
}

.status-success .status-title {
  color: var(--success);
}

.status-failed .status-title {
  color: var(--danger);
}

.status-processing .status-title {
  color: var(--info);
}

.status-pending .status-title {
  color: var(--warning);
}

.status-message {
  font-size: var(--text-lg);
  color: var(--text-secondary);
  margin: 0;
  line-height: var(--leading-normal);
}

/* Transaction ID */
.transaction-id {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  padding: var(--space-4) var(--space-6);
  background: var(--bg-secondary);
  border-radius: var(--radius-lg);
  border: 1px solid var(--border-color);
  margin-top: var(--space-2);
}

.transaction-label {
  font-size: var(--text-xs);
  font-weight: var(--font-medium);
  color: var(--text-tertiary);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.transaction-value {
  font-size: var(--text-base);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  font-family: 'Courier New', monospace;
}

/* Additional Info */
.additional-info {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  padding: var(--space-3) var(--space-4);
  background: var(--bg-secondary);
  border-radius: var(--radius-md);
  border-left: 3px solid var(--info);
}

/* Actions */
.status-actions {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  width: 100%;
  max-width: 400px;
  margin-top: var(--space-4);
}

/* Tablet landscape */
@media (min-width: 1024px) {
  .status-actions {
    flex-direction: row;
    justify-content: center;
  }
}
</style>
