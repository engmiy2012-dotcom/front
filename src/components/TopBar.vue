<template>
  <header class="topbar">
    <div class="topbar-brand">
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
      <span>MUSEUM SHOP</span>
    </div>
    <div class="topbar-spacer"></div>
    <div class="topbar-vol">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="8" r="4" />
        <path d="M4 20c0-4 4-7 8-7s8 3 8 7" />
      </svg>
      <strong>{{ volunteer }}</strong>
    </div>
    <button class="topbar-btn ghost" @click="$emit('show-transactions')">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <path d="M3 9h18M9 21V9" />
      </svg>
      My Sales
    </button>
    <button class="topbar-btn danger" @click="$emit('end-shift')">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
        <polyline points="16 17 21 12 16 7" />
        <line x1="21" y1="12" x2="9" y2="12" />
      </svg>
      End Shift
    </button>
    <button class="topbar-btn accent" @click="$emit('open-cart')">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
        <line x1="3" y1="6" x2="21" y2="6" />
        <path d="M16 10a4 4 0 01-8 0" />
      </svg>
      Cart
      <span class="cart-badge" v-if="cartCount">{{ cartCount }}</span>
    </button>
  </header>
</template>

<script setup>
defineProps({
  volunteer: String,
  cartCount: Number
})

defineEmits(['open-cart', 'show-transactions', 'end-shift'])
</script>
