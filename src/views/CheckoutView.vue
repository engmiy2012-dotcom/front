<template>
  <div class="page-container">
    <div class="page-header">
      <button class="btn-back" @click="handleBack">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M19 12H5M12 19l-7-7 7-7" />
        </svg>
      </button>
      <h1 class="page-title">Checkout</h1>
      <div class="spacer"></div>
    </div>

    <div class="page-body">
      <!-- SUCCESS SCREEN -->
      <div v-if="screen === 'success'" class="result-container">
        <div class="result-icon ok">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
        <h2 class="result-title">Payment Successful!</h2>
        <p class="result-sub">Transaction #{{ currentTx?.slice(-8) }}</p>

        <div class="result-card">
          <h4>Send Receipt</h4>
          <input type="email" v-model="invoiceEmail" placeholder="customer@email.com">
          <button class="send-btn" @click="sendInvoice" :disabled="!invoiceEmail || invoiceSending">
            {{ invoiceSending ? 'Sending...' : 'Send Receipt' }}
          </button>
          <div class="divider">or</div>
          <button class="download-btn" @click="showQrModal">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="7 10 12 15 17 10"></polyline>
              <line x1="12" y1="15" x2="12" y2="3"></line>
            </svg>
            Download PDF
          </button>
        </div>

        <button class="result-primary ok" @click="newOrder">New Order</button>
      </div>

      <!-- FAILED SCREEN -->
      <div v-else-if="screen === 'failed'" class="result-container">
        <div class="result-icon fail">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </div>
        <h2 class="result-title">Payment Failed</h2>
        <p class="result-sub">Please try again or use another payment method</p>

        <button class="result-primary retry" @click="retry">Try Again</button>
        <button class="result-secondary" @click="newOrder">Cancel Order</button>
      </div>

      <!-- CHECKOUT SCREEN -->
      <div v-else class="checkout-content">
        <div class="order-items">
          <div class="item-card" v-for="item in cart" :key="item.slug + (item.size || '')">
            <img class="item-image" :src="getImageUrl(item.image)" :alt="item.title">
            <div class="item-details">
              <div class="item-name">{{ item.title }}</div>
              <div class="item-meta">
                <span class="item-qty">Qty: {{ item.quantity }}</span>
                <span class="item-size" v-if="item.color">Color: {{ item.color }}</span>
                <span class="item-size" v-if="item.size">Size: {{ item.size }}</span>
                
                <!-- Show discounted price when membership is applied -->
                <span class="item-price" :class="{ adjusted: (item.adjustedPrice && item.adjustedPrice !== item.price) || (isMember && item.hasMembershipDiscount && !item.hasDiscount) }">
                  <template v-if="isMember && item.hasMembershipDiscount && !item.hasDiscount">
                    €{{ fmt((item.adjustedPrice != null ? item.adjustedPrice : item.price) * 0.90) }}
                  </template>
                  <template v-else>
                    €{{ fmt(item.adjustedPrice != null ? item.adjustedPrice : item.price) }}
                  </template>
                </span>
                
                <!-- Show original price when manually adjusted (but not when membership discount is applied) -->
                <span v-if="item.adjustedPrice && item.adjustedPrice !== item.price && !(isMember && item.hasMembershipDiscount && !item.hasDiscount)" class="item-original-price">
                  €{{ fmt(item.originalPrice || item.price) }}
                </span>
                
                <!-- Show original price when membership discount is applied -->
                <span v-if="isMember && item.hasMembershipDiscount && !item.hasDiscount" class="item-original-price">
                  €{{ fmt(item.adjustedPrice != null ? item.adjustedPrice : item.price) }}
                </span>
              </div>
            </div>
            
            <!-- Item total with membership discount -->
            <div class="item-total">
              <template v-if="isMember && item.hasMembershipDiscount && !item.hasDiscount">
                €{{ fmt((item.adjustedPrice != null ? item.adjustedPrice : item.price) * 0.90 * item.quantity) }}
              </template>
              <template v-else>
                €{{ fmt((item.adjustedPrice != null ? item.adjustedPrice : item.price) * item.quantity) }}
              </template>
            </div>
          </div>
        </div>

        <div class="order-summary">
          <div class="summary-row">
            <span class="summary-label">Subtotal</span>
            <span class="summary-value">€{{ fmt(checkoutSubtotal) }}</span>
          </div>
          <div class="summary-row member-discount" v-if="checkoutMembershipDiscount > 0">
            <span class="summary-label">Membership Discount</span>
            <span class="summary-value">-€{{ fmt(checkoutMembershipDiscount) }}</span>
          </div>
          <div class="summary-divider"></div>
          <div class="summary-row" v-for="v in coVatRows" :key="v.label">
            <span class="summary-label">{{ v.label }}</span>
            <span class="summary-value">€{{ fmt(v.amount) }}</span>
          </div>
          <div class="summary-divider"></div>
          <div class="summary-row total">
            <span class="summary-label">Total</span>
            <span class="summary-value">€{{ fmt(cartTotal) }}</span>
          </div>
        </div>

        <div class="payment-section">
          <h3 class="section-title">Payment Options</h3>

          <!-- Terminal Payment Button -->
          <button class="pay-now-btn" @click="payTerminal" :disabled="processing">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="2" y="5" width="20" height="14" rx="2" />
              <line x1="2" y1="10" x2="22" y2="10" />
            </svg>
            <span v-if="!processing">Pay Now with Terminal</span>
            <span v-else-if="payMode === 'terminal'">Processing...</span>
            <span v-else>Pay Now with Terminal</span>
          </button>

          <!-- QR Code Payment -->
          <div class="qr-payment-section">
            <div class="qr-header">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="3" width="7" height="7" />
                <rect x="14" y="3" width="7" height="7" />
                <rect x="3" y="14" width="7" height="7" />
                <rect x="14" y="14" width="3" height="3" />
                <rect x="18" y="18" width="3" height="3" />
              </svg>
              <span>Or scan with your phone</span>
            </div>

            <div class="qr-display-inline">
              <div v-if="!qrUrl && !qrLoading" class="qr-placeholder" @click="generateQR">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                  <rect x="3" y="3" width="7" height="7" />
                  <rect x="14" y="3" width="7" height="7" />
                  <rect x="3" y="14" width="7" height="7" />
                  <rect x="14" y="14" width="3" height="3" />
                  <rect x="18" y="18" width="3" height="3" />
                </svg>
                <p>Click to generate QR code</p>
              </div>

              <div v-else-if="qrLoading" class="qr-skeleton">
                <div class="qr-skeleton-inner"></div>
              </div>

              <div v-else class="qr-code-wrapper">
                <img :src="qrUrl" alt="Payment QR Code" class="qr-code-image">
              </div>
            </div>

            <p class="qr-description">
              Scan QR codes.
              Payment will be automatically confirmed.
            </p>

            <div v-if="qrUrl && payMode === 'qr'" class="qr-status-badge">
              <div class="status-spinner"></div>
              <span>{{ qrStatus }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- QR CODE MODAL -->
    <div v-if="showQrCodeModal" class="modal-overlay" @click="closeQrModal">
      <div class="modal-content qr-modal" @click.stop>
        <button class="modal-close" @click="closeQrModal">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
        
        <h3 class="modal-title">Download Receipt</h3>
        <p class="modal-subtitle">Scan this QR code with your phone to download the PDF receipt</p>
        
        <div class="qr-container">
          <canvas ref="qrCanvas" class="qr-code"></canvas>
        </div>
        
        <div class="modal-actions">
          <a :href="downloadUrl" class="btn-primary" download>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="7 10 12 15 17 10"></polyline>
              <line x1="12" y1="15" x2="12" y2="3"></line>
            </svg>
            Download on This Device
          </a>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRouter, onBeforeRouteLeave } from 'vue-router'
import QRCode from 'qrcode'
import { api } from '../services/api'
import { useShopState } from '../composables/useShopState'
import { useToast } from '../composables/useToast'

const router = useRouter()
const toast = useToast()

const {
  cart,
  cartTotal,
  isMember,
  volunteerName,
  userMode,
  clearCart,
  capabilities,
  adminApprovalToken,
  clearAdminApprovalToken,
  initializeUser
} = useShopState()

// Calculate subtotal before membership discount
const checkoutSubtotal = computed(() => {
  return cart.value.reduce((sum, item) => {
    const price = item.adjustedPrice !== null ? item.adjustedPrice : item.price
    return sum + (price * item.quantity)
  }, 0)
})

// Calculate membership discount amount
const checkoutMembershipDiscount = computed(() => {
  if (!isMember.value) return 0
  
  return cart.value.reduce((sum, item) => {
    if (item.hasMembershipDiscount && !item.hasDiscount) {
      const price = item.adjustedPrice !== null ? item.adjustedPrice : item.price
      const discount = price * 0.10
      return sum + (discount * item.quantity)
    }
    return sum
  }, 0)
})

const coVatRows = computed(() => {
  const vatGroups = {}
  cart.value.forEach(item => {
    const rate = item.vatRate || 21
    const label = `VAT ${rate}% (incl.)`
    if (!vatGroups[label]) vatGroups[label] = 0
    
    // Calculate line total with membership discount if applicable
    let lineTotal = (item.adjustedPrice != null ? item.adjustedPrice : item.price) * item.quantity
    if (isMember.value && item.hasMembershipDiscount && !item.hasDiscount) {
      lineTotal = lineTotal * 0.90
    }
    
    vatGroups[label] += lineTotal * (rate / (100 + rate))
  })
  return Object.entries(vatGroups).map(([label, amount]) => ({ label, amount }))
})

// Payment state
const screen = ref(null)
const payMode = ref(null)
const currentTx = ref(null)
const qrUrl = ref('')
const qrLoading = ref(false)
const qrStatus = ref('Waiting for payment...')
const processing = ref(false)
const invoiceEmail = ref('')
const invoiceSending = ref(false)
let pollTimer = null

// QR Code modal state
const showQrCodeModal = ref(false)
const downloadUrl = ref('')
const qrCanvas = ref(null)

const fmt = (n) => {
  if (n === null || n === undefined || isNaN(n)) return '0.00'
  return parseFloat(n).toFixed(2)
}

const getImageUrl = (url) => {
  if (!url) return 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="80" height="80"%3E%3Crect fill="%23f0f2f5" width="80" height="80"/%3E%3C/svg%3E'
  return url
}

const handleBack = () => {
  if (screen.value) {
    screen.value = null
    stopPolling()
  } else {
    router.push('/shop')
  }
}

const generateQR = async () => {
  if (qrLoading.value || qrUrl.value) return

  // Validate approval token if present
  if (adminApprovalToken.value) {
    const validation = await api.validateApprovalToken(adminApprovalToken.value)
    if (!validation.valid) {
      toast.error('Approval Expired', 'The admin approval has expired. Please request approval again.')
      clearAdminApprovalToken()
      router.push('/shop')
      return
    }
  }

  qrLoading.value = true
  payMode.value = 'qr'

  const checkoutResult = await ensureTransaction()
  if (!checkoutResult.success) {
    qrLoading.value = false
    screen.value = 'failed'
    return
  }

  const mollieResult = await api.createMolliePayment(currentTx.value)
  if (mollieResult.success && mollieResult.checkout_url) {
    qrUrl.value = await QRCode.toDataURL(mollieResult.checkout_url, { width: 300, margin: 2 })
    qrLoading.value = false
    startPolling()
  } else {
    qrLoading.value = false
    screen.value = 'failed'
  }
}

const ensureTransaction = async () => {
  if (currentTx.value) return { success: true, transaction_id: currentTx.value }
  const result = await api.checkout(cart.value, isMember.value, adminApprovalToken.value)
  if (result.success) currentTx.value = result.transaction_id
  return result
}

const payTerminal = async () => {
  if (processing.value) return

  // Validate approval token if present
  if (adminApprovalToken.value) {
    const validation = await api.validateApprovalToken(adminApprovalToken.value)
    if (!validation.valid) {
      toast.error('Approval Expired', 'The admin approval has expired. Please request approval again.')
      clearAdminApprovalToken()
      router.push('/shop')
      return
    }
  }

  processing.value = true
  payMode.value = 'terminal'

  const result = await ensureTransaction()
  if (result.success) {
    // Require explicit confirmation that the terminal processed the payment
    const confirmed = window.confirm('Did the card terminal confirm the payment was successful?')
    if (!confirmed) {
      processing.value = false
      payMode.value = null
      return
    }

    const confirmResult = await api.confirmPayment(currentTx.value)
    processing.value = false
    if (confirmResult.success) {
      screen.value = 'success'
      clearCart()
      clearAdminApprovalToken()
    } else {
      screen.value = 'failed'
    }
  } else {
    processing.value = false
    screen.value = 'failed'
  }
}

const startPolling = () => {
  pollTimer = setInterval(async () => {
    const result = await api.checkPaymentStatus(currentTx.value)
    if (result.payment_status === 'success') {
      stopPolling()
      clearCart()
      clearAdminApprovalToken()
      screen.value = 'success'
    } else if (result.payment_status === 'failed' || result.payment_status === 'cancelled') {
      stopPolling()
      screen.value = 'failed'
    }
  }, 2500)
}

const stopPolling = () => {
  if (pollTimer) {
    clearInterval(pollTimer)
    pollTimer = null
  }
}

const sendInvoice = async () => {
  if (!invoiceEmail.value || invoiceSending.value) return
  invoiceSending.value = true
  const result = await api.sendInvoice(currentTx.value, invoiceEmail.value)
  invoiceSending.value = false
  if (result.success) {
    toast.success('Receipt Sent', `Receipt sent to ${invoiceEmail.value}`)
    invoiceEmail.value = ''
  } else {
    toast.error('Failed to Send', result.error || 'Could not send receipt. Please try again.')
  }
}

const showQrModal = async () => {
  if (!currentTx.value) return
  
  // Get download URL
  downloadUrl.value = api.getInvoiceDownloadLink(currentTx.value)
  showQrCodeModal.value = true
  
  // Generate QR code on next tick (after canvas is rendered)
  await new Promise(resolve => setTimeout(resolve, 50))
  
  if (qrCanvas.value) {
    try {
      await QRCode.toCanvas(qrCanvas.value, downloadUrl.value, {
        width: 280,
        margin: 2,
        color: {
          dark: '#1a1a2e',
          light: '#ffffff'
        }
      })
    } catch (error) {
      console.error('QR code generation error:', error)
      toast.error('QR Code Error', 'Failed to generate QR code')
    }
  }
}

const closeQrModal = () => {
  showQrCodeModal.value = false
  downloadUrl.value = ''
}

const newOrder = () => {
  clearCart()
  screen.value = null
  currentTx.value = null
  qrUrl.value = ''
  qrLoading.value = false
  processing.value = false
  payMode.value = null
  invoiceEmail.value = ''
  stopPolling()
  router.push('/shop')
}

const retry = async () => {
  stopPolling()
  if (currentTx.value) {
    await api.cancelPayment(currentTx.value)
  }
  screen.value = null
  currentTx.value = null
  qrUrl.value = ''
  qrLoading.value = false
  processing.value = false
  payMode.value = null
}

onMounted(async () => {
  await initializeUser()
})

onBeforeRouteLeave(() => {
  stopPolling()
})

onBeforeUnmount(() => {
  stopPolling()
})
</script>


<style scoped>
.divider {
  text-align: center;
  color: #94a3b8;
  font-size: 0.875rem;
  margin: 0.75rem 0;
  position: relative;
}

.divider:before,
.divider:after {
  content: '';
  position: absolute;
  top: 50%;
  width: 40%;
  height: 1px;
  background: #e2e8f0;
}

.divider:before {
  left: 0;
}

.divider:after {
  right: 0;
}

.download-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  width: 100%;
  padding: 0.75rem 1.25rem;
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 0.9375rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.download-btn:hover {
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
}

.download-btn:active {
  transform: translateY(0);
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(15, 23, 42, 0.6);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  animation: fadeIn 0.2s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.modal-content {
  background: white;
  border-radius: 16px;
  width: 90%;
  max-width: 450px;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
  animation: slideUp 0.3s ease;
  border: 1px solid #e2e8f0;
  position: relative;
}

@keyframes slideUp {
  from {
    transform: translateY(20px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.qr-modal {
  padding: 2rem;
}

.modal-close {
  position: absolute;
  top: 1rem;
  right: 1rem;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  color: #64748b;
  cursor: pointer;
  border-radius: 8px;
  transition: all 0.2s ease;
  padding: 0;
}

.modal-close:hover {
  background: #f1f5f9;
  color: #1e293b;
}

.modal-title {
  font-size: 1.5rem;
  font-weight: 700;
  margin: 0 0 0.5rem 0;
  color: #1e293b;
  text-align: center;
}

.modal-subtitle {
  font-size: 0.9375rem;
  color: #64748b;
  margin: 0 0 2rem 0;
  text-align: center;
  line-height: 1.5;
}

.qr-container {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 1.5rem;
  background: linear-gradient(135deg, #f8fafc, #f1f5f9);
  border-radius: 12px;
  margin-bottom: 1.5rem;
  border: 2px solid #e2e8f0;
}

.qr-code {
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.modal-actions {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.btn-primary {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.75rem 1.25rem;
  background: linear-gradient(135deg, #1a1a2e, #16213e);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 0.9375rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  text-decoration: none;
}

.btn-primary:hover {
  background: linear-gradient(135deg, #16213e, #0f1419);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(26, 26, 46, 0.4);
}

.btn-primary:active {
  transform: translateY(0);
}
</style>
