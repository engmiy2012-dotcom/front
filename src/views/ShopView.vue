<template>
  <div class="shop-view">
    <!-- Top Bar -->
    <div class="shop-header">
      <div class="header-left">
        <!-- <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
          <line x1="3" y1="6" x2="21" y2="6" />
          <path d="M16 10a4 4 0 01-8 0" />
        </svg> -->
        <img src="../../../../../../assets/logo_white.png" alt="Museum" style="height: 3rem;"/>
        <div>
          <!-- <h1>Museum Shop</h1> -->
          <div class="user-info">
            <!-- <p v-if="volunteerName">{{ volunteerName }}</p> -->

          </div>
        </div>
      </div>
      <div class="header-right">
        <button v-if="userMode === 'volunteer'" class="header-btn sales-btn" @click="router.push('/transactions')">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M3 3v18h18"/>
            <path d="M18 17V9M13 17v-6M8 17v-3"/>
          </svg>
          Sales
        </button>
        <button class="header-btn logout-btn" @click="handleLogout">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
            <polyline points="16 17 21 12 16 7"/>
            <line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
          Logout
        </button>
        <button class="header-btn cart-btn" @click="cartOpen = true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="9" cy="21" r="1"/>
            <circle cx="20" cy="21" r="1"/>
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
          </svg>
          Cart
          <span v-if="cartCount" class="cart-badge">{{ cartCount }}</span>
        </button>
      </div>
    </div>

    <!-- Search & Filters -->
    <div class="shop-toolbar">
      <div class="search-bar" ref="searchBarContainer">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input 
          ref="searchInput" 
          v-model="search" 
          placeholder="Search products (typo-tolerant)..." 
          class="search-input"
          @keyup.enter="handleBarcodeSearch"
          @focus="showAutocomplete = true"
          @blur="handleSearchBlur"
          @keydown.down.prevent="navigateAutocomplete(1)"
          @keydown.up.prevent="navigateAutocomplete(-1)"
          @keydown.escape="showAutocomplete = false"
        />
        <button v-if="search" class="clear-search-btn" @click="clearSearch" title="Clear search">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
        <button class="scan-btn" @click="openCameraScanner" :class="{ active: isSearchFocused }">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M3 7V5a2 2 0 012-2h2M17 3h2a2 2 0 012 2v2m0 10v2a2 2 0 01-2 2h-2M7 21H5a2 2 0 01-2-2v-2" />
            <rect x="7" y="7" width="10" height="10" rx="1" />
          </svg>
          Scan
        </button>
        
        <!-- Autocomplete Dropdown -->
        <div v-if="showAutocomplete && search && autocompleteResults.length > 0" class="autocomplete-dropdown">
          <div 
            v-for="(product, index) in autocompleteResults" 
            :key="product.slug"
            class="autocomplete-item"
            :class="{ active: index === autocompleteIndex }"
            @mousedown.prevent="selectAutocompleteProduct(product)"
            @mouseenter="autocompleteIndex = index"
          >
            <img :src="product.thumbnailThumb || product.thumbnail" :alt="product.title" class="autocomplete-thumb" />
            <div class="autocomplete-info">
              <div class="autocomplete-title">{{ product.title }}</div>
              <div class="autocomplete-meta">
                <span class="autocomplete-price">€{{ fmt(product.price) }}</span>
                <span class="autocomplete-stock" :class="{ 'out-of-stock': !product.inStock }">
                  {{ product.inStock ? `${product.stock} in stock` : 'Out of stock' }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Filters Toggle -->
      <div class="toolbar-actions">
        <!-- Grid Layout Toggle -->
        <div class="grid-toggle">
          <button 
            v-for="cols in [2, 3, 4, 5, 6]" 
            :key="cols"
            class="grid-toggle-btn"
            :class="{ active: gridColumns === cols }"
            @click="gridColumns = cols"
            :title="`${cols} columns`"
          >
            {{ cols }}
          </button>
        </div>

        <button class="filters-toggle" @click="showFilters = !showFilters">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="4" y1="21" x2="4" y2="14" />
            <line x1="4" y1="10" x2="4" y2="3" />
            <line x1="12" y1="21" x2="12" y2="12" />
            <line x1="12" y1="8" x2="12" y2="3" />
            <line x1="20" y1="21" x2="20" y2="16" />
            <line x1="20" y1="12" x2="20" y2="3" />
            <line x1="1" y1="14" x2="7" y2="14" />
            <line x1="9" y1="8" x2="15" y2="8" />
            <line x1="17" y1="16" x2="23" y2="16" />
          </svg>
          Filters
          <span v-if="activeFiltersCount > 0" class="filter-count">{{ activeFiltersCount }}</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
            class="chevron" :class="{ open: showFilters }">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>
      </div>
    </div>

    <!-- Filters Panel -->
    <div v-if="showFilters" class="filters-panel">
      <div class="filters-grid">
        <!-- Category Filter -->
        <div class="filter-group">
          <label>Category</label>
          <select v-model="filters.category">
            <option value="">All Categories</option>
            <option value="__favorites__">⭐ Frequently Sold</option>
            <option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</option>
          </select>
        </div>

        <!-- Stock Status Filter -->
        <div class="filter-group">
          <label>Stock Status</label>
          <select v-model="filters.stockStatus">
            <option value="">All Products</option>
            <option value="in-stock">In Stock</option>
            <option value="low-stock">Low Stock</option>
            <option value="out-of-stock">Out of Stock</option>
          </select>
        </div>

        <!-- Membership Discount Filter -->
        <div class="filter-group">
          <label>Membership Discount</label>
          <select v-model="filters.membershipDiscount">
            <option value="">All Products</option>
            <option value="yes">Has Discount</option>
            <option value="no">No Discount</option>
          </select>
        </div>

        <!-- Price Range Filter -->
        <div class="filter-group">
          <label>Price Range</label>
          <div class="price-range">
            <input type="number" v-model.number="filters.priceMin" placeholder="Min" min="0" step="0.01" />
            <span>-</span>
            <input type="number" v-model.number="filters.priceMax" placeholder="Max" min="0" step="0.01" />
          </div>
        </div>

        <!-- Sort By -->
        <div class="filter-group">
          <label>Sort By</label>
          <select v-model="filters.sortBy">
            <option value="name-asc">Name (A-Z)</option>
            <option value="name-desc">Name (Z-A)</option>
            <option value="price-asc">Price (Low to High)</option>
            <option value="price-desc">Price (High to Low)</option>
            <option value="stock-desc">Stock (High to Low)</option>
          </select>
        </div>

        <!-- Clear Filters Button -->
        <div class="filter-group filter-actions">
          <button class="clear-filters-btn" @click="clearFilters" v-if="activeFiltersCount > 0">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
            Clear Filters
          </button>
        </div>
      </div>

      <!-- Active Filters Tags -->
      <div v-if="activeFiltersCount > 0" class="active-filters">
        <span class="filter-tag" v-if="filters.category">
          Category: {{ filters.category }}
          <button @click="filters.category = ''">&times;</button>
        </span>
        <span class="filter-tag" v-if="filters.stockStatus">
          Stock: {{ filters.stockStatus }}
          <button @click="filters.stockStatus = ''">&times;</button>
        </span>
        <span class="filter-tag" v-if="filters.membershipDiscount">
          Membership: {{ filters.membershipDiscount === 'yes' ? 'Has Discount' : 'No Discount' }}
          <button @click="filters.membershipDiscount = ''">&times;</button>
        </span>
        <span class="filter-tag" v-if="filters.priceMin || filters.priceMax">
          Price: €{{ filters.priceMin || 0 }} - €{{ filters.priceMax || '∞' }}
          <button @click="filters.priceMin = null; filters.priceMax = null">&times;</button>
        </span>
      </div>
    </div>

    <!-- Products Grid -->
    <div class="shop-content">
      <div v-if="productsLoading" class="products-grid" :style="{ gridTemplateColumns: `repeat(${gridColumns}, 1fr)` }">
        <!-- Skeleton Cards -->
        <div v-for="n in 12" :key="n" class="skeleton-card">
          <div class="skeleton-image"></div>
          <div class="skeleton-content">
            <div class="skeleton-title"></div>
            <div class="skeleton-subtitle"></div>
            <div class="skeleton-price"></div>
          </div>
        </div>
      </div>

      <div v-else-if="filteredProducts.length === 0" class="empty">
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <p>No products found</p>
      </div>

      <div v-else class="products-grid" :style="{ gridTemplateColumns: `repeat(${gridColumns}, 1fr)` }">
        <div v-for="product in filteredProducts" :key="product.slug" class="product-card" @click="openProduct(product)">
          <div class="product-image">
            <img :src="product.thumbnailThumb || product.thumbnail" :alt="product.title" />
            <div v-if="!product.inStock" class="out-badge">Out of Stock</div>
            <div v-else-if="product.lowStock" class="low-badge">Low Stock</div>
            <div v-if="product.membershipEligible" class="member-badge">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                <path
                  d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
              Member
            </div>
          </div>
          <div class="product-info">
            <h3>{{ product.title }}</h3>
            <p v-if="product.subtitle" class="subtitle">{{ product.subtitle }}</p>
            <div class="product-price">
              <span class="price">&euro;{{ fmt(product.finalPrice) }}</span>
              <span v-if="product.hasDiscount" class="original">&euro;{{ fmt(product.price) }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Product Modal (Simple) -->
    <div v-if="selectedProduct" class="modal-overlay" @click="selectedProduct = null">
      <div class="product-modal" @click.stop>
        <button class="modal-close" @click="selectedProduct = null">&times;</button>

        <div class="modal-content">
          <!-- Main Image with Zoom - Sliding Gallery -->
          <div 
            class="modal-image-container"
            @touchstart="handleTouchStart"
            @touchend="handleTouchEnd"
          >
            <div class="modal-slides-wrapper">
              <div 
                class="modal-slides" 
                :style="{ transform: `translateX(-${currentModalImageIndex * 100}%)` }"
              >
                <div 
                  v-for="(img, idx) in modalImages" 
                  :key="idx"
                  class="modal-slide"
                >
                  <img 
                    :src="img.url || img.thumb || img" 
                    :alt="`${selectedProduct.title} - Image ${idx + 1}`" 
                    @click="openZoom(img.url || img.thumb || img)"
                    class="modal-main-image"
                  />
                </div>
              </div>
            </div>
            
            <!-- Image Navigation Arrows (if multiple images) -->
            <button 
              v-if="modalImages.length > 1" 
              class="modal-nav-btn prev" 
              @click.stop="changeModalImage(-1)"
              aria-label="Previous image"
            >
              &#8249;
            </button>
            <button 
              v-if="modalImages.length > 1" 
              class="modal-nav-btn next" 
              @click.stop="changeModalImage(1)"
              aria-label="Next image"
            >
              &#8250;
            </button>
            
            <!-- Image Counter -->
            <div v-if="modalImages.length > 1" class="modal-image-counter">
              {{ currentModalImageIndex + 1 }} / {{ modalImages.length }}
            </div>
          </div>

          <!-- Thumbnail Gallery -->
          <div v-if="modalImages.length > 1" class="modal-thumbnails">
            <button
              v-for="(img, idx) in modalImages"
              :key="idx"
              class="modal-thumb"
              :class="{ active: currentModalImageIndex === idx }"
              @click.stop="currentModalImageIndex = idx; scrollThumbnailIntoView()"
            >
              <img :src="img.thumb || img.url || img" :alt="`Thumbnail ${idx + 1}`" />
            </button>
          </div>

          <div class="modal-info">
            <h2>{{ selectedProduct.title }}</h2>
            <p v-if="selectedProduct.subtitle">{{ selectedProduct.subtitle }}</p>

            <div class="modal-price-section">
              <div class="modal-price-row">
                <div class="modal-price"
                  :class="{ adjusted: modalAdjustedPrice !== null && modalAdjustedPrice !== selectedProduct.finalPrice }">
                  &euro;{{ fmt(modalAdjustedPrice !== null ? modalAdjustedPrice : selectedProduct.finalPrice) }}
                </div>
                <button class="price-edit-icon" @click="handleModalPriceAdjust" title="Adjust price">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
                    <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
                  </svg>
                </button>
              </div>
              <div v-if="modalAdjustedPrice !== null && modalAdjustedPrice !== selectedProduct.finalPrice"
                class="modal-original-price">
                Original: &euro;{{ fmt(selectedProduct.finalPrice) }}
              </div>
            </div>

            <!-- Product Description -->
            <div v-if="selectedProduct.description" class="modal-description">
              <div class="modal-description-content" v-html="selectedProduct.description"></div>
            </div>

            <!-- Additional Product Info -->
            <div class="modal-meta">
              <div v-if="selectedProduct.category" class="modal-meta-item">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M20 7h-9M14 17H5M17 12H3"/>
                </svg>
                <span>{{ selectedProduct.category }}</span>
              </div>
              <div v-if="selectedProduct.barcode" class="modal-meta-item">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="3" y="4" width="18" height="16" rx="2"/>
                  <line x1="7" y1="8" x2="7" y2="16"/>
                  <line x1="11" y1="8" x2="11" y2="16"/>
                  <line x1="15" y1="8" x2="15" y2="16"/>
                  <line x1="17" y1="8" x2="17" y2="16"/>
                </svg>
                <span>{{ selectedProduct.barcode }}</span>
              </div>
              <div v-if="selectedProduct.membershipEligible" class="modal-meta-item member-eligible">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
                <span>Member discount available</span>
              </div>
            </div>

            <!-- Color Selection -->
            <div v-if="selectedProduct.hasColors && selectedProduct.colorVariants && selectedProduct.colorVariants.length > 0" class="color-selector">
              <label>Select Color:</label>
              <div class="color-buttons">
                <button v-for="cv in selectedProduct.colorVariants" :key="cv.colorName" class="color-btn" :class="{
                  active: selectedColor === cv.colorName,
                  disabled: cv.colorStock <= 0
                }" :disabled="cv.colorStock <= 0" @click="selectedColor = cv.colorName; selectedSize = null">
                  <span class="color-dot" :style="{ background: cv.colorHex || '#ccc' }"></span>
                  {{ cv.colorName }}
                  <small v-if="cv.colorPrice && cv.colorPrice > 0">&euro;{{ fmt(cv.colorPrice) }}</small>
                  <small v-if="cv.colorStock <= 0">(Out)</small>
                </button>
              </div>
            </div>

            <!-- Size Selection (uses color-filtered sizes when both active) -->
            <div v-if="selectedProduct.hasSizes" class="size-selector">
              <label>Select Size:</label>
              <div class="size-buttons">
                <button v-for="size in availableSizesForColor" :key="size.size" class="size-btn" :class="{
                  active: selectedSize === size.size,
                  disabled: size.stock <= 0
                }" :disabled="size.stock <= 0" @click="selectedSize = size.size">
                  {{ size.size }}
                  <small v-if="size.price && size.price > 0">&euro;{{ fmt(size.price) }}</small>
                  <small v-if="size.stock <= 0">(Out)</small>
                </button>
              </div>
            </div>

            <!-- Variant price display -->
            <div v-if="selectedProductPrice" class="variant-price-display">
              <span class="variant-price-label">Variant price:</span>
              <span class="variant-price-value">&euro;{{ fmt(selectedProductPrice) }}</span>
              <small class="variant-price-base">Base: &euro;{{ fmt(selectedProduct.finalPrice) }}</small>
            </div>

            <!-- Quantity -->
            <div class="quantity-selector">
              <label>Quantity:</label>
              <div class="qty-controls">
                <button @click="quantity = Math.max(1, quantity - 1)">-</button>
                <input type="number" v-model.number="quantity" min="1" :max="selectedProductStock" />
                <button @click="quantity = Math.min(quantity + 1, selectedProductStock)" :disabled="quantity >= selectedProductStock">+</button>
              </div>
            </div>

            <button class="add-to-cart-btn" :disabled="addToCartDisabled"
              @click="handleAddToCart">
              {{ addToCartLabel }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Zoom Overlay -->
    <div v-if="zoomedImage" class="zoom-overlay" @click="zoomedImage = null">
      <button class="zoom-close" @click="zoomedImage = null">&times;</button>
      <img :src="zoomedImage" alt="Zoomed image" @click.stop />
    </div>

    <!-- Cart Sidebar -->
    <div v-if="cartOpen" class="cart-overlay" @click="cartOpen = false">
      <div class="cart-sidebar" @click.stop>
        <div class="cart-header">
          <h2>Cart ({{ cart.length }})</h2>
          <button @click="cartOpen = false">&times;</button>
        </div>

        <div class="cart-body">
          <div v-if="cart.length === 0" class="cart-empty">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <path d="M16 10a4 4 0 01-8 0" />
            </svg>
            <p>Your cart is empty</p>
            <small>Scan or search products to add them</small>
          </div>

          <div v-else>
            <!-- Membership Discount Toggle -->
            <div class="membership-toggle">
              <label class="toggle-switch">
                <input type="checkbox" v-model="memberToggleState" @change="handleMemberToggle" />
                <span class="toggle-slider"></span>
              </label>
              <div class="toggle-info">
                <span class="toggle-label">Apply Membership Discount</span>
                <small>10% off eligible products</small>
              </div>
            </div>

            <!-- Cart Items -->
            <div v-for="(item, idx) in cart" :key="idx" class="cart-item">
              <img :src="item.image" :alt="item.title" />
              <div class="item-info">
                <h4>{{ item.title }}</h4>
                <p v-if="item.color" class="item-size">Color: {{ item.color }}</p>
                <p v-if="item.size" class="item-size">Size: {{ item.size }}</p>

                <!-- Price with adjustment -->
                <div class="item-price-section">
                  <div class="price-display-row">
                    <!-- Show discounted price when membership is applied -->
                    <div class="price-display"
                      :class="{ adjusted: (item.adjustedPrice && item.adjustedPrice !== item.price) || (isMember && item.hasMembershipDiscount && !item.hasDiscount) }">
                      <template v-if="isMember && item.hasMembershipDiscount && !item.hasDiscount">
                        &euro;{{ fmt((item.adjustedPrice != null ? item.adjustedPrice : item.price) * 0.90) }}
                      </template>
                      <template v-else>
                        &euro;{{ fmt(item.adjustedPrice != null ? item.adjustedPrice : item.price) }}
                      </template>
                    </div>
                    <button class="price-edit-icon" @click="handleAdjustPrice(idx)" title="Adjust price">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                        stroke-width="2">
                        <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
                        <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
                      </svg>
                    </button>
                  </div>
                  
                  <!-- Show original price when manually adjusted -->
                  <div v-if="item.adjustedPrice && item.adjustedPrice !== item.price && !(isMember && item.hasMembershipDiscount && !item.hasDiscount)" class="price-adjusted">
                    <small>Was: &euro;{{ fmt(item.originalPrice || item.price) }}</small>
                  </div>
                  
                  <!-- Show original price when membership discount is applied -->
                  <div v-if="isMember && item.hasMembershipDiscount && !item.hasDiscount" class="price-adjusted">
                    <small>Was: &euro;{{ fmt(item.adjustedPrice != null ? item.adjustedPrice : item.price) }}</small>
                  </div>

                  <!-- Show membership eligible badge (always visible if eligible) -->
                  <div v-if="item.hasMembershipDiscount" class="membership-eligible-badge">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                      <path
                        d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                    </svg>
                    Member Eligible
                  </div>

                  <!-- Show discount applied badge (only when toggle is on) -->
                  <div v-if="item.hasMembershipDiscount && isMember" class="membership-discount-badge">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    -10% Applied
                  </div>
                </div>

                <!-- Quantity -->
                <div class="item-qty">
                  <button @click="updateQty(idx, -1)" :disabled="item.quantity <= 1">-</button>
                  <span>{{ item.quantity }}</span>
                  <button @click="updateQty(idx, 1)">+</button>
                </div>

                <!-- Item Total -->
                <div class="item-total">
                  <template v-if="isMember && item.hasMembershipDiscount && !item.hasDiscount">
                    Total: &euro;{{ fmt((item.adjustedPrice != null ? item.adjustedPrice : item.price) * 0.90 * item.quantity) }}
                  </template>
                  <template v-else>
                    Total: &euro;{{ fmt((item.adjustedPrice != null ? item.adjustedPrice : item.price) * item.quantity) }}
                  </template>
                </div>
              </div>
              <button class="remove-btn" @click="removeItem(idx)" title="Remove">&times;</button>
            </div>
          </div>
        </div>

        <div class="cart-footer">
          <!-- Summary -->
          <div class="cart-summary">
            <div class="summary-row">
              <span>Subtotal:</span>
              <span>&euro;{{ fmt(cartSubtotal) }}</span>
            </div>
            <div v-if="membershipDiscountAmount > 0" class="summary-row discount">
              <span>Membership Discount:</span>
              <span>-&euro;{{ fmt(membershipDiscountAmount) }}</span>
            </div>
            <div class="summary-row total">
              <strong>Total:</strong>
              <strong>&euro;{{ fmt(cartTotal) }}</strong>
            </div>
          </div>

          <button class="bulk-adjust-btn" :disabled="cart.length === 0" @click="openBulkAdjust">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
              <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
            </svg>
            Adjust Multiple Prices
          </button>

          <button class="checkout-btn" :disabled="cart.length === 0" @click="goToCheckout">
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>

    <!-- Price Adjust Modal -->
    <div v-if="priceAdjustOpen" class="modal-overlay" @click="priceAdjustOpen = false">
      <div class="price-adjust-modal" @click.stop>
        <div class="modal-header">
          <h3>Adjust Price</h3>
          <button class="modal-close" @click="priceAdjustOpen = false">&times;</button>
        </div>

        <div class="modal-body">
          <div v-if="selectedItem" class="product-info">
            <div class="product-name">{{ selectedItem.title }}</div>
            <div class="product-original">Original Price: €{{ fmt(selectedItem.originalPrice ||
              selectedItem.price) }}</div>
          </div>

          <div class="form-group">
            <label for="new-price">New Price (€)</label>
            <input id="new-price" type="number" step="0.01" min="0" v-model.number="newPrice"
              placeholder="Enter new price" @keyup.enter="applyPriceAdjust">
          </div>

          <div class="price-preview" v-if="newPrice !== null && newPrice >= 0">
            <div class="preview-label">New Price:</div>
            <div class="preview-value">€{{ fmt(newPrice) }}</div>
          </div>

          <div class="form-group">
            <label for="price-note">Reason for adjustment *</label>
            <textarea id="price-note" v-model="priceAdjustNote" rows="2" placeholder="Why is this price being adjusted?"
              required></textarea>
          </div>
        </div>

        <div class="modal-footer">
          <button class="btn-secondary" @click="priceAdjustOpen = false">
            Cancel
          </button>
          <button class="btn-primary" @click="applyPriceAdjust"
            :disabled="newPrice === null || newPrice < 0 || !priceAdjustNote.trim()">
            Apply Price
          </button>
        </div>
      </div>
    </div>

    <!-- Request Modal (replaces Admin Auth Modal) -->
    <RequestModal
      v-model:open="requestModalOpen"
      :title="requestModalTitle"
      :description="requestModalDescription"
      :requestType="requestType"
      :payload="requestPayload"
      @approved="handleRequestApproved"
      @cancel="handleRequestCancel"
    />

    <!-- Bulk Price Adjust Modal -->
    <div v-if="bulkAdjustOpen" class="modal-overlay" @click="bulkAdjustOpen = false">
      <div class="bulk-adjust-modal" @click.stop>
        <div class="modal-header">
          <h3>Adjust Multiple Prices</h3>
          <button class="modal-close" @click="bulkAdjustOpen = false">&times;</button>
        </div>

        <div class="modal-body">
          <p class="bulk-description">Adjust prices for multiple products at once. Changes require admin approval.</p>

          <div class="bulk-items-list">
            <div v-for="(item, idx) in cart" :key="idx" class="bulk-item">
              <img :src="item.image" :alt="item.title" class="bulk-item-image" />

              <div class="bulk-item-info">
                <h4>{{ item.title }}</h4>
                <p v-if="item.size" class="bulk-item-size">Size: {{ item.size }}</p>
                <p class="bulk-item-original">Original: €{{ fmt(item.originalPrice || item.price) }}</p>
              </div>

              <div class="bulk-item-actions">
                <div class="bulk-price-input-wrapper">
                  <span class="currency">€</span>
                  <input type="number" step="0.01" min="0"
                    :value="bulkPrices[idx] !== undefined ? bulkPrices[idx] : (item.adjustedPrice != null ? item.adjustedPrice : item.price)"
                    @input="e => bulkPrices[idx] = parseFloat(e.target.value)" class="bulk-price-input"
                    placeholder="0.00" />
                </div>

                <button class="reset-price-btn" @click="resetBulkPrice(idx)" title="Reset to original price"
                  :disabled="!item.adjustedPrice && bulkPrices[idx] === undefined">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M3 12a9 9 0 019-9 9.75 9.75 0 016.74 2.74L21 8" />
                    <path d="M21 3v5h-5" />
                    <path d="M21 12a9 9 0 01-9 9 9.75 9.75 0 01-6.74-2.74L3 16" />
                    <path d="M3 21v-5h5" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="modal-footer">
          <button class="btn-secondary" @click="bulkAdjustOpen = false">
            Cancel
          </button>
          <button class="btn-primary" @click="applyBulkAdjust">
            Apply Changes
          </button>
        </div>
      </div>
    </div>

    <!-- Barcode Scanner Modal -->
    <BarcodeScanner v-model:open="cameraScannerOpen" @scan="handleCameraScan" />

    <!-- Logout Confirmation Modal -->
    <div v-if="showLogoutModal" class="modal-overlay" @click="showLogoutModal = false">
      <div class="logout-modal" @click.stop>
        <div class="logout-modal-header">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          <h2>End Session?</h2>
          <p v-if="volunteerName">{{ volunteerName }}, are you sure you want to logout?</p>
          <p v-else>Are you sure you want to logout?</p>
        </div>

        <div class="logout-modal-body">
          <div class="logout-warning">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <span>Your cart will be cleared</span>
          </div>
        </div>

        <div class="logout-modal-footer">
          <button class="cancel-btn" @click="showLogoutModal = false">
            Cancel
          </button>
          <button class="confirm-logout-btn" @click="confirmLogout">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            Yes, Logout
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useShopState } from '../composables/useShopState'
import { api } from '../services/api'
import { websocket } from '../services/websocket'
import { fuzzySearchProducts } from '../composables/useFuzzySearch'
import { getFavoriteProducts } from '../composables/useFavorites'
import { useKeyboardShortcuts } from '../composables/useKeyboardShortcuts'
import { useToast } from '../composables/useToast'
import RequestModal from '../components/RequestModal.vue'
import BarcodeScanner from '../components/BarcodeScanner.vue'

const toast = useToast()

const fmt = (n) => {
  if (n === null || n === undefined || isNaN(n)) return '0.00'
  return parseFloat(n).toFixed(2)
}

const router = useRouter()
const {
  products,
  productsLoading,
  cart,
  cartOpen,
  cartCount,
  isMember,
  userMode,
  volunteerName,
  capabilities,
  loadProducts,
  addToCart,
  updateQty,
  removeItem,
  clearCart,
  initializeUser,
  setAdminApprovalToken,
  saveCart,
  saveMembershipState
} = useShopState()

const search = ref('')
const selectedProduct = ref(null)
const selectedSize = ref(null)
const selectedColor = ref(null)
const quantity = ref(1)
const modalAdjustedPrice = ref(null)
const searchInput = ref(null)
const searchBarContainer = ref(null)
const isSearchFocused = ref(false)
const showAutocomplete = ref(false)
const autocompleteIndex = ref(0)
const autocompleteResults = computed(() => {
  if (!search.value || search.value.length < 2) {
    return []
  }
  return fuzzySearchProducts(products.value, search.value).slice(0, 8)
})
const showLogoutModal = ref(false)
const showFilters = ref(false)
const priceAdjustOpen = ref(false)
const requestModalOpen = ref(false)
const selectedItemIndex = ref(null)
const selectedItem = ref(null)
const newPrice = ref(null)
const pendingAction = ref(null)
const requestModalTitle = ref('Requesting Approval')
const requestModalDescription = ref('Waiting for admin to approve your request.')
const requestType = ref('price_adjustment')
const requestPayload = ref({})
const memberToggleState = ref(false)
const bulkAdjustOpen = ref(false)
const bulkPrices = ref({})
const priceAdjustNote = ref('')
const currentModalImageIndex = ref(0)
const zoomedImage = ref(null)
const touchStartX = ref(0)
const touchEndX = ref(0)
const cameraScannerOpen = ref(false)
const gridColumns = ref(parseInt(localStorage.getItem('museum-shop-grid-columns')) || 4)

// Keyboard shortcuts: Ctrl+F/slash → search, Escape → close, Ctrl+Enter → cart
useKeyboardShortcuts({ searchInput, selectedProduct, cartOpen, zoomedImage, cart })
const filters = ref({
  category: '',
  stockStatus: '',
  membershipDiscount: '',
  priceMin: null,
  priceMax: null,
  sortBy: 'name-asc'
})

const categories = computed(() => {
  const cats = new Set()
  products.value.forEach(p => {
    if (p.category) cats.add(p.category)
  })
  return Array.from(cats).sort()
})

const activeFiltersCount = computed(() => {
  let count = 0
  if (filters.value.category) count++
  if (filters.value.stockStatus) count++
  if (filters.value.membershipDiscount) count++
  if (filters.value.priceMin || filters.value.priceMax) count++
  return count
})

const modalImages = computed(() => {
  if (!selectedProduct.value) return []
  
  // If product has images array, use it
  if (selectedProduct.value.images && selectedProduct.value.images.length > 0) {
    return selectedProduct.value.images
  }
  
  // Otherwise, use thumbnail as single image
  if (selectedProduct.value.thumbnail) {
    return [{ url: selectedProduct.value.thumbnail, thumb: selectedProduct.value.thumbnailThumb || selectedProduct.value.thumbnail }]
  }
  
  return []
})

const currentModalImage = computed(() => {
  if (modalImages.value.length === 0) return ''
  const img = modalImages.value[currentModalImageIndex.value]
  return img.url || img.thumb || img
})

// Sizes available for the currently selected color (or all sizes if no color)
const availableSizesForColor = computed(() => {
  if (!selectedProduct.value) return []
  const p = selectedProduct.value
  if (p.hasColors && p.hasSizes && selectedColor.value) {
    const colorEntry = p.colorVariants?.find(c => c.colorName === selectedColor.value)
    if (colorEntry && colorEntry.sizeVariants && colorEntry.sizeVariants.length > 0) {
      return colorEntry.sizeVariants
    }
  }
  return p.sizes || []
})

const selectedProductStock = computed(() => {
  if (!selectedProduct.value) return 0
  const p = selectedProduct.value
  // Color+Size combo
  if (p.hasColors && p.hasSizes && selectedColor.value && selectedSize.value) {
    const colorEntry = p.colorVariants?.find(c => c.colorName === selectedColor.value)
    if (colorEntry && colorEntry.sizeVariants) {
      const sv = colorEntry.sizeVariants.find(s => s.size === selectedSize.value)
      return sv ? sv.stock : 0
    }
  }
  // Color only
  if (p.hasColors && selectedColor.value) {
    const colorEntry = p.colorVariants?.find(c => c.colorName === selectedColor.value)
    if (!colorEntry) return 0
    return colorEntry.colorStock || 0
  }
  // Size only
  if (p.hasSizes) {
    if (!selectedSize.value) return 0
    const sizeEntry = p.sizes?.find(s => s.size === selectedSize.value)
    return sizeEntry ? sizeEntry.stock : 0
  }
  return p.stock || 0
})

const selectedProductPrice = computed(() => {
  if (!selectedProduct.value) return null
  const p = selectedProduct.value
  // Color+Size combo: check color's sizeVariant price first
  if (p.hasColors && p.hasSizes && selectedColor.value && selectedSize.value) {
    const colorEntry = p.colorVariants?.find(c => c.colorName === selectedColor.value)
    if (colorEntry && colorEntry.sizeVariants) {
      const sv = colorEntry.sizeVariants.find(s => s.size === selectedSize.value)
      if (sv && sv.price && sv.price > 0) return sv.price
    }
  }
  // Color price override
  if (p.hasColors && selectedColor.value) {
    const colorEntry = p.colorVariants?.find(c => c.colorName === selectedColor.value)
    if (colorEntry && colorEntry.colorPrice && colorEntry.colorPrice > 0) {
      return colorEntry.colorPrice
    }
  }
  // Size price override
  if (p.hasSizes && selectedSize.value) {
    const sizeEntry = p.sizes?.find(s => s.size === selectedSize.value)
    if (sizeEntry && sizeEntry.price && sizeEntry.price > 0) {
      return sizeEntry.price
    }
  }
  return null
})

const addToCartDisabled = computed(() => {
  if (!selectedProduct.value) return true
  if (selectedProduct.value.hasSizes && !selectedSize.value) return true
  if (selectedProduct.value.hasColors && !selectedColor.value) return true
  return selectedProductStock.value <= 0
})

const addToCartLabel = computed(() => {
  if (selectedProduct.value && !selectedProduct.value.hasSizes && !selectedProduct.value.inStock) return 'Out of Stock'
  if (selectedProduct.value?.hasSizes && selectedSize.value && selectedProductStock.value <= 0) return 'Out of Stock'
  return 'Add to Cart'
})

const filteredProducts = computed(() => {
  let result = products.value

  // Favorites filter (show frequently sold products)
  if (filters.value.category === '__favorites__') {
    const favoriteProducts = getFavoriteProducts(products.value, 50)
    result = favoriteProducts.length > 0 ? favoriteProducts : result
  } else if (filters.value.category) {
    // Regular category filter
    result = result.filter(p => p.category === filters.value.category)
  }

  // Search filter with fuzzy matching
  if (search.value) {
    result = fuzzySearchProducts(result, search.value)
  }

  // Stock status filter
  if (filters.value.stockStatus) {
    if (filters.value.stockStatus === 'in-stock') {
      result = result.filter(p => p.inStock && !p.lowStock)
    } else if (filters.value.stockStatus === 'low-stock') {
      result = result.filter(p => p.lowStock)
    } else if (filters.value.stockStatus === 'out-of-stock') {
      result = result.filter(p => !p.inStock)
    }
  }

  // Membership discount filter
  if (filters.value.membershipDiscount) {
    if (filters.value.membershipDiscount === 'yes') {
      result = result.filter(p => p.membershipEligible === true)
    } else if (filters.value.membershipDiscount === 'no') {
      result = result.filter(p => !p.membershipEligible || p.membershipEligible === false)
    }
  }

  // Price range filter
  if (filters.value.priceMin !== null && filters.value.priceMin !== '') {
    result = result.filter(p => (p.finalPrice || p.price) >= filters.value.priceMin)
  }
  if (filters.value.priceMax !== null && filters.value.priceMax !== '') {
    result = result.filter(p => (p.finalPrice || p.price) <= filters.value.priceMax)
  }

  // Sort
  if (filters.value.sortBy === 'name-asc') {
    result = [...result].sort((a, b) => a.title.localeCompare(b.title))
  } else if (filters.value.sortBy === 'name-desc') {
    result = [...result].sort((a, b) => b.title.localeCompare(a.title))
  } else if (filters.value.sortBy === 'price-asc') {
    result = [...result].sort((a, b) => (a.finalPrice || a.price) - (b.finalPrice || b.price))
  } else if (filters.value.sortBy === 'price-desc') {
    result = [...result].sort((a, b) => (b.finalPrice || b.price) - (a.finalPrice || a.price))
  } else if (filters.value.sortBy === 'stock-desc') {
    result = [...result].sort((a, b) => (b.stock || 0) - (a.stock || 0))
  }

  return result
})

// Calculate subtotal before discounts
const cartSubtotal = computed(() => {
  return cart.value.reduce((sum, item) => {
    // Use the current effective price (adjusted or regular)
    const price = item.adjustedPrice !== null ? item.adjustedPrice : item.price
    return sum + (price * item.quantity)
  }, 0)
})

// Calculate membership discount amount (skip items that already have a sale discount)
const membershipDiscountAmount = computed(() => {
  if (!isMember.value) return 0

  return cart.value.reduce((sum, item) => {
    if (item.hasMembershipDiscount && !item.hasDiscount) {
      const price = item.adjustedPrice !== null ? item.adjustedPrice : item.price
      const discount = price * 0.10
      return sum + (discount * item.quantity)
    }
    return sum
  }, 0)
})

// Calculate cart total with membership discount (skip items that already have a sale discount)
const cartTotal = computed(() => {
  return cart.value.reduce((sum, item) => {
    let price = item.adjustedPrice != null ? item.adjustedPrice : item.price

    if (isMember.value && item.hasMembershipDiscount && !item.hasDiscount) {
      price = price * 0.90
    }

    return sum + (price * item.quantity)
  }, 0)
})

const openProduct = (product) => {
  selectedProduct.value = { ...product } // Create a fresh copy
  selectedSize.value = null
  selectedColor.value = null
  quantity.value = 1
  modalAdjustedPrice.value = null // Always reset to null
  currentModalImageIndex.value = 0 // Reset to first image
  zoomedImage.value = null // Clear any zoomed image
}

const changeModalImage = (delta) => {
  const newIndex = currentModalImageIndex.value + delta
  if (newIndex >= 0 && newIndex < modalImages.value.length) {
    currentModalImageIndex.value = newIndex
  } else if (newIndex < 0) {
    currentModalImageIndex.value = modalImages.value.length - 1
  } else {
    currentModalImageIndex.value = 0
  }
  
  // Scroll thumbnail into view
  scrollThumbnailIntoView()
}

const scrollThumbnailIntoView = () => {
  // Wait for next tick to ensure DOM is updated
  setTimeout(() => {
    const thumbnailsContainer = document.querySelector('.modal-thumbnails')
    const activeThumb = document.querySelector('.modal-thumb.active')
    
    if (thumbnailsContainer && activeThumb) {
      const containerRect = thumbnailsContainer.getBoundingClientRect()
      const thumbRect = activeThumb.getBoundingClientRect()
      
      // Check if thumbnail is not fully visible
      if (thumbRect.left < containerRect.left || thumbRect.right > containerRect.right) {
        activeThumb.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
          inline: 'center'
        })
      }
    }
  }, 50)
}

const openZoom = (imageUrl) => {
  zoomedImage.value = imageUrl
}

const handleTouchStart = (e) => {
  touchStartX.value = e.touches[0].clientX
}

const handleTouchEnd = (e) => {
  touchEndX.value = e.changedTouches[0].clientX
  handleSwipe()
}

const handleSwipe = () => {
  const swipeThreshold = 50
  const diff = touchStartX.value - touchEndX.value
  
  if (Math.abs(diff) > swipeThreshold) {
    if (diff > 0) {
      // Swiped left - next image
      changeModalImage(1)
    } else {
      // Swiped right - previous image
      changeModalImage(-1)
    }
  }
}

const handleModalPriceAdjust = () => {
  selectedItem.value = selectedProduct.value
  newPrice.value = modalAdjustedPrice.value !== null ? modalAdjustedPrice.value : selectedProduct.value.finalPrice
  pendingAction.value = 'modal-price'
  priceAdjustOpen.value = true
}

const handleAddToCart = () => {
  if (selectedProduct.value.hasSizes && !selectedSize.value) {
    alert('Please select a size')
    return
  }

  if (selectedProduct.value.hasColors && !selectedColor.value) {
    alert('Please select a color')
    return
  }

  if (selectedProductStock.value <= 0) {
    alert('This product is out of stock')
    return
  }

  if (quantity.value > selectedProductStock.value) {
    quantity.value = selectedProductStock.value
    alert(`Only ${selectedProductStock.value} available`)
    return
  }

  // Add product with membership discount info and adjusted price
  const productToAdd = {
    ...selectedProduct.value,
    hasMembershipDiscount: selectedProduct.value.membershipEligible === true
  }

  // Apply variant price override (color or size specific price)
  if (selectedProductPrice.value !== null) {
    productToAdd.variantPrice = selectedProductPrice.value
  }

  // If price was adjusted in modal, set it along with the note
  if (modalAdjustedPrice.value !== null && modalAdjustedPrice.value !== selectedProduct.value.finalPrice) {
    productToAdd.adjustedPrice = modalAdjustedPrice.value
    productToAdd.originalPrice = selectedProduct.value.finalPrice
    productToAdd.priceAdjustNote = priceAdjustNote.value.trim()
  }

  addToCart(productToAdd, quantity.value, selectedSize.value, selectedColor.value)
  selectedProduct.value = null
  selectedColor.value = null
  modalAdjustedPrice.value = null
  priceAdjustNote.value = ''
  cartOpen.value = true
}

const handleAdjustPrice = (idx) => {
  selectedItemIndex.value = idx
  selectedItem.value = cart.value[idx]
  newPrice.value = cart.value[idx].adjustedPrice != null ? cart.value[idx].adjustedPrice : cart.value[idx].price
  priceAdjustNote.value = ''
  priceAdjustOpen.value = true
}

const applyPriceAdjust = () => {
  if (newPrice.value === null || newPrice.value < 0) return
  if (!priceAdjustNote.value.trim()) return

  // Check if this is for modal or cart item
  const isModalPrice = pendingAction.value === 'modal-price'
  if (!isModalPrice) {
    pendingAction.value = 'price'
  }

  // Volunteer needs admin approval via request
  priceAdjustOpen.value = false
  const item = isModalPrice ? selectedProduct.value : cart.value[selectedItemIndex.value]
  requestType.value = 'price_adjustment'
  requestPayload.value = {
    product_slug: item?.slug,
    product_title: item?.title,
    original_price: item?.originalPrice || item?.price,
    requested_price: newPrice.value
  }
  requestModalTitle.value = 'Price Adjustment Request'
  requestModalDescription.value = `Requesting price change for "${item?.title}" from €${fmt(item?.originalPrice || item?.price)} to €${fmt(newPrice.value)}`
  requestModalOpen.value = true
}

const applyPriceAdjustment = (price) => {
  if (selectedItemIndex.value !== null && cart.value[selectedItemIndex.value]) {
    const item = cart.value[selectedItemIndex.value]
    if (!item.originalPrice) {
      item.originalPrice = item.price
    }
    item.adjustedPrice = price
    item.priceAdjustNote = priceAdjustNote.value.trim()
    saveCart()
  }
}

const handleMemberToggle = () => {
  const newState = memberToggleState.value

  if (newState) {
    // Trying to enable discount - need approval
    // Revert the toggle state immediately since we need approval first
    memberToggleState.value = false
    pendingAction.value = 'member'
    requestType.value = 'membership_discount'
    requestPayload.value = {
      cart_items: cart.value.map(i => ({ title: i.title, price: i.price, quantity: i.quantity })),
      estimated_discount: (cartTotal.value * 0.1).toFixed(2)
    }
    requestModalTitle.value = 'Membership Discount Request'
    requestModalDescription.value = `Requesting 10% member discount (est. -€${(cartTotal.value * 0.1).toFixed(2)})`
    requestModalOpen.value = true
  } else {
    // Removing discount doesn't need approval
    isMember.value = false
    saveMembershipState()
  }
}

const handleRequestApproved = ({ approvalToken }) => {
  setAdminApprovalToken(approvalToken)

  if (pendingAction.value === 'price') {
    applyPriceAdjustment(newPrice.value)
  } else if (pendingAction.value === 'modal-price') {
    modalAdjustedPrice.value = newPrice.value
  } else if (pendingAction.value === 'member') {
    isMember.value = true
    memberToggleState.value = true
    saveMembershipState()
  } else if (pendingAction.value === 'bulk-price') {
    applyBulkPriceChanges()
  }

  pendingAction.value = null
}

const handleRequestCancel = () => {
  if (pendingAction.value === 'member') {
    memberToggleState.value = false
    isMember.value = false
  }
  pendingAction.value = null
}

const openBulkAdjust = () => {
  // Initialize bulk prices with current prices
  bulkPrices.value = {}
  cart.value.forEach((item, idx) => {
    bulkPrices.value[idx] = item.adjustedPrice != null ? item.adjustedPrice : item.price
  })
  bulkAdjustOpen.value = true
}

const resetBulkPrice = (idx) => {
  const item = cart.value[idx]
  bulkPrices.value[idx] = item.originalPrice || item.price
}

const applyBulkAdjust = () => {
  // Check if any prices have changed
  const hasChanges = cart.value.some((item, idx) => {
    const newPrice = bulkPrices.value[idx]
    const currentPrice = item.adjustedPrice != null ? item.adjustedPrice : item.price
    return newPrice !== undefined && newPrice !== currentPrice
  })

  if (!hasChanges) {
    bulkAdjustOpen.value = false
    return
  }

  // Volunteer needs admin approval via request
  bulkAdjustOpen.value = false
  pendingAction.value = 'bulk-price'
  requestType.value = 'price_adjustment'
  requestPayload.value = {
    bulk: true,
    items: cart.value.map((item, idx) => ({
      product_slug: item.slug,
      product_title: item.title,
      original_price: item.originalPrice || item.price,
      requested_price: bulkPrices.value[idx]
    })).filter((_, idx) => bulkPrices.value[idx] !== undefined)
  }
  requestModalTitle.value = 'Bulk Price Adjustment Request'
  requestModalDescription.value = 'Requesting approval for multiple price adjustments.'
  requestModalOpen.value = true
}

const applyBulkPriceChanges = () => {
  cart.value.forEach((item, idx) => {
    const newPrice = bulkPrices.value[idx]
    if (newPrice !== undefined && newPrice !== (item.adjustedPrice != null ? item.adjustedPrice : item.price)) {
      if (!item.originalPrice) {
        item.originalPrice = item.price
      }
      item.adjustedPrice = newPrice
      item.priceAdjustNote = 'Bulk price adjustment (admin approved)'
    }
  })
  saveCart()
  bulkPrices.value = {}
}

const goToCheckout = () => {
  cartOpen.value = false
  router.push('/checkout')
}

const handleLogout = () => {
  showLogoutModal.value = true
}

const confirmLogout = async () => {
  showLogoutModal.value = false

  try {
    await api.logout()
    clearCart()
    router.push('/')
  } catch (err) {
    console.error('Logout error:', err)
    sessionStorage.removeItem('museum-shop-token')
    sessionStorage.removeItem('museum-shop-mode')
    sessionStorage.removeItem('volunteer-name')
    router.push('/')
  }
}

const focusSearchForScan = () => {
  if (searchInput.value) {
    searchInput.value.focus()
    isSearchFocused.value = true
  }
}

const clearSearch = () => {
  search.value = ''
  showAutocomplete.value = false
  autocompleteIndex.value = 0
}

const handleSearchBlur = () => {
  // Delay to allow click events on autocomplete items
  setTimeout(() => {
    showAutocomplete.value = false
    isSearchFocused.value = false
  }, 200)
}

const navigateAutocomplete = (direction) => {
  if (!showAutocomplete.value || autocompleteResults.value.length === 0) return
  
  autocompleteIndex.value += direction
  
  if (autocompleteIndex.value < 0) {
    autocompleteIndex.value = autocompleteResults.value.length - 1
  } else if (autocompleteIndex.value >= autocompleteResults.value.length) {
    autocompleteIndex.value = 0
  }
}

const selectAutocompleteProduct = (product) => {
  if (!product.inStock) {
    toast.error('Out of Stock', `${product.title} is currently out of stock`)
    return
  }
  
  showAutocomplete.value = false
  search.value = ''
  autocompleteIndex.value = 0
  
  // Open product modal if it has variants, otherwise add directly
  const needsSelection = (product.hasSizes && product.sizes && product.sizes.length > 0) ||
    (product.hasColors && product.colorVariants && product.colorVariants.length > 0)
  
  if (needsSelection) {
    openProduct(product)
  } else {
    addToCart(product, 1, null, null)
    toast.success('Added to Cart', `${product.title} added to cart`)
  }
  
  // Refocus search input
  setTimeout(() => {
    if (searchInput.value) {
      searchInput.value.focus()
    }
  }, 100)
}

const clearFilters = () => {
  filters.value = {
    category: '',
    stockStatus: '',
    membershipDiscount: '',
    priceMin: null,
    priceMax: null,
    sortBy: 'name-asc'
  }
}

const handleBarcodeSearch = () => {
  const query = search.value.trim()
  if (!query || query.length < 4) return

  // Check if it looks like a barcode (no spaces, alphanumeric/dashes)
  if (/^[a-zA-Z0-9\-]+$/.test(query)) {
    // Try to find product by barcode
    const product = products.value.find(p => p.barcode === query)
    if (product) {
      if (!product.inStock) {
        toast.error('', `${product.title} is out of stock`)
        return
      }

      const needsVariantSelection = (product.hasSizes && product.sizes && product.sizes.length > 0) ||
        (product.hasColors && product.colorVariants && product.colorVariants.length > 0)

      if (needsVariantSelection) {
        openProduct(product)
        toast.success('', `Found: ${product.title} - Please select variant`)
      } else {
        addToCart(product, 1, null, null)
        toast.success('', `Added ${product.title} to cart`)
      }

      search.value = ''
      setTimeout(() => {
        if (searchInput.value) {
          searchInput.value.focus()
        }
      }, 100)
      return
    }
  }

  // If not a barcode match and only one filtered result, auto-add that
  if (filteredProducts.value.length === 1) {
    const product = filteredProducts.value[0]
    if (!product.inStock) return
    const needsSelection = (product.hasSizes && product.sizes && product.sizes.length > 0) ||
      (product.hasColors && product.colorVariants && product.colorVariants.length > 0)
    if (needsSelection) {
      openProduct(product)
    } else {
      addToCart(product, 1, null, null)
      search.value = ''
      setTimeout(() => {
        if (searchInput.value) {
          searchInput.value.focus()
        }
      }, 100)
    }
  }
}

// Camera-based barcode scanning
const openCameraScanner = () => {
  cameraScannerOpen.value = true
}

const handleCameraScan = (barcode) => {
  if (!barcode) return

  // Use the same logic as keyboard barcode search
  const product = products.value.find(p => p.barcode === barcode)
  
  if (product) {
    if (!product.inStock) {
      toast.error('', `${product.title} is out of stock`)
      return
    }

    const needsVariantSelection = (product.hasSizes && product.sizes && product.sizes.length > 0) ||
      (product.hasColors && product.colorVariants && product.colorVariants.length > 0)

    if (needsVariantSelection) {
      cameraScannerOpen.value = false
      openProduct(product)
      toast.success('', `Found: ${product.title} - Please select variant`)
    } else {
      addToCart(product, 1, null, null)
      toast.success('', `Added ${product.title} to cart`)
      // Keep scanner open for continuous scanning
    }
  } else {
    toast.error('', `Product not found: ${barcode}`)
  }
}

// Watch isMember and sync with toggle state
watch(isMember, (newVal) => {
  memberToggleState.value = newVal
}, { immediate: true })

// Watch gridColumns and save to localStorage
watch(gridColumns, (newVal) => {
  localStorage.setItem('museum-shop-grid-columns', newVal.toString())
})

// Keyboard navigation for modal images and zoom
const handleKeydown = (e) => {
  if (zoomedImage.value) {
    // Close zoom on Escape
    if (e.key === 'Escape') {
      zoomedImage.value = null
    }
  } else if (selectedProduct.value && modalImages.value.length > 1) {
    // Navigate images with arrow keys
    if (e.key === 'ArrowLeft') {
      changeModalImage(-1)
    } else if (e.key === 'ArrowRight') {
      changeModalImage(1)
    } else if (e.key === 'Escape') {
      selectedProduct.value = null
    }
  }
}

// ==================== BARCODE SCANNER ====================

const barcodeBuffer = ref('')
const barcodeTimeout = ref(null)
const lastKeyTime = ref(0)

const handleBarcodeInput = (event) => {
  // barcode scanner - without focus
  // Only ignore if user is actively typing in a textarea or non-search input
  if (event.target.tagName === 'TEXTAREA') {
    return
  }
  
  // Allow barcode scanning even when typing in other inputs
  // But skip if it's a modifier key or special key
  if (event.key.length > 1 && event.key !== 'Enter') {
    return
  }

  const now = Date.now()
  const timeSinceLastKey = now - lastKeyTime.value

  // Barcode scanners type very fast (< 50ms between keys)
  // Human typing is usually > 100ms
  if (timeSinceLastKey > 100) {
    barcodeBuffer.value = ''
  }

  lastKeyTime.value = now
  
  // Don't add Enter to buffer
  if (event.key !== 'Enter') {
    barcodeBuffer.value += event.key
  }

  // Clear existing timeout
  if (barcodeTimeout.value) {
    clearTimeout(barcodeTimeout.value)
  }

  // If Enter is pressed or we have enough characters, process immediately
  if (event.key === 'Enter' && barcodeBuffer.value.length >= 6) {
    searchByBarcode(barcodeBuffer.value)
    barcodeBuffer.value = ''
    if (barcodeTimeout.value) {
      clearTimeout(barcodeTimeout.value)
    }
    // Prevent default Enter behavior
    event.preventDefault()
    return
  }

  // Wait for input to finish (barcode scanners usually send Enter at the end)
  barcodeTimeout.value = setTimeout(() => {
    if (barcodeBuffer.value.length >= 6) {
      searchByBarcode(barcodeBuffer.value)
    }
    barcodeBuffer.value = ''
  }, 100)
}

const searchByBarcode = (barcode) => {
  // Clean up the barcode (remove Enter key if present)
  const cleanBarcode = barcode.replace(/Enter/g, '').trim()
  
  if (!cleanBarcode || cleanBarcode.length < 6) return

  console.log('Barcode scanned:', cleanBarcode)

  // Auto-focus search input to show what was scanned
  if (searchInput.value) {
    search.value = cleanBarcode
    searchInput.value.focus()
  }

  // Search for product by barcode
  const product = products.value.find(p => p.barcode === cleanBarcode)

  if (product) {
    // Check if product is out of stock
    if (!product.inStock) {
      toast.error('', `${product.title} is out of stock`)
      search.value = ''
      return
    }

    // Check if product needs variant selection
    const needsSelection = (product.hasSizes && product.sizes && product.sizes.length > 0) ||
      (product.hasColors && product.colorVariants && product.colorVariants.length > 0)

    if (needsSelection) {
      openProduct(product)
      toast.success('', `Found: ${product.title} - Please select variant`)
    } else {
      // No variants, add directly to cart
      addToCart(product, 1, null, null)
      toast.success('', `Added ${product.title} to cart`)
      
      // Briefly open cart sidebar to show the added item
      cartOpen.value = true
      setTimeout(() => {
        if (cartOpen.value) {
          cartOpen.value = false
        }
      }, 2000)
    }

    // Clear search input after a moment
    setTimeout(() => {
      search.value = ''
    }, 1000)
  } else {
    toast.error('', `Product not found: ${cleanBarcode}`)
    // Keep the barcode in search for manual checking
    setTimeout(() => {
      search.value = ''
    }, 3000)
  }
}

// Handle real-time stock updates from WebSocket
const handleStockUpdate = (data) => {
  const { product_slug, stock, basement_stock } = data
  
  // Find and update the product in the products array
  const productIndex = products.value.findIndex(p => p.slug === product_slug)
  
  if (productIndex !== -1) {
    const product = products.value[productIndex]
    
    // Update stock values
    product.stock = stock
    if (basement_stock !== undefined && basement_stock !== null) {
      product.basementStock = basement_stock
    }
    
    // Update stock status flags
    product.inStock = stock > 0
    const threshold = product.lowStockThreshold || 5
    product.lowStock = stock > 0 && stock <= threshold
    
    // Trigger reactivity by replacing the product
    products.value[productIndex] = { ...product }
    
    console.log(`[ShopView] Stock updated for ${product_slug}: ${stock} (basement: ${basement_stock})`)
    
    // Show toast notification if product is visible
    if (filteredProducts.value.some(p => p.slug === product_slug)) {
      if (stock === 0) {
        toast.info('', `${product.title} is now out of stock`)
      } else if (stock <= threshold) {
        toast.warning('', `${product.title} stock is low: ${stock} remaining`)
      }
    }
  }
}

onMounted(async () => {
  // Initialize user mode
  await initializeUser()

  // Load products
  await loadProducts()

  // Initialize WebSocket for real-time stock updates (volunteers only)
  if (userMode.value === 'volunteer') {
    try {
      const wsUrl = import.meta.env.VITE_WS_URL || 'ws://localhost:8080'
      const sessionToken = sessionStorage.getItem('museum-shop-token')
      
      if (sessionToken) {
        await websocket.connect(wsUrl, 'volunteer', {
          session_token: sessionToken
        })
        
        // Subscribe to stock updates
        websocket.send({
          type: 'subscribe_stock'
        })
        
        // Register stock update handler
        websocket.on('stock_updated', handleStockUpdate)
        
        console.log('[ShopView] WebSocket connected for real-time stock updates')
      }
    } catch (err) {
      console.warn('[ShopView] WebSocket connection failed, stock updates will not be real-time:', err)
    }
  }

  // Track search input focus
  if (searchInput.value) {
    searchInput.value.addEventListener('focus', () => {
      isSearchFocused.value = true
    })
    searchInput.value.addEventListener('blur', () => {
      setTimeout(() => {
        isSearchFocused.value = false
      }, 200)
    })
  }

  // Add keyboard event listeners
  window.addEventListener('keydown', handleKeydown)
  window.addEventListener('keypress', handleBarcodeInput)
})

onUnmounted(() => {
  // Unregister WebSocket handler
  websocket.off('stock_updated', handleStockUpdate)
  
  window.removeEventListener('keydown', handleKeydown)
  window.removeEventListener('keypress', handleBarcodeInput)
})
</script>

<style scoped>
/* Autocomplete Dropdown Styles */
.search-bar {
  position: relative;
}

.autocomplete-dropdown {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: white;
  border: 1px solid #e2e8f0;
  border-top: none;
  border-radius: 0 0 8px 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  max-height: 400px;
  overflow-y: auto;
  z-index: 1000;
  margin-top: -1px;
}

.autocomplete-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem 1rem;
  cursor: pointer;
  transition: background 0.15s ease;
  border-bottom: 1px solid #f1f5f9;
}

.autocomplete-item:last-child {
  border-bottom: none;
}

.autocomplete-item:hover,
.autocomplete-item.active {
  background: linear-gradient(135deg, #f8fafc, #f1f5f9);
}

.autocomplete-thumb {
  width: 48px;
  height: 48px;
  object-fit: cover;
  border-radius: 6px;
  flex-shrink: 0;
  border: 1px solid #e2e8f0;
}

.autocomplete-info {
  flex: 1;
  min-width: 0;
}

.autocomplete-title {
  font-size: 0.9375rem;
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 0.25rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.autocomplete-meta {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.8125rem;
}

.autocomplete-price {
  color: #16a34a;
  font-weight: 600;
}

.autocomplete-stock {
  color: #64748b;
}

.autocomplete-stock.out-of-stock {
  color: #ef4444;
  font-weight: 600;
}
</style>
