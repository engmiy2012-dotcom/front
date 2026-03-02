<template>
  <div class="processing-overlay">
    <div class="processing-container">
      <div class="processing-header">
        <button class="btn-back-proc" @click="$emit('back')">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 class="processing-title">{{ title }}</h1>
        <div class="spacer"></div>
      </div>

      <div class="processing-body">
        <div class="processing-content">
          <div v-if="payMode === 'qr'" class="qr-display">
            <div class="qr-code-wrapper">
              <div v-if="!qrLoaded" class="qr-skeleton">
                <div class="qr-skeleton-inner"></div>
              </div>
              <img v-show="qrLoaded" :src="qrUrl" alt="QR Code" class="qr-code-image" @load="qrLoaded = true">
            </div>
            <div class="qr-instructions">
              <div class="qr-instruction-title">{{ subtitle }}</div>
              <div class="qr-status">{{ qrStatus }}</div>
            </div>
          </div>

          <div v-if="payMode === 'terminal'" class="terminal-display">
            <div class="terminal-icon">
              <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <rect x="2" y="5" width="20" height="14" rx="2" />
                <line x1="2" y1="10" x2="22" y2="10" />
              </svg>
            </div>
            <div class="terminal-text">
              <div class="terminal-title">{{ subtitle }}</div>
              <div class="terminal-subtitle">Waiting for customer...</div>
            </div>
            <div class="terminal-spinner">
              <div class="spinner-ring"></div>
              <div class="spinner-ring"></div>
              <div class="spinner-ring"></div>
            </div>
          </div>
        </div>

        <div class="processing-actions">
          <button v-if="payMode === 'terminal'" class="action-btn success" @click="$emit('confirm-terminal')">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            <span>Payment Successful</span>
          </button>

          <button v-if="payMode === 'terminal'" class="action-btn danger" @click="$emit('cancel-pay')">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
            <span>Payment Failed</span>
          </button>

          <button v-if="payMode === 'qr'" class="action-btn danger full" @click="$emit('cancel-qr')">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
            <span>Cancel Payment</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'

const props = defineProps({
  payMode: String,
  qrUrl: String,
  qrStatus: String
})

defineEmits(['confirm-terminal', 'cancel-pay', 'cancel-qr', 'back'])

const qrLoaded = ref(false)

watch(() => props.qrUrl, () => {
  qrLoaded.value = false
})

const title = computed(() =>
  props.payMode === 'qr' ? 'QR Code Payment' : 'Terminal Payment'
)

const subtitle = computed(() =>
  props.payMode === 'qr' ? 'Customer scans code with mobile device' : 'Complete payment on terminal'
)
</script>
