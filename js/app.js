/**
 * STYLE NEST — Interactive Storefront Application
 * Handles cart persistence, wishlist, filtering, sorting, PDP, checkout, and modals.
 */

(function () {
  'use strict';

  const DATA = window.STYLENEST_DATA;
  if (!DATA) return;

  const STORAGE_KEYS = {
    CART: 'stylenest_cart_v1',
    WISHLIST: 'stylenest_wishlist_v1',
    ORDERS: 'stylenest_orders_v1',
    PROMO: 'stylenest_promo_v1',
    PROFILE: 'stylenest_profile_v1'
  };

  const FREE_SHIPPING_THRESHOLD = 999;
  const STANDARD_SHIPPING_FEE = 99;
  const PROMO_CODES = {
    NEST10: { rate: 0.1, label: 'NEST10 (10% Extra OFF)' },
    STYLE10: { rate: 0.1, label: 'STYLE10 (10% Extra OFF)' }
  };

  const state = {
    cart: loadJson(STORAGE_KEYS.CART, []),
    wishlist: loadJson(STORAGE_KEYS.WISHLIST, []),
    orders: loadJson(STORAGE_KEYS.ORDERS, []),
    promoCode: loadJson(STORAGE_KEYS.PROMO, ''),
    profile: loadJson(STORAGE_KEYS.PROFILE, {
      name: 'Guest Shopper',
      email: 'guest@stylenest.in',
      phone: ''
    }),
    activeCategory: 'All',
    searchQuery: '',
    sortBy: 'featured',
    selectedPayment: 'UPI',
    currentView: 'storefront',
    currentProductId: null
  };

  // DOM References
  const dom = {
    siteHeader: document.getElementById('siteHeader'),
    storefrontView: document.getElementById('storefrontView'),
    productDetailView: document.getElementById('productDetailView'),
    productDetailContainer: document.getElementById('productDetailContainer'),
    checkoutView: document.getElementById('checkoutView'),
    checkoutContainer: document.getElementById('checkoutContainer'),

    categoryGrid: document.getElementById('categoryGrid'),
    categoryFilterPills: document.getElementById('categoryFilterPills'),
    footerCategoryLinks: document.getElementById('footerCategoryLinks'),
    productGrid: document.getElementById('productGrid'),
    featuredSpotlight: document.getElementById('featuredSpotlight'),
    benefitsGrid: document.getElementById('benefitsGrid'),
    blogGrid: document.getElementById('blogGrid'),
    resultsCount: document.getElementById('resultsCount'),

    searchToggleBtn: document.getElementById('searchToggleBtn'),
    headerSearchBar: document.getElementById('headerSearchBar'),
    headerSearchForm: document.getElementById('headerSearchForm'),
    headerSearchInput: document.getElementById('headerSearchInput'),
    shopSearchInput: document.getElementById('shopSearchInput'),
    sortSelect: document.getElementById('sortSelect'),

    cartOpenBtn: document.getElementById('cartOpenBtn'),
    cartCloseBtn: document.getElementById('cartCloseBtn'),
    cartDrawer: document.getElementById('cartDrawer'),
    drawerBackdrop: document.getElementById('drawerBackdrop'),
    cartCountBadge: document.getElementById('cartCountBadge'),
    wishlistCountBadge: document.getElementById('wishlistCountBadge'),
    drawerItemCount: document.getElementById('drawerItemCount'),
    freeShippingBar: document.getElementById('freeShippingBar'),
    cartItemsList: document.getElementById('cartItemsList'),
    cartSummaryFooter: document.getElementById('cartSummaryFooter'),

    mobileMenuBtn: document.getElementById('mobileMenuBtn'),
    mobileNavDrawer: document.getElementById('mobileNavDrawer'),
    mobileNavCloseBtn: document.getElementById('mobileNavCloseBtn'),
    mobileAccountBtn: document.getElementById('mobileAccountBtn'),

    accountBtn: document.getElementById('accountBtn'),
    footerAccountBtn: document.getElementById('footerAccountBtn'),
    appModalOverlay: document.getElementById('appModalOverlay'),
    appModalTitle: document.getElementById('appModalTitle'),
    appModalBody: document.getElementById('appModalBody'),
    appModalCloseBtn: document.getElementById('appModalCloseBtn'),

    newsletterForm: document.getElementById('newsletterForm'),
    newsletterEmail: document.getElementById('newsletterEmail'),
    newsletterFeedback: document.getElementById('newsletterFeedback'),
    contactForm: document.getElementById('contactForm'),
    toastContainer: document.getElementById('toastContainer')
  };

  /* ========================================================================
     Utilities
     ======================================================================== */

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_err) {
      return fallback;
    }
  }

  function saveJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_err) {
      // Ignore storage quota errors gracefully
    }
  }

  function formatINR(amount) {
    return '₹' + Math.round(Number(amount) || 0).toLocaleString('en-IN');
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getDiscountPct(product) {
    if (!product.originalPrice || product.originalPrice <= product.price) return 0;
    return Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);
  }

  function getProductById(id) {
    return DATA.PRODUCTS.find((p) => p.id === id) || null;
  }

  function renderStars(rating) {
    const full = Math.round(rating);
    let stars = '';
    for (let i = 1; i <= 5; i += 1) {
      stars += i <= full ? '★' : '☆';
    }
    return stars;
  }

  function attachImageFallbacks(root) {
    const scope = root || document;
    const imgs = scope.querySelectorAll('img');
    imgs.forEach((img) => {
      if (img.dataset.fallbackBound) return;
      img.dataset.fallbackBound = '1';
      img.addEventListener('error', function handleImgErr() {
        if (img.dataset.fallbackApplied) return;
        img.dataset.fallbackApplied = '1';
        const label = img.dataset.fallbackLabel || img.alt || 'STYLE NEST';
        img.src = DATA.makeFallbackSvg(label);
      });
    });
  }

  function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<span style="color:var(--baby-pink);font-weight:700;">&#10003;</span><span>${escapeHtml(message)}</span>`;
    dom.toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'all 0.25s ease';
      setTimeout(() => toast.remove(), 260);
    }, 2600);
  }

  /* ========================================================================
     Cart Calculations & Persistence
     ======================================================================== */

  function computeCartTotals() {
    let itemCount = 0;
    let originalTotal = 0;
    let discountedSubtotal = 0;

    state.cart.forEach((entry) => {
      const product = getProductById(entry.productId);
      if (!product) return;
      const qty = Math.max(1, Number(entry.qty) || 1);
      itemCount += qty;
      originalTotal += product.originalPrice * qty;
      discountedSubtotal += product.price * qty;
    });

    const productDiscount = Math.max(0, originalTotal - discountedSubtotal);
    const promoMeta = state.promoCode ? PROMO_CODES[state.promoCode.toUpperCase()] : null;
    const promoDiscount = promoMeta ? Math.round(discountedSubtotal * promoMeta.rate) : 0;
    const afterPromo = Math.max(0, discountedSubtotal - promoDiscount);
    const shippingFee = itemCount === 0 ? 0 : afterPromo >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
    const finalPayable = afterPromo + shippingFee;

    return {
      itemCount,
      originalTotal,
      discountedSubtotal,
      productDiscount,
      promoDiscount,
      shippingFee,
      finalPayable,
      totalSavings: productDiscount + promoDiscount
    };
  }

  function addToCart(productId, qty, size, color) {
    const product = getProductById(productId);
    if (!product) return;

    const chosenSize = size || product.sizes[0] || 'Standard';
    const chosenColor = color || product.colors[0] || 'Signature';
    const quantity = Math.max(1, Number(qty) || 1);

    const existing = state.cart.find(
      (item) =>
        item.productId === productId &&
        item.size === chosenSize &&
        item.color === chosenColor
    );

    if (existing) {
      existing.qty += quantity;
    } else {
      state.cart.push({
        productId,
        qty: quantity,
        size: chosenSize,
        color: chosenColor
      });
    }

    saveJson(STORAGE_KEYS.CART, state.cart);
    renderCartUI(true);
    showToast(`${product.name} added to bag`);
  }

  function updateCartQty(index, delta) {
    const entry = state.cart[index];
    if (!entry) return;
    entry.qty += delta;
    if (entry.qty <= 0) {
      state.cart.splice(index, 1);
    }
    saveJson(STORAGE_KEYS.CART, state.cart);
    renderCartUI(false);
    if (state.currentView === 'checkout') {
      renderCheckoutView();
    }
  }

  function removeFromCart(index) {
    const entry = state.cart[index];
    if (!entry) return;
    const product = getProductById(entry.productId);
    state.cart.splice(index, 1);
    saveJson(STORAGE_KEYS.CART, state.cart);
    renderCartUI(false);
    if (state.currentView === 'checkout') {
      renderCheckoutView();
    }
    if (product) {
      showToast(`Removed ${product.name} from bag`);
    }
  }

  function renderCartUI(bumpBadge) {
    const totals = computeCartTotals();

    dom.cartCountBadge.textContent = String(totals.itemCount);
    dom.cartCountBadge.classList.toggle('is-zero', totals.itemCount === 0);
    dom.drawerItemCount.textContent = `(${totals.itemCount})`;

    if (bumpBadge) {
      dom.cartCountBadge.classList.remove('bump');
      void dom.cartCountBadge.offsetWidth;
      dom.cartCountBadge.classList.add('bump');
    }

    // Free shipping progress bar
    const progressPct = Math.min(100, Math.round((totals.discountedSubtotal / FREE_SHIPPING_THRESHOLD) * 100));
    if (totals.itemCount === 0) {
      dom.freeShippingBar.innerHTML = `
        <span>Enjoy <strong>Free Express Shipping</strong> on orders above ${formatINR(FREE_SHIPPING_THRESHOLD)}</span>
        <div class="shipping-progress-track"><div class="shipping-progress-fill" style="width:0%"></div></div>
      `;
    } else if (totals.discountedSubtotal >= FREE_SHIPPING_THRESHOLD) {
      dom.freeShippingBar.innerHTML = `
        <span style="color:var(--success);font-weight:600;">&#10003; Unlocked Free Express Shipping!</span>
        <div class="shipping-progress-track"><div class="shipping-progress-fill" style="width:100%"></div></div>
      `;
    } else {
      const remaining = FREE_SHIPPING_THRESHOLD - totals.discountedSubtotal;
      dom.freeShippingBar.innerHTML = `
        <span>Add <strong>${formatINR(remaining)}</strong> more to unlock <strong>Free Shipping</strong></span>
        <div class="shipping-progress-track"><div class="shipping-progress-fill" style="width:${progressPct}%"></div></div>
      `;
    }

    // Items list
    if (state.cart.length === 0) {
      dom.cartItemsList.innerHTML = `
        <div class="cart-empty-state">
          <div class="cart-empty-icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
          </div>
          <h4 style="font-family:var(--font-display);font-size:1.35rem;margin-bottom:8px;">Your bag is empty</h4>
          <p style="font-size:0.9rem;color:var(--text-muted);margin-bottom:20px;">Explore our baby pink &amp; neutral collection to add your favorites.</p>
          <button class="btn btn-primary btn-sm" id="emptyCartBrowseBtn">Continue Shopping</button>
        </div>
      `;
      const browseBtn = document.getElementById('emptyCartBrowseBtn');
      if (browseBtn) {
        browseBtn.addEventListener('click', () => {
          closeAllDrawers();
          navigateToSection('shop');
        });
      }
      dom.cartSummaryFooter.innerHTML = '';
      return;
    }

    dom.cartItemsList.innerHTML = state.cart
      .map((entry, idx) => {
        const product = getProductById(entry.productId);
        if (!product) return '';
        const subtotal = product.price * entry.qty;
        const originalSub = product.originalPrice * entry.qty;
        return `
          <div class="cart-item">
            <div class="cart-item-img">
              <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" data-fallback-label="${escapeHtml(product.name)}" />
            </div>
            <div class="cart-item-details">
              <div class="cart-item-top">
                <span class="cart-item-name">${escapeHtml(product.name)}</span>
                <button type="button" class="cart-remove-btn" data-cart-remove="${idx}">Remove</button>
              </div>
              <div class="cart-item-meta">${escapeHtml(entry.size)} &bull; ${escapeHtml(entry.color)} &bull; ${formatINR(product.price)} each</div>
              <div class="cart-item-bottom">
                <div class="qty-control" aria-label="Quantity selector">
                  <button type="button" data-cart-qty="${idx}" data-delta="-1" aria-label="Decrease quantity">&minus;</button>
                  <span>${entry.qty}</span>
                  <button type="button" data-cart-qty="${idx}" data-delta="1" aria-label="Increase quantity">+</button>
                </div>
                <div class="cart-item-subtotal">
                  <strong>${formatINR(subtotal)}</strong>
                  <small style="text-decoration:line-through;">${formatINR(originalSub)}</small>
                </div>
              </div>
            </div>
          </div>
        `;
      })
      .join('');

    attachImageFallbacks(dom.cartItemsList);

    dom.cartSummaryFooter.innerHTML = `
      <div class="summary-line">
        <span>Total MRP</span>
        <span>${formatINR(totals.originalTotal)}</span>
      </div>
      <div class="summary-line discount">
        <span>Product Discount Savings</span>
        <span>&minus; ${formatINR(totals.productDiscount)}</span>
      </div>
      ${
        totals.promoDiscount > 0
          ? `<div class="summary-line discount">
               <span>Promo (${escapeHtml(state.promoCode)})</span>
               <span>&minus; ${formatINR(totals.promoDiscount)}</span>
             </div>`
          : ''
      }
      <div class="summary-line">
        <span>Shipping</span>
        <span>${totals.shippingFee === 0 ? '<strong style="color:var(--success);">FREE</strong>' : formatINR(totals.shippingFee)}</span>
      </div>
      <div class="summary-line total">
        <span>Final Payable</span>
        <span>${formatINR(totals.finalPayable)}</span>
      </div>
      <button type="button" class="btn btn-primary btn-full" id="proceedCheckoutBtn">
        Proceed to Checkout
      </button>
    `;

    const checkoutBtn = document.getElementById('proceedCheckoutBtn');
    if (checkoutBtn) {
      checkoutBtn.addEventListener('click', () => {
        closeAllDrawers();
        openCheckoutPage();
      });
    }
  }

  /* ========================================================================
     Wishlist Management
     ======================================================================== */

  function toggleWishlist(productId) {
    const product = getProductById(productId);
    if (!product) return;

    const index = state.wishlist.indexOf(productId);
    if (index === -1) {
      state.wishlist.push(productId);
      showToast(`Saved ${product.name} to wishlist`);
    } else {
      state.wishlist.splice(index, 1);
      showToast(`Removed ${product.name} from wishlist`);
    }

    saveJson(STORAGE_KEYS.WISHLIST, state.wishlist);
    renderWishlistBadge();
    renderProducts();
    if (state.currentView === 'product' && state.currentProductId === productId) {
      renderProductDetailPage(productId);
    }
  }

  function renderWishlistBadge() {
    const count = state.wishlist.length;
    dom.wishlistCountBadge.textContent = String(count);
    dom.wishlistCountBadge.classList.toggle('is-zero', count === 0);
  }

  /* ========================================================================
     Categories, Filter Pills, Products, Featured, Benefits, Blog
     ======================================================================== */

  function renderCategories() {
    dom.categoryGrid.innerHTML = DATA.CATEGORIES.map((cat) => {
      const count = DATA.PRODUCTS.filter((p) => p.category === cat.name).length;
      const isActive = state.activeCategory === cat.name ? 'active' : '';
      return `
        <div class="category-card ${isActive}" data-cat-select="${escapeHtml(cat.name)}" tabindex="0" role="button" aria-label="Filter by ${escapeHtml(cat.name)}">
          <div class="category-thumb">
            <img src="${escapeHtml(cat.image)}" alt="${escapeHtml(cat.name)}" data-fallback-label="${escapeHtml(cat.name)}" />
          </div>
          <div class="category-name">${escapeHtml(cat.name)}</div>
          <div class="category-count">${count} ${count === 1 ? 'Style' : 'Styles'}</div>
        </div>
      `;
    }).join('');
    attachImageFallbacks(dom.categoryGrid);

    // Footer categories
    dom.footerCategoryLinks.innerHTML = DATA.CATEGORIES.map(
      (cat) => `<button type="button" data-cat-select="${escapeHtml(cat.name)}">${escapeHtml(cat.name)}</button>`
    ).join('');
  }

  function renderFilterPills() {
    const pills = [
      { label: 'All Products', value: 'All', extraClass: '' },
      { label: 'Mega Sale (On Sale)', value: 'Sale', extraClass: 'sale-pill' },
      ...DATA.CATEGORIES.map((c) => ({ label: c.name, value: c.name, extraClass: '' }))
    ];

    dom.categoryFilterPills.innerHTML = pills
      .map(
        (pill) => `
        <button
          type="button"
          class="filter-pill ${pill.extraClass} ${state.activeCategory === pill.value ? 'active' : ''}"
          data-filter-cat="${escapeHtml(pill.value)}"
          role="tab"
          aria-selected="${state.activeCategory === pill.value}"
        >${escapeHtml(pill.label)}</button>`
      )
      .join('');
  }

  function getFilteredAndSortedProducts() {
    const query = state.searchQuery.trim().toLowerCase();

    const filtered = DATA.PRODUCTS.filter((product) => {
      const matchesCategory =
        state.activeCategory === 'All' ||
        (state.activeCategory === 'Sale' && product.onSale) ||
        product.category === state.activeCategory;

      const matchesQuery =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query);

      return matchesCategory && matchesQuery;
    });

    const sorted = [...filtered];
    switch (state.sortBy) {
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'discount-desc':
        sorted.sort((a, b) => getDiscountPct(b) - getDiscountPct(a));
        break;
      case 'rating-desc':
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      default:
        sorted.sort((a, b) => Number(Boolean(b.bestseller)) - Number(Boolean(a.bestseller)));
        break;
    }

    return sorted;
  }

  function buildProductCardHtml(product) {
    const discountPct = getDiscountPct(product);
    const isWishlisted = state.wishlist.includes(product.id);

    return `
      <article class="product-card" data-product-id="${escapeHtml(product.id)}">
        <div class="product-media" data-open-product="${escapeHtml(product.id)}">
          ${discountPct > 0 ? `<span class="discount-badge">${discountPct}% OFF</span>` : ''}
          ${product.bestseller ? `<span class="bestseller-badge">Bestseller</span>` : ''}
          <button
            type="button"
            class="wishlist-btn ${isWishlisted ? 'active' : ''}"
            data-toggle-wishlist="${escapeHtml(product.id)}"
            aria-label="${isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}"
          >
            <svg viewBox="0 0 24 24" fill="${isWishlisted ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
          </button>
          <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" data-fallback-label="${escapeHtml(product.name)}" />
        </div>

        <div class="product-body">
          <div class="product-cat-label">${escapeHtml(product.category)}</div>
          <h3 class="product-title" data-open-product="${escapeHtml(product.id)}">${escapeHtml(product.name)}</h3>
          <div class="product-rating">
            <span class="stars" aria-label="${product.rating} out of 5 stars">${renderStars(product.rating)}</span>
            <span>${product.rating.toFixed(1)} (${product.reviews})</span>
          </div>

          <div class="product-price-row">
            <span class="price-current">${formatINR(product.price)}</span>
            <span class="price-original">${formatINR(product.originalPrice)}</span>
            ${discountPct > 0 ? `<span class="price-save-pct">Save ${discountPct}%</span>` : ''}
          </div>

          <button type="button" class="btn btn-primary btn-sm btn-full" data-add-cart="${escapeHtml(product.id)}">
            Add to Cart
          </button>
        </div>
      </article>
    `;
  }

  function renderProducts() {
    const list = getFilteredAndSortedProducts();
    dom.resultsCount.textContent = `Showing ${list.length} ${list.length === 1 ? 'product' : 'products'}`;

    if (list.length === 0) {
      dom.productGrid.innerHTML = `
        <div class="empty-products">
          <h3>No matching styles found</h3>
          <p>Try clearing your search term or browsing another category.</p>
          <button type="button" class="btn btn-primary btn-sm" id="resetFiltersBtn">Reset All Filters</button>
        </div>
      `;
      const resetBtn = document.getElementById('resetFiltersBtn');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          state.activeCategory = 'All';
          state.searchQuery = '';
          state.sortBy = 'featured';
          dom.shopSearchInput.value = '';
          dom.headerSearchInput.value = '';
          dom.sortSelect.value = 'featured';
          renderCategories();
          renderFilterPills();
          renderProducts();
        });
      }
      return;
    }

    dom.productGrid.innerHTML = list.map(buildProductCardHtml).join('');
    attachImageFallbacks(dom.productGrid);
  }

  function renderFeaturedSpotlight() {
    const featured = DATA.PRODUCTS.find((p) => p.featured) || DATA.PRODUCTS[0];
    if (!featured) return;
    const discountPct = getDiscountPct(featured);

    dom.featuredSpotlight.innerHTML = `
      <div class="featured-media">
        <span class="featured-badge">Featured Spotlight &bull; ${discountPct}% OFF</span>
        <img src="${escapeHtml(featured.image)}" alt="${escapeHtml(featured.name)}" data-fallback-label="${escapeHtml(featured.name)}" />
      </div>
      <div class="featured-info">
        <span class="section-eyebrow">Editor's Pick</span>
        <h2>${escapeHtml(featured.name)}</h2>
        <p class="featured-desc">${escapeHtml(featured.description)}</p>

        <div class="featured-highlights">
          ${featured.details.map((d) => `<div class="featured-highlight-item">&#10022; ${escapeHtml(d)}</div>`).join('')}
        </div>

        <div class="featured-price-block">
          <span class="price-current">${formatINR(featured.price)}</span>
          <span class="price-original">${formatINR(featured.originalPrice)}</span>
          <span class="price-save-pct">${discountPct}% OFF</span>
        </div>

        <div class="featured-actions">
          <button type="button" class="btn btn-primary" data-add-cart="${escapeHtml(featured.id)}">Add to Cart</button>
          <button type="button" class="btn btn-soft" data-open-product="${escapeHtml(featured.id)}">Shop Now &amp; View Details</button>
        </div>
      </div>
    `;
    attachImageFallbacks(dom.featuredSpotlight);
  }

  function renderBenefits() {
    const icons = {
      truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>',
      refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>',
      shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>',
      sparkle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>'
    };

    dom.benefitsGrid.innerHTML = DATA.BENEFITS.map(
      (b) => `
      <div class="benefit-card">
        <div class="benefit-icon">${icons[b.icon] || icons.sparkle}</div>
        <h3>${escapeHtml(b.title)}</h3>
        <p>${escapeHtml(b.description)}</p>
      </div>`
    ).join('');
  }

  function renderBlog() {
    dom.blogGrid.innerHTML = DATA.BLOG_POSTS.map(
      (post) => `
      <article class="blog-card">
        <div class="blog-thumb">
          <img src="${escapeHtml(post.image)}" alt="${escapeHtml(post.title)}" data-fallback-label="${escapeHtml(post.category)}" />
        </div>
        <div class="blog-body">
          <div class="blog-meta">${escapeHtml(post.category)} &bull; ${escapeHtml(post.readTime)}</div>
          <h3>${escapeHtml(post.title)}</h3>
          <p>${escapeHtml(post.excerpt)}</p>
          <button type="button" class="blog-read-btn" data-open-blog="${escapeHtml(post.id)}">
            Read Article <span>&rarr;</span>
          </button>
        </div>
      </article>`
    ).join('');
    attachImageFallbacks(dom.blogGrid);
  }

  /* ========================================================================
     SPA Views: Storefront, Product Details Page, Checkout Page
     ======================================================================== */

  function setActiveView(viewName) {
    state.currentView = viewName;
    dom.storefrontView.style.display = viewName === 'storefront' ? 'block' : 'none';
    dom.productDetailView.classList.toggle('active', viewName === 'product');
    dom.checkoutView.classList.toggle('active', viewName === 'checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openProductDetailPage(productId) {
    const product = getProductById(productId);
    if (!product) return;

    state.currentProductId = productId;
    window.location.hash = `product/${productId}`;
    setActiveView('product');
    renderProductDetailPage(productId);
  }

  function renderProductDetailPage(productId) {
    const product = getProductById(productId);
    if (!product) return;

    const discountPct = getDiscountPct(product);
    const isWishlisted = state.wishlist.includes(product.id);
    const related = DATA.PRODUCTS.filter((p) => p.id !== product.id).slice(0, 4);

    let selectedSize = product.sizes[0];
    let selectedColor = product.colors[0];
    let qty = 1;

    dom.productDetailContainer.innerHTML = `
      <div class="breadcrumb-bar">
        <button type="button" id="pdpBackHomeBtn">Home</button>
        <span>/</span>
        <button type="button" id="pdpBackCatBtn">${escapeHtml(product.category)}</button>
        <span>/</span>
        <span>${escapeHtml(product.name)}</span>
      </div>

      <div class="pdp-grid">
        <div class="pdp-gallery">
          ${discountPct > 0 ? `<span class="discount-badge">${discountPct}% OFF</span>` : ''}
          <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" data-fallback-label="${escapeHtml(product.name)}" />
        </div>

        <div class="pdp-info">
          <div class="product-cat-label">${escapeHtml(product.category)}</div>
          <h1>${escapeHtml(product.name)}</h1>

          <div class="product-rating">
            <span class="stars">${renderStars(product.rating)}</span>
            <span>${product.rating.toFixed(1)} &bull; ${product.reviews} Verified Reviews</span>
          </div>

          <div class="pdp-price-box">
            <span class="price-current">${formatINR(product.price)}</span>
            <span class="price-original">${formatINR(product.originalPrice)}</span>
            ${discountPct > 0 ? `<span class="price-save-pct">Save ${discountPct}% (${formatINR(product.originalPrice - product.price)})</span>` : ''}
          </div>

          <p style="color:var(--text-dark);line-height:1.7;margin-bottom:24px;">${escapeHtml(product.description)}</p>

          <div class="pdp-option-label">Select Size</div>
          <div class="size-pills" id="pdpSizePills">
            ${product.sizes
              .map(
                (sz, i) =>
                  `<button type="button" class="size-pill ${i === 0 ? 'active' : ''}" data-pdp-size="${escapeHtml(sz)}">${escapeHtml(sz)}</button>`
              )
              .join('')}
          </div>

          <div class="pdp-option-label">Select Color</div>
          <div class="size-pills" id="pdpColorPills">
            ${product.colors
              .map(
                (col, i) =>
                  `<button type="button" class="size-pill ${i === 0 ? 'active' : ''}" data-pdp-color="${escapeHtml(col)}">${escapeHtml(col)}</button>`
              )
              .join('')}
          </div>

          <div class="pdp-option-label">Quantity</div>
          <div class="qty-control" style="margin-bottom:10px;">
            <button type="button" id="pdpQtyMinus">&minus;</button>
            <span id="pdpQtyValue">1</span>
            <button type="button" id="pdpQtyPlus">+</button>
          </div>

          <div class="pdp-actions">
            <button type="button" class="btn btn-primary" id="pdpAddCartBtn">Add to Cart</button>
            <button type="button" class="btn btn-accent" id="pdpBuyNowBtn">Buy Now</button>
            <button type="button" class="btn btn-soft" id="pdpWishlistBtn">
              ${isWishlisted ? '&#9829; Wishlisted' : '&#9825; Save to Wishlist'}
            </button>
          </div>

          <div class="pdp-specs">
            <strong>Craft &amp; Care Highlights:</strong>
            ${product.details.map((line) => `<div>&#10003; ${escapeHtml(line)}</div>`).join('')}
          </div>
        </div>
      </div>

      <div style="margin-top:68px;">
        <div class="section-header">
          <div>
            <span class="section-eyebrow">Complete The Look</span>
            <h2 class="section-title">You May Also Love</h2>
          </div>
        </div>
        <div class="product-grid">
          ${related.map(buildProductCardHtml).join('')}
        </div>
      </div>
    `;

    attachImageFallbacks(dom.productDetailContainer);

    document.getElementById('pdpBackHomeBtn').addEventListener('click', () => navigateToSection('home'));
    document.getElementById('pdpBackCatBtn').addEventListener('click', () => {
      selectCategoryAndScroll(product.category);
    });

    const sizeContainer = document.getElementById('pdpSizePills');
    sizeContainer.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-pdp-size]');
      if (!btn) return;
      selectedSize = btn.dataset.pdpSize;
      sizeContainer.querySelectorAll('.size-pill').forEach((el) => el.classList.remove('active'));
      btn.classList.add('active');
    });

    const colorContainer = document.getElementById('pdpColorPills');
    colorContainer.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-pdp-color]');
      if (!btn) return;
      selectedColor = btn.dataset.pdpColor;
      colorContainer.querySelectorAll('.size-pill').forEach((el) => el.classList.remove('active'));
      btn.classList.add('active');
    });

    const qtyDisplay = document.getElementById('pdpQtyValue');
    document.getElementById('pdpQtyMinus').addEventListener('click', () => {
      qty = Math.max(1, qty - 1);
      qtyDisplay.textContent = String(qty);
    });
    document.getElementById('pdpQtyPlus').addEventListener('click', () => {
      qty += 1;
      qtyDisplay.textContent = String(qty);
    });

    document.getElementById('pdpAddCartBtn').addEventListener('click', () => {
      addToCart(product.id, qty, selectedSize, selectedColor);
    });
    document.getElementById('pdpBuyNowBtn').addEventListener('click', () => {
      addToCart(product.id, qty, selectedSize, selectedColor);
      openCheckoutPage();
    });
    document.getElementById('pdpWishlistBtn').addEventListener('click', () => {
      toggleWishlist(product.id);
    });
  }

  function openCheckoutPage() {
    window.location.hash = 'checkout';
    setActiveView('checkout');
    renderCheckoutView();
  }

  function renderCheckoutView() {
    const totals = computeCartTotals();

    if (state.cart.length === 0) {
      dom.checkoutContainer.innerHTML = `
        <div class="order-confirmation-box">
          <h2 style="font-family:var(--font-display);font-size:2rem;margin-bottom:10px;">Your Bag is Empty</h2>
          <p style="color:var(--text-muted);margin-bottom:24px;">Add your favorite pieces from STYLE NEST before proceeding to checkout.</p>
          <button type="button" class="btn btn-primary" id="checkoutBackShopBtn">Explore Collection</button>
        </div>
      `;
      document.getElementById('checkoutBackShopBtn').addEventListener('click', () => navigateToSection('shop'));
      return;
    }

    const paymentOptions = ['UPI', 'Credit / Debit Card', 'Net Banking', 'Cash on Delivery'];

    dom.checkoutContainer.innerHTML = `
      <div class="breadcrumb-bar">
        <button type="button" id="checkoutBackHomeBtn">Home</button>
        <span>/</span>
        <button type="button" id="checkoutEditCartBtn">Shopping Bag</button>
        <span>/</span>
        <span>Checkout</span>
      </div>

      <div class="checkout-grid">
        <div>
          <form id="checkoutOrderForm">
            <div class="checkout-card">
              <h2>1. Shipping Details</h2>
              <div class="form-grid">
                <div class="form-group">
                  <label for="coName">Full Name</label>
                  <input type="text" id="coName" class="form-control" value="${escapeHtml(state.profile.name === 'Guest Shopper' ? '' : state.profile.name)}" placeholder="e.g., Ananya Sharma" required />
                </div>
                <div class="form-group">
                  <label for="coPhone">Mobile Number</label>
                  <input type="tel" id="coPhone" class="form-control" value="${escapeHtml(state.profile.phone)}" placeholder="10-digit mobile number" required />
                </div>
                <div class="form-group full">
                  <label for="coEmail">Email Address</label>
                  <input type="email" id="coEmail" class="form-control" value="${escapeHtml(state.profile.email === 'guest@stylenest.in' ? '' : state.profile.email)}" placeholder="for order updates & invoice" required />
                </div>
                <div class="form-group full">
                  <label for="coAddress">Street Address &amp; Landmark</label>
                  <input type="text" id="coAddress" class="form-control" placeholder="House/Flat No, Street, Area" required />
                </div>
                <div class="form-group">
                  <label for="coCity">City</label>
                  <input type="text" id="coCity" class="form-control" placeholder="Bengaluru" required />
                </div>
                <div class="form-group">
                  <label for="coPin">PIN Code</label>
                  <input type="text" id="coPin" class="form-control" placeholder="560038" maxlength="6" required />
                </div>
              </div>
            </div>

            <div class="checkout-card">
              <h2>2. Payment Method</h2>
              <div class="payment-methods" id="paymentMethodsGrid">
                ${paymentOptions
                  .map(
                    (method) => `
                    <div class="payment-option ${state.selectedPayment === method ? 'active' : ''}" data-pay-method="${escapeHtml(method)}">
                      <span>${state.selectedPayment === method ? '&#9679;' : '&#9675;'}</span>
                      <span>${escapeHtml(method)}</span>
                    </div>`
                  )
                  .join('')}
              </div>
            </div>

            <button type="submit" class="btn btn-primary btn-full" style="padding:16px 28px;font-size:1rem;">
              Place Order &bull; ${formatINR(totals.finalPayable)}
            </button>
          </form>
        </div>

        <aside class="checkout-card">
          <h2>Order Summary (${totals.itemCount})</h2>
          <div class="checkout-summary-items">
            ${state.cart
              .map((entry) => {
                const product = getProductById(entry.productId);
                if (!product) return '';
                return `
                  <div class="checkout-mini-item">
                    <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" data-fallback-label="${escapeHtml(product.name)}" />
                    <div style="flex:1;">
                      <strong style="display:block;">${escapeHtml(product.name)}</strong>
                      <span style="font-size:0.78rem;color:var(--text-muted);">${escapeHtml(entry.size)} &bull; ${escapeHtml(entry.color)} &times; ${entry.qty}</span>
                    </div>
                    <strong>${formatINR(product.price * entry.qty)}</strong>
                  </div>
                `;
              })
              .join('')}
          </div>

          <div class="promo-apply-row">
            <input type="text" id="promoCodeInput" class="form-control" placeholder="Promo code (try NEST10)" value="${escapeHtml(state.promoCode)}" />
            <button type="button" class="btn btn-soft btn-sm" id="applyPromoBtn">Apply</button>
          </div>

          <div class="summary-line">
            <span>Total MRP</span>
            <span>${formatINR(totals.originalTotal)}</span>
          </div>
          <div class="summary-line discount">
            <span>Product Discount</span>
            <span>&minus; ${formatINR(totals.productDiscount)}</span>
          </div>
          ${
            totals.promoDiscount > 0
              ? `<div class="summary-line discount">
                   <span>Promo (${escapeHtml(state.promoCode)})</span>
                   <span>&minus; ${formatINR(totals.promoDiscount)}</span>
                 </div>`
              : ''
          }
          <div class="summary-line">
            <span>Delivery Charges</span>
            <span>${totals.shippingFee === 0 ? '<strong style="color:var(--success);">FREE</strong>' : formatINR(totals.shippingFee)}</span>
          </div>
          <div class="summary-line total">
            <span>Final Payable Amount</span>
            <span>${formatINR(totals.finalPayable)}</span>
          </div>
          <p style="font-size:0.82rem;color:var(--success);font-weight:600;text-align:center;">
            You are saving ${formatINR(totals.totalSavings)} on this order!
          </p>
        </aside>
      </div>
    `;

    attachImageFallbacks(dom.checkoutContainer);

    document.getElementById('checkoutBackHomeBtn').addEventListener('click', () => navigateToSection('home'));
    document.getElementById('checkoutEditCartBtn').addEventListener('click', openCartDrawer);

    const payGrid = document.getElementById('paymentMethodsGrid');
    payGrid.addEventListener('click', (e) => {
      const opt = e.target.closest('[data-pay-method]');
      if (!opt) return;
      state.selectedPayment = opt.dataset.payMethod;
      renderCheckoutView();
    });

    document.getElementById('applyPromoBtn').addEventListener('click', () => {
      const code = (document.getElementById('promoCodeInput').value || '').trim().toUpperCase();
      if (!code) {
        state.promoCode = '';
        saveJson(STORAGE_KEYS.PROMO, '');
        renderCartUI(false);
        renderCheckoutView();
        showToast('Promo code cleared');
        return;
      }
      if (PROMO_CODES[code]) {
        state.promoCode = code;
        saveJson(STORAGE_KEYS.PROMO, code);
        renderCartUI(false);
        renderCheckoutView();
        showToast(`Applied ${PROMO_CODES[code].label}`);
      } else {
        showToast('Invalid code. Try NEST10 for 10% extra off');
      }
    });

    document.getElementById('checkoutOrderForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const customerName = document.getElementById('coName').value.trim();
      const customerPhone = document.getElementById('coPhone').value.trim();
      const customerEmail = document.getElementById('coEmail').value.trim();
      const city = document.getElementById('coCity').value.trim();

      const orderId = 'SN-' + Math.floor(100000 + Math.random() * 900000);
      const orderRecord = {
        id: orderId,
        date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
        customerName,
        city,
        paymentMethod: state.selectedPayment,
        items: state.cart.map((item) => {
          const p = getProductById(item.productId);
          return {
            name: p ? p.name : item.productId,
            qty: item.qty,
            size: item.size,
            price: p ? p.price : 0
          };
        }),
        totalPaid: totals.finalPayable,
        saved: totals.totalSavings
      };

      state.profile = { name: customerName, email: customerEmail, phone: customerPhone };
      state.orders.unshift(orderRecord);
      state.cart = [];
      state.promoCode = '';

      saveJson(STORAGE_KEYS.PROFILE, state.profile);
      saveJson(STORAGE_KEYS.ORDERS, state.orders);
      saveJson(STORAGE_KEYS.CART, state.cart);
      saveJson(STORAGE_KEYS.PROMO, '');

      renderCartUI(false);
      showToast(`Order ${orderId} confirmed!`);

      dom.checkoutContainer.innerHTML = `
        <div class="order-confirmation-box">
          <div class="order-check-circle">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <span class="section-eyebrow" style="justify-content:center;">Order Confirmed</span>
          <h1 style="font-family:var(--font-display);font-size:2.2rem;margin-bottom:10px;">Thank You, ${escapeHtml(customerName)}!</h1>
          <p style="color:var(--text-dark);margin-bottom:20px;">
            Your STYLE NEST order <strong>${escapeHtml(orderId)}</strong> has been confirmed via <strong>${escapeHtml(orderRecord.paymentMethod)}</strong>.
          </p>
          <div style="background:var(--baby-pink-tint);border:1px solid var(--border-light);border-radius:var(--radius-md);padding:18px;margin-bottom:26px;text-align:left;">
            <div class="summary-line"><span>Order ID</span><strong>${escapeHtml(orderId)}</strong></div>
            <div class="summary-line"><span>Delivering To</span><strong>${escapeHtml(city)}</strong></div>
            <div class="summary-line"><span>Total Savings</span><strong style="color:var(--success);">${formatINR(orderRecord.saved)}</strong></div>
            <div class="summary-line total" style="margin-bottom:0;"><span>Amount Payable</span><span>${formatINR(orderRecord.totalPaid)}</span></div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:12px;justify-content:center;">
            <button type="button" class="btn btn-primary" id="confContinueBtn">Continue Shopping</button>
            <button type="button" class="btn btn-soft" id="confOrdersBtn">View Order History</button>
          </div>
        </div>
      `;

      document.getElementById('confContinueBtn').addEventListener('click', () => navigateToSection('shop'));
      document.getElementById('confOrdersBtn').addEventListener('click', () => openAccountModal('orders'));
    });
  }

  /* ========================================================================
     Modals: Account (Profile / Wishlist / Orders), Blog Article, Support Docs
     ======================================================================== */

  function openModal(title, bodyHtml) {
    dom.appModalTitle.textContent = title;
    dom.appModalBody.innerHTML = bodyHtml;
    attachImageFallbacks(dom.appModalBody);
    dom.appModalOverlay.classList.add('open');
  }

  function closeModal() {
    dom.appModalOverlay.classList.remove('open');
  }

  function openAccountModal(initialTab) {
    const activeTab = initialTab || 'wishlist';

    function renderAccountContent(tab) {
      const wishlistProducts = state.wishlist.map(getProductById).filter(Boolean);

      let tabBody = '';
      if (tab === 'wishlist') {
        if (wishlistProducts.length === 0) {
          tabBody = `
            <div style="text-align:center;padding:30px 10px;">
              <p style="color:var(--text-muted);margin-bottom:16px;">No items saved in your wishlist yet. Tap the heart icon on any product!</p>
              <button type="button" class="btn btn-primary btn-sm" id="modalBrowseWishlistBtn">Browse Bestsellers</button>
            </div>`;
        } else {
          tabBody = `<div class="modal-list">${wishlistProducts
            .map(
              (p) => `
              <div class="wishlist-row">
                <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" data-fallback-label="${escapeHtml(p.name)}" />
                <div class="wishlist-row-info">
                  <strong>${escapeHtml(p.name)}</strong>
                  <span style="font-size:0.86rem;color:var(--accent-pink-deep);font-weight:700;">${formatINR(p.price)}</span>
                  <span style="font-size:0.78rem;color:var(--text-muted);text-decoration:line-through;margin-left:6px;">${formatINR(p.originalPrice)}</span>
                </div>
                <div class="wishlist-row-actions">
                  <button type="button" class="btn btn-primary btn-sm" data-modal-add-cart="${escapeHtml(p.id)}">Add</button>
                  <button type="button" class="btn btn-soft btn-sm" data-modal-remove-wish="${escapeHtml(p.id)}">&times;</button>
                </div>
              </div>`
            )
            .join('')}</div>`;
        }
      } else if (tab === 'orders') {
        if (state.orders.length === 0) {
          tabBody = `<p style="color:var(--text-muted);text-align:center;padding:28px 10px;">You haven't placed an order yet. Your completed orders will appear here.</p>`;
        } else {
          tabBody = `<div class="modal-list">${state.orders
            .map(
              (ord) => `
              <div class="order-card">
                <div class="order-card-head">
                  <div>
                    <strong>${escapeHtml(ord.id)}</strong>
                    <div style="font-size:0.78rem;color:var(--text-muted);">${escapeHtml(ord.date)} &bull; ${escapeHtml(ord.paymentMethod)}</div>
                  </div>
                  <span class="order-status-pill">Confirmed</span>
                </div>
                <div style="font-size:0.86rem;color:var(--text-dark);margin-bottom:8px;">
                  ${ord.items.map((i) => `${escapeHtml(i.name)} (${escapeHtml(i.size)}) &times; ${i.qty}`).join(', ')}
                </div>
                <div style="display:flex;justify-content:space-between;font-size:0.9rem;">
                  <span style="color:var(--success);font-weight:600;">Saved ${formatINR(ord.saved)}</span>
                  <strong>Total: ${formatINR(ord.totalPaid)}</strong>
                </div>
              </div>`
            )
            .join('')}</div>`;
        }
      } else {
        tabBody = `
          <form id="profileUpdateForm">
            <div class="form-group">
              <label for="profName">Full Name</label>
              <input type="text" id="profName" class="form-control" value="${escapeHtml(state.profile.name)}" required />
            </div>
            <div class="form-group">
              <label for="profEmail">Email Address</label>
              <input type="email" id="profEmail" class="form-control" value="${escapeHtml(state.profile.email)}" required />
            </div>
            <div class="form-group">
              <label for="profPhone">Phone Number</label>
              <input type="tel" id="profPhone" class="form-control" value="${escapeHtml(state.profile.phone)}" placeholder="+91 98765 43210" />
            </div>
            <button type="submit" class="btn btn-primary btn-sm">Save Profile</button>
          </form>
        `;
      }

      openModal(
        'My STYLE NEST Account',
        `
          <div class="tabs-row">
            <button type="button" class="tab-btn ${tab === 'wishlist' ? 'active' : ''}" data-acc-tab="wishlist">Wishlist (${wishlistProducts.length})</button>
            <button type="button" class="tab-btn ${tab === 'orders' ? 'active' : ''}" data-acc-tab="orders">My Orders (${state.orders.length})</button>
            <button type="button" class="tab-btn ${tab === 'profile' ? 'active' : ''}" data-acc-tab="profile">Profile</button>
          </div>
          ${tabBody}
        `
      );

      dom.appModalBody.querySelectorAll('[data-acc-tab]').forEach((btn) => {
        btn.addEventListener('click', () => renderAccountContent(btn.dataset.accTab));
      });

      const browseBtn = document.getElementById('modalBrowseWishlistBtn');
      if (browseBtn) {
        browseBtn.addEventListener('click', () => {
          closeModal();
          navigateToSection('shop');
        });
      }

      dom.appModalBody.querySelectorAll('[data-modal-add-cart]').forEach((btn) => {
        btn.addEventListener('click', () => {
          addToCart(btn.dataset.modalAddCart, 1);
        });
      });

      dom.appModalBody.querySelectorAll('[data-modal-remove-wish]').forEach((btn) => {
        btn.addEventListener('click', () => {
          toggleWishlist(btn.dataset.modalRemoveWish);
          renderAccountContent('wishlist');
        });
      });

      const profForm = document.getElementById('profileUpdateForm');
      if (profForm) {
        profForm.addEventListener('submit', (e) => {
          e.preventDefault();
          state.profile = {
            name: document.getElementById('profName').value.trim(),
            email: document.getElementById('profEmail').value.trim(),
            phone: document.getElementById('profPhone').value.trim()
          };
          saveJson(STORAGE_KEYS.PROFILE, state.profile);
          showToast('Profile details updated');
        });
      }
    }

    renderAccountContent(activeTab);
  }

  function openBlogModal(postId) {
    const post = DATA.BLOG_POSTS.find((p) => p.id === postId);
    if (!post) return;
    openModal(
      post.category,
      `
        <img class="blog-article-cover" src="${escapeHtml(post.image)}" alt="${escapeHtml(post.title)}" data-fallback-label="${escapeHtml(post.title)}" />
        <div class="blog-meta">${escapeHtml(post.date)} &bull; ${escapeHtml(post.readTime)}</div>
        <h2 style="font-family:var(--font-display);font-size:1.65rem;margin-bottom:14px;">${escapeHtml(post.title)}</h2>
        <div class="blog-article-text">
          ${post.content.map((para) => `<p>${escapeHtml(para)}</p>`).join('')}
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="blogShopEditBtn">Shop Featured Pieces</button>
      `
    );
    document.getElementById('blogShopEditBtn').addEventListener('click', () => {
      closeModal();
      navigateToSection('shop');
    });
  }

  function openSupportModal(docKey) {
    const doc = DATA.SUPPORT_DOCS[docKey];
    if (!doc) return;
    openModal(
      doc.title,
      `<div class="modal-list">${doc.sections
        .map(
          (item) => `
          <div class="faq-item">
            <h4>${escapeHtml(item.q)}</h4>
            <p>${escapeHtml(item.a)}</p>
          </div>`
        )
        .join('')}</div>`
    );
  }

  /* ========================================================================
     Navigation, Drawers & Countdown
     ======================================================================== */

  function openCartDrawer() {
    dom.drawerBackdrop.classList.add('open');
    dom.cartDrawer.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeAllDrawers() {
    dom.drawerBackdrop.classList.remove('open');
    dom.cartDrawer.classList.remove('open');
    dom.mobileNavDrawer.classList.remove('open');
    document.body.style.overflow = '';
  }

  function navigateToSection(sectionId) {
    if (state.currentView !== 'storefront') {
      setActiveView('storefront');
    }
    window.location.hash = sectionId;
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    updateActiveNavLink(sectionId);
  }

  function updateActiveNavLink(sectionId) {
    document.querySelectorAll('.main-nav .nav-link').forEach((link) => {
      link.classList.toggle('active', link.dataset.nav === sectionId);
    });
  }

  function selectCategoryAndScroll(categoryName) {
    state.activeCategory = categoryName;
    if (state.currentView !== 'storefront') {
      setActiveView('storefront');
    }
    renderCategories();
    renderFilterPills();
    renderProducts();
    const shopEl = document.getElementById('shop');
    if (shopEl) {
      shopEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function startSaleCountdown() {
    const targetTime = Date.now() + (2 * 86400 + 14 * 3600 + 38 * 60 + 45) * 1000;
    const elDays = document.getElementById('cdDays');
    const elHours = document.getElementById('cdHours');
    const elMins = document.getElementById('cdMins');
    const elSecs = document.getElementById('cdSecs');
    if (!elDays || !elHours || !elMins || !elSecs) return;

    function tick() {
      const diff = Math.max(0, targetTime - Date.now());
      const days = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      const secs = Math.floor((diff % 60000) / 1000);

      elDays.textContent = String(days).padStart(2, '0');
      elHours.textContent = String(hours).padStart(2, '0');
      elMins.textContent = String(mins).padStart(2, '0');
      elSecs.textContent = String(secs).padStart(2, '0');
    }

    tick();
    setInterval(tick, 1000);
  }

  function handleRouteFromHash() {
    const hash = (window.location.hash || '').replace(/^#/, '');
    if (hash.startsWith('product/')) {
      const id = hash.slice('product/'.length);
      if (getProductById(id)) {
        state.currentProductId = id;
        setActiveView('product');
        renderProductDetailPage(id);
        return;
      }
    }
    if (hash === 'checkout') {
      setActiveView('checkout');
      renderCheckoutView();
      return;
    }
    if (state.currentView !== 'storefront') {
      setActiveView('storefront');
    }
  }

  /* ========================================================================
     Event Binding & Initialization
     ======================================================================== */

  function bindEvents() {
    window.addEventListener('scroll', () => {
      dom.siteHeader.classList.toggle('scrolled', window.scrollY > 12);
    });

    window.addEventListener('hashchange', handleRouteFromHash);

    // Global delegated clicks
    document.addEventListener('click', (e) => {
      const addCartBtn = e.target.closest('[data-add-cart]');
      if (addCartBtn) {
        e.stopPropagation();
        addToCart(addCartBtn.dataset.addCart, 1);
        return;
      }

      const wishlistBtn = e.target.closest('[data-toggle-wishlist]');
      if (wishlistBtn) {
        e.stopPropagation();
        toggleWishlist(wishlistBtn.dataset.toggleWishlist);
        return;
      }

      const openProdEl = e.target.closest('[data-open-product]');
      if (openProdEl) {
        openProductDetailPage(openProdEl.dataset.openProduct);
        return;
      }

      const catSelectEl = e.target.closest('[data-cat-select]');
      if (catSelectEl) {
        selectCategoryAndScroll(catSelectEl.dataset.catSelect);
        return;
      }

      const filterPill = e.target.closest('[data-filter-cat]');
      if (filterPill) {
        state.activeCategory = filterPill.dataset.filterCat;
        renderCategories();
        renderFilterPills();
        renderProducts();
        return;
      }

      const qtyBtn = e.target.closest('[data-cart-qty]');
      if (qtyBtn) {
        updateCartQty(Number(qtyBtn.dataset.cartQty), Number(qtyBtn.dataset.delta));
        return;
      }

      const removeBtn = e.target.closest('[data-cart-remove]');
      if (removeBtn) {
        removeFromCart(Number(removeBtn.dataset.cartRemove));
        return;
      }

      const blogBtn = e.target.closest('[data-open-blog]');
      if (blogBtn) {
        openBlogModal(blogBtn.dataset.openBlog);
        return;
      }

      const supportBtn = e.target.closest('[data-support]');
      if (supportBtn) {
        openSupportModal(supportBtn.dataset.support);
        return;
      }

      const socialLink = e.target.closest('[data-social]');
      if (socialLink) {
        e.preventDefault();
        showToast(`Follow @stylenest.in on ${socialLink.dataset.social}`);
        return;
      }

      const navEl = e.target.closest('[data-nav]');
      if (navEl) {
        e.preventDefault();
        closeAllDrawers();
        navigateToSection(navEl.dataset.nav);
      }
    });

    // Search bar toggle & sync
    dom.searchToggleBtn.addEventListener('click', () => {
      const willOpen = !dom.headerSearchBar.classList.contains('open');
      dom.headerSearchBar.classList.toggle('open', willOpen);
      dom.searchToggleBtn.setAttribute('aria-expanded', String(willOpen));
      if (willOpen) {
        setTimeout(() => dom.headerSearchInput.focus(), 80);
      }
    });

    dom.headerSearchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      state.searchQuery = dom.headerSearchInput.value;
      dom.shopSearchInput.value = state.searchQuery;
      renderProducts();
      navigateToSection('shop');
    });

    dom.headerSearchInput.addEventListener('input', () => {
      state.searchQuery = dom.headerSearchInput.value;
      dom.shopSearchInput.value = state.searchQuery;
      renderProducts();
    });

    dom.shopSearchInput.addEventListener('input', () => {
      state.searchQuery = dom.shopSearchInput.value;
      dom.headerSearchInput.value = state.searchQuery;
      renderProducts();
    });

    dom.sortSelect.addEventListener('change', () => {
      state.sortBy = dom.sortSelect.value;
      renderProducts();
    });

    // Hero & Sale CTAs
    document.getElementById('heroShopNowBtn').addEventListener('click', () => navigateToSection('shop'));
    document.getElementById('heroBrowseNewBtn').addEventListener('click', () => {
      selectCategoryAndScroll('All');
    });
    document.getElementById('heroViewSaleBtn').addEventListener('click', () => navigateToSection('sale'));
    document.getElementById('viewAllCategoriesBtn').addEventListener('click', () => selectCategoryAndScroll('All'));
    document.getElementById('shopSaleBtn').addEventListener('click', () => selectCategoryAndScroll('Sale'));

    // Cart Drawer & Mobile Menu
    dom.cartOpenBtn.addEventListener('click', openCartDrawer);
    dom.cartCloseBtn.addEventListener('click', closeAllDrawers);
    dom.drawerBackdrop.addEventListener('click', closeAllDrawers);

    dom.mobileMenuBtn.addEventListener('click', () => {
      dom.drawerBackdrop.classList.add('open');
      dom.mobileNavDrawer.classList.add('open');
      document.body.style.overflow = 'hidden';
    });
    dom.mobileNavCloseBtn.addEventListener('click', closeAllDrawers);

    // Account & Modals
    dom.accountBtn.addEventListener('click', () => openAccountModal('wishlist'));
    dom.footerAccountBtn.addEventListener('click', () => openAccountModal('orders'));
    dom.mobileAccountBtn.addEventListener('click', () => {
      closeAllDrawers();
      openAccountModal('wishlist');
    });
    dom.appModalCloseBtn.addEventListener('click', closeModal);
    dom.appModalOverlay.addEventListener('click', (e) => {
      if (e.target === dom.appModalOverlay) closeModal();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeAllDrawers();
        closeModal();
        return;
      }
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-cat-select]')) {
        e.preventDefault();
        selectCategoryAndScroll(e.target.dataset.catSelect);
      }
    });

    // Newsletter & Contact Forms
    dom.newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = dom.newsletterEmail.value.trim();
      if (!email) return;
      dom.newsletterFeedback.textContent = `Welcome to STYLE NEST! Exclusive updates will arrive at ${email}.`;
      dom.newsletterEmail.value = '';
      showToast('Subscribed to STYLE NEST VIP list');
    });

    dom.contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('contactName').value.trim();
      dom.contactForm.reset();
      showToast(`Thank you, ${name || 'friend'}! Our concierge will reply shortly.`);
    });
  }

  function init() {
    attachImageFallbacks(document);
    renderCategories();
    renderFilterPills();
    renderProducts();
    renderFeaturedSpotlight();
    renderBenefits();
    renderBlog();
    renderCartUI(false);
    renderWishlistBadge();
    startSaleCountdown();
    bindEvents();
    handleRouteFromHash();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
