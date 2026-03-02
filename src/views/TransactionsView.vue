<template>
  <div class="page-container">
    <div class="page-header">
      <button class="btn-back" @click="$router.push('/shop')">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M19 12H5M12 19l-7-7 7-7" />
        </svg>
      </button>
      <h1 class="page-title">My Sales</h1>
      <div class="spacer"></div>
    </div>

    <div class="filter-bar" v-if="userMode === 'volunteer'">
      <label class="toggle-switch">
        <input type="checkbox" v-model="showAllSessions" @change="loadTransactions" />
        <span class="toggle-slider"></span>
        <span class="toggle-label">Show all my sales (across sessions)</span>
      </label>
      <div class="filter-info" v-if="showAllSessions">
        Showing all transactions by {{ volunteerName }}
      </div>
    </div>

    <div class="page-body">
      <div v-if="loading" class="empty-state">
        <div class="loading-spinner"></div>
        <p>Loading transactions...</p>
      </div>

      <div v-else-if="!transactions.length" class="empty-state">
        <div class="empty-icon">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <rect x="2" y="7" width="20" height="14" rx="2" />
            <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
          </svg>
        </div>
        <h3>No Sales Yet</h3>
        <p>Your completed transactions will appear here</p>
      </div>

      <div v-else class="transactions-list">
        <div class="transaction-card clickable" v-for="t in transactions" :key="t.transaction_id"
          @click="$router.push(`/transactions/${t.transaction_id}`)">
          <div class="transaction-header">
            <div class="transaction-id">#{{ t.transaction_id.slice(-8) }}</div>
            <div class="transaction-total">&euro;{{ fmt(t.total) }}</div>
          </div>

          <div class="transaction-meta">
            <span class="meta-item">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              {{ fmtTime(t.created_at) }}
            </span>
            <span class="meta-item">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              {{ t.staff_name }}
            </span>
            <span class="status-badge" :class="t.payment_status">
              {{ t.payment_status }}
            </span>
          </div>

          <div class="transaction-summary">
            <span>{{ t.items.length }} item{{ t.items.length !== 1 ? 's' : '' }}</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { api } from '../services/api'
import { useShopState } from '../composables/useShopState'

const { volunteerName, userMode, initializeUser } = useShopState()

const transactions = ref([])
const loading = ref(false)
const showAllSessions = ref(false)

const fmt = (n) => parseFloat(n || 0).toFixed(2)
const fmtTime = (d) => new Date(d + 'Z').toLocaleString([], {
  month: 'short',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit'
})

const loadTransactions = async () => {
  loading.value = true
  const filters = {}
  if (showAllSessions.value && userMode.value === 'volunteer') {
    filters.cross_session = 'true'
  }
  const result = await api.getTransactions(filters)
  if (result.success) {
    transactions.value = result.transactions || []
  }
  loading.value = false
}

onMounted(async () => {
  await initializeUser()
  loadTransactions()
})
</script>


<style>
/* All styles moved to global styles.css */
</style>
