<template>
  <div class="product-image-wrapper">
    <!-- Main Image -->
    <div class="product-image-main" @click="handleImageClick">
      <img
        :src="currentImage"
        :alt="alt"
        class="product-image"
        loading="lazy"
      />
      
      <!-- Zoom Indicator -->
      <div v-if="zoomable" class="zoom-indicator">
        <Icon name="search" :size="20" />
        <span>Tap to zoom</span>
      </div>
    </div>

    <!-- Thumbnail Gallery -->
    <div v-if="images.length > 1" class="product-image-gallery">
      <button
        v-for="(image, index) in images"
        :key="index"
        :class="['gallery-thumb', { active: currentIndex === index }]"
        @click="currentIndex = index"
      >
        <img :src="image" :alt="`${alt} ${index + 1}`" />
      </button>
    </div>

    <!-- Zoom Modal -->
    <Teleport to="body">
      <Transition name="zoom">
        <div v-if="isZoomed" class="zoom-modal" @click="closeZoom">
          <div class="zoom-container">
            <!-- Close Button -->
            <button class="zoom-close" @click="closeZoom">
              <Icon name="close" :size="32" />
            </button>

            <!-- Zoomed Image -->
            <div
              ref="zoomImageContainer"
              class="zoom-image-container"
              @touchstart="handleTouchStart"
              @touchmove="handleTouchMove"
              @touchend="handleTouchEnd"
            >
              <img
                ref="zoomImage"
                :src="currentImage"
                :alt="alt"
                class="zoom-image"
                :style="zoomImageStyle"
              />
            </div>

            <!-- Navigation -->
            <div v-if="images.length > 1" class="zoom-navigation">
              <button
                class="zoom-nav-btn"
                :disabled="currentIndex === 0"
                @click.stop="previousImage"
              >
                <Icon name="chevron-left" :size="32" />
              </button>
              
              <span class="zoom-counter">
                {{ currentIndex + 1 }} / {{ images.length }}
              </span>
              
              <button
                class="zoom-nav-btn"
                :disabled="currentIndex === images.length - 1"
                @click.stop="nextImage"
              >
                <Icon name="chevron-right" :size="32" />
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import Icon from '../common/Icon.vue'

const props = defineProps({
  images: {
    type: Array,
    required: true
  },
  alt: {
    type: String,
    default: 'Product image'
  },
  zoomable: {
    type: Boolean,
    default: true
  }
})

const currentIndex = ref(0)
const isZoomed = ref(false)
const zoomScale = ref(1)
const zoomTranslate = ref({ x: 0, y: 0 })
const touchStart = ref({ x: 0, y: 0, distance: 0 })

const currentImage = computed(() => props.images[currentIndex.value])

const zoomImageStyle = computed(() => ({
  transform: `scale(${zoomScale.value}) translate(${zoomTranslate.value.x}px, ${zoomTranslate.value.y}px)`
}))

const handleImageClick = () => {
  if (props.zoomable) {
    isZoomed.value = true
    document.body.style.overflow = 'hidden'
  }
}

const closeZoom = () => {
  isZoomed.value = false
  zoomScale.value = 1
  zoomTranslate.value = { x: 0, y: 0 }
  document.body.style.overflow = ''
}

const previousImage = () => {
  if (currentIndex.value > 0) {
    currentIndex.value--
    resetZoom()
  }
}

const nextImage = () => {
  if (currentIndex.value < props.images.length - 1) {
    currentIndex.value++
    resetZoom()
  }
}

const resetZoom = () => {
  zoomScale.value = 1
  zoomTranslate.value = { x: 0, y: 0 }
}

// Touch gestures for pinch-to-zoom
const handleTouchStart = (e) => {
  if (e.touches.length === 2) {
    const touch1 = e.touches[0]
    const touch2 = e.touches[1]
    touchStart.value = {
      x: (touch1.clientX + touch2.clientX) / 2,
      y: (touch1.clientY + touch2.clientY) / 2,
      distance: Math.hypot(
        touch2.clientX - touch1.clientX,
        touch2.clientY - touch1.clientY
      )
    }
  } else if (e.touches.length === 1 && zoomScale.value > 1) {
    touchStart.value = {
      x: e.touches[0].clientX - zoomTranslate.value.x,
      y: e.touches[0].clientY - zoomTranslate.value.y,
      distance: 0
    }
  }
}

const handleTouchMove = (e) => {
  e.preventDefault()
  
  if (e.touches.length === 2) {
    // Pinch to zoom
    const touch1 = e.touches[0]
    const touch2 = e.touches[1]
    const distance = Math.hypot(
      touch2.clientX - touch1.clientX,
      touch2.clientY - touch1.clientY
    )
    
    const scale = (distance / touchStart.value.distance) * zoomScale.value
    zoomScale.value = Math.min(Math.max(scale, 1), 4)
  } else if (e.touches.length === 1 && zoomScale.value > 1) {
    // Pan when zoomed
    zoomTranslate.value = {
      x: e.touches[0].clientX - touchStart.value.x,
      y: e.touches[0].clientY - touchStart.value.y
    }
  }
}

const handleTouchEnd = () => {
  if (zoomScale.value < 1.1) {
    resetZoom()
  }
}
</script>

<style scoped>
.product-image-wrapper {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

/* Main Image */
.product-image-main {
  position: relative;
  width: 100%;
  padding-top: 100%; /* 1:1 aspect ratio */
  background: var(--gray-100);
  border-radius: var(--radius-xl);
  overflow: hidden;
  cursor: pointer;
}

.product-image {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.zoom-indicator {
  position: absolute;
  bottom: var(--space-3);
  right: var(--space-3);
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  background: rgba(0, 0, 0, 0.7);
  color: white;
  border-radius: var(--radius-lg);
  font-size: var(--text-sm);
  opacity: 0;
  transition: opacity var(--transition-base);
}

.product-image-main:hover .zoom-indicator {
  opacity: 1;
}

/* Thumbnail Gallery */
.product-image-gallery {
  display: flex;
  gap: var(--space-2);
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

.product-image-gallery::-webkit-scrollbar {
  display: none;
}

.gallery-thumb {
  flex-shrink: 0;
  width: 80px;
  height: 80px;
  border-radius: var(--radius-md);
  border: 2px solid var(--border-color);
  overflow: hidden;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.gallery-thumb:active {
  transform: scale(0.95);
}

.gallery-thumb.active {
  border-color: var(--primary);
}

.gallery-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* Zoom Modal */
.zoom-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: var(--z-modal);
  background: rgba(0, 0, 0, 0.95);
  display: flex;
  align-items: center;
  justify-content: center;
}

.zoom-container {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.zoom-close {
  position: absolute;
  top: var(--space-4);
  right: var(--space-4);
  z-index: 10;
  width: var(--touch-comfortable);
  height: var(--touch-comfortable);
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.1);
  color: white;
  border-radius: var(--radius-full);
  backdrop-filter: blur(10px);
  transition: all var(--transition-fast);
}

.zoom-close:active {
  background: rgba(255, 255, 255, 0.2);
  transform: scale(0.95);
}

.zoom-image-container {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  touch-action: none;
}

.zoom-image {
  max-width: 90%;
  max-height: 90%;
  object-fit: contain;
  transition: transform 0.2s ease-out;
  transform-origin: center;
}

/* Navigation */
.zoom-navigation {
  position: absolute;
  bottom: var(--space-6);
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-3) var(--space-6);
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: var(--radius-full);
}

.zoom-nav-btn {
  width: var(--touch-min);
  height: var(--touch-min);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  border-radius: var(--radius-full);
  transition: all var(--transition-fast);
}

.zoom-nav-btn:not(:disabled):active {
  background: rgba(255, 255, 255, 0.2);
  transform: scale(0.95);
}

.zoom-nav-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.zoom-counter {
  color: white;
  font-size: var(--text-base);
  font-weight: var(--font-medium);
  min-width: 60px;
  text-align: center;
}

/* Animations */
.zoom-enter-active,
.zoom-leave-active {
  transition: opacity var(--transition-slow);
}

.zoom-enter-from,
.zoom-leave-to {
  opacity: 0;
}
</style>
