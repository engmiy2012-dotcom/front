<template>
  <div class="payment-method">
    <h3 class="payment-title">Choose Payment Method</h3>
    
    <div class="payment-options">
      <!-- Card Terminal -->
      <Card
        :clickable="true"
        :class="['payment-option', { selected: selectedMethod === 'terminal' }]"
        @click="selectMethod('terminal')"
      >
        <div class="payment-option-content">
          <div class="payment-icon">💳</div>
          <div class="payment-info">
            <h4 class="payment-name">Card Terminal</h4>
            <p class="payment-description">
              Customer pays at physical card terminal
            </p>
          </div>
          <div class="payment-check">
            <div v-if="selectedMethod === 'terminal'" class="check-icon">
              <Icon name="check" :size="24" />
            </div>
          </div>
        </div>
      </Card>

      <!-- QR Code (Mollie) -->
      <Card
        :clickable="true"
        :class="['payment-option', { selected: selectedMethod === 'qr' }]"
        @click="selectMethod('qr')"
      >
        <div class="payment-option-content">
          <div class="payment-icon">📱</div>
          <div class="payment-info">
            <h4 class="payment-name">QR Code Payment</h4>
            <p class="payment-description">
              Customer scans QR code with their phone
            </p>
          </div>
          <div class="payment-check">
            <div v-if="selectedMethod === 'qr'" class="check-icon">
              <Icon name="check" :size="24" />
            </div>
          </div>
        </div>
      </Card>
    </div>

    <!-- Continue Button -->
    <Button
      variant="primary"
      size="xl"
      full-width
      :disabled="!selectedMethod"
      @click="handleContinue"
    >
      Continue to Payment
    </Button>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import Card from '../common/Card.vue'
import Button from '../common/Button.vue'
import Icon from '../common/Icon.vue'

const props = defineProps({
  modelValue: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['update:modelValue', 'continue'])

const selectedMethod = ref(props.modelValue)

const selectMethod = (method) => {
  selectedMethod.value = method
  emit('update:modelValue', method)
}

const handleContinue = () => {
  if (selectedMethod.value) {
    emit('continue', selectedMethod.value)
  }
}
</script>

<style scoped>
.payment-method {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}

.payment-title {
  font-size: var(--text-2xl);
  font-weight: var(--font-bold);
  color: var(--text-primary);
  text-align: center;
}

.payment-options {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.payment-option {
  transition: all var(--transition-base);
}

.payment-option.selected {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px var(--primary-light);
}

.payment-option-content {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-4);
}

.payment-icon {
  font-size: 48px;
  flex-shrink: 0;
}

.payment-info {
  flex: 1;
  min-width: 0;
}

.payment-name {
  font-size: var(--text-lg);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  margin-bottom: var(--space-1);
}

.payment-description {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  line-height: var(--leading-normal);
}

.payment-check {
  width: 32px;
  flex-shrink: 0;
}

.check-icon {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--primary);
  color: var(--text-inverse);
  border-radius: var(--radius-full);
}

/* Tablet landscape */
@media (min-width: 1024px) {
  .payment-options {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
