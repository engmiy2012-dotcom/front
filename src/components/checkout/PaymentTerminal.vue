<template>
  <div class="payment-terminal">
    <!-- Terminal Icon & Instructions -->
    <div class="terminal-display">
      <div class="terminal-icon">
        <svg width="120" height="120" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <rect x="2" y="5" width="20" height="14" rx="2" />
          <line x1="2" y1="10" x2="22" y2="10" />
        </svg>
      </div>
      
      <div class="terminal-content">
        <h3 class="terminal-title">Card Terminal Payment</h3>
        <p class="terminal-subtitle">Customer is paying at the physical card terminal</p>
        
        <!-- Amount Display -->
        <div class="amount-display">
          <span class="amount-label">Total Amount</span>
          <span class="amount-value">€{{ formatAmount(amount) }}</span>
        </div>
        
        <!-- Status Indicator -->
        <div class="status-indicator">
          <div class="status-spinner">
            <div class="spinner-ring"></div>
            <div class="spinner-ring"></div>
            <div class="spinner-ring"></div>
          </div>
          <span class="status-text">{{ statusText }}</span>
        </div>
      </div>
    </div>

    <!-- Action Buttons -->
    <div class="terminal-actions">
      <Button
        variant="primary"
        size="xl"
        full-width
        @click="handleSuccess"
      >
        <Icon name="check" :size="24" />
        Payment Successful
      </Button>
      
      <Button
        variant="danger"
        size="xl"
        full-width
        @click="handleFailed"
      >
        <Icon name="close" :size="24" />
        Payment Failed
      </Button>
      
      <Button
        variant="ghost"
        size="lg"
        full-width
        @click="handleCancel"
      >
        Cancel
      </Button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import Button from '../common/Button.vue'
import Icon from '../common/Icon.vue'

const props = defineProps({
  amount: {
    type: Number,
    required: true
  },
  statusText: {
    type: String,
    default: 'Waiting for customer...'
  }
})

const emit = defineEmits(['success', 'failed', 'cancel'])

const formatAmount = (amount) => {
  if (amount === null || amount === undefined || isNaN(amount)) return '0.00'
  return parseFloat(amount).toFixed(2)
}

const handleSuccess = () => {
  emit('success')
}

const handleFailed = () => {
  emit('failed')
}

const handleCancel = () => {
  emit('cancel')
}
</script>

<style scoped>
.payment-terminal {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
  padding: var(--space-6);
}

/* Terminal Display */
.terminal-display {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-6);
  padding: var(--space-8);
  background: linear-gradient(135deg, var(--bg-secondary), var(--bg-tertiary));
  border-radius: var(--radius-2xl);
  border: 2px solid var(--border-color);
}

.terminal-icon {
  color: var(--primary);
  animation: pulse 2s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.8;
    transform: scale(1.05);
  }
}

.terminal-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-4);
  text-align: center;
  width: 100%;
}

.terminal-title {
  font-size: var(--text-2xl);
  font-weight: var(--font-bold);
  color: var(--text-primary);
  margin: 0;
}

.terminal-subtitle {
  font-size: var(--text-base);
  color: var(--text-secondary);
  margin: 0;
  line-height: var(--leading-normal);
}

/* Amount Display */
.amount-display {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-6);
  background: var(--bg-primary);
  border-radius: var(--radius-xl);
  border: 2px solid var(--primary-light);
  width: 100%;
  max-width: 400px;
  margin-top: var(--space-4);
}

.amount-label {
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.amount-value {
  font-size: var(--text-4xl);
  font-weight: var(--font-bold);
  color: var(--primary);
}

/* Status Indicator */
.status-indicator {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-3);
  margin-top: var(--space-4);
}

.status-spinner {
  position: relative;
  width: 48px;
  height: 48px;
}

.spinner-ring {
  position: absolute;
  width: 100%;
  height: 100%;
  border: 3px solid transparent;
  border-top-color: var(--primary);
  border-radius: var(--radius-full);
  animation: spin 1.2s cubic-bezier(0.5, 0, 0.5, 1) infinite;
}

.spinner-ring:nth-child(1) {
  animation-delay: -0.45s;
}

.spinner-ring:nth-child(2) {
  animation-delay: -0.3s;
  border-top-color: var(--primary-light);
}

.spinner-ring:nth-child(3) {
  animation-delay: -0.15s;
  border-top-color: var(--primary-dark);
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

.status-text {
  font-size: var(--text-base);
  font-weight: var(--font-medium);
  color: var(--text-secondary);
}

/* Actions */
.terminal-actions {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

/* Tablet landscape - side by side buttons */
@media (min-width: 1024px) {
  .terminal-actions {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    grid-template-rows: auto auto;
  }
  
  .terminal-actions > :nth-child(1),
  .terminal-actions > :nth-child(2) {
    grid-row: 1;
  }
  
  .terminal-actions > :nth-child(3) {
    grid-column: 1 / -1;
    grid-row: 2;
  }
}
</style>
