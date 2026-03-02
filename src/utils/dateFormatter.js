/**
 * Centralized date formatting utilities for consistent display across the app
 */

/**
 * Format a date/time string to localized format
 * @param {string} dateString - ISO date string or MySQL datetime
 * @param {object} options - Intl.DateTimeFormat options
 * @returns {string} Formatted date string
 */
export function formatDateTime(dateString, options = {}) {
  if (!dateString) return 'Unknown'
  
  const defaultOptions = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }
  
  try {
    // Handle MySQL datetime format (add Z for UTC if not present)
    const date = dateString.includes('T') || dateString.includes('Z') 
      ? new Date(dateString)
      : new Date(dateString + 'Z')
    
    return date.toLocaleString([], { ...defaultOptions, ...options })
  } catch (e) {
    return 'Invalid date'
  }
}

/**
 * Format a date (without time)
 * @param {string} dateString - ISO date string or MySQL datetime
 * @returns {string} Formatted date string
 */
export function formatDate(dateString) {
  if (!dateString) return 'Unknown'
  
  try {
    const date = dateString.includes('T') || dateString.includes('Z')
      ? new Date(dateString)
      : new Date(dateString + 'Z')
    
    return date.toLocaleDateString([], {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  } catch (e) {
    return 'Invalid date'
  }
}

/**
 * Format a time (without date)
 * @param {string} dateString - ISO date string or MySQL datetime
 * @returns {string} Formatted time string
 */
export function formatTime(dateString) {
  if (!dateString) return 'Unknown'
  
  try {
    const date = dateString.includes('T') || dateString.includes('Z')
      ? new Date(dateString)
      : new Date(dateString + 'Z')
    
    return date.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    })
  } catch (e) {
    return 'Invalid time'
  }
}

/**
 * Format a date/time as relative time (e.g., "2 hours ago")
 * @param {string} dateString - ISO date string or MySQL datetime
 * @returns {string} Relative time string
 */
export function formatRelativeTime(dateString) {
  if (!dateString) return 'never'
  
  try {
    const date = dateString.includes('T') || dateString.includes('Z')
      ? new Date(dateString)
      : new Date(dateString + 'Z')
    
    const now = new Date()
    const diffMs = now - date
    const diffMins = Math.floor(diffMs / 60000)
    
    if (diffMins < 1) return 'just now'
    if (diffMins < 60) return `${diffMins}m ago`
    
    const diffHours = Math.floor(diffMins / 60)
    if (diffHours < 24) return `${diffHours}h ago`
    
    const diffDays = Math.floor(diffHours / 24)
    if (diffDays < 7) return `${diffDays}d ago`
    
    const diffWeeks = Math.floor(diffDays / 7)
    if (diffWeeks < 4) return `${diffWeeks}w ago`
    
    const diffMonths = Math.floor(diffDays / 30)
    if (diffMonths < 12) return `${diffMonths}mo ago`
    
    const diffYears = Math.floor(diffDays / 365)
    return `${diffYears}y ago`
  } catch (e) {
    return 'unknown'
  }
}

/**
 * Format a countdown timer (e.g., "5m 23s remaining")
 * @param {string} expiryDateString - ISO date string or MySQL datetime
 * @returns {string} Countdown string
 */
export function formatCountdown(expiryDateString) {
  if (!expiryDateString) return 'Unknown'
  
  try {
    const expiry = expiryDateString.includes('T') || expiryDateString.includes('Z')
      ? new Date(expiryDateString)
      : new Date(expiryDateString + 'Z')
    
    const now = new Date()
    const diffMs = expiry - now
    
    if (diffMs <= 0) return 'Expired'
    
    const diffSecs = Math.floor(diffMs / 1000)
    const diffMins = Math.floor(diffSecs / 60)
    const diffHours = Math.floor(diffMins / 60)
    
    if (diffHours > 0) {
      const mins = diffMins % 60
      return `${diffHours}h ${mins}m`
    }
    
    if (diffMins > 0) {
      const secs = diffSecs % 60
      return `${diffMins}m ${secs}s`
    }
    
    return `${diffSecs}s`
  } catch (e) {
    return 'Invalid'
  }
}
