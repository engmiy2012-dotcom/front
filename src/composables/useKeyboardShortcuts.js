import { onMounted, onUnmounted } from 'vue'

/**
 * Composable to add keyboard shortcuts for common POS actions.
 * 
 * Shortcuts:
 *   Ctrl+F or /  → Focus search input
 *   Escape       → Close modals / cart / zoom overlay
 *   Ctrl+Enter   → Open cart (quick checkout access)
 *
 * @param {Object} options
 * @param {import('vue').Ref} options.searchInput  - ref to the search input element
 * @param {import('vue').Ref} options.selectedProduct - ref for product modal state
 * @param {import('vue').Ref} options.cartOpen - ref for cart sidebar state
 * @param {import('vue').Ref} options.zoomedImage - ref for zoom overlay state
 * @param {import('vue').Ref} options.cart - ref for cart items array
 */
export function useKeyboardShortcuts({ searchInput, selectedProduct, cartOpen, zoomedImage, cart }) {
  function handleKeydown(e) {
    const tag = document.activeElement?.tagName?.toLowerCase()
    const isInput = tag === 'input' || tag === 'textarea' || tag === 'select'

    // Ctrl+F or / (when not in input) → focus search
    if ((e.ctrlKey && e.key === 'f') || (!isInput && e.key === '/')) {
      e.preventDefault()
      searchInput.value?.focus()
      return
    }

    // Escape → close things in priority order
    if (e.key === 'Escape') {
      if (zoomedImage.value) {
        zoomedImage.value = null
      } else if (selectedProduct.value) {
        selectedProduct.value = null
      } else if (cartOpen.value) {
        cartOpen.value = false
      } else if (isInput) {
        document.activeElement?.blur()
      }
      return
    }

    // Ctrl+Enter → open cart for quick checkout
    if (e.ctrlKey && e.key === 'Enter' && cart.value?.length > 0) {
      e.preventDefault()
      cartOpen.value = true
      return
    }
  }

  onMounted(() => {
    window.addEventListener('keydown', handleKeydown)
  })

  onUnmounted(() => {
    window.removeEventListener('keydown', handleKeydown)
  })
}
