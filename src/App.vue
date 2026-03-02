<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import ToastContainer from './components/ToastContainer.vue'
import { useToast } from './composables/useToast'

const toast = useToast()
const router = useRouter()
let expiryTimer = null
let warningShown = ref(false)
const isRouteLoading = ref(false)

const checkSessionExpiry = () => {
  const expiresAt = sessionStorage.getItem('museum-shop-expires')
  if (!expiresAt) return

  const remaining = new Date(expiresAt + 'Z').getTime() - Date.now()
  const fifteenMin = 15 * 60 * 1000

  if (remaining > 0 && remaining <= fifteenMin && !warningShown.value) {
    const minutes = Math.ceil(remaining / 60000)
    toast.warning('Session Expiring Soon', `Your session will expire in ${minutes} minutes. Please save any work.`, 30000)
    warningShown.value = true
  }
}

// Route loading indicator
router.beforeEach((to, from, next) => {
  isRouteLoading.value = true
  next()
})

router.afterEach(() => {
  setTimeout(() => {
    isRouteLoading.value = false
  }, 300)
})

onMounted(() => {
  expiryTimer = setInterval(checkSessionExpiry, 60000)
})

onUnmounted(() => {
  if (expiryTimer) clearInterval(expiryTimer)
})
</script>

<template>
  <div class="app-container">
    <transition name="route-loading">
      <div v-if="isRouteLoading" class="route-loading-bar"></div>
    </transition>
    <router-view />
    <ToastContainer />
  </div>
</template>

<style>
/* Styles imported in main.js */

.app-container {
  position: relative;
  min-height: 100vh;
}

.route-loading-bar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: #00ff88;
  z-index: 9999;
  animation: loading-slide 1s ease-in-out infinite;
}

@keyframes loading-slide {
  0% {
    transform: translateX(-100%);
  }
  50% {
    transform: translateX(0);
  }
  100% {
    transform: translateX(100%);
  }
}

.route-loading-enter-active,
.route-loading-leave-active {
  transition: opacity 0.2s ease;
}

.route-loading-enter-from,
.route-loading-leave-to {
  opacity: 0;
}
</style>
