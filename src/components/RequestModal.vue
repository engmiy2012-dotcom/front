<template>
  <div v-if="open" class="modal-overlay" @click.self="handleCancel">
    <div class="modal-card request-modal">
      <div class="modal-header">
        <h3>{{ title }}</h3>
        <button class="modal-close" @click="handleCancel">&times;</button>
      </div>
      
      <div class="modal-body">
        <!-- Submitting state -->
        <div v-if="state === 'submitting'" class="request-state">
          <div class="request-spinner"></div>
          <p>Submitting request...</p>
        </div>

        <!-- Waiting for admin -->
        <div v-else-if="state === 'waiting'" class="request-state">
          <div class="request-pulse"></div>
          <h4>Waiting for Admin Approval</h4>
          <p class="request-detail">{{ description }}</p>
          <p class="request-timer">Request expires in {{ timeRemaining }}</p>
        </div>

        <!-- Auto-approved (instant) -->
        <div v-else-if="state === 'auto-approved'" class="request-state request-success">
          <div class="request-check">✓</div>
          <h4>Auto-Approved</h4>
          <p>Your session has auto-approval enabled.</p>
        </div>

        <!-- Approved -->
        <div v-else-if="state === 'approved'" class="request-state request-success">
          <div class="request-check">✓</div>
          <h4>Approved</h4>
          <p v-if="adminNote">Note: {{ adminNote }}</p>
        </div>

        <!-- Rejected -->
        <div v-else-if="state === 'rejected'" class="request-state request-rejected">
          <div class="request-x">✕</div>
          <h4>Request Denied</h4>
          <p v-if="adminNote">Reason: {{ adminNote }}</p>
          <button class="btn-primary" @click="handleCancel">OK</button>
        </div>

        <!-- Expired -->
        <div v-else-if="state === 'expired'" class="request-state request-expired">
          <div class="request-x">⏱</div>
          <h4>Request Timed Out</h4>
          <p>The admin didn't respond within the time limit (30 minutes).</p>
          <p class="request-help">This usually means the admin is busy or away. You can try submitting the request again, or proceed without approval if possible.</p>
          <button class="btn-primary" @click="handleRetry">Try Again</button>
          <button class="btn-secondary" @click="handleCancel" style="margin-left: 0.5rem;">Cancel</button>
        </div>

        <!-- Error -->
        <div v-if="error" class="error-message">{{ error }}</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onUnmounted, onMounted } from 'vue'
import { api } from '../services/api'
import { websocket } from '../services/websocket'

const props = defineProps({
  open: Boolean,
  title: { type: String, default: 'Requesting Approval' },
  description: { type: String, default: 'Waiting for admin to approve your request.' },
  requestType: { type: String, required: true },
  payload: { type: Object, default: () => ({}) }
})

const emit = defineEmits(['update:open', 'approved', 'cancel'])

const state = ref('idle')
const error = ref('')
const adminNote = ref('')
const requestId = ref(null)
const approvalToken = ref(null)
const expiresAt = ref(null)
const timeRemaining = ref('')
const useWebSocket = ref(false)
const wsConnected = ref(false)
let pollInterval = null
let timerInterval = null

const submitRequest = async () => {
  state.value = 'submitting'
  error.value = ''

  try {
    const result = await api.createRequest(props.requestType, props.payload)

    if (!result.success) {
      error.value = result.error || 'Failed to submit request'
      state.value = 'idle'
      return
    }

    requestId.value = result.request_id

    if (result.status === 'approved' && result.auto_approved) {
      approvalToken.value = result.approval_token
      state.value = 'auto-approved'
      setTimeout(() => {
        emit('approved', { approvalToken: result.approval_token })
        emit('update:open', false)
      }, 800)
      return
    }

    state.value = 'waiting'
    expiresAt.value = result.expires_at || new Date(Date.now() + 30 * 60000).toISOString()
    
    // Always start polling as a safety net (slower interval when WS is active)
    const wsActive = useWebSocket.value && wsConnected.value
    startPolling(wsActive)
    
    // Also notify via WebSocket if connected (for instant updates)
    if (wsActive) {
      console.log('[RequestModal] Using WebSocket + safety polling (10s)')
      websocket.send({
        type: 'request_created',
        request_id: requestId.value
      })
    } else {
      console.log('[RequestModal] Using HTTP polling (3s)')
    }
    
    startTimer()
  } catch (err) {
    error.value = 'Connection error. Please try again.'
    state.value = 'idle'
  }
}

const startPolling = (safetyMode = false) => {
  stopPolling()
  let pollCount = 0
  const basePollInterval = safetyMode ? 10000 : 3000 // 10s when WS active, 3s otherwise
  let consecutiveErrors = 0
  
  const poll = async () => {
    if (!requestId.value) return

    try {
      const result = await api.getRequestStatus(requestId.value)
      
      if (!result.success) {
        consecutiveErrors++
        // If too many errors, give up
        if (consecutiveErrors > 5) {
          error.value = 'Connection error. Please try again.'
          state.value = 'idle'
          stopPolling()
          stopTimer()
          return
        }
        // Schedule next poll with backoff
        const nextInterval = Math.min(basePollInterval * Math.pow(2, consecutiveErrors), 30000)
        pollInterval = setTimeout(poll, nextInterval)
        return
      }

      // Reset error counter on success
      consecutiveErrors = 0

      if (result.status === 'approved') {
        // Stop polling immediately on approval to prevent race conditions
        stopPolling()
        stopTimer()
        
        if (result.approval_token) {
          // Got token! Emit and close
          approvalToken.value = result.approval_token
          adminNote.value = result.admin_note || ''
          state.value = 'approved'
          setTimeout(() => {
            emit('approved', { approvalToken: result.approval_token })
            emit('update:open', false)
          }, 1200)
        } else if (result.token_already_consumed) {
          // Token was already consumed in a previous poll
          console.log('Request token already consumed (expected behavior)')
          state.value = 'approved'
          adminNote.value = result.admin_note || ''
          setTimeout(() => {
            emit('update:open', false)
          }, 1200)
        } else {
          // Approved but no token (shouldn't happen with current backend)
          console.warn('Request approved but no token returned')
          state.value = 'approved'
          adminNote.value = result.admin_note || ''
          setTimeout(() => {
            emit('update:open', false)
          }, 1200)
        }
        return // Don't schedule next poll
      } else if (result.status === 'rejected') {
        adminNote.value = result.admin_note || ''
        state.value = 'rejected'
        stopPolling()
        stopTimer()
        return
      } else if (result.status === 'expired') {
        state.value = 'expired'
        stopPolling()
        stopTimer()
        return
      } else if (result.status === 'cancelled') {
        // Request was cancelled (shouldn't normally happen since we cancel locally)
        state.value = 'idle'
        stopPolling()
        stopTimer()
        emit('cancel')
        emit('update:open', false)
        return
      }
      
      pollCount++
      
      // Exponential backoff after 10 polls (30 seconds)
      // This reduces server load while waiting for admin approval
      let nextInterval = basePollInterval
      if (pollCount > 10) {
        nextInterval = basePollInterval * 2 // 6 seconds
      }
      if (pollCount > 20) {
        nextInterval = basePollInterval * 3 // 9 seconds
      }
      
      pollInterval = setTimeout(poll, nextInterval)
    } catch (err) {
      consecutiveErrors++
      console.error('Polling error:', err)
      
      // If too many consecutive errors, give up
      if (consecutiveErrors > 5) {
        error.value = 'Connection error. Please try again.'
        state.value = 'idle'
        stopPolling()
        stopTimer()
        return
      }
      
      // Schedule next poll with exponential backoff
      const nextInterval = Math.min(basePollInterval * Math.pow(2, consecutiveErrors), 30000)
      pollInterval = setTimeout(poll, nextInterval)
    }
  }
  
  // Start polling immediately
  poll()
}

const startTimer = () => {
  stopTimer()
  updateTimeRemaining()
  timerInterval = setInterval(updateTimeRemaining, 1000)
}

const updateTimeRemaining = () => {
  if (!expiresAt.value) {
    timeRemaining.value = ''
    return
  }
  const now = Date.now()
  // Parse the expires_at timestamp - it's in GMT format: "YYYY-MM-DD HH:MM:SS"
  // Convert to ISO format for proper parsing
  const expiresISO = expiresAt.value.replace(' ', 'T') + 'Z'
  const expires = new Date(expiresISO).getTime()
  
  if (isNaN(expires)) {
    console.error('[RequestModal] Invalid expires_at format:', expiresAt.value)
    timeRemaining.value = '30:00' // Default to 30 minutes
    return
  }
  
  const diff = Math.max(0, Math.floor((expires - now) / 1000))
  const mins = Math.floor(diff / 60)
  const secs = diff % 60
  timeRemaining.value = `${mins}:${secs.toString().padStart(2, '0')}`
  if (diff <= 0) {
    state.value = 'expired'
    stopPolling()
    stopTimer()
  }
}

const stopPolling = () => {
  if (pollInterval) { clearTimeout(pollInterval); pollInterval = null }
}

const stopTimer = () => {
  if (timerInterval) { clearInterval(timerInterval); timerInterval = null }
}

const handleCancel = async () => {
  // If request is pending and we have a request ID, notify backend
  if (requestId.value && state.value === 'waiting') {
    try {
      // Use WebSocket if available, otherwise HTTP
      if (useWebSocket.value && wsConnected.value) {
        websocket.send({
          type: 'request_cancelled',
          request_id: requestId.value
        })
      } else {
        await api.cancelRequest(requestId.value)
      }
    } catch (err) {
      // Silent fail - request will expire anyway
      console.log('Failed to cancel request on server:', err)
    }
  }
  
  stopPolling()
  stopTimer()
  state.value = 'idle'
  emit('cancel')
  emit('update:open', false)
}

const handleRetry = () => {
  submitRequest()
}

// WebSocket message handlers
const handleWebSocketApproved = (data) => {
  if (data.request_id === requestId.value) {
    approvalToken.value = data.approval_token
    adminNote.value = data.admin_note || ''
    state.value = 'approved'
    stopPolling()
    stopTimer()
    setTimeout(() => {
      emit('approved', { approvalToken: data.approval_token })
      emit('update:open', false)
    }, 1200)
  }
}

const handleWebSocketRejected = (data) => {
  if (data.request_id === requestId.value) {
    adminNote.value = data.admin_note || ''
    state.value = 'rejected'
    stopPolling()
    stopTimer()
  }
}

const handleWebSocketDisconnected = () => {
  wsConnected.value = false
  // Fall back to polling if we were waiting for a response
  if (state.value === 'waiting' && requestId.value && !pollInterval) {
    console.log('[RequestModal] WebSocket disconnected, falling back to polling')
    startPolling()
  }
}

// Initialize WebSocket connection
onMounted(async () => {
  let wsUrl = window.__MUSEUM_SHOP_CONFIG__?.wsUrl || import.meta.env.VITE_WS_URL || 'ws://localhost:8080'
  
  // Auto-upgrade to wss:// if page is served over HTTPS
  if (window.location.protocol === 'https:' && wsUrl.startsWith('ws://')) {
    wsUrl = wsUrl.replace('ws://', 'wss://')
  }

  try {
    // Get session token from sessionStorage
    const sessionToken = sessionStorage.getItem('museum-shop-token')
    if (!sessionToken) {
      console.warn('[RequestModal] No session token found, skipping WebSocket connection')
      useWebSocket.value = false
      wsConnected.value = false
      return
    }
    
    await websocket.connect(wsUrl, 'volunteer', {
      session_token: sessionToken
    })
    
    wsConnected.value = true
    useWebSocket.value = true
    
    // Register message handlers
    websocket.on('request_approved', handleWebSocketApproved)
    websocket.on('request_rejected', handleWebSocketRejected)
    websocket.on('disconnected', handleWebSocketDisconnected)
    
    // Listen for authentication errors
    websocket.on('error', (data) => {
      console.error('[RequestModal] WebSocket error:', data)
      if (data.error && data.error.includes('auth')) {
        error.value = 'Authentication failed. Please refresh the page and try again.'
      }
    })
    
    console.log('[RequestModal] WebSocket connected and ready')
  } catch (err) {
    console.warn('[RequestModal] WebSocket connection failed, will use HTTP polling:', err)
    useWebSocket.value = false
    wsConnected.value = false
  }
})

watch(() => props.open, (isOpen) => {
  if (isOpen) {
    state.value = 'idle'
    error.value = ''
    adminNote.value = ''
    requestId.value = null
    approvalToken.value = null
    submitRequest()
  } else {
    stopPolling()
    stopTimer()
  }
})

onUnmounted(() => {
  stopPolling()
  stopTimer()
  
  // Unregister WebSocket handlers
  if (useWebSocket.value) {
    websocket.off('request_approved', handleWebSocketApproved)
    websocket.off('request_rejected', handleWebSocketRejected)
    websocket.off('disconnected', handleWebSocketDisconnected)
  }
})
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 1rem;
}

.modal-card {
  background: white;
  border-radius: 8px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid #e5e7eb;
}

.modal-header h3 {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
  color: #111827;
}

.modal-close {
  background: none;
  border: none;
  font-size: 1.5rem;
  color: #6b7280;
  cursor: pointer;
  padding: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: background-color 0.2s;
}

.modal-close:hover {
  background-color: #f3f4f6;
  color: #111827;
}

.modal-body {
  padding: 1.5rem;
}

.request-modal {
  max-width: 400px;
}

.request-state {
  text-align: center;
  padding: 2rem 1rem;
}

.request-state h4 {
  margin: 0.75rem 0 0.5rem;
  font-size: 1.1rem;
}

.request-state p {
  color: #666;
  margin: 0.25rem 0;
  font-size: 0.9rem;
}

.request-help {
  color: #888 !important;
  font-size: 0.85rem !important;
  margin-top: 0.75rem !important;
  font-style: italic;
}

.request-detail {
  color: #888 !important;
  font-size: 0.85rem !important;
}

.request-timer {
  font-family: monospace;
  font-size: 0.85rem !important;
  color: #999 !important;
  margin-top: 1rem !important;
}

.request-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid #e5e7eb;
  border-top-color: #3b82f6;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin: 0 auto;
}

.request-pulse {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: #3b82f6;
  margin: 0 auto;
  animation: pulse-ring 1.5s ease-out infinite;
}

.request-check {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: #22c55e;
  color: white;
  font-size: 1.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto;
}

.request-x {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: #ef4444;
  color: white;
  font-size: 1.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto;
}

.request-expired .request-x {
  background: #f59e0b;
}

.request-success h4 { color: #22c55e; }
.request-rejected h4 { color: #ef4444; }
.request-expired h4 { color: #f59e0b; }

.error-message {
  background-color: #fee;
  color: #c33;
  padding: 0.75rem;
  border-radius: 4px;
  margin-top: 1rem;
  font-size: 0.9rem;
}

.btn-primary,
.btn-secondary {
  padding: 0.5rem 1rem;
  border-radius: 4px;
  border: none;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-primary {
  background: #3b82f6;
  color: white;
}

.btn-primary:hover {
  background: #2563eb;
}

.btn-secondary {
  background: #e5e7eb;
  color: #374151;
}

.btn-secondary:hover {
  background: #d1d5db;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

@keyframes pulse-ring {
  0% { box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.4); }
  70% { box-shadow: 0 0 0 15px rgba(59, 130, 246, 0); }
  100% { box-shadow: 0 0 0 0 rgba(59, 130, 246, 0); }
}
</style>
