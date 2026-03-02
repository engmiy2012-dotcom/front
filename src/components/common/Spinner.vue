<template>
  <div :class="spinnerClasses">
    <div class="spinner-circle"></div>
    <p v-if="text" class="spinner-text">{{ text }}</p>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  size: {
    type: String,
    default: 'md',
    validator: (value) => ['sm', 'md', 'lg', 'xl'].includes(value)
  },
  text: {
    type: String,
    default: ''
  },
  centered: {
    type: Boolean,
    default: false
  }
})

const spinnerClasses = computed(() => {
  return [
    'spinner',
    `spinner-${props.size}`,
    {
      'spinner-centered': props.centered
    }
  ]
})
</script>

<style scoped>
.spinner {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-3);
}

.spinner-centered {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: var(--z-modal);
}

.spinner-circle {
  border-radius: 50%;
  border: 3px solid var(--gray-200);
  border-top-color: var(--primary);
  animation: spin 0.8s linear infinite;
}

/* Sizes */
.spinner-sm .spinner-circle {
  width: 20px;
  height: 20px;
  border-width: 2px;
}

.spinner-md .spinner-circle {
  width: 32px;
  height: 32px;
  border-width: 3px;
}

.spinner-lg .spinner-circle {
  width: 48px;
  height: 48px;
  border-width: 4px;
}

.spinner-xl .spinner-circle {
  width: 64px;
  height: 64px;
  border-width: 5px;
}

.spinner-text {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  font-weight: var(--font-medium);
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
