import {
  CATEGORY_LABELS,
  DELIVERY_FEE,
  FREE_DELIVERY_THRESHOLD,
  IMAGES,
  MENU_ITEMS,
  formatUzs,
} from './data.js';

const CART_STORAGE_KEY = 'kfc_uz_cart_v1';

const state = {
  category: 'all',
  spice: 'all',
  search: '',
  sort: 'featured',
  cart: loadCart(),
  pdpItem: null,
  pdpSpice: 'Original',
  pdpQty: 1,
  comboSpice: 'Original',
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
    // Ignore storage errors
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
  }, 2400);
}

function addToCart(item, qty = 1, spiceLabel = '') {
  const variantKey = spiceLabel ? `${item.id}__${spiceLabel}` : item.id;
  const existing = state.cart.find((entry) => entry.key === variantKey);
  if (existing) {
    existing.qty += qty;
  } else {
    state.cart.push({
      key: variantKey,
      id: item.id,
      title: item.title,
      price: item.price,
      image: item.image,
      meta: spiceLabel || (item.spice === 'spicy' ? 'Achchiq' : 'Original'),
      qty,
    });
  }
  saveCart();
  updateCartUI();
  renderMenu();
  showToast(`${item.title} savatga qo'shildi`);
}

function changeCartQty(key, delta) {
  const entry = state.cart.find((item) => item.key === key);
  if (!entry) return;
  entry.qty += delta;
  if (entry.qty <= 0) {
    state.cart = state.cart.filter((item) => item.key !== key);
  }
  saveCart();
  updateCartUI();
  renderMenu();
}

function getFilteredMenu() {
  const q = state.search.trim().toLowerCase();
  const list = MENU_ITEMS.filter((item) => {
    if (state.category !== 'all' && item.category !== state.category) {
      return false;
    }
    if (state.spice !== 'all' && item.spice !== state.spice) {
      return false;
    }
    if (q) {
      const hay = `${item.title} ${item.description} ${CATEGORY_LABELS[item.category] || ''}`.toLowerCase();
      return hay.includes(q);
    }
    return true;
  });

  if (state.sort === 'price-asc') {
    list.sort((a, b) => a.price - b.price);
  } else if (state.sort === 'price-desc') {
    list.sort((a, b) => b.price - a.price);
  }

  return list;
}

function renderMenu() {
  const grid = document.getElementById('menu-grid');
  const emptyEl = document.getElementById('menu-empty');
  const countEl = document.getElementById('menu-results-count');
  if (!grid || !emptyEl || !countEl) return;

  const items = getFilteredMenu();
  countEl.textContent = `${items.length} ta taom`;

  if (items.length === 0) {
    grid.innerHTML = '';
    emptyEl.hidden = false;
    return;
  }

  emptyEl.hidden = true;
  grid.innerHTML = items
    .map((item) => {
      const categoryLabel = CATEGORY_LABELS[item.category] || item.category;
      const spiceLabel = item.spice === 'spicy' ? 'Achchiq' : 'Original';
      const inCartQty = state.cart
        .filter((c) => c.id === item.id)
        .reduce((sum, c) => sum + c.qty, 0);

      return `
        <article class="dish-card" data-id="${escapeHtml(item.id)}">
          <div class="dish-card-media" data-action="inspect" data-id="${escapeHtml(item.id)}">
            <img
              src="${escapeHtml(item.image)}"
              alt="${escapeHtml(item.title)}"
              referrerpolicy="no-referrer"
              class="dish-card-img"
            />
          </div>
          <div class="dish-card-body">
            <p class="dish-card-meta">${escapeHtml(categoryLabel)} · ${escapeHtml(spiceLabel)} · ${escapeHtml(item.calories)}</p>
            <h3 class="dish-card-title">${escapeHtml(item.title)}</h3>
            <p class="dish-card-desc">${escapeHtml(item.description)}</p>
            <div class="dish-card-footer">
              <span class="dish-card-price">${escapeHtml(formatUzs(item.price))}</span>
              <div class="dish-card-actions">
                <button type="button" class="btn-card-detail" data-action="inspect" data-id="${escapeHtml(item.id)}">
                  Batafsil
                </button>
                <button
                  type="button"
                  class="btn-card-add ${inCartQty > 0 ? 'is-added' : ''}"
                  data-action="add"
                  data-id="${escapeHtml(item.id)}"
                >
                  ${inCartQty > 0 ? `Savatda (${inCartQty})` : 'Savatga'}
                </button>
              </div>
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

function openPdpModal(item) {
  const modal = document.getElementById('pdp-modal');
  const imgEl = document.getElementById('pdp-img');
  const kickerEl = document.getElementById('pdp-kicker');
  const titleEl = document.getElementById('pdp-title');
  const priceEl = document.getElementById('pdp-price');
  const descEl = document.getElementById('pdp-description');
  const qtyEl = document.getElementById('pdp-qty-val');

  if (!modal || !imgEl || !kickerEl || !titleEl || !priceEl || !descEl || !qtyEl) return;

  state.pdpItem = item;
  state.pdpQty = 1;
  state.pdpSpice = item.spice === 'spicy' ? 'Achchiq' : 'Original';

  imgEl.src = item.image;
  imgEl.alt = item.title;
  kickerEl.textContent = `${CATEGORY_LABELS[item.category] || ''} · ${item.portion} · ${item.calories}`;
  titleEl.textContent = item.title;
  priceEl.textContent = formatUzs(item.price);
  descEl.textContent = item.description;
  qtyEl.textContent = '1';

  document.querySelectorAll('[data-pdp-spice]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.getAttribute('data-pdp-spice') === state.pdpSpice);
  });

  modal.hidden = false;
  document.body.style.overflow = 'hidden';
}

function closePdpModal() {
  const modal = document.getElementById('pdp-modal');
  if (!modal || modal.hidden) return;
  modal.hidden = true;
  state.pdpItem = null;
  document.body.style.overflow = '';
}

function updateCartUI() {
  const countEl = document.getElementById('header-cart-count');
  const listEl = document.getElementById('cart-items-list');
  const emptyEl = document.getElementById('cart-empty-state');
  const noteEl = document.getElementById('delivery-threshold-note');
  const subtotalEl = document.getElementById('cart-items-subtotal');
  const deliveryEl = document.getElementById('cart-delivery-fee');
  const totalEl = document.getElementById('cart-total');
  const proceedBtn = document.getElementById('proceed-checkout-btn');

  const totalQty = state.cart.reduce((sum, item) => sum + item.qty, 0);
  const itemsSubtotal = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const isFreeDelivery = itemsSubtotal >= FREE_DELIVERY_THRESHOLD || itemsSubtotal === 0;
  const deliveryFee = itemsSubtotal === 0 ? 0 : isFreeDelivery ? 0 : DELIVERY_FEE;
  const grandTotal = itemsSubtotal + deliveryFee;

  if (countEl) countEl.textContent = String(totalQty);
  if (subtotalEl) subtotalEl.textContent = formatUzs(itemsSubtotal);
  if (deliveryEl) deliveryEl.textContent = deliveryFee === 0 ? 'Bepul' : formatUzs(deliveryFee);
  if (totalEl) totalEl.textContent = formatUzs(grandTotal);

  if (noteEl) {
    if (itemsSubtotal === 0) {
      noteEl.textContent = `${formatUzs(FREE_DELIVERY_THRESHOLD)} dan yuqori buyurtmalarga yetkazib berish bepul.`;
    } else if (itemsSubtotal >= FREE_DELIVERY_THRESHOLD) {
      noteEl.textContent = 'Tabriklaymiz, buyurtmangiz uchun yetkazib berish bepul.';
    } else {
      const remaining = FREE_DELIVERY_THRESHOLD - itemsSubtotal;
      noteEl.textContent = `Bepul yetkazish uchun yana ${formatUzs(remaining)} qo'shing.`;
    }
  }

  if (proceedBtn) {
    proceedBtn.disabled = state.cart.length === 0;
    proceedBtn.style.opacity = state.cart.length === 0 ? '0.5' : '1';
  }

  if (!listEl || !emptyEl) return;

  if (state.cart.length === 0) {
    listEl.innerHTML = '';
    emptyEl.hidden = false;
    return;
  }

  emptyEl.hidden = true;
  listEl.innerHTML = state.cart
    .map(
      (item) => `
        <div class="cart-item">
          <img
            src="${escapeHtml(item.image)}"
            alt="${escapeHtml(item.title)}"
            referrerpolicy="no-referrer"
            class="cart-item-thumb"
          />
          <div class="cart-item-info">
            <div class="cart-item-top">
              <div>
                <div class="cart-item-title">${escapeHtml(item.title)}</div>
                <div class="cart-item-meta">${escapeHtml(item.meta)}</div>
              </div>
            </div>
            <div class="cart-item-bottom">
              <div class="cart-qty-mini">
                <button type="button" data-cart-dec="${escapeHtml(item.key)}" aria-label="Kamaytirish">−</button>
                <span>${item.qty}</span>
                <button type="button" data-cart-inc="${escapeHtml(item.key)}" aria-label="Ko'paytirish">+</button>
              </div>
              <span class="cart-item-price">${escapeHtml(formatUzs(item.price * item.qty))}</span>
            </div>
          </div>
        </div>
      `,
    )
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

function parseComboOption(selectId) {
  const el = document.getElementById(selectId);
  if (!el) return { id: '', label: '', price: 0 };
  const [id, label, priceStr] = el.value.split('|');
  return { id, label, price: Number(priceStr) || 0 };
}

function renderComboSummary() {
  const main = parseComboOption('combo-main');
  const side = parseComboOption('combo-side');
  const drink = parseComboOption('combo-drink');
  const sauce = parseComboOption('combo-sauce');

  const rawTotal = main.price + side.price + drink.price + sauce.price;
  const discountedTotal = Math.round((rawTotal * 0.85) / 1000) * 1000;

  const oldEl = document.getElementById('combo-old-price');
  const finalEl = document.getElementById('combo-final-price');
  const spiceEl = document.getElementById('combo-preview-spice');
  const listEl = document.getElementById('combo-summary-list');

  if (oldEl) oldEl.textContent = formatUzs(rawTotal);
  if (finalEl) finalEl.textContent = formatUzs(discountedTotal);
  if (spiceEl) spiceEl.textContent = `${state.comboSpice} ta'm · 15% chegirma`;

  if (listEl) {
    listEl.innerHTML = `
      <li><span>Asosiy taom</span><strong>${escapeHtml(main.label)}</strong></li>
      <li><span>Garnir</span><strong>${escapeHtml(side.label)}</strong></li>
      <li><span>Ichimlik</span><strong>${escapeHtml(drink.label)}</strong></li>
      <li><span>Sous</span><strong>${escapeHtml(sauce.label)}</strong></li>
    `;
  }

  return { main, side, drink, sauce, discountedTotal };
}

function bindEvents() {
  // Hero quick add
  const heroAddBtn = document.getElementById('hero-quick-add');
  if (heroAddBtn) {
    heroAddBtn.addEventListener('click', () => {
      const basket = MENU_ITEMS[0];
      if (basket) addToCart(basket, 1, 'Original');
    });
  }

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
      renderMenu();
    });
  });

  // Filters
  const searchInput = document.getElementById('menu-search');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      state.search = e.target.value;
      renderMenu();
    });
  }

  const spiceSelect = document.getElementById('spice-filter');
  if (spiceSelect) {
    spiceSelect.addEventListener('change', (e) => {
      state.spice = e.target.value;
      renderMenu();
    });
  }

  const sortSelect = document.getElementById('menu-sort');
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      state.sort = e.target.value;
      renderMenu();
    });
  }

  const resetBtn = document.getElementById('reset-menu-filters');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      state.category = 'all';
      state.spice = 'all';
      state.search = '';
      state.sort = 'featured';
      if (searchInput) searchInput.value = '';
      if (spiceSelect) spiceSelect.value = 'all';
      if (sortSelect) sortSelect.value = 'featured';
      document.querySelectorAll('.tab-btn').forEach((btn) => {
        const isAll = btn.getAttribute('data-category') === 'all';
        btn.classList.toggle('is-active', isAll);
        btn.setAttribute('aria-selected', String(isAll));
      });
      renderMenu();
    });
  }

  // Menu grid clicks
  const menuGrid = document.getElementById('menu-grid');
  if (menuGrid) {
    menuGrid.addEventListener('click', (e) => {
      const target = e.target.closest('[data-action]');
      if (!target) return;
      const action = target.getAttribute('data-action');
      const id = target.getAttribute('data-id');
      const item = MENU_ITEMS.find((entry) => entry.id === id);
      if (!item) return;

      if (action === 'inspect') {
        openPdpModal(item);
      } else if (action === 'add') {
        addToCart(item, 1);
      }
    });
  }

  // PDP Modal events
  const pdpModal = document.getElementById('pdp-modal');
  const pdpClose = document.getElementById('pdp-close-btn');
  const pdpMinus = document.getElementById('pdp-qty-minus');
  const pdpPlus = document.getElementById('pdp-qty-plus');
  const pdpQtyVal = document.getElementById('pdp-qty-val');
  const pdpAddBtn = document.getElementById('pdp-add-btn');

  if (pdpClose) pdpClose.addEventListener('click', closePdpModal);
  if (pdpModal) {
    pdpModal.addEventListener('click', (e) => {
      if (e.target === pdpModal) closePdpModal();
    });
  }

  document.querySelectorAll('[data-pdp-spice]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.pdpSpice = btn.getAttribute('data-pdp-spice') || 'Original';
      document.querySelectorAll('[data-pdp-spice]').forEach((b) => {
        b.classList.toggle('is-active', b === btn);
      });
    });
  });

  if (pdpMinus && pdpQtyVal) {
    pdpMinus.addEventListener('click', () => {
      if (state.pdpQty > 1) {
        state.pdpQty -= 1;
        pdpQtyVal.textContent = String(state.pdpQty);
      }
    });
  }

  if (pdpPlus && pdpQtyVal) {
    pdpPlus.addEventListener('click', () => {
      state.pdpQty += 1;
      pdpQtyVal.textContent = String(state.pdpQty);
    });
  }

  if (pdpAddBtn) {
    pdpAddBtn.addEventListener('click', () => {
      if (!state.pdpItem) return;
      addToCart(state.pdpItem, state.pdpQty, state.pdpSpice);
      closePdpModal();
    });
  }

  // Combo Builder
  ['combo-main', 'combo-side', 'combo-drink', 'combo-sauce'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('change', renderComboSummary);
  });

  document.querySelectorAll('[data-combo-spice]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.comboSpice = btn.getAttribute('data-combo-spice') || 'Original';
      document.querySelectorAll('[data-combo-spice]').forEach((b) => {
        b.classList.toggle('is-active', b === btn);
      });
      renderComboSummary();
    });
  });

  const comboForm = document.getElementById('combo-form');
  if (comboForm) {
    comboForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const { main, side, drink, sauce, discountedTotal } = renderComboSummary();
      const customCombo = {
        id: `combo-${main.id}-${side.id}-${drink.id}-${sauce.id}`,
        title: `Shaxsiy Kombo: ${main.label}`,
        price: discountedTotal,
        image: IMAGES.combo,
      };
      addToCart(customCombo, 1, `${state.comboSpice} · ${side.label}, ${drink.label}, ${sauce.label}`);
    });
  }

  // Cart Drawer
  const openCartBtn = document.getElementById('open-cart-btn');
  const closeCartBtn = document.getElementById('close-cart-btn');
  const cartBackdrop = document.getElementById('cart-drawer-backdrop');
  const cartList = document.getElementById('cart-items-list');
  const proceedBtn = document.getElementById('proceed-checkout-btn');
  const backBtn = document.getElementById('back-to-cart-btn');
  const checkoutForm = document.getElementById('checkout-form');
  const orderDoneBtn = document.getElementById('order-done-btn');

  if (openCartBtn) openCartBtn.addEventListener('click', openCartDrawer);
  if (closeCartBtn) closeCartBtn.addEventListener('click', closeCartDrawer);
  if (cartBackdrop) {
    cartBackdrop.addEventListener('click', (e) => {
      if (e.target === cartBackdrop) closeCartDrawer();
    });
  }

  if (cartList) {
    cartList.addEventListener('click', (e) => {
      const decBtn = e.target.closest('[data-cart-dec]');
      if (decBtn) {
        const key = decBtn.getAttribute('data-cart-dec');
        if (key) changeCartQty(key, -1);
        return;
      }
      const incBtn = e.target.closest('[data-cart-inc]');
      if (incBtn) {
        const key = incBtn.getAttribute('data-cart-inc');
        if (key) changeCartQty(key, 1);
      }
    });
  }

  if (proceedBtn) {
    proceedBtn.addEventListener('click', () => {
      if (state.cart.length === 0) return;
      showCartView('checkout');
    });
  }

  if (backBtn) {
    backBtn.addEventListener('click', () => {
      showCartView('cart');
    });
  }

  if (checkoutForm) {
    checkoutForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameInput = document.getElementById('customer-name');
      const phoneInput = document.getElementById('customer-phone');
      const addressInput = document.getElementById('customer-address');
      const paymentInput = document.getElementById('payment-method');
      const errorEl = document.getElementById('checkout-error');

      const name = nameInput ? nameInput.value.trim() : '';
      const phone = phoneInput ? phoneInput.value.trim() : '';
      const address = addressInput ? addressInput.value.trim() : '';
      const payment = paymentInput ? paymentInput.value : '';

      if (!name || phone.replace(/\D/g, '').length < 9 || !address) {
        if (errorEl) {
          errorEl.textContent = "Iltimos, ismingiz, to'liq telefon raqam va manzilni kiriting.";
          errorEl.hidden = false;
        }
        return;
      }

      if (errorEl) errorEl.hidden = true;

      const orderCode = `KFC-${Math.floor(1000 + Math.random() * 9000)}`;
      const itemsSubtotal = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
      const deliveryFee = itemsSubtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
      const grandTotal = itemsSubtotal + deliveryFee;
      const itemsSummary = state.cart.map((item) => `${item.title} ×${item.qty}`).join(', ');

      const confirmCodeEl = document.getElementById('order-confirm-code');
      const confirmDescEl = document.getElementById('order-confirm-desc');
      const receiptEl = document.getElementById('order-receipt-summary');

      if (confirmCodeEl) {
        confirmCodeEl.textContent = `Buyurtma #${orderCode} tayyorlanmoqda`;
      }
      if (confirmDescEl) {
        confirmDescEl.textContent = `Kuryer taxminan 30 daqiqada ${address} manziliga yetkazib beradi.`;
      }
      if (receiptEl) {
        receiptEl.innerHTML = `
          <div class="order-receipt-row"><span>Mijoz</span><strong>${escapeHtml(name)}</strong></div>
          <div class="order-receipt-row"><span>Telefon</span><strong>${escapeHtml(phone)}</strong></div>
          <div class="order-receipt-row"><span>Buyurtma</span><strong>${escapeHtml(itemsSummary)}</strong></div>
          <div class="order-receipt-row"><span>To'lov turi</span><strong>${escapeHtml(payment)}</strong></div>
          <div class="order-receipt-row"><span>Jami summa</span><strong>${escapeHtml(formatUzs(grandTotal))}</strong></div>
        `;
      }

      state.cart = [];
      saveCart();
      updateCartUI();
      renderMenu();
      checkoutForm.reset();
      showCartView('success');
    });
  }

  if (orderDoneBtn) {
    orderDoneBtn.addEventListener('click', closeCartDrawer);
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closePdpModal();
      closeCartDrawer();
    }
  });
}

function init() {
  renderMenu();
  renderComboSummary();
  updateCartUI();
  bindEvents();
}

init();
