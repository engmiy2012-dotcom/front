<template>
  <div class="volunteer-screen">
    <div class="volunteer-card">
      <div class="volunteer-header">
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="8" r="5" />
          <path d="M3 21c0-5 4-9 9-9s9 4 9 9" />
        </svg>
        <h1>Welcome, Volunteer!</h1>
        <p>Please enter your name to start your shift</p>
      </div>

      <form @submit.prevent="handleSubmit" class="volunteer-form">
        <div class="form-group">
          <label>Your Name</label>
          <input type="text" v-model="name" placeholder="Enter your full name" required autofocus autocomplete="name" />
        </div>

        <div class="error-message" v-if="error">
          {{ error }}
        </div>

        <button type="submit" class="submit-btn" :disabled="loading || !name.trim()">
          <span v-if="!loading">Start Shift</span>
          <span v-else>Starting...</span>
        </button>

        <button type="button" class="logout-btn" @click="handleLogout">
          Logout
        </button>
      </form>

      <div class="info-box">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="16" x2="12" y2="12" />
          <line x1="12" y1="8" x2="12.01" y2="8" />
        </svg>
        <div>
          <strong>Volunteer Mode</strong>
          <p>You can sell products and process payments. For refunds or price adjustments, please ask the admin.</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '../services/api'

const router = useRouter()

const name = ref('')
const loading = ref(false)
const error = ref('')

const handleSubmit = async () => {
  if (!name.value.trim()) {
    error.value = 'Please enter your name'
    return
  }

  error.value = ''
  loading.value = true

  try {
    // Start a new volunteer session with the name
    const result = await api.startVolunteerSession(name.value.trim())

    if (result.success) {
      // Update the token with the new session
      sessionStorage.setItem('museum-shop-token', result.token)
      sessionStorage.setItem('museum-shop-mode', 'volunteer')
      // Clear any existing cart from previous session
      sessionStorage.removeItem('museum-shop-cart')
      router.push('/shop')
    } else {
      error.value = result.error || 'Failed to start session'
    }
  } catch (err) {
    error.value = 'Connection error. Please try again.'
    console.error('Start session error:', err)
  } finally {
    loading.value = false
  }
}

const handleLogout = async () => {
  await api.logout()
  router.push('/')
}
</script>

<style>
/* All styles moved to global styles.css */
</style>
