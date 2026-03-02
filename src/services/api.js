const BASE_URL = "/api/museum-shop";

async function request(endpoint, options = {}) {
  try {
    const token = sessionStorage.getItem('museum-shop-token');
    const headers = {
      "Content-Type": "application/json",
      ...options.headers,
    };

    if (token) {
      headers['X-Museum-Shop-Token'] = token;
    }

    const { headers: _h, ...restOptions } = options;
    const response = await fetch(endpoint, {
      ...restOptions,
      headers,
    });

    if (response.status === 404) {
      // Check content type — JSON 404 means API error, plain text 404 means device/session expired
      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        window.dispatchEvent(new CustomEvent('museum-shop-session-expired', {
          detail: { message: 'Museum admin session expired. Please ask the admin to log back into the Kirby panel.' }
        }));
        return { success: false, error: 'Museum admin session expired. Please ask the admin to log back into the Kirby panel.', sessionExpired: true };
      }
    }

    const data = await response.json();

    if (data.code === 404 && data.error === 'Not found') {
      window.dispatchEvent(new CustomEvent('museum-shop-session-expired', {
        detail: { message: 'Museum admin session expired. Please ask the admin to log back into the Kirby panel.' }
      }));
      return { success: false, error: 'Museum admin session expired. Please ask the admin to log back into the Kirby panel.', sessionExpired: true };
    }

    return data;
  } catch (error) {
    console.error("API Error:", error);
    return { success: false, error: error.message };
  }
}

export const api = {
  // ============================================
  // GENERIC HELPERS
  // ============================================
  async get(endpoint, params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const url = queryString ? `${endpoint}?${queryString}` : endpoint;
    return request(url);
  },

  async post(endpoint, data = {}) {
    return request(endpoint, {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  // ============================================
  // AUTHENTICATION
  // ============================================
  async checkSecretKeyRequired() {
    return request(`${BASE_URL}/auth/check-secret-key`, {
      method: "GET",
    });
  },

  async startVolunteerSession(name, secretKey = null) {
    const payload = { name };
    if (secretKey) {
      payload.secretKey = secretKey;
    }
    return request(`${BASE_URL}/auth/start`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async validateToken(token) {
    return request(`${BASE_URL}/auth/validate`, {
      method: "POST",
      body: JSON.stringify({ token }),
    });
  },

  async logout() {
    const token = sessionStorage.getItem('museum-shop-token');
    const result = await request(`${BASE_URL}/auth/logout`, {
      method: "POST",
      body: JSON.stringify({ token }),
    });

    sessionStorage.removeItem('museum-shop-token');
    sessionStorage.removeItem('museum-shop-mode');
    sessionStorage.removeItem('museum-shop-cart');
    sessionStorage.removeItem('museum-shop-expires');

    // Dispatch event so router can clear its validation cache
    window.dispatchEvent(new Event('museum-shop-logout'));

    return result;
  },

  // ============================================
  // EXISTING METHODS
  // ============================================
  async getStatus() {
    return request(`${BASE_URL}/status`);
  },

  async endShift() {
    return request(`${BASE_URL}/end-shift`, {
      method: "POST",
    });
  },

  async getProducts() {
    return request(`${BASE_URL}/products`);
  },

  async getProduct(slug) {
    return request(`${BASE_URL}/products/${slug}`);
  },

  // Barcode lookup
  async getProductByBarcode(barcode) {
    return request(`${BASE_URL}/products/barcode/${encodeURIComponent(barcode)}`);
  },

  async checkout(items, isMember = false, adminApprovalToken = null) {
    // Map frontend item fields to backend expectations
    const mappedItems = items.map(item => ({
      ...item,
      color: item.color || null,
      priceOverride: item.adjustedPrice,
      priceOverrideNote: item.priceAdjustNote
    }));

    const data = { items: mappedItems, is_member: isMember };
    if (adminApprovalToken) {
      data.admin_approval_token = adminApprovalToken;
    }
    return request(`${BASE_URL}/checkout`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async createMolliePayment(transactionId) {
    return request(`${BASE_URL}/payments/mollie/create`, {
      method: "POST",
      body: JSON.stringify({ transaction_id: transactionId }),
    });
  },

  async checkPaymentStatus(transactionId) {
    return request(`${BASE_URL}/payments/status/${transactionId}`);
  },

  async confirmPayment(transactionId) {
    return request(`${BASE_URL}/confirm-payment`, {
      method: "POST",
      body: JSON.stringify({ transaction_id: transactionId }),
    });
  },

  async cancelPayment(transactionId) {
    return request(`${BASE_URL}/cancel-payment`, {
      method: "POST",
      body: JSON.stringify({ transaction_id: transactionId }),
    });
  },

  async sendInvoice(transactionId, email) {
    return request(`${BASE_URL}/send-invoice`, {
      method: "POST",
      body: JSON.stringify({ transaction_id: transactionId, email }),
    });
  },

  async getInvoiceDownloadUrl(transactionId) {
    return request(`${BASE_URL}/invoice/url?transaction_id=${transactionId}`);
  },

  getInvoiceDownloadLink(transactionId) {
    return `${BASE_URL}/invoice/download/${transactionId}`;
  },

  async getTransactions(filters = {}) {
    const params = new URLSearchParams(filters);
    return request(`${BASE_URL}/transactions?${params}`);
  },

  async getTransaction(transactionId) {
    return request(`${BASE_URL}/transactions/${transactionId}`);
  },

  async refund(transactionId, items, reason) {
    return request(`${BASE_URL}/refund`, {
      method: "POST",
      body: JSON.stringify({ transaction_id: transactionId, items, reason }),
    });
  },

  async manualRefund(transactionId, items, reason, refundMethod = 'cash') {
    return request(`${BASE_URL}/refund/manual`, {
      method: "POST",
      body: JSON.stringify({ transaction_id: transactionId, items, reason, method: refundMethod }),
    });
  },

  // ============================================
  // APPROVAL REQUESTS
  // ============================================
  async createRequest(type, payload) {
    return request(`${BASE_URL}/requests/create`, {
      method: "POST",
      body: JSON.stringify({ type, payload }),
    });
  },

  async getRequestStatus(requestId) {
    return request(`${BASE_URL}/requests/${requestId}/status`);
  },

  async cancelRequest(requestId) {
    return request(`${BASE_URL}/requests/${requestId}/cancel`, {
      method: "POST",
    });
  },

  async validateApprovalToken(token) {
    return request(`${BASE_URL}/auth/validate-approval`, {
      method: "POST",
      body: JSON.stringify({ approval_token: token }),
    });
  },

  // ============================================
  // DEVICE FINGERPRINT
  // ============================================
  async updateDeviceFingerprint(fingerprint) {
    return request(`${BASE_URL}/auth/update-fingerprint`, {
      method: "POST",
      body: JSON.stringify({ fingerprint }),
    });
  },

};
