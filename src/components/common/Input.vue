<template>
  <div class="input-wrapper">
    <label v-if="label" :for="inputId" class="input-label">
      {{ label }}
      <span v-if="required" class="input-required">*</span>
    </label>
    
    <div class="input-container">
      <div v-if="$slots.prefix || prefixIcon" class="input-prefix">
        <slot name="prefix">
          <span v-if="prefixIcon" class="input-icon">{{ prefixIcon }}</span>
        </slot>
      </div>
      
      <input
        :id="inputId"
        ref="inputRef"
        :type="type"
        :value="modelValue"
        :placeholder="placeholder"
        :disabled="disabled"
        :readonly="readonly"
        :required="required"
        :class="inputClasses"
        @input="handleInput"
        @blur="handleBlur"
        @focus="handleFocus"
      />
      
      <div v-if="$slots.suffix || suffixIcon || clearable" class="input-suffix">
        <button
          v-if="clearable && modelValue"
          class="input-clear"
          type="button"
          @click="handleClear"
          aria-label="Clear input"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
        <slot name="suffix">
          <span v-if="suffixIcon" class="input-icon">{{ suffixIcon }}</span>
        </slot>
      </div>
    </div>
    
    <div v-if="error || hint" class="input-message">
      <span v-if="error" class="input-error">{{ error }}</span>
      <span v-else-if="hint" class="input-hint">{{ hint }}</span>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  modelValue: {
    type: [String, Number],
    default: ''
  },
  type: {
    type: String,
    default: 'text'
  },
  label: {
    type: String,
    default: ''
  },
  placeholder: {
    type: String,
    default: ''
  },
  error: {
    type: String,
    default: ''
  },
  hint: {
    type: String,
    default: ''
  },
  disabled: {
    type: Boolean,
    default: false
  },
  readonly: {
    type: Boolean,
    default: false
  },
  required: {
    type: Boolean,
    default: false
  },
  clearable: {
    type: Boolean,
    default: false
  },
  prefixIcon: {
    type: String,
    default: ''
  },
  suffixIcon: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['update:modelValue', 'blur', 'focus', 'clear'])

const inputRef = ref(null)
const isFocused = ref(false)
const inputId = computed(() => `input-${Math.random().toString(36).substr(2, 9)}`)

const inputClasses = computed(() => {
  return [
    'input',
    {
      'input-error': props.error,
      'input-disabled': props.disabled,
      'input-focused': isFocused.value
    }
  ]
})

const handleInput = (event) => {
  emit('update:modelValue', event.target.value)
}

const handleBlur = (event) => {
  isFocused.value = false
  emit('blur', event)
}

const handleFocus = (event) => {
  isFocused.value = true
  emit('focus', event)
}

const handleClear = () => {
  emit('update:modelValue', '')
  emit('clear')
  inputRef.value?.focus()
}

defineExpose({
  focus: () => inputRef.value?.focus(),
  blur: () => inputRef.value?.blur()
})
</script>

<style scoped>
.input-wrapper {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.input-label {
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  color: var(--text-primary);
}

.input-required {
  color: var(--danger);
  margin-left: var(--space-1);
}

.input-container {
  position: relative;
  display: flex;
  align-items: center;
}

.input {
  width: 100%;
  height: var(--touch-comfortable);
  padding: 0 var(--space-4);
  font-size: var(--text-base);
  color: var(--text-primary);
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  transition: all var(--transition-fast);
  /* Prevent zoom on iOS */
  font-size: 16px;
}

.input:focus {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px var(--primary-light);
}

.input-error {
  border-color: var(--danger);
}

.input-error:focus {
  border-color: var(--danger);
  box-shadow: 0 0 0 3px var(--danger-light);
}

.input-disabled {
  background: var(--gray-100);
  color: var(--text-tertiary);
  cursor: not-allowed;
}

.input::placeholder {
  color: var(--text-tertiary);
}

/* Prefix & Suffix */
.input-prefix,
.input-suffix {
  position: absolute;
  display: flex;
  align-items: center;
  gap: var(--space-2);
  color: var(--text-secondary);
}

.input-prefix {
  left: var(--space-4);
}

.input-suffix {
  right: var(--space-4);
}

.input:has(+ .input-prefix) {
  padding-left: calc(var(--space-4) * 2 + 24px);
}

.input-container:has(.input-suffix) .input {
  padding-right: calc(var(--space-4) * 2 + 24px);
}

.input-icon {
  font-size: var(--text-lg);
}

.input-clear {
  width: var(--touch-min);
  height: var(--touch-min);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
  border-radius: var(--radius-md);
  transition: all var(--transition-fast);
  cursor: pointer;
}

.input-clear:active {
  background: var(--gray-100);
  transform: scale(0.95);
}

/* Messages */
.input-message {
  font-size: var(--text-sm);
  min-height: 20px;
}

.input-error {
  color: var(--danger);
}

.input-hint {
  color: var(--text-secondary);
}
</style>
