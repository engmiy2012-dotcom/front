/**
 * Device Fingerprinting Utility
 * Generates a unique fingerprint for the device based on browser characteristics
 */

/**
 * Generate a device fingerprint based on browser characteristics
 * @returns {Promise<string>} A hash representing the device fingerprint
 */
export async function generateDeviceFingerprint() {
  const components = [];

  // Screen resolution
  components.push(`screen:${window.screen.width}x${window.screen.height}x${window.screen.colorDepth}`);

  // Timezone
  components.push(`tz:${Intl.DateTimeFormat().resolvedOptions().timeZone}`);
  components.push(`tzOffset:${new Date().getTimezoneOffset()}`);

  // Language
  components.push(`lang:${navigator.language}`);
  components.push(`langs:${navigator.languages?.join(',') || ''}`);

  // Platform
  components.push(`platform:${navigator.platform}`);
  components.push(`userAgent:${navigator.userAgent}`);

  // Hardware concurrency (CPU cores)
  if (navigator.hardwareConcurrency) {
    components.push(`cores:${navigator.hardwareConcurrency}`);
  }

  // Device memory (if available)
  if (navigator.deviceMemory) {
    components.push(`memory:${navigator.deviceMemory}`);
  }

  // Canvas fingerprint
  try {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (ctx) {
      canvas.width = 200;
      canvas.height = 50;
      ctx.textBaseline = 'top';
      ctx.font = '14px Arial';
      ctx.fillStyle = '#f60';
      ctx.fillRect(125, 1, 62, 20);
      ctx.fillStyle = '#069';
      ctx.fillText('Museum Shop', 2, 15);
      ctx.fillStyle = 'rgba(102, 204, 0, 0.7)';
      ctx.fillText('Fingerprint', 4, 17);
      const canvasData = canvas.toDataURL();
      components.push(`canvas:${await hashString(canvasData)}`);
    }
  } catch (e) {
    // Canvas fingerprinting blocked or failed
  }

  // WebGL fingerprint
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    if (gl) {
      const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
      if (debugInfo) {
        const vendor = gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL);
        const renderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
        components.push(`webgl:${vendor}|${renderer}`);
      }
    }
  } catch (e) {
    // WebGL fingerprinting blocked or failed
  }

  // Audio context fingerprint
  try {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const analyser = audioContext.createAnalyser();
    const gainNode = audioContext.createGain();
    const scriptProcessor = audioContext.createScriptProcessor(4096, 1, 1);

    gainNode.gain.value = 0;
    oscillator.connect(analyser);
    analyser.connect(scriptProcessor);
    scriptProcessor.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.start(0);
    const audioFingerprint = analyser.frequencyBinCount;
    components.push(`audio:${audioFingerprint}`);

    oscillator.stop();
    audioContext.close();
  } catch (e) {
    // Audio fingerprinting blocked or failed
  }

  // Plugins (deprecated in modern browsers but still useful)
  if (navigator.plugins && navigator.plugins.length > 0) {
    const plugins = Array.from(navigator.plugins)
      .map(p => p.name)
      .sort()
      .join(',');
    components.push(`plugins:${plugins}`);
  }

  // Touch support
  components.push(`touch:${navigator.maxTouchPoints || 0}`);

  // Combine all components and hash
  const fingerprintString = components.join('|');
  return await hashString(fingerprintString);
}

/**
 * Hash a string using SHA-256
 * @param {string} str - String to hash
 * @returns {Promise<string>} Hex string of the hash
 */
async function hashString(str) {
  const encoder = new TextEncoder();
  const data = encoder.encode(str);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Get or generate device fingerprint (cached in sessionStorage)
 * @returns {Promise<string>} Device fingerprint
 */
export async function getDeviceFingerprint() {
  const cached = sessionStorage.getItem('device_fingerprint');
  if (cached) {
    return cached;
  }

  const fingerprint = await generateDeviceFingerprint();
  sessionStorage.setItem('device_fingerprint', fingerprint);
  return fingerprint;
}

/**
 * Clear cached device fingerprint
 */
export function clearDeviceFingerprint() {
  sessionStorage.removeItem('device_fingerprint');
}
