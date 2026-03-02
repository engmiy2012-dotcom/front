<template>
  <nav class="bottombar">
    <button
      v-for="item in items"
      :key="item.name"
      :class="['bottombar-item', { active: item.active }]"
      @click="$emit('navigate', item.name)"
    >
      <Icon :name="item.icon" :size="24" />
      <span class="bottombar-label">{{ item.label }}</span>
      <span v-if="item.badge" class="bottombar-badge">{{ item.badge }}</span>
    </button>
  </nav>
</template>

<script setup>
import Icon from '../common/Icon.vue'

defineProps({
  items: {
    type: Array,
    required: true,
    // Example: [{ name: 'shop', label: 'Shop', icon: 'home', active: true, badge: 0 }]
  }
})

defineEmits(['navigate'])
</script>

<style scoped>
.bottombar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: var(--z-fixed);
  display: flex;
  background: var(--bg-primary);
  border-top: 1px solid var(--border-color);
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.05);
  padding-bottom: env(safe-area-inset-bottom);
}

.bottombar-item {
  position: relative;
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-1);
  height: 64px;
  color: var(--text-secondary);
  transition: all var(--transition-fast);
  cursor: pointer;
}

.bottombar-item:active {
  background: var(--gray-50);
  transform: scale(0.95);
}

.bottombar-item.active {
  color: var(--primary);
}

.bottombar-item.active::before {
  content: '';
  position: absolute;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 40px;
  height: 3px;
  background: var(--primary);
  border-radius: 0 0 var(--radius-sm) var(--radius-sm);
}

.bottombar-label {
  font-size: var(--text-xs);
  font-weight: var(--font-medium);
}

.bottombar-badge {
  position: absolute;
  top: 8px;
  right: calc(50% - 20px);
  min-width: 18px;
  height: 18px;
  padding: 0 var(--space-1);
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--danger);
  color: var(--text-inverse);
  font-size: 10px;
  font-weight: var(--font-bold);
  border-radius: var(--radius-full);
}

/* Hide on large tablets (use top navigation instead) */
@media (min-width: 1024px) {
  .bottombar {
    display: none;
  }
}
</style>
