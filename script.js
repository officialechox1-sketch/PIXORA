
/* =========================================
   PIXORA — ELECTRONICS E-COMMERCE
   Technology That Moves You.
========================================= */

"use strict";

/* =========================================
   HELPERS
========================================= */

const $ = (selector, parent = document) =>
  parent.querySelector(selector);

const $$ = (selector, parent = document) =>
  [...parent.querySelectorAll(selector)];

const STORAGE = {
  cart: "pixora_cart",
  wishlist: "pixora_wishlist",
  orders: "pixora_orders",
  enquiries: "pixora_newsletter"
};

function loadData(key, fallback = []) {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    return data ?? fallback;
  } catch {
    return fallback;
  }
}

function saveData(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch {
    showToast("Storage unavailable. Please try again.");
    return false;
  }
}

function formatPrice(price) {
  return "₹" + Number(price).toLocaleString("en-IN");
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function getProductData(card) {
  return {
    id: Number(card.dataset.id),
    name: card.dataset.name,
    category: card.dataset.category,
    price: Number(card.dataset.price),
    oldPrice: Number(card.dataset.oldPrice),
    image: card.dataset.image,
    rating: card.dataset.rating,
    description: card.dataset.description
  };
}

function getAllProducts() {
  return $$(".product-card").map(getProductData);
}

function getProductById(id) {
  return getAllProducts().find(product => product.id === Number(id));
}

/* =========================================
   TOAST NOTIFICATIONS
========================================= */

const toast = $("#toast");
let toastTimer;

function showToast(message) {
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2600);
}

/* =========================================
   PRELOADER
========================================= */

window.addEventListener("load", () => {
  const preloader = $("#preloader");

  if (preloader) {
    setTimeout(() => {
      preloader.classList.add("hide");
    }, 450);
  }
});

/* =========================================
   CURRENT YEAR
========================================= */

const yearElement = $("#year");

if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}

/* =========================================
   HEADER SCROLL
========================================= */

const header = $("#header");
const backToTop = $("#backToTop");

function handleScroll() {
  const position = window.scrollY;

  header?.classList.toggle("scrolled", position > 30);
  backToTop?.classList.toggle("show", position > 400);
}

window.addEventListener("scroll", handleScroll, { passive: true });
handleScroll();

backToTop?.addEventListener("click", () => {
  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
});

/* =========================================
   MOBILE NAVIGATION
========================================= */

const menuToggle = $("#menuToggle");
const nav = $("#nav");

menuToggle?.addEventListener("click", () => {
  menuToggle.classList.toggle("active");
  nav?.classList.toggle("open");
});

$$(".nav-link, .nav-reserve").forEach(link => {
  link.addEventListener("click", () => {
    menuToggle?.classList.remove("active");
    nav?.classList.remove("open");
  });
});

/* =========================================
   ACTIVE NAVIGATION
========================================= */

const sections = $$("main section[id]");

if ("IntersectionObserver" in window) {
  const navObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      $$(".nav-link").forEach(link => {
        link.classList.toggle(
          "active",
          link.getAttribute("href") === "#" + entry.target.id
        );
      });
    });
  }, {
    rootMargin: "-35% 0px -55% 0px"
  });

  sections.forEach(section => navObserver.observe(section));
}

/* =========================================
   SEARCH PANEL
========================================= */

const searchToggle = $("#searchToggle");
const searchPanel = $("#searchPanel");
const searchInput = $("#searchInput");
const searchSubmit = $("#searchSubmit");
const searchClose = $("#searchClose");

searchToggle?.addEventListener("click", () => {
  searchPanel?.classList.toggle("open");

  if (searchPanel?.classList.contains("open")) {
    setTimeout(() => searchInput?.focus(), 100);
  }
});

searchClose?.addEventListener("click", () => {
  searchPanel?.classList.remove("open");
});

function performSearch() {
  const query = searchInput?.value.trim().toLowerCase() || "";

  activeCategory = "all";

  $$(".filter-tab").forEach(tab => {
    tab.classList.toggle(
      "active",
      tab.dataset.category === "all"
    );
  });

  filterProducts();

  if (query) {
    const filtered = getVisibleCards().filter(card => {
      const name = card.dataset.name.toLowerCase();
      const category = card.dataset.category.toLowerCase();
      const description = card.dataset.description.toLowerCase();

      return (
        name.includes(query) ||
        category.includes(query) ||
        description.includes(query)
      );
    });

    $$(".product-card").forEach(card => {
      card.hidden = !filtered.includes(card);
    });

    updateEmptyState();

    showToast(
      filtered.length
        ? `${filtered.length} product(s) found`
        : "No matching products found"
    );
  }

  searchPanel?.classList.remove("open");

  $("#products")?.scrollIntoView({
    behavior: "smooth"
  });
}

searchSubmit?.addEventListener("click", performSearch);

searchInput?.addEventListener("keydown", event => {
  if (event.key === "Enter") performSearch();
});

/* =========================================
   PRODUCT FILTERING
========================================= */

const productGrid = $("#productGrid");
const emptyState = $("#emptyState");

let activeCategory = "all";

function getVisibleCards() {
  return $$(".product-card", productGrid);
}

function updateEmptyState() {
  if (!emptyState) return;

  const visible = getVisibleCards().some(card => !card.hidden);

  emptyState.hidden = visible;
}

function filterProducts() {
  $$(".product-card").forEach(card => {
    const matches =
      activeCategory === "all" ||
      card.dataset.category === activeCategory;

    card.hidden = !matches;
  });

  updateEmptyState();
}

function selectCategory(category) {
  activeCategory = category;

  $$(".filter-tab").forEach(tab => {
    tab.classList.toggle(
      "active",
      tab.dataset.category === category
    );
  });

  if (searchInput) searchInput.value = "";

  filterProducts();
}

$$(".filter-tab").forEach(tab => {
  tab.addEventListener("click", () => {
    selectCategory(tab.dataset.category);
  });
});

$$(".category-card").forEach(card => {
  card.addEventListener("click", () => {
    const category = card.dataset.category;

    selectCategory(category);

    $("#products")?.scrollIntoView({
      behavior: "smooth"
    });
  });
});

/* =========================================
   PRODUCT SORTING
========================================= */

const sortSelect = $("#sortSelect");

sortSelect?.addEventListener("change", () => {
  const cards = getVisibleCards();

  const sorted = [...cards];

  switch (sortSelect.value) {
    case "low-high":
      sorted.sort((a, b) =>
        Number(a.dataset.price) - Number(b.dataset.price)
      );
      break;

    case "high-low":
      sorted.sort((a, b) =>
        Number(b.dataset.price) - Number(a.dataset.price)
      );
      break;

    case "name":
      sorted.sort((a, b) =>
        a.dataset.name.localeCompare(b.dataset.name)
      );
      break;

    default:
      sorted.sort((a, b) =>
        Number(a.dataset.id) - Number(b.dataset.id)
      );
  }

  sorted.forEach(card => productGrid.appendChild(card));

  filterProducts();
});

/* =========================================
   CART SYSTEM
========================================= */

let cart = loadData(STORAGE.cart, []);

if (!Array.isArray(cart)) cart = [];

function saveCart() {
  saveData(STORAGE.cart, cart);
  updateCart();
}

function addToCart(id) {
  const product = getProductById(id);

  if (!product) return;

  const existing = cart.find(item => item.id === product.id);

  if (existing) {
    existing.quantity++;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity: 1
    });
  }

  saveCart();
  showToast(`${product.name} added to cart`);
}

function updateCart() {
  const count = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const subtotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  $("#cartCount").textContent = count;
  $("#cartSubtotal").textContent = formatPrice(subtotal);

  renderCart();
}

function changeQuantity(id, amount) {
  const item = cart.find(product => product.id === Number(id));

  if (!item) return;

  item.quantity += amount;

  if (item.quantity <= 0) {
    cart = cart.filter(product => product.id !== Number(id));
  }

  saveCart();
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== Number(id));
  saveCart();
  showToast("Product removed from cart");
}

function renderCart() {
  const container = $("#cartItems");

  if (!container) return;

  if (!cart.length) {
    container.innerHTML = `
      <p class="empty-cart">
        Your cart is waiting for something special.
      </p>
    `;
    return;
  }

  container.innerHTML = cart.map(item => `
    <div class="cart-item">
      <img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}">

      <div>
        <h4>${escapeHTML(item.name)}</h4>
        <p>${formatPrice(item.price)}</p>

        <div class="cart-item-controls">
          <button data-cart-action="decrease" data-id="${item.id}">−</button>
          <span>${item.quantity}</span>
          <button data-cart-action="increase" data-id="${item.id}">+</button>
        </div>
      </div>

      <button
        class="remove-item"
        data-cart-action="remove"
        data-id="${item.id}"
        aria-label="Remove product"
      >×</button>
    </div>
  `).join("");
}

$("#cartItems")?.addEventListener("click", event => {
  const button = event.target.closest("[data-cart-action]");

  if (!button) return;

  const id = Number(button.dataset.id);
  const action = button.dataset.cartAction;

  if (action === "increase") changeQuantity(id, 1);
  if (action === "decrease") changeQuantity(id, -1);
  if (action === "remove") removeFromCart(id);
});

$$(".add-cart-btn").forEach(button => {
  button.addEventListener("click", () => {
    const card = button.closest(".product-card");

    if (card) {
      addToCart(card.dataset.id);
    }
  });
});

/* =========================================
   CART DRAWER
========================================= */

const cartDrawer = $("#cartDrawer");
const cartBackdrop = $("#cartBackdrop");

function openCart() {
  cartDrawer?.classList.add("open");
  cartBackdrop?.classList.add("show");
  document.body.classList.add("modal-open");
}

function closeCart() {
  cartDrawer?.classList.remove("open");
  cartBackdrop?.classList.remove("show");

  if (!$(".modal.show")) {
    document.body.classList.remove("modal-open");
  }
}

$("#cartButton")?.addEventListener("click", openCart);
$("#closeCart")?.addEventListener("click", closeCart);
$("#continueShopping")?.addEventListener("click", closeCart);
cartBackdrop?.addEventListener("click", closeCart);

/* =========================================
   WISHLIST
========================================= */

let wishlist = loadData(STORAGE.wishlist, []);

if (!Array.isArray(wishlist)) wishlist = [];

function saveWishlist() {
  saveData(STORAGE.wishlist, wishlist);
  updateWishlist();
}

function updateWishlist() {
  $("#wishlistCount").textContent = wishlist.length;

  $$(".product-card").forEach(card => {
    const button = $(".wishlist-btn", card);

    if (!button) return;

    const selected = wishlist.includes(Number(card.dataset.id));

    button.classList.toggle("active", selected);
    button.textContent = selected ? "♥" : "♡";
  });

  renderWishlist();
}

function toggleWishlist(id) {
  id = Number(id);

  if (wishlist.includes(id)) {
    wishlist = wishlist.filter(item => item !== id);
    showToast("Removed from wishlist");
  } else {
    wishlist.push(id);
    showToast("Added to wishlist");
  }

  saveWishlist();
}

$$(".wishlist-btn").forEach(button => {
  button.addEventListener("click", () => {
    const card = button.closest(".product-card");
    if (card) toggleWishlist(card.dataset.id);
  });
});

function renderWishlist() {
  const container = $("#wishlistItems");

  if (!container) return;

  if (!wishlist.length) {
    container.innerHTML = `
      <p class="empty-cart">Your wishlist is empty.</p>
    `;
    return;
  }

  container.innerHTML = wishlist.map(id => {
    const product = getProductById(id);

    if (!product) return "";

    return `
      <div class="wishlist-item">
        <img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}">

        <div>
          <h4>${escapeHTML(product.name)}</h4>
          <p>${formatPrice(product.price)}</p>
        </div>

        <button data-wishlist-remove="${product.id}">
          Remove
        </button>
      </div>
    `;
  }).join("");
}

$("#wishlistItems")?.addEventListener("click", event => {
  const button = event.target.closest("[data-wishlist-remove]");

  if (!button) return;

  toggleWishlist(button.dataset.wishlistRemove);
});

$("#wishlistButton")?.addEventListener("click", () => {
  renderWishlist();
  openModal("wishlistModal");
});

/* =========================================
   MODAL MANAGEMENT
========================================= */

function openModal(id) {
  const modal = document.getElementById(id);

  if (!modal) return;

  modal.classList.add("show");
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
}

function closeModal(id) {
  const modal = document.getElementById(id);

  if (!modal) return;

  modal.classList.remove("show");
  modal.setAttribute("aria-hidden", "true");

  if (!$(".modal.show") && !cartDrawer?.classList.contains("open")) {
    document.body.classList.remove("modal-open");
  }
}

$$("[data-close]").forEach(button => {
  button.addEventListener("click", () => {
    closeModal(button.dataset.close);
  });
});

$$(".modal").forEach(modal => {
  modal.addEventListener("click", event => {
    if (event.target === modal) {
      closeModal(modal.id);
    }
  });
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    $$(".modal.show").forEach(modal => closeModal(modal.id));
    closeCart();
  }
});

/* =========================================
   PRODUCT QUICK VIEW
========================================= */

function showProductModal(id) {
  const product = getProductById(id);

  if (!product) return;

  const container = $("#productModalContent");

  container.innerHTML = `
    <img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}">

    <div>
      <span class="section-label">${escapeHTML(product.category.toUpperCase())}</span>

      <h2>${escapeHTML(product.name)}</h2>

      <div class="rating">
        ★★★★★ <small>${escapeHTML(product.rating)}</small>
      </div>

      <div class="product-price">
        <strong>${formatPrice(product.price)}</strong>
        <del>${formatPrice(product.oldPrice)}</del>
      </div>

      <p>${escapeHTML(product.description)}</p>

      <button class="add-cart-btn" id="modalAddCart">
        Add to Cart +
      </button>
    </div>
  `;

  $("#modalAddCart").addEventListener("click", () => {
    addToCart(product.id);
    closeModal("productModal");
  });

  openModal("productModal");
}

$$(".quick-view-btn").forEach(button => {
  button.addEventListener("click", () => {
    const card = button.closest(".product-card");

    if (card) showProductModal(card.dataset.id);
  });
});

/* =========================================
   CHECKOUT
========================================= */

function getCartTotal() {
  return cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );
}

function openCheckout() {
  if (!cart.length) {
    showToast("Your cart is empty");
    return;
  }

  closeCart();

  $("#checkoutTotal").textContent = formatPrice(getCartTotal());

  openModal("checkoutModal");
}

$("#checkoutButton")?.addEventListener("click", openCheckout);

$("#checkoutForm")?.addEventListener("submit", event => {
  event.preventDefault();

  if (!cart.length) {
    showToast("Your cart is empty");
    closeModal("checkoutModal");
    return;
  }

  const form = event.currentTarget;

  if (!form.reportValidity()) return;

  const formData = new FormData(form);

  const order = {
    orderId: "PX" + Date.now(),
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    address: formData.get("address"),
    products: cart.map(item => ({ ...item })),
    total: getCartTotal(),
    createdAt: new Date().toISOString(),
    status: "Demo order"
  };

  const orders = loadData(STORAGE.orders, []);

  if (!saveData(STORAGE.orders, [...orders, order])) return;

  cart = [];
  saveCart();

  form.reset();
  closeModal("checkoutModal");

  showToast(`Demo order ${order.orderId} submitted successfully!`);
});

/* =========================================
   ACCOUNT MODAL
========================================= */

$("#accountButton")?.addEventListener("click", () => {
  openModal("accountModal");
});

let accountMode = "login";

function setAccountMode(mode) {
  accountMode = mode;

  $$(".account-tab").forEach(tab => {
    tab.classList.toggle(
      "active",
      tab.dataset.account === mode
    );
  });

  const nameGroup = $("#accountNameGroup");
  const nameInput = $("#accountName");
  const submit = $(".account-submit");

  nameGroup.hidden = mode !== "register";
  nameInput.required = mode === "register";

  submit.textContent =
    mode === "register" ? "Create Demo Account ↗" : "Login ↗";
}

$$(".account-tab").forEach(tab => {
  tab.addEventListener("click", () => {
    setAccountMode(tab.dataset.account);
  });
});

$("#accountForm")?.addEventListener("submit", event => {
  event.preventDefault();

  const form = event.currentTarget;

  if (!form.reportValidity()) return;

  const email = $("#accountEmail").value.trim();

  showToast(
    accountMode === "register"
      ? `Demo account form completed for ${email}`
      : `Demo login submitted for ${email}`
  );

  form.reset();
  closeModal("accountModal");
});

setAccountMode("login");

/* =========================================
   NEWSLETTER
========================================= */

$("#newsletterForm")?.addEventListener("submit", event => {
  event.preventDefault();

  const email = $("#newsletterEmail").value.trim().toLowerCase();

  if (!email) return;

  const subscribers = loadData(STORAGE.enquiries, []);

  if (subscribers.includes(email)) {
    showToast("This email is already subscribed");
    return;
  }

  if (!saveData(STORAGE.enquiries, [...subscribers, email])) return;

  event.currentTarget.reset();

  showToast("Thank you for subscribing to PIXORA!");
});

/* =========================================
   IMAGE FALLBACK
========================================= */

$$("img").forEach(img => {
  img.addEventListener("error", () => {
    img.style.opacity = "0.35";
    img.style.objectFit = "contain";
    img.alt = img.alt + " (image unavailable)";
  });
});

/* =========================================
   REVEAL ANIMATIONS
========================================= */

const revealElements = $$(".reveal");

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12
  });

  revealElements.forEach(element => {
    revealObserver.observe(element);
  });
} else {
  revealElements.forEach(element => {
    element.classList.add("visible");
  });
}

/* =========================================
   INITIALIZE
========================================= */

updateCart();
updateWishlist();
filterProducts();

console.log(
  "%cPIXORA",
  "font-size:28px;font-weight:bold;color:#2563EB;"
);

console.log(
  "%cTechnology That Moves You.",
  "font-size:12px;color:#22D3EE;"
);

console.log("PIXORA website initialized successfully.");
