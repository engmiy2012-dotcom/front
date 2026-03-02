<template>
  <Teleport to="body">
    <Transition name="sidebar">
      <div v-if="show" class="sidebar-wrapper" @click="handleBackdropClick">
        <!-- Backdrop -->
        <div class="sidebar-backdrop"></div>
        
        <!-- Sidebar Panel -->
        <div
          :class="['sidebar-panel', `sidebar-${position}`]"
          @click.stop
        >
          <!-- Header -->
          <div class="sidebar-header">
            <h2 class="sidebar-title">{{ title }}</h2>
            <button
              v-if="closable"
              class="sidebar-close"
              @click="handleClose"
              aria-label="Close sidebar"
            >
              <Icon name="close" :size="24" />
            </button>
          </div>

          <!-- Body -->
          <div class="sidebar-body">
            <slot />
          </div>

          <!-- Footer -->
          <div v-if="$slots.footer" class="sidebar-footer">
            <slot name="footer" />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { watch, onMounted, onUnmounted } from 'vue'
import Icon from '../common/Icon.vue'

const props = defineProps({
  show: {
    type: Boolean,
    required: true
  },
  title: {
    type: String,
    default: ''
  },
  position: {
    type: String,
    default: 'right',
    validator: (value) => ['left', 'right'].includes(value)
  },
  closable: {
    type: Boolean,
    default: true
  },
  closeOnBackdrop: {
    type: Boolean,
    default: true
  },
  width: {
    type: String,
    default: '400px'
  }
})

const emit = defineEmits(['close', 'update:show'])

const handleClose = () => {
  emit('close')
  emit('update:show', false)
}

const handleBackdropClick = () => {
  if (props.closeOnBackdrop) {
    handleClose()
  }
}

// Prevent body scroll when sidebar is open
watch(() => props.show, (newVal) => {
  if (newVal) {
    document.body.style.overflow = 'hidden'
  } else {
    document.body.style.overflow = ''
  }
})

// Handle escape key
const handleEscape = (e) => {
  if (e.key === 'Escape' && props.show && props.closable) {
    handleClose()
  }
}

// Handle swipe to close (right sidebar only)
let touchStartX = 0
let touchStartY = 0

const handleTouchStart = (e) => {
  touchStartX = e.touches[0].clientX
  touchStartY = e.touches[0].clientY
}

const handleTouchMove = (e) => {
  if (!props.show || props.position !== 'right') return
  
  const touchEndX = e.touches[0].clientX
  const touchEndY = e.touches[0].clientY
  const deltaX = touchEndX - touchStartX
  const deltaY = Math.abs(touchEndY - touchStartY)
  
  // Swipe right to close (only if horizontal swipe)
  if (deltaX > 50 && deltaY < 30) {
    handleClose()
  }
}

onMounted(() => {
  document.addEventListener('keydown', handleEscape)
  document.addEventListener('touchstart', handleTouchStart)
  document.addEventListener('touchmove', handleTouchMove)
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleEscape)
  document.removeEventListener('touchstart', handleTouchStart)
  document.removeEventListener('touchmove', handleTouchMove)
  document.body.style.overflow = ''
})
</script>

<style scoped>
.sidebar-wrapper {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: var(--z-modal);
}

.sidebar-backdrop {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: var(--z-modal-backdrop);
}

.sidebar-panel {
  position: absolute;
  top: 0;
  bottom: 0;
  z-index: var(--z-modal);
  width: 100%;
  max-width: v-bind(width);
  background: var(--bg-primary);
  box-shadow: var(--shadow-2xl);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.sidebar-left {
  left: 0;
}

.sidebar-right {
  right: 0;
}

/* Header */
.sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-6) var(--space-4);
  border-bottom: 1px solid var(--border-color);
  flex-shrink: 0;
}

.sidebar-title {
  font-size: var(--text-xl);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
}

.sidebar-close {
  width: var(--touch-min);
  height: var(--touch-min);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
  border-radius: var(--radius-md);
  transition: all var(--transition-fast);
  flex-shrink: 0;
}

.sidebar-close:active {
  background: var(--gray-100);
  transform: scale(0.95);
}

/* Body */
.sidebar-body {
  flex: 1;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  padding: var(--space-4);
}

/* Footer */
.sidebar-footer {
  padding: var(--space-4);
  border-top: 1px solid var(--border-color);
  flex-shrink: 0;
}

/* Animations */
.sidebar-enter-active,
.sidebar-leave-active {
  transition: opacity var(--transition-slow);
}

.sidebar-enter-active .sidebar-panel,
.sidebar-leave-active .sidebar-panel {
  transition: transform var(--transition-slow);
}

.sidebar-enter-from,
.sidebar-leave-to {
  opacity: 0;
}

.sidebar-enter-from .sidebar-right,
.sidebar-leave-to .sidebar-right {
  transform: translateX(100%);
}

.sidebar-enter-from .sidebar-left,
.sidebar-leave-to .sidebar-left {
  transform: translateX(-100%);
}

/* Tablet optimizations */
@media (min-width: 768px) {
  .sidebar-panel {
    max-width: 480px;
  }
}

@media (min-width: 1024px) {
  .sidebar-panel {
    max-width: 560px;
  }
}
</style>
