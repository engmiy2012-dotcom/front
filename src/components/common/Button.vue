<template>
  <button
    :class="buttonClasses"
    :disabled="disabled || loading"
    :type="type"
    @click="handleClick"
  >
    <span v-if="loading" class="btn-spinner"></span>
    <slot v-else />
  </button>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  variant: {
    type: String,
    default: 'primary',
    validator: (value) => ['primary', 'secondary', 'ghost', 'danger'].includes(value)
  },
  size: {
    type: String,
    default: 'md',
    validator: (value) => ['sm', 'md', 'lg', 'xl'].includes(value)
  },
  loading: {
    type: Boolean,
    default: false
  },
  disabled: {
    type: Boolean,
    default: false
  },
  type: {
    type: String,
    default: 'button'
  },
  fullWidth: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['click'])

const buttonClasses = computed(() => {
  return [
    'btn',
    `btn-${props.variant}`,
    `btn-${props.size}`,
    {
      'btn-full': props.fullWidth,
      'btn-loading': props.loading
    }
  ]
})

const handleClick = (event) => {
  if (!props.disabled && !props.loading) {
    emit('click', event)
  }
}
</script>

<style scoped>
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  font-weight: var(--font-medium);
  border-radius: var(--radius-lg);
  transition: all var(--transition-fast);
  cursor: pointer;
  user-select: none;
  -webkit-user-select: none;
  -webkit-tap-highlight-color: transparent;
  white-space: nowrap;
  position: relative;
  overflow: hidden;
}

/* Sizes */
.btn-sm {
  height: 36px;
  padding: 0 var(--space-3);
  font-size: var(--text-sm);
}

.btn-md {
  height: var(--touch-min);
  padding: 0 var(--space-4);
  font-size: var(--text-base);
}

.btn-lg {
  height: var(--touch-comfortable);
  padding: 0 var(--space-6);
  font-size: var(--text-lg);
}

.btn-xl {
  height: var(--touch-xl);
  padding: 0 var(--space-8);
  font-size: var(--text-xl);
  font-weight: var(--font-semibold);
}

/* Variants */
.btn-primary {
  background: var(--primary);
  color: var(--text-inverse);
}

.btn-primary:active {
  background: var(--primary-dark);
  transform: scale(0.97);
}

.btn-secondary {
  background: var(--gray-100);
  color: var(--text-primary);
  border: 1px solid var(--border-color);
}

.btn-secondary:active {
  background: var(--gray-200);
  transform: scale(0.97);
}

.btn-ghost {
  background: transparent;
  color: var(--text-primary);
}

.btn-ghost:active {
  background: var(--gray-100);
  transform: scale(0.97);
}

.btn-danger {
  background: var(--danger);
  color: var(--text-inverse);
}

.btn-danger:active {
  background: var(--danger-dark);
  transform: scale(0.97);
}

/* States */
.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none !important;
}

.btn-full {
  width: 100%;
}

/* Loading spinner */
.btn-spinner {
  width: 20px;
  height: 20px;
  border: 2px solid currentColor;
  border-top-color: transparent;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Ripple effect (optional enhancement) */
.btn::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: 0;
  height: 0;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.5);
  transform: translate(-50%, -50%);
  transition: width 0.3s, height 0.3s;
}

.btn:active::after {
  width: 200px;
  height: 200px;
}

.btn-ghost::after,
.btn-secondary::after {
  background: rgba(0, 0, 0, 0.1);
}
</style>
