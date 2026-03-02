<template>
  <Modal
    v-model:show="isOpen"
    title="Scan Barcode"
    size="lg"
    :close-on-backdrop="false"
  >
    <div class="barcode-scanner">
      <!-- Camera View -->
      <div v-if="!scannedCode" class="scanner-view">
        <div ref="videoContainer" class="video-container">
          <video
            ref="videoElement"
            class="scanner-video"
            autoplay
            playsinline
          ></video>
          
          <!-- Scan Frame -->
          <div class="scan-frame">
            <div class="scan-corner tl"></div>
            <div class="scan-corner tr"></div>
            <div class="scan-corner bl"></div>
            <div class="scan-corner br"></div>
            <div class="scan-line"></div>
          </div>
          
          <!-- Instructions -->
          <div class="scan-instructions">
            <p>Position barcode within the frame</p>
          </div>
        </div>

        <!-- Camera Error -->
        <div v-if="cameraError" class="scanner-error">
          <Icon name="alert" :size="48" color="var(--danger)" />
          <h3>Camera Access Denied</h3>
          <p>{{ cameraError }}</p>
          <Button variant="secondary" @click="requestCamera">
            Try Again
          </Button>
        </div>
      </div>

      <!-- Scanned Result -->
      <div v-else class="scanner-result">
        <div class="result-icon">
          <Icon name="check" :size="64" color="var(--success)" />
        </div>
        <h3>Barcode Scanned!</h3>
        <div class="result-code">
          <code>{{ scannedCode }}</code>
        </div>
        <p v-if="productFound" class="result-product">
          Found: <strong>{{ productFound.title }}</strong>
        </p>
        <p v-else class="result-not-found">
          Product not found in catalog
        </p>
      </div>

      <!-- Manual Entry -->
      <div class="scanner-manual">
        <p class="manual-label">Or enter barcode manually:</p>
        <div class="manual-input-group">
          <Input
            v-model="manualCode"
            placeholder="Enter barcode..."
            @keyup.enter="handleManualSubmit"
          />
          <Button
            variant="primary"
            :disabled="!manualCode"
            @click="handleManualSubmit"
          >
            Submit
          </Button>
        </div>
      </div>
    </div>

    <template #footer>
      <Button variant="secondary" @click="handleClose">
        {{ scannedCode ? 'Close' : 'Cancel' }}
      </Button>
      <Button
        v-if="scannedCode && productFound"
        variant="primary"
        @click="handleAddProduct"
      >
        Add to Cart
      </Button>
      <Button
        v-else-if="scannedCode"
        variant="primary"
        @click="handleScanAgain"
      >
        Scan Again
      </Button>
    </template>
  </Modal>
</template>

<script setup>
import { ref, watch, onUnmounted } from 'vue'
import Modal from '../common/Modal.vue'
import Button from '../common/Button.vue'
import Input from '../common/Input.vue'
import Icon from '../common/Icon.vue'

const props = defineProps({
  show: {
    type: Boolean,
    required: true
  }
})

const emit = defineEmits(['close', 'scan', 'add-product', 'update:show'])

const isOpen = ref(props.show)
const videoElement = ref(null)
const videoContainer = ref(null)
const stream = ref(null)
const cameraError = ref('')
const scannedCode = ref('')
const productFound = ref(null)
const manualCode = ref('')
const scannerActive = ref(false)

// Watch for show prop changes
watch(() => props.show, (newVal) => {
  isOpen.value = newVal
  if (newVal) {
    startScanner()
  } else {
    stopScanner()
  }
})

// Watch for modal close
watch(isOpen, (newVal) => {
  if (!newVal) {
    handleClose()
  }
})

const startScanner = async () => {
  try {
    cameraError.value = ''
    
    // Request camera access
    stream.value = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: 'environment', // Use back camera on mobile
        width: { ideal: 1280 },
        height: { ideal: 720 }
      }
    })
    
    if (videoElement.value) {
      videoElement.value.srcObject = stream.value
      scannerActive.value = true
      
      // Start barcode detection (simplified - in production use @zxing/library)
      startBarcodeDetection()
    }
  } catch (error) {
    console.error('Camera error:', error)
    cameraError.value = error.name === 'NotAllowedError'
      ? 'Camera access was denied. Please allow camera access in your browser settings.'
      : 'Unable to access camera. Please check your device settings.'
  }
}

const stopScanner = () => {
  scannerActive.value = false
  
  if (stream.value) {
    stream.value.getTracks().forEach(track => track.stop())
    stream.value = null
  }
  
  if (videoElement.value) {
    videoElement.value.srcObject = null
  }
}

const startBarcodeDetection = () => {
  // Simplified barcode detection
  // In production, use @zxing/library for actual barcode scanning
  // This is a placeholder that simulates scanning after 2 seconds
  if (!scannerActive.value) return
  
  // Simulate barcode detection (replace with actual library)
  setTimeout(() => {
    if (scannerActive.value && !scannedCode.value) {
      // This would be replaced with actual barcode detection
      // For now, we'll just use manual entry
    }
  }, 100)
}

const handleScan = (code) => {
  scannedCode.value = code
  stopScanner()
  emit('scan', code)
  
  // Simulate product lookup (replace with actual API call)
  // productFound.value = lookupProduct(code)
}

const handleManualSubmit = () => {
  if (manualCode.value.trim()) {
    handleScan(manualCode.value.trim())
  }
}

const handleScanAgain = () => {
  scannedCode.value = ''
  productFound.value = null
  manualCode.value = ''
  startScanner()
}

const handleAddProduct = () => {
  if (productFound.value) {
    emit('add-product', productFound.value)
    handleClose()
  }
}

const handleClose = () => {
  stopScanner()
  scannedCode.value = ''
  productFound.value = null
  manualCode.value = ''
  cameraError.value = ''
  emit('close')
  emit('update:show', false)
}

const requestCamera = () => {
  cameraError.value = ''
  startScanner()
}

onUnmounted(() => {
  stopScanner()
})
</script>

<style scoped>
.barcode-scanner {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}

/* Scanner View */
.scanner-view {
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 3;
  background: var(--gray-900);
  border-radius: var(--radius-xl);
  overflow: hidden;
}

.video-container {
  position: relative;
  width: 100%;
  height: 100%;
}

.scanner-video {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* Scan Frame */
.scan-frame {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 80%;
  max-width: 400px;
  aspect-ratio: 3 / 2;
  pointer-events: none;
}

.scan-corner {
  position: absolute;
  width: 40px;
  height: 40px;
  border: 3px solid var(--success);
}

.scan-corner.tl {
  top: 0;
  left: 0;
  border-right: none;
  border-bottom: none;
  border-radius: var(--radius-lg) 0 0 0;
}

.scan-corner.tr {
  top: 0;
  right: 0;
  border-left: none;
  border-bottom: none;
  border-radius: 0 var(--radius-lg) 0 0;
}

.scan-corner.bl {
  bottom: 0;
  left: 0;
  border-right: none;
  border-top: none;
  border-radius: 0 0 0 var(--radius-lg);
}

.scan-corner.br {
  bottom: 0;
  right: 0;
  border-left: none;
  border-top: none;
  border-radius: 0 0 var(--radius-lg) 0;
}

.scan-line {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--success);
  box-shadow: 0 0 10px var(--success);
  animation: scan 2s ease-in-out infinite;
}

@keyframes scan {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(calc(100% * 1.5));
  }
}

/* Instructions */
.scan-instructions {
  position: absolute;
  bottom: var(--space-6);
  left: 50%;
  transform: translateX(-50%);
  background: rgba(0, 0, 0, 0.7);
  color: white;
  padding: var(--space-3) var(--space-6);
  border-radius: var(--radius-full);
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  backdrop-filter: blur(10px);
}

/* Camera Error */
.scanner-error {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-4);
  padding: var(--space-6);
  background: var(--bg-primary);
  text-align: center;
}

.scanner-error h3 {
  font-size: var(--text-xl);
  font-weight: var(--font-semibold);
  color: var(--text-primary);
}

.scanner-error p {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  max-width: 300px;
}

/* Scanned Result */
.scanner-result {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-8) var(--space-4);
  text-align: center;
}

.result-icon {
  width: 96px;
  height: 96px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--success-light);
  border-radius: var(--radius-full);
}

.scanner-result h3 {
  font-size: var(--text-2xl);
  font-weight: var(--font-bold);
  color: var(--text-primary);
}

.result-code {
  padding: var(--space-3) var(--space-6);
  background: var(--gray-100);
  border-radius: var(--radius-lg);
}

.result-code code {
  font-size: var(--text-xl);
  font-weight: var(--font-bold);
  color: var(--text-primary);
  font-family: 'Courier New', monospace;
}

.result-product {
  font-size: var(--text-base);
  color: var(--text-secondary);
}

.result-not-found {
  font-size: var(--text-base);
  color: var(--danger);
}

/* Manual Entry */
.scanner-manual {
  padding: var(--space-4);
  background: var(--bg-secondary);
  border-radius: var(--radius-lg);
}

.manual-label {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  margin-bottom: var(--space-3);
  text-align: center;
}

.manual-input-group {
  display: flex;
  gap: var(--space-2);
}
</style>
