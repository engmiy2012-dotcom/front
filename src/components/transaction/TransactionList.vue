<template>
  <div class="transaction-list">
    <!-- Filters -->
    <TransactionFilters
      :selected-period="filters.period"
      :selected-status="filters.status"
      :selected-method="filters.method"
      @update:period="handlePeriodChange"
      @update:status="handleStatusChange"
      @update:method="handleMethodChange"
      @clear="handleClearFilters"
    />

    <!-- Summary Stats -->
    <div v-if="summary" class="transaction-summary">
      <div class="summary-card">
        <div class="summary-label">Total Sales</div>
        <div class="summary-value">€{{ formatAmount(summary.total) }}</div>
      </div>
      <div class="summary-card">
        <div class="summary-label">Transactions</div>
        <div class="summary-value">{{ summary.count }}</div>
      </div>
      <div class="summary-card">
        <div class="summary-label">Avg. Sale</div>
        <div class="summary-value">€{{ formatAmount(summary.average) }}</div>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="list-loading">
      <Spinner size="lg" />
      <span>Loading transactions...</span>
    </div>

    <!-- Empty State -->
    <div v-else-if="!transactions.length" class="list-empty">
      <Icon name="cart" :size="64" />
      <h3 class="empty-title">No Transactions Found</h3>
      <p class="empty-message">
        {{ emptyMessage }}
      </p>
      <Button
        v-if="hasActiveFilters"
        variant="secondary"
        size="md"
        @click="handleClearFilters"
      >
        Clear Filters
      </Button>
    </div>

    <!-- Transaction List -->
    <div v-else class="list-content">
      <TransactionCard
        v-for="transaction in transactions"
        :key="transaction.id"
        :transaction="transaction"
        @click="handleTransactionClick"
      />

      <!-- Load More -->
      <Button
        v-if="hasMore"
        variant="ghost"
        size="lg"
        full-width
        :loading="loadingMore"
        @click="handleLoadMore"
      >
        Load More
      </Button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import TransactionFilters from './TransactionFilters.vue'
import TransactionCard from './TransactionCard.vue'
import Button from '../common/Button.vue'
import Icon from '../common/Icon.vue'
import Spinner from '../common/Spinner.vue'

const props = defineProps({
  transactions: {
    type: Array,
    default: () => []
  },
  filters: {
    type: Object,
    default: () => ({
      period: 'all',
      status: 'all',
      method: 'all'
    })
  },
  summary: {
    type: Object,
    default: null
  },
  loading: {
    type: Boolean,
    default: false
  },
  loadingMore: {
    type: Boolean,
    default: false
  },
  hasMore: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits([
  'update:filters',
  'transaction-click',
  'load-more'
])

const hasActiveFilters = computed(() => {
  return props.filters.period !== 'all' || 
         props.filters.status !== 'all' || 
         props.filters.method !== 'all'
})

const emptyMessage = computed(() => {
  if (hasActiveFilters.value) {
    return 'Try adjusting your filters to see more results.'
  }
  return 'No transactions have been made yet.'
})

const formatAmount = (amount) => {
  if (amount === null || amount === undefined || isNaN(amount)) return '0.00'
  return parseFloat(amount).toFixed(2)
}

const handlePeriodChange = (value) => {
  emit('update:filters', { ...props.filters, period: value })
}

const handleStatusChange = (value) => {
  emit('update:filters', { ...props.filters, status: value })
}

const handleMethodChange = (value) => {
  emit('update:filters', { ...props.filters, method: value })
}

const handleClearFilters = () => {
  emit('update:filters', {
    period: 'all',
    status: 'all',
    method: 'all'
  })
}

const handleTransactionClick = (transaction) => {
  emit('transaction-click', transaction)
}

const handleLoadMore = () => {
  emit('load-more')
}
</script>

<style scoped>
.transaction-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}

/* Summary Stats */
.transaction-summary {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: var(--space-4);
}

.summary-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: var(--space-4);
  background: linear-gradient(135deg, var(--primary-light), var(--bg-secondary));
  border-radius: var(--radius-xl);
  border: 1px solid var(--border-color);
}

.summary-label {
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  color: var(--text-secondary);
}

.summary-value {
  font-size: var(--text-2xl);
  font-weight: var(--font-bold);
  color: var(--primary);
}

/* Loading State */
.list-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-16) var(--space-6);
  color: var(--text-secondary);
}

/* Empty State */
.list-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-16) var(--space-6);
  text-align: center;
  color: var(--text-tertiary);
}

.empty-title {
  font-size: var(--text-xl);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
  margin: 0;
}

.empty-message {
  font-size: var(--text-base);
  color: var(--text-secondary);
  margin: 0;
  max-width: 400px;
}

/* List Content */
.list-content {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}
</style>
