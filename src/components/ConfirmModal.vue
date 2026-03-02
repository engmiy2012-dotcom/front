<template>
  <div class="modal-overlay" @click="$emit('cancel')">
    <div class="modal-box" @click.stop>
      <div class="modal-icon">⚠️</div>
      <h2 class="modal-title">{{ title }}</h2>
      <p class="modal-message">{{ message }}</p>
      <div class="modal-actions">
        <button class="modal-btn cancel" @click="$emit('cancel')">Cancel</button>
        <button class="modal-btn confirm" @click="$emit('confirm')">{{ confirmText }}</button>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  title: {
    type: String,
    default: 'Confirm Action'
  },
  message: {
    type: String,
    default: 'Are you sure?'
  },
  confirmText: {
    type: String,
    default: 'Confirm'
  }
})

defineEmits(['confirm', 'cancel'])
</script>

<style>
/* All styles moved to global styles.css */
</style>
