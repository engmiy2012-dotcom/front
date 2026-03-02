<template>
  <div class="checkout-stepper">
    <div
      v-for="(step, index) in steps"
      :key="step.value"
      class="stepper-item"
    >
      <!-- Step Circle -->
      <div
        :class="[
          'stepper-circle',
          {
            active: currentStep === step.value,
            completed: isStepCompleted(index),
            disabled: isStepDisabled(index)
          }
        ]"
      >
        <Icon
          v-if="isStepCompleted(index)"
          name="check"
          :size="20"
        />
        <span v-else>{{ index + 1 }}</span>
      </div>

      <!-- Step Label -->
      <span
        :class="[
          'stepper-label',
          {
            active: currentStep === step.value,
            completed: isStepCompleted(index)
          }
        ]"
      >
        {{ step.label }}
      </span>

      <!-- Connector Line -->
      <div
        v-if="index < steps.length - 1"
        :class="[
          'stepper-line',
          { completed: isStepCompleted(index) }
        ]"
      ></div>
    </div>
  </div>
</template>

<script setup>
import Icon from '../common/Icon.vue'

const props = defineProps({
  steps: {
    type: Array,
    required: true
    // Example: [
    //   { label: 'Review', value: 'review' },
    //   { label: 'Payment', value: 'payment' },
    //   { label: 'Confirm', value: 'confirm' }
    // ]
  },
  currentStep: {
    type: String,
    required: true
  }
})

const isStepCompleted = (index) => {
  const currentIndex = props.steps.findIndex(s => s.value === props.currentStep)
  return index < currentIndex
}

const isStepDisabled = (index) => {
  const currentIndex = props.steps.findIndex(s => s.value === props.currentStep)
  return index > currentIndex
}
</script>

<style scoped>
.checkout-stepper {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-6) var(--space-4);
  background: var(--bg-primary);
  border-radius: var(--radius-xl);
}

.stepper-item {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-2);
  flex: 1;
}

/* Circle */
.stepper-circle {
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--gray-200);
  color: var(--text-tertiary);
  border-radius: var(--radius-full);
  font-size: var(--text-lg);
  font-weight: var(--font-bold);
  transition: all var(--transition-base);
  z-index: 2;
}

.stepper-circle.active {
  background: var(--primary);
  color: var(--text-inverse);
  box-shadow: 0 0 0 4px var(--primary-light);
}

.stepper-circle.completed {
  background: var(--success);
  color: var(--text-inverse);
}

.stepper-circle.disabled {
  opacity: 0.5;
}

/* Label */
.stepper-label {
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  color: var(--text-tertiary);
  text-align: center;
  transition: all var(--transition-base);
}

.stepper-label.active {
  color: var(--primary);
  font-weight: var(--font-semibold);
}

.stepper-label.completed {
  color: var(--text-secondary);
}

/* Connector Line */
.stepper-line {
  position: absolute;
  top: 24px;
  left: calc(50% + 24px);
  right: calc(-50% + 24px);
  height: 2px;
  background: var(--gray-200);
  transition: all var(--transition-base);
  z-index: 1;
}

.stepper-line.completed {
  background: var(--success);
}

/* Tablet optimizations */
@media (max-width: 767px) {
  .stepper-label {
    font-size: var(--text-xs);
  }
  
  .stepper-circle {
    width: 40px;
    height: 40px;
    font-size: var(--text-base);
  }
  
  .stepper-line {
    top: 20px;
    left: calc(50% + 20px);
    right: calc(-50% + 20px);
  }
}
</style>
