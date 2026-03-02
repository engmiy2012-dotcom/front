<template>
  <svg
    :width="size"
    :height="size"
    :viewBox="viewBox"
    :class="iconClasses"
    fill="none"
    :stroke="color"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <component :is="iconComponent" />
  </svg>
</template>

<script setup>
import { computed, defineAsyncComponent } from 'vue'

const props = defineProps({
  name: {
    type: String,
    required: true
  },
  size: {
    type: [String, Number],
    default: 24
  },
  color: {
    type: String,
    default: 'currentColor'
  },
  viewBox: {
    type: String,
    default: '0 0 24 24'
  }
})

const iconClasses = computed(() => {
  return ['icon', `icon-${props.name}`]
})

// Icon components (inline SVG paths)
const icons = {
  // Shopping
  cart: () => ({
    template: `
      <g>
        <circle cx="9" cy="21" r="1"/>
        <circle cx="20" cy="21" r="1"/>
        <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
      </g>
    `
  }),
  
  // Navigation
  home: () => ({
    template: `
      <g>
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
        <polyline points="9 22 9 12 15 12 15 22"/>
      </g>
    `
  }),
  
  // Actions
  search: () => ({
    template: `
      <g>
        <circle cx="11" cy="11" r="8"/>
        <line x1="21" y1="21" x2="16.65" y2="16.65"/>
      </g>
    `
  }),
  
  close: () => ({
    template: `
      <g>
        <line x1="18" y1="6" x2="6" y2="18"/>
        <line x1="6" y1="6" x2="18" y2="18"/>
      </g>
    `
  }),
  
  check: () => ({
    template: `<polyline points="20 6 9 17 4 12"/>`
  }),
  
  plus: () => ({
    template: `
      <g>
        <line x1="12" y1="5" x2="12" y2="19"/>
        <line x1="5" y1="12" x2="19" y2="12"/>
      </g>
    `
  }),
  
  minus: () => ({
    template: `<line x1="5" y1="12" x2="19" y2="12"/>`
  }),
  
  // Arrows
  'chevron-left': () => ({
    template: `<polyline points="15 18 9 12 15 6"/>`
  }),
  
  'chevron-right': () => ({
    template: `<polyline points="9 18 15 12 9 6"/>`
  }),
  
  'chevron-down': () => ({
    template: `<polyline points="6 9 12 15 18 9"/>`
  }),
  
  'arrow-left': () => ({
    template: `
      <g>
        <line x1="19" y1="12" x2="5" y2="12"/>
        <polyline points="12 19 5 12 12 5"/>
      </g>
    `
  }),
  
  // User
  user: () => ({
    template: `
      <g>
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
        <circle cx="12" cy="7" r="4"/>
      </g>
    `
  }),
  
  logout: () => ({
    template: `
      <g>
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
        <polyline points="16 17 21 12 16 7"/>
        <line x1="21" y1="12" x2="9" y2="12"/>
      </g>
    `
  }),
  
  // Scanner
  scan: () => ({
    template: `
      <g>
        <path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2m0 10v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/>
        <rect x="7" y="7" width="10" height="10" rx="1"/>
      </g>
    `
  }),
  
  // Status
  alert: () => ({
    template: `
      <g>
        <circle cx="12" cy="12" r="10"/>
        <line x1="12" y1="8" x2="12" y2="12"/>
        <line x1="12" y1="16" x2="12.01" y2="16"/>
      </g>
    `
  }),
  
  info: () => ({
    template: `
      <g>
        <circle cx="12" cy="12" r="10"/>
        <line x1="12" y1="16" x2="12" y2="12"/>
        <line x1="12" y1="8" x2="12.01" y2="8"/>
      </g>
    `
  })
}

const iconComponent = computed(() => {
  return icons[props.name] ? icons[props.name]() : icons.alert()
})
</script>

<style scoped>
.icon {
  display: inline-block;
  vertical-align: middle;
  flex-shrink: 0;
}
</style>
