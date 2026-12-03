import {
  CATEGORY_LABELS,
  HERO_FEATURED_PLATE,
  PLATES,
  REGIONS,
  estimateCustomPlatePrice,
  formatPlateTitle,
  formatUzs,
} from './data.js';

const CART_STORAGE_KEY = 'avtoraqam_cart_v1';

const state = {
  category: 'all',
  region: 'all',
  search: '',
  sort: 'featured',
  cart: loadCart(),
  activePdpId: null,
  builder: {
    format: 'individual',
    region: '01',
    letter1: 'Z',
    digits: '777',
    letters2: 'ZZ',
    letters3: 'AAA',
  },
};

function loadCart() {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCart() {
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.cart));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderUzPlate(plate, size = 'md') {
  const region = escapeHtml(plate.region || '01');
  const mainHtml =
    plate.format === 'legal'
      ? `<span class="uz-plate-digits">${escapeHtml(plate.digits)}</span><span class="uz-plate-letters">${escapeHtml(plate.letters3)}</span>`
      : `<span class="uz-plate-letters">${escapeHtml(plate.letter1)}</span><span class="uz-plate-digits">${escapeHtml(plate.digits)}</span><span class="uz-plate-letters">${escapeHtml(plate.letters2)}</span>`;

  return `
    <div class="uz-plate uz-plate--${size}" aria-label="Davlat raqami ${escapeHtml(formatPlateTitle(plate))}">
      <div class="uz-plate-region">${region}</div>
      <div class="uz-plate-main">${mainHtml}</div>
      <div class="uz-plate-flag-col" aria-hidden="true">
        <span class="uz-flag-icon">
          <span class="uz-flag-blue"></span>
          <span class="uz-flag-red"></span>
          <span class="uz-flag-white"></span>
          <span class="uz-flag-red"></span>
          <span class="uz-flag-green"></span>
        </span>
        <span class="uz-code-text">UZ</span>
      </div>
    </div>
  `;
}

let toastTimer = null;
function showToast(message) {
  const toastEl = document.getElementById('toast');
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.hidden = false;
  if (toastTimer) {
    window.clearTimeout(toastTimer);
  }
  toastTimer = window.setTimeout(() => {
    toastEl.hidden = true;
  }, 2600);
}

function isInCart(plateId) {
  return state.cart.some((item) => item.id === plateId);
}

function addToCart(plate) {
  if (isInCart(plate.id)) {
    showToast(`${formatPlateTitle(plate)} allaqachon savatda`);
    return;
  }
  state.cart.push({ ...plate });
  saveCart();
  updateCartUI();
  renderCatalog();
  showToast(`${formatPlateTitle(plate)} savatga qo'shildi`);
}

function removeFromCart(plateId) {
  state.cart = state.cart.filter((item) => item.id !== plateId);
  saveCart();
  updateCartUI();
  renderCatalog();
}

function getFilteredPlates() {
  const query = state.search.trim().toUpperCase();
  const filtered = PLATES.filter((plate) => {
    if (state.category !== 'all' && plate.category !== state.category) {
      return false;
    }
    if (state.region !== 'all' && plate.region !== state.region) {
      return false;
    }
    if (query) {
      const fullTitle = formatPlateTitle(plate).toUpperCase().replace(/\s+/g, '');
      const normalizedQuery = query.replace(/\s+/g, '');
      const regionName = (REGIONS[plate.region] || '').toUpperCase();
      return fullTitle.includes(normalizedQuery) || regionName.includes(query);
    }
    return true;
  });

  if (state.sort === 'price-asc') {
    filtered.sort((a, b) => a.price - b.price);
  } else if (state.sort === 'price-desc') {
    filtered.sort((a, b) => b.price - a.price);
  }

  return filtered;
}

function renderHeroFeaturedPlate() {
  const container = document.getElementById('hero-featured-plate');
  if (!container) return;
  container.innerHTML = renderUzPlate(HERO_FEATURED_PLATE, 'md');
  container.style.cursor = 'pointer';
  container.setAttribute('role', 'button');
  container.setAttribute('tabindex', '0');
  container.setAttribute('aria-label', `${formatPlateTitle(HERO_FEATURED_PLATE)} tafsilotlarini ko'rish`);
  container.addEventListener('click', () => openPdpModal(HERO_FEATURED_PLATE));
  container.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openPdpModal(HERO_FEATURED_PLATE);
    }
  });
}

function renderCatalog() {
  const grid = document.getElementById('catalog-grid');
  const emptyState = document.getElementById('catalog-empty');
  const countEl = document.getElementById('catalog-results-count');
  if (!grid || !emptyState || !countEl) return;

  const items = getFilteredPlates();
  countEl.textContent = `${items.length} ta raqam topildi`;

  if (items.length === 0) {
    grid.innerHTML = '';
    emptyState.hidden = false;
    return;
  }

  emptyState.hidden = true;
  grid.innerHTML = items
    .map((plate) => {
      const title = formatPlateTitle(plate);
      const regionName = REGIONS[plate.region] || plate.region;
      const categoryLabel = CATEGORY_LABELS[plate.category] || plate.category;
      const added = isInCart(plate.id);

      return `
        <article class="plate-card" data-plate-id="${escapeHtml(plate.id)}">
          <div class="plate-card-stage" data-action="inspect" data-id="${escapeHtml(plate.id)}">
            ${renderUzPlate(plate, 'md')}
          </div>
          <div class="plate-card-body">
            <p class="plate-card-meta">${escapeHtml(regionName)} · ${escapeHtml(categoryLabel)} · Mavjud</p>
            <h3 class="plate-card-title">${escapeHtml(title)}</h3>
            <div class="plate-card-footer">
              <span class="plate-card-price">${escapeHtml(formatUzs(plate.price))}</span>
              <div class="plate-card-actions">
                <button type="button" class="btn-card-detail" data-action="inspect" data-id="${escapeHtml(plate.id)}">
                  Batafsil
                </button>
                <button
                  type="button"
                  class="btn-card-add ${added ? 'is-added' : ''}"
                  data-action="add"
                  data-id="${escapeHtml(plate.id)}"
                >
                  ${added ? 'Savatda' : 'Savatga'}
                </button>
              </div>
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

function openPdpModal(plate) {
  const modal = document.getElementById('pdp-modal');
  const plateWrap = document.getElementById('pdp-plate-render');
  const kickerEl = document.getElementById('pdp-kicker');
  const titleEl = document.getElementById('pdp-title');
  const priceEl = document.getElementById('pdp-price');
  const descEl = document.getElementById('pdp-description');
  const specsEl = document.getElementById('pdp-specs');
  const addBtn = document.getElementById('pdp-add-btn');

  if (!modal || !plateWrap || !kickerEl || !titleEl || !priceEl || !descEl || !specsEl || !addBtn) {
    return;
  }

  state.activePdpId = plate.id;
  const regionName = REGIONS[plate.region] || plate.region;
  const formatLabel = plate.format === 'legal' ? 'Yuridik shaxs' : 'Jismoniy shaxs';
  const categoryLabel = CATEGORY_LABELS[plate.category] || 'Maxsus';

  plateWrap.innerHTML = renderUzPlate(plate, 'lg');
  kickerEl.textContent = `${regionName} (${plate.region}) · ${categoryLabel}`;
  titleEl.textContent = formatPlateTitle(plate);
  priceEl.textContent = formatUzs(plate.price);
  descEl.textContent = plate.description;

  specsEl.innerHTML = `
    <div class="pdp-spec-row"><dt>Hudud</dt><dd>${escapeHtml(regionName)} (${escapeHtml(plate.region)})</dd></div>
    <div class="pdp-spec-row"><dt>Shaxs turi</dt><dd>${escapeHtml(formatLabel)}</dd></div>
    <div class="pdp-spec-row"><dt>Toifa</dt><dd>${escapeHtml(categoryLabel)}</dd></div>
    <div class="pdp-spec-row"><dt>Rasmiylashtirish</dt><dd>${escapeHtml(plate.transferTime)}</dd></div>
    <div class="pdp-spec-row"><dt>Holati</dt><dd>Sotuvda mavjud</dd></div>
  `;

  addBtn.textContent = isInCart(plate.id) ? 'Savatga qo‘shilgan' : "Savatga qo'shish";
  addBtn.onclick = () => {
    addToCart(plate);
    addBtn.textContent = 'Savatga qo‘shilgan';
  };

  modal.hidden = false;
  document.body.style.overflow = 'hidden';
}

function closePdpModal() {
  const modal = document.getElementById('pdp-modal');
  if (!modal || modal.hidden) return;
  modal.hidden = true;
  state.activePdpId = null;
  document.body.style.overflow = '';
}

function updateCartUI() {
  const countEl = document.getElementById('header-cart-count');
  const listEl = document.getElementById('cart-items-list');
  const emptyEl = document.getElementById('cart-empty-state');
  const subtotalEl = document.getElementById('cart-subtotal');
  const proceedBtn = document.getElementById('proceed-checkout-btn');
  const footerEl = document.getElementById('cart-drawer-footer');

  if (countEl) {
    countEl.textContent = String(state.cart.length);
  }

  const total = state.cart.reduce((sum, item) => sum + item.price, 0);
  if (subtotalEl) {
    subtotalEl.textContent = formatUzs(total);
  }

  if (proceedBtn) {
    proceedBtn.disabled = state.cart.length === 0;
    proceedBtn.style.opacity = state.cart.length === 0 ? '0.5' : '1';
  }

  if (!listEl || !emptyEl || !footerEl) return;

  if (state.cart.length === 0) {
    listEl.innerHTML = '';
    emptyEl.hidden = false;
    return;
  }

  emptyEl.hidden = true;
  listEl.innerHTML = state.cart
    .map((item) => {
      const regionName = REGIONS[item.region] || item.region;
      const formatLabel = item.format === 'legal' ? 'Yuridik' : 'Jismoniy';
      return `
        <div class="cart-item">
          <div class="cart-item-left">
            ${renderUzPlate(item, 'sm')}
            <span class="cart-item-meta">${escapeHtml(regionName)} · ${escapeHtml(formatLabel)}</span>
          </div>
          <div class="cart-item-right">
            <span class="cart-item-price">${escapeHtml(formatUzs(item.price))}</span>
            <button type="button" class="cart-remove-btn" data-remove-id="${escapeHtml(item.id)}">O'chirish</button>
          </div>
        </div>
      `;
    })
    .join('');
}

function showCartView(viewName) {
  const itemsView = document.getElementById('cart-items-view');
  const checkoutForm = document.getElementById('checkout-form');
  const successView = document.getElementById('order-success-view');
  const footerEl = document.getElementById('cart-drawer-footer');

  if (!itemsView || !checkoutForm || !successView || !footerEl) return;

  itemsView.hidden = viewName !== 'cart';
  footerEl.hidden = viewName !== 'cart';
  checkoutForm.hidden = viewName !== 'checkout';
  successView.hidden = viewName !== 'success';
}

function openCartDrawer() {
  const backdrop = document.getElementById('cart-drawer-backdrop');
  if (!backdrop) return;
  showCartView('cart');
  updateCartUI();
  backdrop.hidden = false;
  document.body.style.overflow = 'hidden';
}

function closeCartDrawer() {
  const backdrop = document.getElementById('cart-drawer-backdrop');
  if (!backdrop || backdrop.hidden) return;
  backdrop.hidden = true;
  document.body.style.overflow = '';
}

function sanitizeLetters(val, maxLen) {
  return val
    .toUpperCase()
    .replace(/[^A-Z]/g, '')
    .slice(0, maxLen);
}

function sanitizeDigits(val, maxLen) {
  return val.replace(/[^0-9]/g, '').slice(0, maxLen);
}

function renderBuilderPreview() {
  const livePlateEl = document.getElementById('builder-live-plate');
  const metaEl = document.getElementById('builder-preview-meta');
  const priceEl = document.getElementById('builder-price');
  if (!livePlateEl || !metaEl || !priceEl) return;

  const previewPlate = {
    region: state.builder.region,
    format: state.builder.format,
    letter1: state.builder.letter1 || 'A',
    digits: (state.builder.digits || '777').padStart(3, '0'),
    letters2: (state.builder.letters2 || 'AA').padEnd(2, 'A'),
    letters3: (state.builder.letters3 || 'AAA').padEnd(3, 'A'),
  };

  livePlateEl.innerHTML = renderUzPlate(previewPlate, 'lg');
  const regionName = REGIONS[previewPlate.region] || previewPlate.region;
  const formatName = previewPlate.format === 'legal' ? 'Yuridik shaxs' : 'Jismoniy shaxs';
  metaEl.textContent = `${regionName} · ${formatName}`;

  const estimatedPrice = estimateCustomPlatePrice(previewPlate);
  priceEl.textContent = formatUzs(estimatedPrice);
}

function bindEvents() {
  // Category tabs
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach((other) => {
        other.classList.remove('is-active');
        other.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');
      state.category = btn.getAttribute('data-category') || 'all';
      renderCatalog();
    });
  });

  // Search, region, sort
  const searchInput = document.getElementById('plate-search');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      state.search = e.target.value;
      renderCatalog();
    });
  }

  const regionSelect = document.getElementById('region-filter');
  if (regionSelect) {
    regionSelect.addEventListener('change', (e) => {
      state.region = e.target.value;
      renderCatalog();
    });
  }

  const sortSelect = document.getElementById('sort-filter');
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      state.sort = e.target.value;
      renderCatalog();
    });
  }

  const resetBtn = document.getElementById('reset-filters-btn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      state.category = 'all';
      state.region = 'all';
      state.search = '';
      state.sort = 'featured';
      if (searchInput) searchInput.value = '';
      if (regionSelect) regionSelect.value = 'all';
      if (sortSelect) sortSelect.value = 'featured';
      document.querySelectorAll('.tab-btn').forEach((btn) => {
        const isAll = btn.getAttribute('data-category') === 'all';
        btn.classList.toggle('is-active', isAll);
        btn.setAttribute('aria-selected', String(isAll));
      });
      renderCatalog();
    });
  }

  // Catalog grid delegation
  const catalogGrid = document.getElementById('catalog-grid');
  if (catalogGrid) {
    catalogGrid.addEventListener('click', (e) => {
      const target = e.target.closest('[data-action]');
      if (!target) return;
      const action = target.getAttribute('data-action');
      const id = target.getAttribute('data-id');
      const plate = PLATES.find((item) => item.id === id);
      if (!plate) return;

      if (action === 'inspect') {
        openPdpModal(plate);
      } else if (action === 'add') {
        addToCart(plate);
      }
    });
  }

  // PDP Modal controls
  const pdpModal = document.getElementById('pdp-modal');
  const pdpClose = document.getElementById('pdp-close-btn');
  if (pdpClose) pdpClose.addEventListener('click', closePdpModal);
  if (pdpModal) {
    pdpModal.addEventListener('click', (e) => {
      if (e.target === pdpModal) closePdpModal();
    });
  }

  document.querySelectorAll('[data-pdp-surface]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const surface = btn.getAttribute('data-pdp-surface') || 'light';
      const stage = document.getElementById('pdp-stage');
      if (stage) stage.setAttribute('data-surface', surface);
      document.querySelectorAll('[data-pdp-surface]').forEach((b) => {
        b.classList.toggle('is-active', b === btn);
      });
    });
  });

  // Builder controls
  const formatSelect = document.getElementById('builder-format');
  const regionBuilderSelect = document.getElementById('builder-region');
  const indivFields = document.getElementById('builder-individual-fields');
  const legalFields = document.getElementById('builder-legal-fields');
  const letter1Input = document.getElementById('builder-letter-1');
  const digitsInput = document.getElementById('builder-digits');
  const letters2Input = document.getElementById('builder-letters-2');
  const legalDigitsInput = document.getElementById('builder-legal-digits');
  const legalLettersInput = document.getElementById('builder-legal-letters');

  function syncBuilderInputs() {
    if (formatSelect) formatSelect.value = state.builder.format;
    if (regionBuilderSelect) regionBuilderSelect.value = state.builder.region;
    if (indivFields) indivFields.hidden = state.builder.format !== 'individual';
    if (legalFields) legalFields.hidden = state.builder.format !== 'legal';
    if (letter1Input) letter1Input.value = state.builder.letter1;
    if (digitsInput) digitsInput.value = state.builder.digits;
    if (letters2Input) letters2Input.value = state.builder.letters2;
    if (legalDigitsInput) legalDigitsInput.value = state.builder.digits;
    if (legalLettersInput) legalLettersInput.value = state.builder.letters3;
    renderBuilderPreview();
  }

  if (formatSelect) {
    formatSelect.addEventListener('change', (e) => {
      state.builder.format = e.target.value;
      syncBuilderInputs();
    });
  }

  if (regionBuilderSelect) {
    regionBuilderSelect.addEventListener('change', (e) => {
      state.builder.region = e.target.value;
      renderBuilderPreview();
    });
  }

  if (letter1Input) {
    letter1Input.addEventListener('input', (e) => {
      const clean = sanitizeLetters(e.target.value, 1);
      e.target.value = clean;
      state.builder.letter1 = clean;
      renderBuilderPreview();
    });
  }

  if (digitsInput) {
    digitsInput.addEventListener('input', (e) => {
      const clean = sanitizeDigits(e.target.value, 3);
      e.target.value = clean;
      state.builder.digits = clean;
      renderBuilderPreview();
    });
  }

  if (letters2Input) {
    letters2Input.addEventListener('input', (e) => {
      const clean = sanitizeLetters(e.target.value, 2);
      e.target.value = clean;
      state.builder.letters2 = clean;
      renderBuilderPreview();
    });
  }

  if (legalDigitsInput) {
    legalDigitsInput.addEventListener('input', (e) => {
      const clean = sanitizeDigits(e.target.value, 3);
      e.target.value = clean;
      state.builder.digits = clean;
      renderBuilderPreview();
    });
  }

  if (legalLettersInput) {
    legalLettersInput.addEventListener('input', (e) => {
      const clean = sanitizeLetters(e.target.value, 3);
      e.target.value = clean;
      state.builder.letters3 = clean;
      renderBuilderPreview();
    });
  }

  document.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const raw = btn.getAttribute('data-preset') || '';
      const [region, format, l1, digits, tail] = raw.split('|');
      state.builder.region = region;
      state.builder.format = format;
      state.builder.digits = digits;
      if (format === 'legal') {
        state.builder.letters3 = tail;
      } else {
        state.builder.letter1 = l1;
        state.builder.letters2 = tail;
      }
      syncBuilderInputs();
    });
  });

  document.querySelectorAll('[data-surface-choice]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const choice = btn.getAttribute('data-surface-choice') || 'dark';
      const stage = document.getElementById('builder-preview-stage');
      if (stage) stage.setAttribute('data-surface', choice);
      document.querySelectorAll('[data-surface-choice]').forEach((b) => {
        b.classList.toggle('is-active', b === btn);
      });
    });
  });

  const builderForm = document.getElementById('builder-form');
  if (builderForm) {
    builderForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const digits = (state.builder.digits || '').padStart(3, '0');
      const customPlate =
        state.builder.format === 'legal'
          ? {
              id: `custom-${state.builder.region}-${digits}-${state.builder.letters3 || 'AAA'}`,
              region: state.builder.region,
              format: 'legal',
              digits,
              letters3: (state.builder.letters3 || 'AAA').padEnd(3, 'A'),
              category: 'yuridik',
            }
          : {
              id: `custom-${state.builder.region}-${state.builder.letter1 || 'A'}-${digits}-${state.builder.letters2 || 'AA'}`,
              region: state.builder.region,
              format: 'individual',
              letter1: state.builder.letter1 || 'A',
              digits,
              letters2: (state.builder.letters2 || 'AA').padEnd(2, 'A'),
              category: 'oltin',
            };

      customPlate.price = estimateCustomPlatePrice(customPlate);
      customPlate.transferTime = '2-3 ish kuni';
      customPlate.description = "Konstruktor orqali shakllantirilgan maxsus buyurtma raqami.";
      addToCart(customPlate);
    });
  }

  // Cart drawer
  const openCartBtn = document.getElementById('open-cart-btn');
  const closeCartBtn = document.getElementById('close-cart-btn');
  const cartBackdrop = document.getElementById('cart-drawer-backdrop');
  const cartItemsList = document.getElementById('cart-items-list');
  const proceedCheckoutBtn = document.getElementById('proceed-checkout-btn');
  const backToCartBtn = document.getElementById('back-to-cart-btn');
  const checkoutForm = document.getElementById('checkout-form');
  const orderDoneBtn = document.getElementById('order-done-btn');

  if (openCartBtn) openCartBtn.addEventListener('click', openCartDrawer);
  if (closeCartBtn) closeCartBtn.addEventListener('click', closeCartDrawer);
  if (cartBackdrop) {
    cartBackdrop.addEventListener('click', (e) => {
      if (e.target === cartBackdrop) closeCartDrawer();
    });
  }

  if (cartItemsList) {
    cartItemsList.addEventListener('click', (e) => {
      const removeBtn = e.target.closest('[data-remove-id]');
      if (!removeBtn) return;
      const id = removeBtn.getAttribute('data-remove-id');
      if (id) removeFromCart(id);
    });
  }

  if (proceedCheckoutBtn) {
    proceedCheckoutBtn.addEventListener('click', () => {
      if (state.cart.length === 0) return;
      showCartView('checkout');
    });
  }

  if (backToCartBtn) {
    backToCartBtn.addEventListener('click', () => {
      showCartView('cart');
    });
  }

  if (checkoutForm) {
    checkoutForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameInput = document.getElementById('customer-name');
      const phoneInput = document.getElementById('customer-phone');
      const regionInput = document.getElementById('customer-region');
      const paymentInput = document.getElementById('payment-method');
      const errorEl = document.getElementById('checkout-error');

      const name = nameInput ? nameInput.value.trim() : '';
      const phone = phoneInput ? phoneInput.value.trim() : '';
      const region = regionInput ? regionInput.value.trim() : '';
      const payment = paymentInput ? paymentInput.value : '';

      if (!name || phone.replace(/\D/g, '').length < 9 || !region) {
        if (errorEl) {
          errorEl.textContent = "Iltimos, ism-familiya, to'liq telefon raqam va hududni kiriting.";
          errorEl.hidden = false;
        }
        return;
      }

      if (errorEl) errorEl.hidden = true;

      const orderCode = `AR-${Math.floor(1000 + Math.random() * 9000)}`;
      const total = state.cart.reduce((sum, item) => sum + item.price, 0);
      const platesSummary = state.cart.map((item) => formatPlateTitle(item)).join(', ');

      const confirmCodeEl = document.getElementById('order-confirm-code');
      const confirmDescEl = document.getElementById('order-confirm-desc');
      const receiptEl = document.getElementById('order-receipt-summary');

      if (confirmCodeEl) {
        confirmCodeEl.textContent = `Buyurtma #${orderCode} qabul qilindi`;
      }
      if (confirmDescEl) {
        confirmDescEl.textContent = `Mutaxassisimiz 15 daqiqa ichida ${phone} raqamiga bog'lanib hujjatlarni tasdiqlaydi.`;
      }
      if (receiptEl) {
        receiptEl.innerHTML = `
          <div class="order-receipt-row"><span>Mijoz</span><strong>${escapeHtml(name)}</strong></div>
          <div class="order-receipt-row"><span>Hudud</span><strong>${escapeHtml(region)}</strong></div>
          <div class="order-receipt-row"><span>Raqamlar</span><strong>${escapeHtml(platesSummary)}</strong></div>
          <div class="order-receipt-row"><span>To'lov usuli</span><strong>${escapeHtml(payment)}</strong></div>
          <div class="order-receipt-row"><span>Jami summa</span><strong>${escapeHtml(formatUzs(total))}</strong></div>
        `;
      }

      state.cart = [];
      saveCart();
      updateCartUI();
      renderCatalog();
      checkoutForm.reset();
      showCartView('success');
    });
  }

  if (orderDoneBtn) {
    orderDoneBtn.addEventListener('click', () => {
      closeCartDrawer();
    });
  }

  // Keyboard Escape handling
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closePdpModal();
      closeCartDrawer();
    }
  });
}

function init() {
  renderHeroFeaturedPlate();
  renderCatalog();
  renderBuilderPreview();
  updateCartUI();
  bindEvents();
}

init();
