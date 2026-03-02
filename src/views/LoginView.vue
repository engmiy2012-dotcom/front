<template>
  <div class="login-screen">
    <div class="login-card">
      <div class="login-header">
        <svg class="login-logo" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          stroke-width="2">
          <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
          <line x1="3" y1="6" x2="21" y2="6" />
          <path d="M16 10a4 4 0 01-8 0" />
        </svg>
        <h1>Museum Shop</h1>
        <p>Enter your name to start new session</p>
      </div>

      <div class="login-body">
        <form @submit.prevent="startVolunteer" class="login-form">
          <div class="form-group">
            <label>Your Name</label>
            <input v-model="volunteerName" type="text" placeholder="Enter your full name" required autofocus
              autocomplete="name" />
          </div>

          <div class="form-group" v-if="requiresSecretKey">
            <label>Secret Key</label>
            <input v-model="secretKey" type="password" placeholder="Enter secret key" required
              autocomplete="off" />
          </div>

          <div class="error-message" v-if="error">
            {{ error }}
          </div>

          <button type="submit" class="login-btn volunteer-btn" :disabled="loading || !volunteerName.trim() || (requiresSecretKey && !secretKey.trim())">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <path d="M16 10a4 4 0 01-8 0" />
            </svg>
            <span v-if="loading">Starting...</span>
            <span v-else>Login</span>
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { api } from '../services/api';
import { getDeviceFingerprint } from '../utils/deviceFingerprint';

const router = useRouter();

const volunteerName = ref('');
const secretKey = ref('');
const requiresSecretKey = ref(false);
const loading = ref(false);
const error = ref('');

onMounted(async () => {
  // Check if secret key is required
  try {
    const result = await api.checkSecretKeyRequired();
    requiresSecretKey.value = result.required || false;
  } catch (err) {
    // If check fails, assume not required
    requiresSecretKey.value = false;
  }
});

const startVolunteer = async () => {
  if (!volunteerName.value.trim()) {
    error.value = 'Please enter your name';
    return;
  }

  if (requiresSecretKey.value && !secretKey.value.trim()) {
    error.value = 'Please enter the secret key';
    return;
  }

  error.value = '';
  loading.value = true;

  try {
    const result = await api.startVolunteerSession(
      volunteerName.value.trim(),
      requiresSecretKey.value ? secretKey.value.trim() : null
    );

    if (result.success) {
      sessionStorage.setItem('museum-shop-token', result.token);
      sessionStorage.setItem('museum-shop-mode', 'volunteer');
      if (result.expires_at) sessionStorage.setItem('museum-shop-expires', result.expires_at);
      // Clear any existing cart from previous session
      sessionStorage.removeItem('museum-shop-cart');
      
      // Generate and send device fingerprint in background
      try {
        const fingerprint = await getDeviceFingerprint();
        await api.updateDeviceFingerprint(fingerprint);
      } catch (err) {
        // Fingerprint update is non-critical, just log error
        console.warn('Failed to update device fingerprint:', err);
      }
      
      router.push('/shop');
    } else {
      error.value = result.error || 'Failed to start session';
    }
  } catch (err) {
    error.value = 'Connection error. Please try again.';
  } finally {
    loading.value = false;
  }
};

</script>

<style>
/* All styles moved to global styles.css */
</style>
