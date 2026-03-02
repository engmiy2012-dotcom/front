<template>
  <div class="screen result active">
    <div class="result-icon ok">&#10003;</div>
    <h1 class="result-title">Payment Successful</h1>
    <p class="result-sub">{{ transactionId }}</p>
    <div class="result-card">
      <h4>Send receipt by email? (optional)</h4>
      <input :value="invoiceEmail" @input="$emit('update:invoice-email', $event.target.value)" type="email"
        placeholder="customer@email.com" @keyup.enter="$emit('send-invoice')">
      <button class="send-btn" @click="$emit('send-invoice')" :disabled="invoiceSending">
        {{ invoiceSending ? 'Sending...' : 'Send Receipt' }}
      </button>
    </div>
    <button class="result-primary ok" @click="$emit('new-order')">New Order</button>
  </div>
</template>

<script setup>
defineProps({
  transactionId: String,
  invoiceEmail: String,
  invoiceSending: Boolean
})

defineEmits(['update:invoice-email', 'send-invoice', 'new-order'])
</script>
