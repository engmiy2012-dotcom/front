/**
 * Fuzzy Search Composable
 * Implements Levenshtein distance and soundex matching for typo-tolerant search
 * Matches the backend implementation in museumShop.php
 */

/**
 * Calculate Levenshtein distance between two strings
 * @param {string} a - First string
 * @param {string} b - Second string
 * @returns {number} - Edit distance
 */
function levenshtein(a, b) {
  if (a.length === 0) return b.length
  if (b.length === 0) return a.length

  const matrix = []

  // Initialize matrix
  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i]
  }
  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j
  }

  // Fill matrix
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1]
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          matrix[i][j - 1] + 1,     // insertion
          matrix[i - 1][j] + 1      // deletion
        )
      }
    }
  }

  return matrix[b.length][a.length]
}

/**
 * Calculate soundex code for phonetic matching
 * @param {string} str - Input string
 * @returns {string} - Soundex code
 */
function soundex(str) {
  if (!str || str.length === 0) return ''
  
  str = str.toUpperCase()
  const firstLetter = str[0]
  
  // Soundex mapping
  const codes = {
    B: 1, F: 1, P: 1, V: 1,
    C: 2, G: 2, J: 2, K: 2, Q: 2, S: 2, X: 2, Z: 2,
    D: 3, T: 3,
    L: 4,
    M: 5, N: 5,
    R: 6
  }
  
  let soundexCode = firstLetter
  let prevCode = codes[firstLetter] || 0
  
  for (let i = 1; i < str.length && soundexCode.length < 4; i++) {
    const code = codes[str[i]] || 0
    if (code !== 0 && code !== prevCode) {
      soundexCode += code
      prevCode = code
    } else if (code === 0) {
      prevCode = 0
    }
  }
  
  // Pad with zeros
  while (soundexCode.length < 4) {
    soundexCode += '0'
  }
  
  return soundexCode
}

/**
 * Check if a search term fuzzy-matches against text
 * Supports exact substring match, Levenshtein distance, and soundex
 * @param {string} search - Search term
 * @param {string} text - Text to search in
 * @returns {boolean} - True if matches
 */
export function fuzzyMatch(search, text) {
  if (!search || !text) return false
  
  search = search.toLowerCase().trim()
  text = text.toLowerCase().trim()
  
  if (search.length === 0 || text.length === 0) return false
  
  // Exact substring match
  if (text.includes(search)) {
    return true
  }
  
  // Word-level fuzzy matching
  const searchWords = search.split(/\s+/)
  const textWords = text.split(/[\s,]+/)
  
  for (const searchWord of searchWords) {
    if (searchWord.length < 2) continue
    
    let matched = false
    
    for (const textWord of textWords) {
      if (!textWord) continue
      
      // Exact word substring
      if (textWord.includes(searchWord)) {
        matched = true
        break
      }
      
      // Levenshtein: allow 1 typo for short words, 2 for longer
      const maxDistance = searchWord.length <= 4 ? 1 : 2
      if (levenshtein(searchWord, textWord) <= maxDistance) {
        matched = true
        break
      }
      
      // Soundex match for phonetic similarity
      if (searchWord.length >= 3 && soundex(searchWord) === soundex(textWord)) {
        matched = true
        break
      }
    }
    
    if (!matched) {
      return false
    }
  }
  
  return searchWords.length > 0
}

/**
 * Search products with fuzzy matching
 * @param {Array} products - Array of product objects
 * @param {string} searchTerm - Search term
 * @returns {Array} - Filtered products
 */
export function fuzzySearchProducts(products, searchTerm) {
  if (!searchTerm || searchTerm.trim().length === 0) {
    return products
  }
  
  const term = searchTerm.trim()
  
  return products.filter(product => {
    // Check title
    if (fuzzyMatch(term, product.title || '')) {
      return true
    }
    
    // Check subtitle
    if (product.subtitle && fuzzyMatch(term, product.subtitle)) {
      return true
    }
    
    // Check barcode (exact match only for barcodes)
    if (product.barcode && product.barcode.toLowerCase().includes(term.toLowerCase())) {
      return true
    }
    
    // Check tags
    if (product.tags && Array.isArray(product.tags)) {
      for (const tag of product.tags) {
        if (fuzzyMatch(term, tag)) {
          return true
        }
      }
    }
    
    return false
  })
}

/**
 * Composable for fuzzy search functionality
 */
export function useFuzzySearch() {
  return {
    fuzzyMatch,
    fuzzySearchProducts,
    levenshtein,
    soundex
  }
}
