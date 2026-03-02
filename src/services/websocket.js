/**
 * WebSocket Client for Museum Shop Real-Time Communication
 * 
 * Provides a wrapper around WebSocket with automatic reconnection,
 * authentication, and message handling.
 */

class WebSocketClient {
  constructor() {
    this.ws = null
    this.url = null
    this.clientType = null
    this.authData = null
    this.isAuthenticated = false
    this.isConnecting = false
    this.reconnectAttempts = 0
    this.maxReconnectAttempts = 10
    this.reconnectDelay = 1000 // Start with 1 second
    this.maxReconnectDelay = 30000 // Max 30 seconds
    this.reconnectTimer = null
    this.pingTimer = null
    this.pongTimeout = null
    this.lastPingSent = null
    this.lastPongReceived = null
    this.messageHandlers = new Map()
    this.connectionPromise = null
    this.connectionResolve = null
    this.connectionReject = null
  }

  /**
   * Connect to WebSocket server
   * @param {string} url - WebSocket URL (e.g., 'ws://localhost:8080')
   * @param {string} clientType - 'admin' or 'volunteer'
   * @param {object} authData - Authentication data
   * @returns {Promise<void>}
   */
  connect(url, clientType, authData) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      return Promise.resolve()
    }

    if (this.isConnecting) {
      return this.connectionPromise
    }

    this.url = url
    this.clientType = clientType
    this.authData = authData
    this.isConnecting = true

    this.connectionPromise = new Promise((resolve, reject) => {
      this.connectionResolve = resolve
      this.connectionReject = reject
    })

    try {
      console.log(`[WebSocket] Connecting to ${url}...`)
      this.ws = new WebSocket(url)

      this.ws.onopen = () => {
        console.log('[WebSocket] Connected')
        this.isConnecting = false
        this.reconnectAttempts = 0
        this.reconnectDelay = 1000
        this.startPingTimer()
      }

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          this.handleMessage(data)
        } catch (err) {
          console.error('[WebSocket] Failed to parse message:', err)
        }
      }

      this.ws.onerror = (error) => {
        console.error('[WebSocket] Error:', error)
      }

      this.ws.onclose = (event) => {
        console.log('[WebSocket] Disconnected:', event.code, event.reason)
        this.isAuthenticated = false
        this.isConnecting = false
        this.stopPingTimer()
        
        // Notify handlers about disconnection
        this.emit('disconnected', { code: event.code, reason: event.reason })

        // Attempt reconnection if not a clean close
        if (event.code !== 1000 && this.reconnectAttempts < this.maxReconnectAttempts) {
          this.scheduleReconnect()
        } else if (this.reconnectAttempts >= this.maxReconnectAttempts) {
          console.error('[WebSocket] Max reconnection attempts reached')
          this.emit('max_reconnect_attempts')
          if (this.connectionReject) {
            this.connectionReject(new Error('Max reconnection attempts reached'))
            this.connectionReject = null
          }
        }
      }

    } catch (err) {
      console.error('[WebSocket] Connection failed:', err)
      this.isConnecting = false
      if (this.connectionReject) {
        this.connectionReject(err)
        this.connectionReject = null
      }
      throw err
    }

    return this.connectionPromise
  }

  /**
   * Handle incoming messages
   */
  handleMessage(data) {
    const type = data.type

    switch (type) {
      case 'connected':
        console.log('[WebSocket] Connection acknowledged, authenticating...')
        this.authenticate()
        break

      case 'auth_success':
        console.log('[WebSocket] Authenticated successfully')
        this.isAuthenticated = true
        if (this.connectionResolve) {
          this.connectionResolve()
          this.connectionResolve = null
        }
        this.emit('authenticated', data)
        break

      case 'error':
        console.error('[WebSocket] Server error:', data.error)
        this.emit('error', data)
        if (!this.isAuthenticated && this.connectionReject) {
          this.connectionReject(new Error(data.error))
          this.connectionReject = null
        }
        break

      case 'pong':
        // Keepalive response - track pong receipt
        this.lastPongReceived = Date.now()
        if (this.pongTimeout) {
          clearTimeout(this.pongTimeout)
          this.pongTimeout = null
        }
        break

      default:
        // Emit to registered handlers
        this.emit(type, data)
    }
  }

  /**
   * Send authentication message
   */
  authenticate() {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      console.error('[WebSocket] Cannot authenticate - not connected')
      return
    }

    const authMessage = {
      type: 'auth',
      client_type: this.clientType,
      ...this.authData
    }

    this.send(authMessage)
  }

  /**
   * Send message to server
   */
  send(data) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      console.error('[WebSocket] Cannot send - not connected')
      return false
    }

    try {
      this.ws.send(JSON.stringify(data))
      return true
    } catch (err) {
      console.error('[WebSocket] Send failed:', err)
      return false
    }
  }

  /**
   * Register message handler
   */
  on(type, handler) {
    if (!this.messageHandlers.has(type)) {
      this.messageHandlers.set(type, [])
    }
    this.messageHandlers.get(type).push(handler)
  }

  /**
   * Unregister message handler
   */
  off(type, handler) {
    if (!this.messageHandlers.has(type)) return
    
    const handlers = this.messageHandlers.get(type)
    const index = handlers.indexOf(handler)
    if (index > -1) {
      handlers.splice(index, 1)
    }
  }

  /**
   * Emit message to handlers
   */
  emit(type, data) {
    if (!this.messageHandlers.has(type)) return

    const handlers = this.messageHandlers.get(type)
    handlers.forEach(handler => {
      try {
        handler(data)
      } catch (err) {
        console.error(`[WebSocket] Handler error for ${type}:`, err)
      }
    })
  }

  /**
   * Schedule reconnection with exponential backoff
   */
  scheduleReconnect() {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer)
    }

    this.reconnectAttempts++
    const delay = Math.min(
      this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1),
      this.maxReconnectDelay
    )

    console.log(`[WebSocket] Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`)
    
    this.reconnectTimer = setTimeout(() => {
      this.connect(this.url, this.clientType, this.authData)
    }, delay)
  }

  /**
   * Start ping timer to keep connection alive
   */
  startPingTimer() {
    this.stopPingTimer()
    this.pingTimer = setInterval(() => {
      if (this.isAuthenticated) {
        this.lastPingSent = Date.now()
        this.send({ type: 'ping' })
        
        // Set timeout to detect dead connection
        this.pongTimeout = setTimeout(() => {
          if (!this.lastPongReceived || this.lastPongReceived < this.lastPingSent) {
            console.warn('[WebSocket] No pong received, connection appears dead')
            // Close the connection to trigger reconnect
            if (this.ws) {
              this.ws.close()
            }
          }
        }, 5000) // Wait 5 seconds for pong
      }
    }, 30000) // Ping every 30 seconds
  }

  /**
   * Stop ping timer
   */
  stopPingTimer() {
    if (this.pingTimer) {
      clearInterval(this.pingTimer)
      this.pingTimer = null
    }
    if (this.pongTimeout) {
      clearTimeout(this.pongTimeout)
      this.pongTimeout = null
    }
  }

  /**
   * Disconnect from server
   */
  disconnect() {
    console.log('[WebSocket] Disconnecting...')
    
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer)
      this.reconnectTimer = null
    }

    this.stopPingTimer()

    if (this.ws) {
      this.ws.close(1000, 'Client disconnect')
      this.ws = null
    }

    this.isAuthenticated = false
    this.isConnecting = false
    this.reconnectAttempts = 0
  }

  /**
   * Check if connected and authenticated
   */
  isReady() {
    return this.ws && 
           this.ws.readyState === WebSocket.OPEN && 
           this.isAuthenticated
  }
}

// Create singleton instance
export const websocket = new WebSocketClient()

// Export class for testing
export { WebSocketClient }
