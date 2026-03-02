<template>
  <div class="screen result active">
    <div class="result-icon fail">&#10005;</div>
    <h1 class="result-title">Payment Failed</h1>
    <p class="result-sub">The payment was not completed</p>
    <div style="display:flex;gap:12px">
      <button class="result-primary retry" @click="$emit('retry')">Try Again</button>
      <button class="result-secondary" @click="$emit('new-order')">Cancel</button>
    </div>
  </div>
</template>

<script setup>
defineEmits(['retry', 'new-order'])
</script>
