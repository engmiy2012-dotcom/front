<template>
  <div class="page-header">
    <div class="page-header-content">
      <!-- Left Section -->
      <div class="page-header-left">
        <button
          v-if="showBack"
          class="page-header-back"
          @click="$emit('back-click')"
        >
          <Icon name="arrow-left" :size="24" />
        </button>
        
        <div class="page-header-text">
          <h1 class="page-header-title">{{ title }}</h1>
          <p v-if="subtitle" class="page-header-subtitle">{{ subtitle }}</p>
        </div>
      </div>

      <!-- Right Section -->
      <div class="page-header-right">
        <slot name="actions" />
      </div>
    </div>

    <!-- Tabs (Optional) -->
    <div v-if="tabs.length" class="page-header-tabs">
      <button
        v-for="tab in tabs"
        :key="tab.value"
        :class="['page-header-tab', { active: activeTab === tab.value }]"
        @click="handleTabClick(tab.value)"
      >
        {{ tab.label }}
        <Badge v-if="tab.badge" variant="danger" size="sm">
          {{ tab.badge }}
        </Badge>
      </button>
    </div>
  </div>
</template>

<script setup>
import Icon from '../common/Icon.vue'
import Badge from '../common/Badge.vue'

const props = defineProps({
  title: {
    type: String,
    required: true
  },
  subtitle: {
    type: String,
    default: ''
  },
  showBack: {
    type: Boolean,
    default: false
  },
  tabs: {
    type: Array,
    default: () => []
    // Example: [{ label: 'All', value: 'all', badge: 0 }]
  },
  activeTab: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['back-click', 'tab-change'])

const handleTabClick = (value) => {
  emit('tab-change', value)
}
</script>

<style scoped>
.page-header {
  background: var(--bg-primary);
  border-bottom: 1px solid var(--border-color);
  position: sticky;
  top: 0;
  z-index: var(--z-sticky);
}

.page-header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  padding: var(--space-4);
  min-height: 72px;
}

/* Left Section */
.page-header-left {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  flex: 1;
  min-width: 0;
}

.page-header-back {
  width: var(--touch-min);
  height: var(--touch-min);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-primary);
  border-radius: var(--radius-md);
  transition: all var(--transition-fast);
  flex-shrink: 0;
}

.page-header-back:active {
  background: var(--gray-100);
  transform: scale(0.95);
}

.page-header-text {
  min-width: 0;
  flex: 1;
}

.page-header-title {
  font-size: var(--text-2xl);
  font-weight: var(--font-bold);
  color: var(--text-primary);
  line-height: var(--leading-tight);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.page-header-subtitle {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  margin-top: var(--space-1);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Right Section */
.page-header-right {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  flex-shrink: 0;
}

/* Tabs */
.page-header-tabs {
  display: flex;
  gap: var(--space-2);
  padding: 0 var(--space-4) var(--space-4);
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

.page-header-tabs::-webkit-scrollbar {
  display: none;
}

.page-header-tab {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  height: var(--touch-min);
  padding: 0 var(--space-4);
  background: transparent;
  color: var(--text-secondary);
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  border-radius: var(--radius-lg);
  white-space: nowrap;
  transition: all var(--transition-fast);
  position: relative;
}

.page-header-tab:active {
  transform: scale(0.95);
}

.page-header-tab.active {
  background: var(--primary-light);
  color: var(--primary);
}

.page-header-tab.active::after {
  content: '';
  position: absolute;
  bottom: -var(--space-4);
  left: 0;
  right: 0;
  height: 3px;
  background: var(--primary);
  border-radius: var(--radius-sm) var(--radius-sm) 0 0;
}

/* Tablet landscape */
@media (min-width: 1024px) {
  .page-header-content {
    padding: var(--space-6);
  }
  
  .page-header-title {
    font-size: var(--text-3xl);
  }
  
  .page-header-tabs {
    padding: 0 var(--space-6) var(--space-6);
    overflow-x: visible;
  }
}
</style>
