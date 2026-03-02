<template>
  <div class="transaction-filters">
    <!-- Time Period Filters -->
    <div class="filter-group">
      <div class="filter-label">Period</div>
      <div class="filter-chips">
        <button
          v-for="period in periods"
          :key="period.value"
          :class="['filter-chip', { active: selectedPeriod === period.value }]"
          @click="handlePeriodChange(period.value)"
        >
          {{ period.label }}
        </button>
      </div>
    </div>

    <!-- Status Filters -->
    <div class="filter-group">
      <div class="filter-label">Status</div>
      <div class="filter-chips">
        <button
          v-for="status in statuses"
          :key="status.value"
          :class="['filter-chip', { active: selectedStatus === status.value }]"
          @click="handleStatusChange(status.value)"
        >
          <Badge
            v-if="status.value !== 'all'"
            :variant="status.variant"
            size="sm"
          >
            {{ status.label }}
          </Badge>
          <span v-else>{{ status.label }}</span>
        </button>
      </div>
    </div>

    <!-- Payment Method Filters -->
    <div class="filter-group">
      <div class="filter-label">Payment Method</div>
      <div class="filter-chips">
        <button
          v-for="method in paymentMethods"
          :key="method.value"
          :class="['filter-chip', { active: selectedMethod === method.value }]"
          @click="handleMethodChange(method.value)"
        >
          <Icon :name="method.icon" :size="16" />
          {{ method.label }}
        </button>
      </div>
    </div>

    <!-- Clear Filters -->
    <Button
      v-if="hasActiveFilters"
      variant="ghost"
      size="sm"
      @click="handleClearFilters"
    >
      <Icon name="close" :size="16" />
      Clear Filters
    </Button>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import Button from '../common/Button.vue'
import Badge from '../common/Badge.vue'
import Icon from '../common/Icon.vue'

const props = defineProps({
  selectedPeriod: {
    type: String,
    default: 'all'
  },
  selectedStatus: {
    type: String,
    default: 'all'
  },
  selectedMethod: {
    type: String,
    default: 'all'
  }
})

const emit = defineEmits(['update:period', 'update:status', 'update:method', 'clear'])

const periods = [
  { label: 'All Time', value: 'all' },
  { label: 'Today', value: 'today' },
  { label: 'This Week', value: 'week' },
  { label: 'This Month', value: 'month' }
]

const statuses = [
  { label: 'All', value: 'all', variant: 'neutral' },
  { label: 'Paid', value: 'paid', variant: 'success' },
  { label: 'Pending', value: 'pending', variant: 'warning' },
  { label: 'Failed', value: 'failed', variant: 'danger' }
]

const paymentMethods = [
  { label: 'All Methods', value: 'all', icon: 'cart' },
  { label: 'Terminal', value: 'terminal', icon: 'cart' },
  { label: 'QR Code', value: 'qr', icon: 'scan' }
]

const hasActiveFilters = computed(() => {
  return props.selectedPeriod !== 'all' || 
         props.selectedStatus !== 'all' || 
         props.selectedMethod !== 'all'
})

const handlePeriodChange = (value) => {
  emit('update:period', value)
}

const handleStatusChange = (value) => {
  emit('update:status', value)
}

const handleMethodChange = (value) => {
  emit('update:method', value)
}

const handleClearFilters = () => {
  emit('clear')
}
</script>

<style scoped>
.transaction-filters {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
  padding: var(--space-6);
  background: var(--bg-primary);
  border-radius: var(--radius-xl);
  border: 1px solid var(--border-color);
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.filter-label {
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.filter-chips {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.filter-chip {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-4);
  background: var(--bg-secondary);
  color: var(--text-secondary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-full);
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  cursor: pointer;
  transition: all var(--transition-fast);
  min-height: 36px;
  user-select: none;
  -webkit-user-select: none;
  -webkit-tap-highlight-color: transparent;
}

.filter-chip:active {
  transform: scale(0.95);
}

.filter-chip.active {
  background: var(--primary);
  color: var(--text-inverse);
  border-color: var(--primary);
}

.filter-chip.active :deep(.badge) {
  background: var(--text-inverse);
  color: var(--primary);
}
</style>
