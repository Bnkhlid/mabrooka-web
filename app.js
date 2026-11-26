(function () {
  "use strict";

  const DATA = window.MABROOKA_DATA;
  const STORAGE_KEY = "mabrooka_cart_v1";

  const state = {
    mode: "book", // "book" | "scroll"
    currentPage: 1, // 1 = cover, 2..11 = menu pages
    activeCategory: "all",
    searchQuery: "",
    cart: loadCart(),
    doorsAnimating: false
  };

  // DOM References
  const menuViewport = document.getElementById("menuViewport");
  const categoryBar = document.getElementById("categoryBar");
  const bookControls = document.getElementById("bookControls");
  const btnPrevPage = document.getElementById("btnPrevPage");
  const btnNextPage = document.getElementById("btnNextPage");
  const pageIndicator = document.getElementById("pageIndicator");
  const pageDots = document.getElementById("pageDots");
  const searchInput = document.getElementById("searchInput");
  const btnClearSearch = document.getElementById("btnClearSearch");
  const emptySearch = document.getElementById("emptySearch");
  const btnResetFilters = document.getElementById("btnResetFilters");
  const btnGoCover = document.getElementById("btnGoCover");
  const btnModeBook = document.getElementById("btnModeBook");
  const btnModeScroll = document.getElementById("btnModeScroll");

  const btnOpenCart = document.getElementById("btnOpenCart");
  const btnCloseCart = document.getElementById("btnCloseCart");
  const cartBackdrop = document.getElementById("cartBackdrop");
  const cartDrawer = document.getElementById("cartDrawer");
  const cartCount = document.getElementById("cartCount");
  const floatingCartBar = document.getElementById("floatingCartBar");
  const fcbCount = document.getElementById("fcbCount");
  const fcbTotal = document.getElementById("fcbTotal");
  const cartItemsContainer = document.getElementById("cartItemsContainer");
  const cartFooter = document.getElementById("cartFooter");
  const cartTotalValue = document.getElementById("cartTotalValue");
  const orderNote = document.getElementById("orderNote");
  const btnSendWhatsapp = document.getElementById("btnSendWhatsapp");
  const btnClearCart = document.getElementById("btnClearCart");

  // Flatten item lookup map
  const itemById = new Map();
  DATA.pages.forEach((p) => {
    p.items.forEach((item) => itemById.set(item.id, item));
    if (p.subheading) {
      p.subheading.items.forEach((item) => itemById.set(item.id, item));
    }
  });

  function loadCart() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cart));
    } catch {
      // ignore storage errors
    }
  }

  // Shared SVG: Historic Alexandrian Neoclassical Building (Bottom-Right Corner)
  function buildingSketchSvg() {
    return `
      <svg viewBox="0 0 240 310" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="bldgFade" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#5a422b" stop-opacity="0.15"/>
            <stop offset="45%" stop-color="#5a422b" stop-opacity="0.72"/>
            <stop offset="100%" stop-color="#5a422b" stop-opacity="0.95"/>
          </linearGradient>
        </defs>
        <g stroke="url(#bldgFade)" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
          <!-- Perspective roof & cornice -->
          <path d="M25 65 L235 14 L235 305 L25 305 Z" stroke-width="0.9" opacity="0.5"/>
          <path d="M18 72 L235 16"/>
          <path d="M22 80 L235 28"/>
          <path d="M26 88 L235 40"/>
          <!-- Roof balustrade -->
          <path d="M40 67 L40 50 M55 63 L55 46 M70 59 L70 42 M85 55 L85 38 M100 51 L100 34 M115 47 L115 30 M130 43 L130 26 M145 39 L145 22 M160 35 L160 18 M175 31 L175 14"/>
          <path d="M35 50 L185 12"/>
          <!-- Vertical pilasters -->
          <path d="M72 80 L72 302 M136 62 L136 302 M202 44 L202 302"/>
          <!-- Floor cornices -->
          <path d="M24 146 L235 112"/>
          <path d="M24 216 L235 196"/>
          <path d="M24 286 L235 280"/>
          <!-- Top floor arched windows -->
          <path d="M88 130 V96 C88 86 118 81 118 91 V126 Z"/>
          <path d="M94 128 V96 M103 127 V92 M112 126 V93"/>
          <path d="M152 118 V80 C152 69 186 64 186 75 V114 Z"/>
          <path d="M160 116 V78 M169 115 V74 M178 114 V75"/>
          <!-- Middle floor arched windows + balconies -->
          <path d="M88 202 V162 C88 152 118 148 118 158 V199 Z"/>
          <path d="M96 200 V160 M106 199 V158"/>
          <path d="M152 195 V148 C152 137 186 133 186 144 V192 Z"/>
          <path d="M161 193 V146 M172 192 V144"/>
          <!-- Wrought iron balcony rails -->
          <rect x="80" y="184" width="46" height="16" stroke-width="1.3"/>
          <path d="M88 184 V200 M96 184 V200 M104 184 V200 M112 184 V200 M120 184 V200"/>
          <rect x="144" y="176" width="50" height="18" stroke-width="1.3"/>
          <path d="M152 176 V194 M160 176 V194 M168 176 V194 M176 176 V194 M184 176 V194"/>
          <!-- Ground floor arches & shutter lines -->
          <path d="M86 282 V236 C86 225 120 222 120 233 V282"/>
          <path d="M150 280 V228 C150 216 188 214 188 226 V280"/>
          <path d="M38 140 V106 C38 98 58 95 58 103 V138 Z"/>
          <path d="M38 208 V170 C38 162 58 159 58 167 V206 Z"/>
          <path d="M38 284 V242 C38 234 58 232 58 240 V284 Z"/>
          <!-- Masonry horizontal hatching -->
          <path d="M196 90 H234 M196 104 H234 M196 155 H234 M196 172 H234 M196 232 H234 M196 252 H234" opacity="0.55"/>
        </g>
      </svg>
    `;
  }

  function cornerSketchesHtml() {
    return `
      <div class="sketch sketch-lighthouse">
        <img src="assets/lighthouse.jpg" alt="" loading="lazy" />
      </div>
      <div class="sketch sketch-tram">
        <img src="assets/tram.jpg" alt="" loading="lazy" />
      </div>
      <div class="sketch sketch-fouad">
        <img src="assets/fouad-post.jpg" alt="" loading="lazy" />
        <div class="fouad-plaque-text">
          <span>شارع</span>
          <span>فؤاد</span>
        </div>
      </div>
      <div class="sketch sketch-building">
        ${buildingSketchSvg()}
      </div>
    `;
  }

  function frameCutoutsHtml() {
    return `
      <span class="corner-cutout corner-tl"></span>
      <span class="corner-cutout corner-tr"></span>
      <span class="corner-cutout corner-bl"></span>
      <span class="corner-cutout corner-br"></span>
    `;
  }

  // Crisp calligraphic SVG logo matching Page 1
  function mabrookaLogoSvg() {
    return `
      <svg class="brand-calligraphy-svg" viewBox="0 0 420 206" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="مبروكة - مطبخ كوم الدكة">
        <!-- Curved sub-brand inside arch -->
        <text x="208" y="46" text-anchor="middle" fill="#7c4d25" font-family="'Aref Ruqaa','Amiri',serif" font-size="20" font-weight="700">مطبخ كوم الدكة</text>
        <!-- Artistic flowing calligraphy swoosh for مبروكة -->
        <g fill="#17648f">
          <!-- Sweeping tail/loop -->
          <path d="M306 54 C303 18 252 6 205 22 C164 36 144 74 142 118 C139 154 100 178 50 164 C38 160 33 148 41 139 C50 130 66 136 64 147 C63 153 57 156 53 155 C91 163 121 144 125 112 C129 73 156 32 204 17 C257 1 320 17 322 54 Z" opacity="0.22"/>
          <text x="210" y="152" text-anchor="middle" font-family="'Aref Ruqaa','Amiri',serif" font-size="68" font-weight="700" letter-spacing="1">مبروكة</text>
        </g>
        <!-- Decorative underline flourish -->
        <path d="M88 172 Q210 188 332 166" stroke="#17648f" stroke-width="3.2" fill="none" stroke-linecap="round" opacity="0.72"/>
      </svg>
    `;
  }

  // Stylized interactive QR emblem for the cover
  function qrEmblemSvg() {
    return `
      <svg viewBox="0 0 80 80" width="58" height="58" xmlns="http://www.w3.org/2000/svg" aria-label="رمز الاستجابة السريع لموقع مبروكة">
        <g fill="#9e4e2e">
          <rect x="4" y="4" width="22" height="22" rx="2" fill="none" stroke="#9e4e2e" stroke-width="4"/>
          <rect x="10" y="10" width="10" height="10" rx="1"/>
          <rect x="54" y="4" width="22" height="22" rx="2" fill="none" stroke="#9e4e2e" stroke-width="4"/>
          <rect x="60" y="10" width="10" height="10" rx="1"/>
          <rect x="4" y="54" width="22" height="22" rx="2" fill="none" stroke="#9e4e2e" stroke-width="4"/>
          <rect x="10" y="60" width="10" height="10" rx="1"/>
          <rect x="32" y="6" width="5" height="5"/><rect x="41" y="6" width="5" height="5"/><rect x="36" y="14" width="6" height="5"/>
          <rect x="6" y="32" width="5" height="5"/><rect x="14" y="36" width="6" height="6"/><rect x="6" y="43" width="6" height="5"/>
          <rect x="54" y="34" width="6" height="5"/><rect x="64" y="34" width="6" height="6"/><rect x="70" y="43" width="6" height="5"/>
          <rect x="34" y="54" width="6" height="6"/><rect x="45" y="54" width="5" height="6"/><rect x="56" y="54" width="6" height="6"/>
          <rect x="67" y="56" width="8" height="5"/><rect x="34" y="66" width="5" height="8"/><rect x="44" y="65" width="7" height="5"/>
          <rect x="56" y="66" width="6" height="8"/><rect x="67" y="67" width="8" height="7"/>
          <rect x="28" y="29" width="24" height="22" rx="4" fill="#f7edd6" stroke="#9e4e2e" stroke-width="1.5"/>
          <text x="40" y="43" text-anchor="middle" font-family="'Aref Ruqaa',serif" font-size="9" font-weight="700" fill="#17648f">مبروكة</text>
        </g>
      </svg>
    `;
  }

  function renderCoverPage() {
    const r = DATA.restaurant;
    return `
      <section class="cover-doorway" aria-label="غلاف مينيو مبروكة">
        <div class="transom-bar"></div>
        <div class="lantern-wrap">
          <div class="lantern-glow"></div>
          <svg class="lantern-svg" viewBox="0 0 64 76" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M32 0 V10" stroke="#2c241b" stroke-width="3"/>
            <path d="M22 14 Q32 6 42 14 L46 22 H18 Z" fill="#1c1916" stroke="#c28e3c" stroke-width="1.5"/>
            <polygon points="18,22 46,22 42,56 22,56" fill="#ffcf6b" stroke="#241c15" stroke-width="2.5"/>
            <ellipse cx="32" cy="39" rx="7" ry="12" fill="#fff7d6"/>
            <path d="M22 56 L42 56 L36 65 H28 Z" fill="#1c1916" stroke="#c28e3c" stroke-width="1.3"/>
          </svg>
        </div>

        <div class="door-leaf door-leaf-left" aria-hidden="true">
          <span class="door-hinge hinge-1"></span>
          <span class="door-hinge hinge-2"></span>
          <span class="door-hinge hinge-3"></span>
          <div class="door-glass"><span></span><span></span><span></span><span></span></div>
          <div class="door-panel"></div>
        </div>

        <div class="door-leaf door-leaf-right" aria-hidden="true">
          <span class="door-hinge hinge-1"></span>
          <span class="door-hinge hinge-2"></span>
          <span class="door-hinge hinge-3"></span>
          <div class="door-glass"><span></span><span></span><span></span><span></span></div>
          <div class="door-panel"></div>
        </div>

        <div class="door-step"></div>

        <article class="menu-sheet cover-sheet">
          ${cornerSketchesHtml()}
          <div class="sheet-frame">
            ${frameCutoutsHtml()}

            <div class="cover-top-logo">
              <svg class="curved-label-svg" viewBox="0 0 320 55" aria-hidden="true">
                <defs>
                  <path id="topArc" d="M36,48 Q160,6 284,48"/>
                </defs>
                <text class="curved-label-text" text-anchor="middle">
                  <textPath href="#topArc" startOffset="50%">${r.topEn}</textPath>
                </text>
              </svg>

              <div class="brand-calligraphy-wrap">
                ${mabrookaLogoSvg()}
              </div>

              <p class="cover-tagline">${r.taglineAr}</p>

              <svg class="curved-label-svg" viewBox="0 0 320 52" aria-hidden="true">
                <defs>
                  <path id="bottomArc" d="M36,12 Q160,52 284,12"/>
                </defs>
                <text class="curved-label-text" text-anchor="middle">
                  <textPath href="#bottomArc" startOffset="50%">${r.bottomEn}</textPath>
                </text>
              </svg>
            </div>

            <div class="cover-divider"></div>

            <div class="cover-hours">
              <h2 class="cover-hours-title">${r.hoursLabel}</h2>
              <p class="cover-hours-days">${r.hoursDays}</p>
              <p class="cover-hours-time">${r.hoursTime}</p>
            </div>

            <button type="button" class="cover-open-cta" id="btnEnterMenu">
              <span>افتح المينيو وتصفح الأطباق</span>
              <span>&#8592;</span>
            </button>

            <div class="cover-divider"></div>

            <div class="cover-order-block">
              <p class="cover-order-heading">${r.orderHeading}</p>

              <div class="cover-contact-grid">
                <a href="${r.mapsUrl}" target="_blank" rel="noopener noreferrer" class="cover-address-link" title="افتح الموقع على خرائط جوجل">
                  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"/>
                  </svg>
                  <span>
                    ${r.addressLine1}<br/>
                    ${r.addressLine2}
                  </span>
                </a>

                <div class="cover-phones-talabat">
                  <a href="tel:033902323" class="cover-phone-link">
                    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.25 1.01l-2.2 2.2z"/></svg>
                    <span>033902323</span>
                  </a>
                  <a href="tel:01551059323" class="cover-phone-link">
                    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.25 1.01l-2.2 2.2z"/></svg>
                    <span>01551059323</span>
                  </a>
                  <span class="talabat-wordmark">${r.talabatLabel}</span>
                </div>
              </div>

              <div class="cover-bottom-row">
                <a href="${r.mapsUrl}" target="_blank" rel="noopener noreferrer" class="cover-qr-box" title="الموقع على الخريطة">
                  ${qrEmblemSvg()}
                </a>
                <div class="cover-social-pills">
                  <a href="${r.facebookUrl}" target="_blank" rel="noopener noreferrer" class="cover-mini-link">
                    <span>Facebook</span>
                  </a>
                  <a href="${r.instagramUrl}" target="_blank" rel="noopener noreferrer" class="cover-mini-link">
                    <span>Instagram</span>
                  </a>
                  <a href="https://wa.me/${r.whatsappNumber}" target="_blank" rel="noopener noreferrer" class="cover-mini-link">
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </article>
      </section>
    `;
  }

  function renderDishRow(item) {
    const qty = state.cart[item.id] || 0;
    const inCartClass = qty > 0 ? "in-cart" : "";

    const actionHtml = qty > 0
      ? `
        <div class="qty-stepper" data-stop-row="true">
          <button type="button" class="qty-btn" data-action="dec" data-id="${item.id}" aria-label="إنقاص الكمية">-</button>
          <span class="qty-val">${qty}</span>
          <button type="button" class="qty-btn" data-action="inc" data-id="${item.id}" aria-label="زيادة الكمية">+</button>
        </div>
      `
      : `<button type="button" class="item-add-btn" data-action="inc" data-id="${item.id}" title="أضف للطلب" aria-label="أضف ${item.ar}">+</button>`;

    return `
      <div class="menu-item-row ${inCartClass}" data-row-id="${item.id}">
        <div class="item-names">
          <p class="item-ar">${item.ar}</p>
          <p class="item-en">${item.en}</p>
        </div>
        <div class="item-price-actions">
          <span class="item-price">${item.price}</span>
          ${actionHtml}
        </div>
      </div>
    `;
  }

  function renderInnerPage(pageData, filteredItems, filteredSubItems) {
    const itemsHtml = filteredItems.map(renderDishRow).join("");
    let subHtml = "";

    if (pageData.subheading && filteredSubItems && filteredSubItems.length > 0) {
      subHtml = `
        <div class="menu-subheading">
          <h3>${pageData.subheading.ar}</h3>
          <p>${pageData.subheading.en}</p>
        </div>
        ${filteredSubItems.map(renderDishRow).join("")}
      `;
    }

    return `
      <article class="menu-sheet" data-page="${pageData.page}">
        ${cornerSketchesHtml()}
        <div class="sheet-frame">
          ${frameCutoutsHtml()}
          <div class="page-body">
            <div class="section-plaque">
              <span class="plaque-corner pc-tl"></span>
              <span class="plaque-corner pc-tr"></span>
              <span class="plaque-corner pc-bl"></span>
              <span class="plaque-corner pc-br"></span>
              <h2 class="plaque-title-ar">${pageData.titleAr}</h2>
              <p class="plaque-title-en">${pageData.titleEn}</p>
            </div>

            <div class="items-list">
              ${itemsHtml}
              ${subHtml}
            </div>
          </div>
          <span class="page-number-badge">صفحة ${pageData.page} من 11</span>
        </div>
      </article>
    `;
  }

  function normalizeArabic(str) {
    return str
      .toLowerCase()
      .replace(/[\u064B-\u065F\u0670]/g, "")
      .replace(/[أإآ]/g, "ا")
      .replace(/ة/g, "ه")
      .replace(/ى/g, "ي")
      .trim();
  }

  function matchesQuery(item, q) {
    if (!q) return true;
    const norm = normalizeArabic(q);
    return (
      normalizeArabic(item.ar).includes(norm) ||
      (item.cartAr && normalizeArabic(item.cartAr).includes(norm)) ||
      item.en.toLowerCase().includes(norm) ||
      String(item.price).includes(norm)
    );
  }

  function getActiveChipId() {
    if (state.mode === "book" && state.searchQuery.trim() === "") {
      if (state.currentPage === 1) return "all";
      const pageObj = DATA.pages.find((p) => p.page === state.currentPage);
      return pageObj ? pageObj.categoryId : "all";
    }
    return state.activeCategory;
  }

  function renderCategoryBar() {
    const activeId = getActiveChipId();
    const chips = [
      { id: "all", label: "الكل (11 صفحة)" },
      ...DATA.categories.map((c) => ({ id: c.id, label: c.titleAr }))
    ];

    categoryBar.innerHTML = chips
      .map(
        (c) => `
        <button
          type="button"
          class="cat-chip ${activeId === c.id ? "active" : ""}"
          data-cat="${c.id}"
        >
          ${c.label}
        </button>
      `
      )
      .join("");
  }

  function renderBookDots() {
    let html = "";
    for (let p = 1; p <= 11; p++) {
      html += `<button type="button" class="page-dot ${state.currentPage === p ? "active" : ""}" data-goto="${p}" aria-label="صفحة ${p}"></button>`;
    }
    pageDots.innerHTML = html;
    pageIndicator.textContent =
      state.currentPage === 1 ? "الغلاف (صفحة 1 من 11)" : `صفحة ${state.currentPage} من 11`;
    btnPrevPage.disabled = state.currentPage <= 1;
    btnNextPage.disabled = state.currentPage >= 11;
  }

  function renderMenu() {
    const q = state.searchQuery.trim();
    const isFiltering = q.length > 0 || state.activeCategory !== "all";
    const effectiveMode = isFiltering ? "scroll" : state.mode;

    btnModeBook.classList.toggle("active", effectiveMode === "book");
    btnModeBook.setAttribute("aria-selected", String(effectiveMode === "book"));
    btnModeScroll.classList.toggle("active", effectiveMode === "scroll");
    btnModeScroll.setAttribute("aria-selected", String(effectiveMode === "scroll"));
    bookControls.hidden = effectiveMode !== "book";

    if (effectiveMode === "book") {
      emptySearch.hidden = true;
      renderBookDots();
      renderCategoryBar();
      if (state.currentPage === 1) {
        menuViewport.innerHTML = renderCoverPage();
        attachCoverListener();
      } else {
        const pageObj = DATA.pages.find((p) => p.page === state.currentPage);
        if (pageObj) {
          const subItems = pageObj.subheading ? pageObj.subheading.items : [];
          menuViewport.innerHTML = renderInnerPage(pageObj, pageObj.items, subItems);
        }
      }
      return;
    }

    // Scroll / Filtered Mode
    const renderedPages = [];
    if (!isFiltering) {
      renderedPages.push(renderCoverPage());
    }

    DATA.pages.forEach((p) => {
      if (state.activeCategory !== "all" && p.categoryId !== state.activeCategory) {
        return;
      }
      const items = p.items.filter((it) => matchesQuery(it, q));
      const subItems = p.subheading ? p.subheading.items.filter((it) => matchesQuery(it, q)) : [];
      if (items.length > 0 || subItems.length > 0) {
        renderedPages.push(renderInnerPage(p, items, subItems));
      }
    });

    if (renderedPages.length === 0) {
      menuViewport.innerHTML = "";
      emptySearch.hidden = false;
    } else {
      emptySearch.hidden = true;
      menuViewport.innerHTML = renderedPages.join("");
      if (!isFiltering) {
        attachCoverListener();
      }
    }
  }

  function attachCoverListener() {
    const btnEnter = document.getElementById("btnEnterMenu");
    const doorway = menuViewport.querySelector(".cover-doorway");
    if (!btnEnter || !doorway) return;

    btnEnter.addEventListener("click", () => {
      if (state.doorsAnimating) return;
      state.doorsAnimating = true;
      doorway.classList.add("doors-opening");

      setTimeout(() => {
        state.doorsAnimating = false;
        if (state.mode === "book") {
          state.currentPage = 2;
          renderMenu();
          window.scrollTo({ top: 0, behavior: "smooth" });
        } else {
          const firstInner = menuViewport.querySelector('.menu-sheet[data-page="2"]');
          if (firstInner) {
            firstInner.scrollIntoView({ behavior: "smooth", block: "start" });
          }
          doorway.classList.remove("doors-opening");
        }
      }, 520);
    });
  }

  function updateCartSummary() {
    let totalCount = 0;
    let totalPrice = 0;
    const rows = [];

    Object.entries(state.cart).forEach(([id, qty]) => {
      if (!qty || qty <= 0) return;
      const item = itemById.get(id);
      if (!item) return;
      totalCount += qty;
      totalPrice += item.price * qty;
      rows.push({ item, qty });
    });

    cartCount.textContent = totalCount;
    cartTotalValue.textContent = `${totalPrice} ج.م`;

    if (totalCount > 0) {
      floatingCartBar.hidden = false;
      fcbCount.textContent = `${totalCount} ${totalCount === 1 ? "صنف" : "أصناف"}`;
      fcbTotal.textContent = `${totalPrice} ج.م`;
    } else {
      floatingCartBar.hidden = true;
    }

    if (rows.length === 0) {
      cartItemsContainer.innerHTML = `
        <div class="cart-empty-msg">
          <strong>طلبك فاضي حالياً</strong>
          <span>اضغط على أي طبق أو علامة (+) في المينيو لإضافته وحساب الفاتورة</span>
        </div>
      `;
      cartFooter.hidden = true;
    } else {
      cartFooter.hidden = false;
      cartItemsContainer.innerHTML = rows
        .map(
          ({ item, qty }) => `
          <div class="cart-item">
            <div class="cart-item-info">
              <p class="cart-item-ar">${item.cartAr || item.ar}</p>
              <p class="cart-item-en">${item.en}</p>
              <p class="cart-item-sub">${item.price} × ${qty} = ${item.price * qty} ج.م</p>
            </div>
            <div class="qty-stepper">
              <button type="button" class="qty-btn" data-cart-action="dec" data-id="${item.id}" aria-label="إنقاص">-</button>
              <span class="qty-val">${qty}</span>
              <button type="button" class="qty-btn" data-cart-action="inc" data-id="${item.id}" aria-label="زيادة">+</button>
            </div>
          </div>
        `
        )
        .join("");
    }
  }

  function changeItemQty(id, delta) {
    const next = (state.cart[id] || 0) + delta;
    if (next <= 0) {
      delete state.cart[id];
    } else {
      state.cart[id] = next;
    }
    saveCart();
    updateCartSummary();
    renderMenu();
  }

  function openCart() {
    cartBackdrop.hidden = false;
    cartDrawer.classList.add("open");
    cartDrawer.setAttribute("aria-hidden", "false");
  }

  function closeCart() {
    cartDrawer.classList.remove("open");
    cartDrawer.setAttribute("aria-hidden", "true");
    cartBackdrop.hidden = true;
  }

  // Event Listeners
  menuViewport.addEventListener("click", (e) => {
    const actionBtn = e.target.closest("[data-action]");
    if (actionBtn) {
      e.stopPropagation();
      const id = actionBtn.getAttribute("data-id");
      const action = actionBtn.getAttribute("data-action");
      changeItemQty(id, action === "inc" ? 1 : -1);
      return;
    }

    if (e.target.closest("[data-stop-row]")) return;

    const row = e.target.closest("[data-row-id]");
    if (row) {
      const id = row.getAttribute("data-row-id");
      changeItemQty(id, 1);
    }
  });

  cartItemsContainer.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-cart-action]");
    if (!btn) return;
    const id = btn.getAttribute("data-id");
    const action = btn.getAttribute("data-cart-action");
    changeItemQty(id, action === "inc" ? 1 : -1);
  });

  categoryBar.addEventListener("click", (e) => {
    const chip = e.target.closest(".cat-chip");
    if (!chip) return;
    const catId = chip.getAttribute("data-cat");
    state.activeCategory = catId;

    if (catId === "all") {
      if (state.mode === "book") {
        state.currentPage = 1;
      }
    } else if (state.mode === "book") {
      const cat = DATA.categories.find((c) => c.id === catId);
      if (cat && cat.pageNumbers.length > 0) {
        state.currentPage = cat.pageNumbers[0];
        state.activeCategory = "all"; // stay in book mode on that page
      }
    }

    renderCategoryBar();
    renderMenu();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  btnModeBook.addEventListener("click", () => {
    state.mode = "book";
    state.activeCategory = "all";
    state.searchQuery = "";
    searchInput.value = "";
    btnClearSearch.hidden = true;
    renderCategoryBar();
    renderMenu();
  });

  btnModeScroll.addEventListener("click", () => {
    state.mode = "scroll";
    renderCategoryBar();
    renderMenu();
  });

  btnGoCover.addEventListener("click", () => {
    state.mode = "book";
    state.activeCategory = "all";
    state.searchQuery = "";
    searchInput.value = "";
    btnClearSearch.hidden = true;
    state.currentPage = 1;
    renderCategoryBar();
    renderMenu();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  btnPrevPage.addEventListener("click", () => {
    if (state.currentPage > 1) {
      state.currentPage -= 1;
      renderMenu();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  });

  btnNextPage.addEventListener("click", () => {
    if (state.currentPage < 11) {
      state.currentPage += 1;
      renderMenu();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  });

  pageDots.addEventListener("click", (e) => {
    const dot = e.target.closest("[data-goto]");
    if (!dot) return;
    state.currentPage = Number(dot.getAttribute("data-goto"));
    renderMenu();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  searchInput.addEventListener("input", () => {
    state.searchQuery = searchInput.value;
    btnClearSearch.hidden = state.searchQuery.length === 0;
    renderMenu();
  });

  btnClearSearch.addEventListener("click", () => {
    state.searchQuery = "";
    searchInput.value = "";
    btnClearSearch.hidden = true;
    renderMenu();
  });

  btnResetFilters.addEventListener("click", () => {
    state.searchQuery = "";
    state.activeCategory = "all";
    searchInput.value = "";
    btnClearSearch.hidden = true;
    renderCategoryBar();
    renderMenu();
  });

  btnOpenCart.addEventListener("click", openCart);
  floatingCartBar.addEventListener("click", openCart);
  btnCloseCart.addEventListener("click", closeCart);
  cartBackdrop.addEventListener("click", closeCart);

  btnClearCart.addEventListener("click", () => {
    state.cart = {};
    saveCart();
    updateCartSummary();
    renderMenu();
  });

  btnSendWhatsapp.addEventListener("click", () => {
    const lines = ["السلام عليكم، طلب جديد من مطعم مبروكة (مطبخ كوم الدكة):"];
    let total = 0;

    Object.entries(state.cart).forEach(([id, qty]) => {
      if (!qty || qty <= 0) return;
      const item = itemById.get(id);
      if (!item) return;
      const sub = item.price * qty;
      total += sub;
      lines.push(`• ${qty} × ${item.cartAr || item.ar} (${sub} ج.م)`);
    });

    lines.push(`\nالإجمالي التقديري: ${total} ج.م`);
    const note = orderNote.value.trim();
    if (note) {
      lines.push(`ملاحظات: ${note}`);
    }

    const url = `https://wa.me/${DATA.restaurant.whatsappNumber}?text=${encodeURIComponent(lines.join("\n"))}`;
    window.open(url, "_blank", "noopener,noreferrer");
  });

  // Keyboard navigation in Book Mode
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && cartDrawer.classList.contains("open")) {
      closeCart();
      return;
    }
    if (state.mode !== "book" || document.activeElement === searchInput) return;
    if (e.key === "ArrowLeft" && state.currentPage < 11) {
      state.currentPage += 1;
      renderMenu();
    } else if (e.key === "ArrowRight" && state.currentPage > 1) {
      state.currentPage -= 1;
      renderMenu();
    }
  });

  // Touch swipe in Book Mode
  let touchStartX = 0;
  menuViewport.addEventListener(
    "touchstart",
    (e) => {
      touchStartX = e.changedTouches[0].clientX;
    },
    { passive: true }
  );

  menuViewport.addEventListener(
    "touchend",
    (e) => {
      if (state.mode !== "book") return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) < 55) return;
      if (dx > 0 && state.currentPage < 11) {
        // RTL swipe right -> next page
        state.currentPage += 1;
        renderMenu();
      } else if (dx < 0 && state.currentPage > 1) {
        state.currentPage -= 1;
        renderMenu();
      }
    },
    { passive: true }
  );

  // Initial Boot
  renderCategoryBar();
  renderMenu();
  updateCartSummary();
})();
