(function () {
  const DATA = window.RESTAURANT_DATA;
  const STORAGE_KEY = "chez_ketchup_cart_v2";

  const state = {
    category: "all",
    mode: "livraison",
    name: "",
    area: "",
    phoneDigits: DATA.primaryWhatsapp,
    cart: loadCart()
  };

  function loadCart() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (saved && typeof saved === "object") return saved;
    } catch (_) {}
    return { "dibi-500": 1 };
  }

  function saveCart() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cart));
    } catch (_) {}
  }

  function formatFCFA(amount) {
    return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + "\u00A0FCFA";
  }

  function getItemLabel(item) {
    return item.category === "dibi" && item.price !== null
      ? `${item.name} (${item.portion.replace("Portion ", "").replace("Grand format ", "")})`
      : item.name;
  }

  function getCartStats() {
    let count = 0;
    let total = 0;
    let pendingCount = 0;
    const items = [];
    DATA.menu.forEach((item) => {
      const qty = state.cart[item.id] || 0;
      if (qty > 0) {
        count += qty;
        if (item.price !== null) {
          total += qty * item.price;
        } else {
          pendingCount += qty;
        }
        items.push({
          item,
          qty,
          subtotal: item.price !== null ? qty * item.price : null
        });
      }
    });
    return { count, total, pendingCount, items };
  }

  function formatTotalLabel(total, pendingCount) {
    if (total === 0 && pendingCount > 0) {
      return `${pendingCount} art. à confirmer`;
    }
    if (pendingCount > 0) {
      return `${formatFCFA(total)} (+${pendingCount} à confirmer)`;
    }
    return formatFCFA(total);
  }

  function buildWhatsappMessage() {
    const { count, total, pendingCount, items } = getCartStats();
    const lines = [`Bonjour ${DATA.brand} !`];

    if (count === 0) {
      lines.push("Je souhaite passer une commande.");
    } else {
      lines.push("Je souhaite commander :");
      items.forEach(({ item, qty, subtotal }) => {
        const priceTxt = subtotal !== null ? formatFCFA(subtotal) : "prix à confirmer";
        lines.push(`- ${qty}x ${getItemLabel(item)} (${priceTxt})`);
      });
      lines.push(`Total estimé : ${formatTotalLabel(total, pendingCount)}`);
    }

    lines.push(
      state.mode === "livraison"
        ? "Mode : Livraison à Dakar"
        : "Mode : À emporter à Ouest-Foire"
    );

    if (state.mode === "livraison" && state.area.trim()) {
      lines.push(`Quartier / repère : ${state.area.trim()}`);
    }
    if (state.name.trim()) {
      lines.push(`Nom : ${state.name.trim()}`);
    }

    return lines.join("\n");
  }

  // DOM refs
  const featuredGrid = document.getElementById("featured-grid");
  const filterRow = document.getElementById("filter-row");
  const menuGrid = document.getElementById("menu-grid");
  const servicesGrid = document.getElementById("services-grid");
  const hoursList = document.getElementById("hours-list");
  const phoneGrid = document.getElementById("phone-grid");
  const socialGrid = document.getElementById("social-grid");
  const orderBar = document.getElementById("order-bar");
  const orderCountEl = document.getElementById("order-count");
  const orderTotalEl = document.getElementById("order-total");
  const modal = document.getElementById("order-modal");
  const modalClose = document.getElementById("modal-close");
  const cartListEl = document.getElementById("cart-list");
  const neighborhoodField = document.getElementById("neighborhood-field");
  const nameInput = document.getElementById("customer-name");
  const areaInput = document.getElementById("customer-area");
  const phoneSelect = document.getElementById("phone-select");
  const waPreviewText = document.getElementById("wa-preview-text");
  const waSendLink = document.getElementById("wa-send-link");
  const modalTotalEl = document.getElementById("modal-total");
  const copyWaBtn = document.getElementById("copy-wa-btn");
  const clearCartBtn = document.getElementById("clear-cart-btn");
  const toastEl = document.getElementById("toast");

  let toastTimer = null;
  let toastAction = null;

  function showToast(text, ctaLabel, onClick) {
    toastEl.innerHTML = ctaLabel
      ? `<span>${text}</span><span class="toast-cta">${ctaLabel}</span>`
      : `<span>${text}</span>`;
    toastAction = onClick || null;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-visible");
      toastAction = null;
    }, 3200);
  }

  toastEl.addEventListener("click", () => {
    if (toastAction) {
      const fn = toastAction;
      toastAction = null;
      toastEl.classList.remove("is-visible");
      fn();
    }
  });

  function pulseOrderBar() {
    orderBar.classList.remove("is-pulse");
    void orderBar.offsetWidth;
    orderBar.classList.add("is-pulse");
  }

  function addItem(id, openAfter) {
    state.cart[id] = (state.cart[id] || 0) + 1;
    saveCart();
    renderFeatured();
    renderMenu();
    updateOrderUI();
    pulseOrderBar();

    const item = DATA.menu.find((m) => m.id === id);
    if (openAfter) {
      openModal();
    } else if (item) {
      showToast(`${getItemLabel(item)} ajouté`, "Commander →", openModal);
    }
  }

  function removeItem(id) {
    if ((state.cart[id] || 0) > 0) {
      state.cart[id] -= 1;
      if (state.cart[id] === 0) delete state.cart[id];
      saveCart();
      renderFeatured();
      renderMenu();
      updateOrderUI();
    }
  }

  function renderFeatured() {
    featuredGrid.innerHTML = "";
    DATA.menu
      .filter((item) => item.featured)
      .forEach((item) => {
        const card = document.createElement("article");
        card.className = "featured-card";
        card.innerHTML = `
          <div class="featured-thumb">
            <img src="${item.image}" alt="${getItemLabel(item)}">
          </div>
          <div class="featured-body">
            <div>
              <div class="featured-top">
                <h3>${getItemLabel(item)}</h3>
                <span class="featured-price tabular-nums">${formatFCFA(item.price)}</span>
              </div>
              <p class="featured-desc">${item.description}</p>
            </div>
            <div style="display: flex; gap: 8px;">
              <button type="button" class="btn btn-primary btn-sm" style="flex: 1;" data-order-now="${item.id}">
                Commander
              </button>
              <button type="button" class="btn btn-secondary btn-sm" data-quick-add="${item.id}">
                + Ajouter
              </button>
            </div>
          </div>
        `;
        featuredGrid.appendChild(card);
      });

    featuredGrid.querySelectorAll("[data-order-now]").forEach((btn) => {
      btn.addEventListener("click", () => addItem(btn.dataset.orderNow, true));
    });
    featuredGrid.querySelectorAll("[data-quick-add]").forEach((btn) => {
      btn.addEventListener("click", () => addItem(btn.dataset.quickAdd, false));
    });
  }

  function renderFilters() {
    filterRow.innerHTML = "";
    DATA.categories.forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip";
      btn.dataset.filter = cat.id;
      btn.setAttribute("aria-pressed", state.category === cat.id ? "true" : "false");
      btn.textContent = cat.label;
      btn.addEventListener("click", () => {
        state.category = cat.id;
        renderFilters();
        renderMenu();
      });
      filterRow.appendChild(btn);
    });
  }

  function renderMenu() {
    menuGrid.innerHTML = "";
    const filtered = DATA.menu.filter(
      (item) => state.category === "all" || item.category === state.category
    );

    filtered.forEach((item) => {
      const qty = state.cart[item.id] || 0;
      const isPending = item.price === null;
      const card = document.createElement("article");
      card.className = "dish-card" + (qty > 0 ? " is-selected" : "");
      card.innerHTML = `
        <div class="dish-main">
          <div class="dish-thumb">
            <img src="${item.image}" alt="${item.name} — ${item.portion}" loading="lazy">
          </div>
          <div class="dish-body">
            <div class="dish-top">
              <h3 class="dish-name">${item.name}</h3>
              <span class="dish-badge${isPending ? " is-pending" : ""}">${item.badge}</span>
            </div>
            <p class="dish-portion">${item.portion}</p>
            <p class="dish-desc">${item.description}</p>
          </div>
        </div>
        <div class="dish-actions-row">
          <span class="dish-price tabular-nums${isPending ? " is-pending" : ""}">
            ${isPending ? "Prix à confirmer" : formatFCFA(item.price)}
          </span>
          <div class="dish-btn-group">
            ${
              qty > 0
                ? `<div class="qty-controls">
                     <button type="button" class="qty-btn" data-action="dec" data-id="${item.id}" aria-label="Retirer ${getItemLabel(item)}">−</button>
                     <span class="qty-count tabular-nums">${qty}</span>
                     <button type="button" class="qty-btn qty-btn-add" data-action="inc" data-id="${item.id}" aria-label="Ajouter ${getItemLabel(item)}">+</button>
                   </div>
                   <button type="button" class="btn btn-whatsapp btn-xs" data-open-direct="${item.id}">Commander</button>`
                : `<button type="button" class="btn btn-primary btn-xs" data-action="inc" data-id="${item.id}">+ Ajouter</button>`
            }
          </div>
        </div>
      `;
      menuGrid.appendChild(card);
    });

    menuGrid.querySelectorAll("[data-action='inc']").forEach((btn) => {
      btn.addEventListener("click", () => addItem(btn.dataset.id, false));
    });
    menuGrid.querySelectorAll("[data-action='dec']").forEach((btn) => {
      btn.addEventListener("click", () => removeItem(btn.dataset.id));
    });
    menuGrid.querySelectorAll("[data-open-direct]").forEach((btn) => {
      btn.addEventListener("click", openModal);
    });
  }

  function renderServices() {
    servicesGrid.innerHTML = "";
    const icons = [
      `<svg class="icon icon-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="5.5" cy="17.5" r="2.5"/><circle cx="18.5" cy="17.5" r="2.5"/><path d="M15 6h3l2 5v4h-2M3 17.5H1v-4l3-4h6v8H8"/></svg>`,
      `<svg class="icon icon-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>`,
      `<svg class="icon icon-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19h16M4 15h16M12 4a8 8 0 0 1 8 8H4a8 8 0 0 1 8-8z"/></svg>`
    ];

    DATA.services.forEach((srv, idx) => {
      const card = document.createElement("article");
      card.className = "step-card";
      card.innerHTML = `
        <div class="step-icon${idx === 1 ? " is-green" : ""}" aria-hidden="true">${icons[idx]}</div>
        <h3>${srv.title}</h3>
        <p>${srv.description}</p>
      `;
      servicesGrid.appendChild(card);
    });
  }

  function renderContacts() {
    hoursList.innerHTML = "";
    DATA.hours.forEach((h) => {
      const row = document.createElement("div");
      row.className = "hours-row" + (h.highlight ? " is-highlight" : "");
      row.innerHTML = `<span class="hours-days">${h.days}</span><span class="hours-time tabular-nums">${h.time}</span>`;
      hoursList.appendChild(row);
    });

    phoneGrid.innerHTML = "";
    DATA.phones.forEach((phone) => {
      const a = document.createElement("a");
      a.className = "phone-card" + (phone.whatsapp ? " is-whatsapp" : "");
      a.href = phone.whatsapp
        ? `https://wa.me/${phone.digits}?text=${encodeURIComponent("Bonjour Chez Ketchup ! Je souhaite passer une commande.")}`
        : `tel:+${phone.digits}`;
      if (phone.whatsapp) {
        a.target = "_blank";
        a.rel = "noopener noreferrer";
      }
      a.innerHTML = `
        <div class="phone-card-text">
          <span class="phone-number tabular-nums">${phone.number}</span>
          <span class="phone-role">${phone.shortLabel}</span>
          ${
            phone.whatsapp
              ? `<span class="wa-tag">WhatsApp actif</span>`
              : `<span class="phone-only-tag">Appel uniquement</span>`
          }
        </div>
        <svg class="icon phone-icon" style="${phone.whatsapp ? "color: var(--secondary);" : ""}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
          ${
            phone.whatsapp
              ? `<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>`
              : `<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>`
          }
        </svg>
      `;
      phoneGrid.appendChild(a);
    });

    // Uniquement les numéros qui ont réellement WhatsApp dans le sélecteur !
    phoneSelect.innerHTML = "";
    DATA.phones
      .filter((phone) => phone.whatsapp)
      .forEach((phone) => {
        const opt = document.createElement("option");
        opt.value = phone.digits;
        opt.textContent = `${phone.number} (${phone.shortLabel})`;
        if (phone.digits === state.phoneDigits) opt.selected = true;
        phoneSelect.appendChild(opt);
      });

    socialGrid.innerHTML = "";
    DATA.socials.forEach((soc) => {
      const a = document.createElement("a");
      a.className = "social-card";
      a.href = soc.url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.innerHTML = `
        <div class="social-left">
          <span class="social-badge" aria-hidden="true">
            <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
              <circle cx="12" cy="12" r="10"/>
              <polygon points="10 8 16 12 10 16 10 8" fill="currentColor" stroke="none"/>
            </svg>
          </span>
          <div>
            <span class="social-title">${soc.name}</span>
            <span class="social-desc">${soc.description}</span>
          </div>
        </div>
        <svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" style="color: var(--ink-muted);" aria-hidden="true">
          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
          <polyline points="15 3 21 3 21 9"/>
          <line x1="10" y1="14" x2="21" y2="3"/>
        </svg>
      `;
      socialGrid.appendChild(a);
    });
  }

  function updateOrderUI() {
    const { count, total, pendingCount, items } = getCartStats();
    const totalLabel = formatTotalLabel(total, pendingCount);
    orderCountEl.textContent = count === 0 ? "Panier vide" : `${count} article${count > 1 ? "s" : ""}`;
    orderTotalEl.textContent = totalLabel;
    modalTotalEl.textContent = totalLabel;

    cartListEl.innerHTML = "";
    if (items.length === 0) {
      cartListEl.innerHTML = `<div class="empty-cart">Votre panier est vide. Ajoutez des plats depuis la carte, ou envoyez un message direct sur WhatsApp.</div>`;
    } else {
      items.forEach(({ item, qty, subtotal }) => {
        const row = document.createElement("div");
        row.className = "cart-row";
        row.innerHTML = `
          <div class="cart-row-info">
            <div class="cart-row-title">${getItemLabel(item)}</div>
            <div class="cart-row-sub tabular-nums">
              ${
                subtotal !== null
                  ? `${formatFCFA(item.price)} × ${qty} = <strong>${formatFCFA(subtotal)}</strong>`
                  : `Tarif à confirmer sur WhatsApp (× ${qty})`
              }
            </div>
          </div>
          <div class="qty-controls">
            <button type="button" class="qty-btn" data-m-action="dec" data-id="${item.id}" aria-label="Retirer ${getItemLabel(item)}">−</button>
            <span class="qty-count tabular-nums">${qty}</span>
            <button type="button" class="qty-btn qty-btn-add" data-m-action="inc" data-id="${item.id}" aria-label="Ajouter ${getItemLabel(item)}">+</button>
          </div>
        `;
        cartListEl.appendChild(row);
      });

      cartListEl.querySelectorAll(".qty-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.id;
          if (btn.dataset.mAction === "inc") {
            addItem(id, false);
          } else {
            removeItem(id);
          }
        });
      });
    }

    const msg = buildWhatsappMessage();
    waPreviewText.textContent = msg;
    waSendLink.href = `https://wa.me/${state.phoneDigits}?text=${encodeURIComponent(msg)}`;
    neighborhoodField.hidden = state.mode !== "livraison";
    clearCartBtn.disabled = count === 0;
  }

  function openModal() {
    updateOrderUI();
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = "";
  }

  document.querySelectorAll("[data-open-order]").forEach((btn) => {
    btn.addEventListener("click", openModal);
  });

  modalClose.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) closeModal();
  });

  document.querySelectorAll(".mode-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.mode = btn.dataset.mode;
      document.querySelectorAll(".mode-btn").forEach((b) => {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      updateOrderUI();
    });
  });

  nameInput.addEventListener("input", () => {
    state.name = nameInput.value;
    updateOrderUI();
  });

  areaInput.addEventListener("input", () => {
    state.area = areaInput.value;
    updateOrderUI();
  });

  phoneSelect.addEventListener("change", () => {
    state.phoneDigits = phoneSelect.value;
    updateOrderUI();
  });

  clearCartBtn.addEventListener("click", () => {
    state.cart = {};
    saveCart();
    renderFeatured();
    renderMenu();
    updateOrderUI();
    showToast("Panier vidé");
  });

  copyWaBtn.addEventListener("click", async () => {
    const msg = buildWhatsappMessage();
    try {
      await navigator.clipboard.writeText(msg);
      showToast("Message WhatsApp copié !");
    } catch (_) {
      const ta = document.createElement("textarea");
      ta.value = msg;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      showToast("Message WhatsApp copié !");
    }
  });

  // Animation de fumée douce sur le héros (façon vidéo légère 0 Mo)
  function initSmokeCanvas() {
    const canvas = document.getElementById("smoke-canvas");
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;

    function resize() {
      width = canvas.width = canvas.offsetWidth || 640;
      height = canvas.height = canvas.offsetHeight || 400;
    }
    resize();
    window.addEventListener("resize", resize);

    const puffs = Array.from({ length: 18 }, (_, i) => ({
      x: Math.random() * width,
      y: height * (0.35 + Math.random() * 0.75),
      r: 36 + Math.random() * 68,
      vx: (Math.random() - 0.5) * 0.32,
      vy: -(0.28 + Math.random() * 0.45),
      alpha: 0.05 + Math.random() * 0.08,
      phase: i * 0.9
    }));

    function draw(t) {
      ctx.clearRect(0, 0, width, height);
      for (const p of puffs) {
        p.x += p.vx + Math.sin(t * 0.0007 + p.phase) * 0.18;
        p.y += p.vy;
        p.r += 0.06;
        if (p.y + p.r < 0 || p.r > 135) {
          p.x = width * (0.12 + Math.random() * 0.76);
          p.y = height + 30;
          p.r = 32 + Math.random() * 44;
        }
        const fade = Math.max(0, Math.min(1, p.y / height));
        const g = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, p.r);
        g.addColorStop(0, `rgba(255, 248, 238, ${p.alpha * fade})`);
        g.addColorStop(1, "rgba(255, 248, 238, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }

  // Effets liés au défilement (aller-retour fluide quand on descend et remonte)
  const storyEl = document.getElementById("parallax-story");
  const root = document.documentElement;
  let ticking = false;

  function updateScrollEffects() {
    ticking = false;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const scrollY = window.scrollY;
    const progress = Math.max(0, Math.min(1, scrollY / maxScroll));
    root.style.setProperty("--scroll-p", progress.toFixed(4));

    const heroP = Math.max(0, Math.min(1, scrollY / Math.max(360, window.innerHeight * 0.85)));
    root.style.setProperty("--hero-p", heroP.toFixed(4));

    if (storyEl) {
      const rect = storyEl.getBoundingClientRect();
      const totalDist = window.innerHeight + rect.height;
      const storyP = Math.max(0, Math.min(1, (window.innerHeight - rect.top) / totalDist));
      storyEl.style.setProperty("--story-p", storyP.toFixed(4));
    }

    // Active nav highlight
    const sections = ["accueil", "carte", "contact"];
    let active = "accueil";
    sections.forEach((id) => {
      const el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top <= 160) active = id;
    });
    document.querySelectorAll(".mobile-nav a").forEach((a) => {
      a.classList.toggle("active", a.dataset.nav === active);
    });
    document.querySelectorAll(".desktop-nav a.nav-link").forEach((a) => {
      const target = a.getAttribute("href").replace("#", "");
      a.classList.toggle("active", target === active);
    });
  }

  window.addEventListener("scroll", () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateScrollEffects);
    }
  }, { passive: true });

  // Apparition douce des sections au scroll
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
        }
      });
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

  renderFeatured();
  renderFilters();
  renderMenu();
  renderServices();
  renderContacts();
  updateOrderUI();
  updateScrollEffects();
  initSmokeCanvas();
})();
