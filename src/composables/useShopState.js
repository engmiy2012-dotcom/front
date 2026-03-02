import { ref, computed } from "vue";
import { api } from "../services/api";
import { trackProductSale } from "./useFavorites";

// Shared shop state
const products = ref([]);
const productsLoading = ref(true); // Start as true so skeleton shows immediately
const cart = ref([]);
const cartOpen = ref(false);
const isMember = ref(false);

// Initialize userMode synchronously from sessionStorage to prevent FOUC
const getInitialUserMode = () => {
  try {
    const token = sessionStorage.getItem("museum-shop-token");
    const mode = sessionStorage.getItem("museum-shop-mode");
    if (token && mode) {
      return mode; // Return cached mode immediately
    }
  } catch (e) {
    console.error("Failed to read user mode from sessionStorage:", e);
  }
  return null;
};

const userMode = ref(getInitialUserMode()); // Initialize synchronously to prevent color flash
const volunteerName = ref("");
const adminApprovalToken = ref(null); // Temporary admin approval token

// Load cart from sessionStorage
const loadCart = () => {
  try {
    const saved = sessionStorage.getItem("museum-shop-cart");
    if (saved) {
      const loadedCart = JSON.parse(saved);
      // Migrate and sanitize cart items
      cart.value = loadedCart.map((item) => ({
        ...item,
        price: parseFloat(item.price) || 0,
        adjustedPrice: item.adjustedPrice != null ? parseFloat(item.adjustedPrice) : null,
        originalPrice: item.originalPrice != null ? parseFloat(item.originalPrice) : null,
        quantity: parseInt(item.quantity) || 1,
        vatRate: parseInt(item.vatRate) || 21,
        hasMembershipDiscount: item.hasMembershipDiscount ?? false,
      }));
    }
  } catch (e) {
    console.error("Failed to load cart:", e);
  }
  
  // Load membership state
  try {
    const savedMembership = sessionStorage.getItem("museum-shop-membership");
    if (savedMembership === "true") {
      isMember.value = true;
    }
  } catch (e) {
    console.error("Failed to load membership state:", e);
  }
};

// Save cart to sessionStorage
const saveCart = () => {
  try {
    sessionStorage.setItem("museum-shop-cart", JSON.stringify(cart.value));
  } catch (e) {
    console.error("Failed to save cart:", e);
  }
};

// Save membership state to sessionStorage
const saveMembershipState = () => {
  try {
    sessionStorage.setItem("museum-shop-membership", isMember.value.toString());
  } catch (e) {
    console.error("Failed to save membership state:", e);
  }
};

export function useShopState() {
  // Computed
  const cartCount = computed(() =>
    cart.value.reduce((s, i) => s + i.quantity, 0),
  );
  const cartTotal = computed(() =>
    cart.value.reduce((s, i) => {
      let price = i.adjustedPrice !== null && i.adjustedPrice !== undefined
        ? i.adjustedPrice : i.price;
      if (isMember.value && i.hasMembershipDiscount && !i.hasDiscount) {
        price = price * 0.90;
      }
      return s + price * i.quantity;
    }, 0),
  );

  const capabilities = computed(() => ({
    canRefund: false,
    canAdjustPrice: false,
    canApplyMemberDiscount: true,
    isAdmin: false,
  }));

  // Methods
  const loadProducts = async () => {
    productsLoading.value = true;
    try {
      const result = await api.getProducts();
      if (result.success) {
        products.value = result.products || [];
      }
    } catch (error) {
      console.error("Failed to load products:", error);
    } finally {
      productsLoading.value = false;
    }
  };

  const getAvailableStock = (product, size = null) => {
    if (product.hasSizes && size) {
      const sizeEntry = product.sizes?.find(s => s.size === size);
      return sizeEntry ? sizeEntry.stock : 0;
    }
    return product.stock || 0;
  };

  const addToCart = (product, quantity = 1, size = null, color = null) => {
    const stock = getAvailableStock(product, size);
    if (stock <= 0) return;

    // Track product sale for favorites
    trackProductSale(product.slug);

    const existing = cart.value.find(
      (i) => i.slug === product.slug && i.size === size && i.color === color,
    );

    if (existing) {
      existing.quantity = Math.min(existing.quantity + quantity, stock);
    } else {
      // Use variant price if available, otherwise use finalPrice/price
      const variantPrice = product.variantPrice ? parseFloat(product.variantPrice) : null;
      const price = variantPrice || parseFloat(product.finalPrice || product.price) || 0;
      const hasMemberDiscount =
        product.membershipEligible === true ||
        product.hasMembershipDiscount === true;

      // Map VAT rate type string to numeric percentage
      const vatRateMap = { full: 21, reduced: 9, none: 0 };
      const vatRate = vatRateMap[product.vatRateType] ?? (parseInt(product.vatRate) || 21);

      // Check if product has an adjusted price from modal
      const hasAdjustedPrice = product.adjustedPrice != null && product.adjustedPrice !== price;

      cart.value.push({
        slug: product.slug,
        product_id: product.product_id || ('shop/products/' + product.slug),
        title: product.title,
        price: price,
        originalPrice: hasAdjustedPrice ? (product.originalPrice || price) : price,
        adjustedPrice: hasAdjustedPrice ? parseFloat(product.adjustedPrice) : null,
        quantity: quantity,
        size: size,
        color: color,
        image: product.thumbnailThumb || product.thumbnail,
        vatRate: vatRate,
        hasMembershipDiscount: hasMemberDiscount,
        hasDiscount: product.hasDiscount === true,
        priceAdjustNote: hasAdjustedPrice ? (product.priceAdjustNote || '') : '',
      });
    }

    saveCart();
  };

  const updateQty = (idx, delta) => {
    const item = cart.value[idx];
    const newQty = item.quantity + delta;
    if (newQty <= 0) {
      cart.value.splice(idx, 1);
    } else {
      const product = products.value.find(p => p.slug === item.slug);
      const stock = product ? getAvailableStock(product, item.size) : Infinity;
      item.quantity = Math.min(newQty, stock);
    }
    saveCart();
  };

  const removeItem = (idx) => {
    cart.value.splice(idx, 1);
    saveCart();
  };

  const clearCart = () => {
    cart.value = [];
    saveCart();
  };

  const initializeUser = async () => {
    const token = sessionStorage.getItem("museum-shop-token");
    if (token) {
      const validation = await api.validateToken(token);
      if (validation.valid) {
        userMode.value = validation.mode;
        volunteerName.value = validation.volunteer_name || "";
        // Save mode to sessionStorage for synchronous access on next load
        try {
          sessionStorage.setItem("museum-shop-mode", validation.mode);
        } catch (e) {
          console.error("Failed to save user mode:", e);
        }
      } else {
        // Token invalid, clear cached mode
        userMode.value = null;
        try {
          sessionStorage.removeItem("museum-shop-mode");
        } catch (e) {
          console.error("Failed to clear user mode:", e);
        }
      }
    }
  };

  const setAdminApprovalToken = (token) => {
    adminApprovalToken.value = token;
  };

  const clearAdminApprovalToken = () => {
    adminApprovalToken.value = null;
  };

  const resetForNewSession = () => {
    cart.value = [];
    isMember.value = false;
    adminApprovalToken.value = null;
    userMode.value = null;
    saveCart();
    saveMembershipState();
    // Clear from sessionStorage
    sessionStorage.removeItem("museum-shop-membership");
    sessionStorage.removeItem("museum-shop-mode");
  };

  // Initialize
  loadCart();

  return {
    // State
    products,
    productsLoading,
    cart,
    cartOpen,
    cartCount,
    cartTotal,
    isMember,
    capabilities,
    userMode,
    volunteerName,
    adminApprovalToken,

    // Methods
    loadProducts,
    addToCart,
    updateQty,
    removeItem,
    clearCart,
    initializeUser,
    saveCart,
    saveMembershipState,
    setAdminApprovalToken,
    clearAdminApprovalToken,
    resetForNewSession,
  };
}
