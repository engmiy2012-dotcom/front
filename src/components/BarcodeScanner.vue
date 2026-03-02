<template>
  <div v-if="isOpen" class="barcode-scanner-overlay" @click="close">
    <div class="barcode-scanner-modal" @click.stop>
      <div class="scanner-header">
        <h3>Scan Barcode</h3>
        <button class="close-btn" @click="close" aria-label="Close scanner">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      <div class="scanner-body">
        <div v-if="error" class="scanner-error">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <p>{{ error }}</p>
          <button class="btn-primary" @click="startScanner">Try Again</button>
        </div>

        <div v-else-if="!isScanning" class="scanner-loading">
          <div class="spinner"></div>
          <p>Starting camera...</p>
        </div>

        <div v-else class="scanner-video-container">
          <video ref="videoElement" autoplay playsinline></video>
          <div class="scanner-overlay">
            <div class="scanner-frame">
              <div class="corner top-left"></div>
              <div class="corner top-right"></div>
              <div class="corner bottom-left"></div>
              <div class="corner bottom-right"></div>
              <div class="scan-line"></div>
            </div>
          </div>
          <p class="scanner-hint">Position barcode within the frame</p>
        </div>

        <div v-if="lastScanned" class="last-scanned">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="20 6 9 17 4 12" />
          </svg>
          Last scanned: {{ lastScanned }}
        </div>
      </div>

      <div class="scanner-footer">
        <button class="btn-secondary" @click="close">Cancel</button>
        <button v-if="isScanning" class="btn-secondary" @click="stopScanner">Stop Camera</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onBeforeUnmount, nextTick } from 'vue'
import { BrowserMultiFormatReader, NotFoundException } from '@zxing/library'

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:open', 'scan'])

const isOpen = ref(props.open)
const videoElement = ref(null)
const isScanning = ref(false)
const error = ref(null)
const lastScanned = ref(null)
const codeReader = ref(null)
const stream = ref(null)

watch(() => props.open, async (newVal) => {
  isOpen.value = newVal
  if (newVal) {
    // Wait for DOM to update before starting scanner
    await nextTick()
    setTimeout(() => {
      startScanner()
    }, 200)
  } else {
    stopScanner()
  }
})

const startScanner = async () => {
  error.value = null
  isScanning.value = false

  try {
    // Check if camera is available
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error('Camera not supported on this device')
    }

    // Wait for video element to be in DOM
    let attempts = 0
    while (!videoElement.value && attempts < 20) {
      await new Promise(resolve => setTimeout(resolve, 100))
      attempts++
    }

    if (!videoElement.value) {
      throw new Error('Video element not ready - please try again')
    }

    // Request camera permission
    stream.value = await navigator.mediaDevices.getUserMedia({
      video: { 
        facingMode: 'environment',
        width: { ideal: 1280 },
        height: { ideal: 720 }
      }
    })

    // Set video source
    videoElement.value.srcObject = stream.value
    
    // Wait for video to be ready and playing
    await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('Video loading timeout'))
      }, 10000)

      videoElement.value.onloadedmetadata = () => {
        clearTimeout(timeout)
        videoElement.value.play().then(() => {
          resolve()
        }).catch(reject)
      }
    })

    isScanning.value = true

    // Initialize barcode reader
    codeReader.value = new BrowserMultiFormatReader()

    // Wait for video to stabilize
    await new Promise(resolve => setTimeout(resolve, 500))

    // Start continuous scanning
    scanContinuously()

  } catch (err) {
    console.error('Scanner error:', err)
    if (err.name === 'NotAllowedError') {
      error.value = 'Camera permission denied. Please allow camera access.'
    } else if (err.name === 'NotFoundError') {
      error.value = 'No camera found on this device.'
    } else {
      error.value = err.message || 'Failed to start camera'
    }
    stopScanner()
  }
}

const scanContinuously = async () => {
  if (!isScanning.value || !videoElement.value || !codeReader.value) {
    return
  }

  // Check if video is actually playing
  if (videoElement.value.readyState < 2) {
    // Video not ready yet, wait and retry
    if (isScanning.value) {
      setTimeout(scanContinuously, 200)
    }
    return
  }

  try {
    const result = await codeReader.value.decodeOnceFromVideoDevice(undefined, videoElement.value)
    
    if (result && result.text) {
      handleScan(result.text)
    }
  } catch (err) {
    if (!(err instanceof NotFoundException)) {
      console.error('Scan error:', err)
      // Don't stop scanning on errors, just log them
    }
  }

  // Continue scanning
  if (isScanning.value) {
    setTimeout(scanContinuously, 100)
  }
}

const handleScan = (barcode) => {
  if (!barcode) return

  lastScanned.value = barcode
  emit('scan', barcode)

  // Provide haptic feedback if available
  if (navigator.vibrate) {
    navigator.vibrate(100)
  }

  // Continue scanning after a short delay
  setTimeout(() => {
    lastScanned.value = null
  }, 2000)
}

const stopScanner = () => {
  isScanning.value = false

  if (codeReader.value) {
    codeReader.value.reset()
    codeReader.value = null
  }

  if (stream.value) {
    stream.value.getTracks().forEach(track => track.stop())
    stream.value = null
  }

  if (videoElement.value) {
    videoElement.value.srcObject = null
  }
}

const close = () => {
  stopScanner()
  emit('update:open', false)
}

onBeforeUnmount(() => {
  stopScanner()
})
</script>

<style scoped>
.barcode-scanner-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10000;
  padding: 1rem;
}

.barcode-scanner-modal {
  background: white;
  border-radius: 12px;
  max-width: 600px;
  width: 100%;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.scanner-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
}

.scanner-header h3 {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
}

.close-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 0.5rem;
  color: #6b7280;
  transition: color 0.2s;
}

.close-btn:hover {
  color: #111827;
}

.scanner-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  min-height: 400px;
  position: relative;
}

.scanner-error {
  text-align: center;
  color: #dc2626;
}

.scanner-error svg {
  margin-bottom: 1rem;
}

.scanner-error p {
  margin-bottom: 1.5rem;
  font-size: 1rem;
}

.scanner-loading {
  text-align: center;
}

.spinner {
  width: 48px;
  height: 48px;
  border: 4px solid #e5e7eb;
  border-top-color: #3b82f6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 1rem;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.scanner-video-container {
  width: 100%;
  max-width: 500px;
  position: relative;
}

video {
  width: 100%;
  height: auto;
  border-radius: 8px;
  display: block;
}

.scanner-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.scanner-frame {
  width: 80%;
  height: 60%;
  position: relative;
  border: 2px solid rgba(59, 130, 246, 0.5);
  border-radius: 8px;
}

.corner {
  position: absolute;
  width: 20px;
  height: 20px;
  border: 3px solid #3b82f6;
}

.corner.top-left {
  top: -2px;
  left: -2px;
  border-right: none;
  border-bottom: none;
  border-top-left-radius: 8px;
}

.corner.top-right {
  top: -2px;
  right: -2px;
  border-left: none;
  border-bottom: none;
  border-top-right-radius: 8px;
}

.corner.bottom-left {
  bottom: -2px;
  left: -2px;
  border-right: none;
  border-top: none;
  border-bottom-left-radius: 8px;
}

.corner.bottom-right {
  bottom: -2px;
  right: -2px;
  border-left: none;
  border-top: none;
  border-bottom-right-radius: 8px;
}

.scan-line {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(90deg, transparent, #3b82f6, transparent);
  animation: scan 2s ease-in-out infinite;
}

@keyframes scan {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(calc(100% * 30)); }
}

.scanner-hint {
  text-align: center;
  margin-top: 1rem;
  color: #6b7280;
  font-size: 0.875rem;
}

.last-scanned {
  position: absolute;
  bottom: 1rem;
  left: 50%;
  transform: translateX(-50%);
  background: #10b981;
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  animation: slideUp 0.3s ease-out;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateX(-50%) translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }
}

.scanner-footer {
  display: flex;
  gap: 0.75rem;
  padding: 1.5rem;
  border-top: 1px solid #e5e7eb;
  justify-content: flex-end;
}

.btn-primary,
.btn-secondary {
  padding: 0.625rem 1.25rem;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
  font-size: 0.875rem;
}

.btn-primary {
  background: #3b82f6;
  color: white;
}

.btn-primary:hover {
  background: #2563eb;
}

.btn-secondary {
  background: #f3f4f6;
  color: #374151;
}

.btn-secondary:hover {
  background: #e5e7eb;
}

@media (max-width: 640px) {
  .barcode-scanner-modal {
    max-width: 100%;
    max-height: 100vh;
    border-radius: 0;
  }

  .scanner-body {
    min-height: 300px;
  }
}
</style>
