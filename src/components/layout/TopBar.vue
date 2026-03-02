<template>
  <header class="topbar">
    <div class="topbar-container">
      <!-- Left Section -->
      <div class="topbar-left">
        <button v-if="showBack" class="topbar-back" @click="handleBack">
          <Icon name="arrow-left" :size="24" />
        </button>
        
        <div class="topbar-logo">
          <img 
            src="/assets/logo_white.png" 
            alt="Museum" 
            class="topbar-logo-img"
          />
        </div>
        
        <div v-if="title" class="topbar-title">
          <h1>{{ title }}</h1>
          <p v-if="subtitle" class="topbar-subtitle">{{ subtitle }}</p>
        </div>
      </div>

      <!-- Right Section -->
      <div class="topbar-right">
        <slot name="actions" />
        
        <button 
          v-if="showCart" 
          class="topbar-action topbar-cart" 
          @click="$emit('cart-click')"
        >
          <Icon name="cart" :size="24" />
          <span v-if="cartCount > 0" class="topbar-badge">{{ cartCount }}</span>
        </button>
        
        <button 
          v-if="showLogout" 
          class="topbar-action" 
          @click="$emit('logout-click')"
        >
          <Icon name="logout" :size="24" />
        </button>
      </div>
    </div>
  </header>
</template>

<script setup>
import Icon from '../common/Icon.vue'

defineProps({
  title: {
    type: String,
    default: ''
  },
  subtitle: {
    type: String,
    default: ''
  },
  showBack: {
    type: Boolean,
    default: false
  },
  showCart: {
    type: Boolean,
    default: true
  },
  showLogout: {
    type: Boolean,
    default: true
  },
  cartCount: {
    type: Number,
    default: 0
  }
})

const emit = defineEmits(['back-click', 'cart-click', 'logout-click'])

const handleBack = () => {
  emit('back-click')
}
</script>

<style scoped>
.topbar {
  position: sticky;
  top: 0;
  left: 0;
  right: 0;
  z-index: var(--z-sticky);
  background: var(--primary);
  color: var(--text-inverse);
  box-shadow: var(--shadow-md);
}

.topbar-container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 72px;
  padding: 0 var(--space-4);
  gap: var(--space-4);
}

/* Left Section */
.topbar-left {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  flex: 1;
  min-width: 0;
}

.topbar-back {
  width: var(--touch-min);
  height: var(--touch-min);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-inverse);
  border-radius: var(--radius-md);
  transition: all var(--transition-fast);
  flex-shrink: 0;
}

.topbar-back:active {
  background: rgba(255, 255, 255, 0.1);
  transform: scale(0.95);
}

.topbar-logo {
  flex-shrink: 0;
}

.topbar-logo-img {
  height: 48px;
  width: auto;
}

.topbar-title {
  min-width: 0;
}

.topbar-title h1 {
  font-size: var(--text-xl);
  font-weight: var(--font-semibold);
  color: var(--text-inverse);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.topbar-subtitle {
  font-size: var(--text-sm);
  color: rgba(255, 255, 255, 0.8);
  margin-top: var(--space-1);
}

/* Right Section */
.topbar-right {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  flex-shrink: 0;
}

.topbar-action {
  position: relative;
  width: var(--touch-min);
  height: var(--touch-min);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-inverse);
  border-radius: var(--radius-md);
  transition: all var(--transition-fast);
}

.topbar-action:active {
  background: rgba(255, 255, 255, 0.1);
  transform: scale(0.95);
}

.topbar-badge {
  position: absolute;
  top: 4px;
  right: 4px;
  min-width: 20px;
  height: 20px;
  padding: 0 var(--space-1);
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--danger);
  color: var(--text-inverse);
  font-size: var(--text-xs);
  font-weight: var(--font-bold);
  border-radius: var(--radius-full);
  border: 2px solid var(--primary);
}

/* Tablet landscape */
@media (min-width: 1024px) {
  .topbar-container {
    height: 80px;
    padding: 0 var(--space-6);
  }
  
  .topbar-logo-img {
    height: 56px;
  }
}
</style>
