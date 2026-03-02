<template>
  <div class="page-container">
    <div class="page-header">
      <button class="btn-back" @click="$router.push('/transactions')">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M19 12H5M12 19l-7-7 7-7" />
        </svg>
      </button>
      <h1 class="page-title">Transaction Details</h1>
      <div class="spacer"></div>
    </div>

    <div class="page-body">
      <div v-if="loading" class="empty-state">
        <div class="loading-spinner"></div>
        <p>Loading transaction...</p>
      </div>

      <div v-else-if="!transaction" class="empty-state">
        <div class="empty-icon">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
        </div>
        <h3>Transaction Not Found</h3>
        <p>This transaction does not exist or has been deleted</p>
      </div>

      <div v-else class="transaction-detail">
        <div class="detail-card">
          <div class="detail-header">
            <div>
              <div class="detail-label">Transaction ID</div>
              <div class="detail-id">#{{ transaction.transaction_id }}</div>
            </div>
            <span class="status-badge large" :class="transaction.payment_status">
              {{ transaction.payment_status }}
            </span>
          </div>

          <div class="detail-meta-grid">
            <div class="meta-box">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              <div>
                <div class="meta-label">Date & Time</div>
                <div class="meta-value">{{ fmtDateTime(transaction.created_at) }}</div>
              </div>
            </div>

            <div class="meta-box">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              <div>
                <div class="meta-label">Staff Member</div>
                <div class="meta-value">{{ transaction.staff_name }}</div>
              </div>
            </div>

            <div class="meta-box">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="2" y="5" width="20" height="14" rx="2" />
                <line x1="2" y1="10" x2="22" y2="10" />
              </svg>
              <div>
                <div class="meta-label">Payment Method</div>
                <div class="meta-value">{{ transaction.payment_method || 'Terminal' }}</div>
              </div>
            </div>

            <div class="meta-box" v-if="transaction.is_member">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
              <div>
                <div class="meta-label">Membership</div>
                <div class="meta-value">Membership discount (-10%)</div>
              </div>
            </div>
          </div>
        </div>

        <div class="detail-card">
          <h3 class="card-title">Items</h3>
          <div class="detail-items">
            <div class="detail-item-row" v-for="(item, idx) in transaction.items" :key="idx">
              <div class="item-info">
                <div class="item-name">{{ item.title }}</div>
                <div class="item-details">
                  <span class="item-qty-badge">Qty: {{ item.quantity }}</span>
                  <span class="item-size-badge" v-if="item.size">{{ item.size }}</span>
                  <span class="item-price-each">&euro;{{ fmt(item.price) }} each</span>
                </div>
              </div>
              <div class="item-total">&euro;{{ fmt(item.price * item.quantity) }}</div>
            </div>
          </div>
        </div>

        <div class="detail-card">
          <h3 class="card-title">Payment Summary</h3>
          <div class="detail-summary">
            <div class="summary-row">
              <span class="summary-label">Subtotal</span>
              <span class="summary-value">&euro;{{ fmt(transaction.subtotal) }}</span>
            </div>
            <div class="summary-row">
              <span class="summary-label">VAT</span>
              <span class="summary-value">&euro;{{ fmt(transaction.tax_amount) }}</span>
            </div>
            <div class="summary-divider"></div>
            <div class="summary-row total">
              <span class="summary-label">Total</span>
              <span class="summary-value">&euro;{{ fmt(transaction.total) }}</span>
            </div>
          </div>
        </div>

        <!-- Refund section -->
        <div class="detail-card" v-if="capabilities.canRefund && (transaction.payment_status === 'success' || transaction.payment_status === 'partially_refunded') && (transaction.transaction_type || 'sale') === 'sale' && hasRefundableItems">
          <button class="refund-btn" @click="openRefund">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="1 4 1 10 7 10" />
              <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
            </svg>
            Process Refund
          </button>
        </div>

        <!-- Refund history -->
        <div class="detail-card" v-if="transaction.refunds && transaction.refunds.length">
          <h3 class="card-title">Refund History</h3>
          <div class="refund-history">
            <div class="refund-entry" v-for="r in transaction.refunds" :key="r.transaction_id">
              <div class="refund-header">
                <span class="refund-id">#{{ r.transaction_id }}</span>
                <span class="refund-total">&euro;{{ fmt(Math.abs(r.total)) }}</span>
              </div>
              <div class="refund-meta">
                <span>{{ fmtDateTime(r.created_at) }}</span>
                <span v-if="r.staff_name"> &middot; {{ r.staff_name }}</span>
              </div>
              <div class="refund-reason" v-if="r.refund_reason">Reason: {{ r.refund_reason }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- REFUND MODAL -->
    <div v-if="showRefundModal" class="modal-wrapper">
      <div class="modal-overlay" @click="showRefundModal = false"></div>
      <div class="modal-container">
        <div class="modal-content">
          <button class="modal-close" @click="showRefundModal = false">&times;</button>
          <div class="modal-body">
            <h2 class="modal-title">Process Refund</h2>
            <p class="modal-subtitle">Select items and quantities to refund:</p>
            
            <div class="refund-item" v-for="item in refundItems" :key="item.slug + (item.size || '')">
              <div class="refund-item-info">
                <div class="refund-item-name">{{ item.title }}</div>
                <div class="refund-item-meta">
                  &euro;{{ fmt(item.price) }}
                  <span v-if="item.size"> &middot; {{ item.size }}</span>
                  &middot; Max: {{ item.maxQty }}
                </div>
              </div>
              <div class="refund-item-controls">
                <button class="qty-btn" @click="item.quantity = Math.max(0, item.quantity - 1)">&minus;</button>
                <span class="qty-display">{{ item.quantity }}</span>
                <button class="qty-btn" @click="item.quantity = Math.min(item.maxQty, item.quantity + 1)">&plus;</button>
              </div>
            </div>
            
            <div class="form-section">
              <label class="form-label">Refund Method</label>
              <div class="method-buttons">
                <button v-for="opt in refundMethodOptions" :key="opt.value"
                  class="method-btn"
                  :class="{ active: refundMethod === opt.value }"
                  @click="refundMethod = opt.value">
                  {{ opt.label }}
                </button>
              </div>
            </div>

            <div class="form-section">
              <label class="form-label">Reason (required)</label>
              <textarea v-model="refundReason" rows="2" placeholder="Why is this being refunded?" class="form-textarea"></textarea>
            </div>
            
            <p v-if="refundError" class="error-text">{{ refundError }}</p>
            
            <div class="modal-actions">
              <button class="btn-cancel" @click="showRefundModal = false">Cancel</button>
              <button class="btn-confirm" 
                :disabled="refundProcessing || !refundReason.trim() || !refundItems.some(i => i.quantity > 0)"
                @click="processRefund">
                {{ refundProcessing ? 'Processing...' : 'Confirm Refund' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { api } from '../services/api'
import { useShopState } from '../composables/useShopState'

const route = useRoute()
const { capabilities, userMode, initializeUser } = useShopState()

const transaction = ref(null)
const loading = ref(false)
const showRefundModal = ref(false)
const refundItems = ref([])
const refundReason = ref('')
const refundMethod = ref('original')
const refundProcessing = ref(false)
const refundError = ref('')

const refundMethodOptions = [
  { value: 'original', label: 'Original Method' },
  { value: 'cash', label: 'Cash' },
  { value: 'different_card', label: 'Different Card' },
  { value: 'bank_transfer', label: 'Bank Transfer' },
]

const hasRefundableItems = computed(() => {
  if (!transaction.value || !transaction.value.items) return false
  return transaction.value.items.some(item => (item.refundable_quantity ?? item.quantity) > 0)
})

const fmt = (n) => parseFloat(n || 0).toFixed(2)

const fmtDateTime = (d) => new Date(d + 'Z').toLocaleString([], {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit'
})

const loadTransaction = async () => {
  loading.value = true
  const result = await api.getTransaction(route.params.id)
  if (result.success) {
    transaction.value = result.transaction
  }
  loading.value = false
}

const openRefund = () => {
  if (!transaction.value) return
  refundItems.value = transaction.value.items
    .filter(item => (item.refundable_quantity ?? item.quantity) > 0)
    .map(item => ({
      slug: item.slug,
      title: item.title,
      size: item.size,
      price: item.price,
      maxQty: item.refundable_quantity ?? item.quantity,
      quantity: 0
    }))
  refundReason.value = ''
  refundMethod.value = 'original'
  refundError.value = ''
  showRefundModal.value = true
}

const processRefund = async () => {
  const items = refundItems.value.filter(i => i.quantity > 0)
  if (!items.length) {
    refundError.value = 'Select at least one item to refund'
    return
  }
  if (!refundReason.value.trim()) {
    refundError.value = 'Reason is required'
    return
  }

  refundProcessing.value = true
  refundError.value = ''

  const mappedItems = items.map(i => ({ slug: i.slug, size: i.size, quantity: i.quantity }))
  const reason = refundReason.value.trim()

  const result = refundMethod.value === 'original'
    ? await api.refund(transaction.value.transaction_id, mappedItems, reason)
    : await api.manualRefund(transaction.value.transaction_id, mappedItems, reason, refundMethod.value)

  refundProcessing.value = false

  if (result.success) {
    showRefundModal.value = false
    await loadTransaction()
  } else {
    refundError.value = result.error || 'Refund failed'
  }
}

onMounted(async () => {
  await initializeUser()
  loadTransaction()
})
</script>


<style>
/* All styles moved to global styles.css */
</style>
