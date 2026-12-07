/* Renders the menu (menu.html) and the bestseller board (index.html) from data/menu.js. */
(function () {
  "use strict";
  const { $, $$, rupee, escapeHtml, delhiMinutes, inSlots, cart } = window.KG;
  const MENU = window.MENU;
  const icon = (name, cls = "") => `<svg class="${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const PHOTOS = window.PHOTOS || {};
  // Wikimedia serves fixed thumbnail widths (500, 960…); originals have no width in the URL.
  const photoUrl = (key, w = 500) => PHOTOS[key] ? PHOTOS[key].src.replace("/500px-", `/${w}px-`) : "";
  const photo = (key, cls, w) => PHOTOS[key]
    ? `<img class="${cls}" src="${photoUrl(key, w)}" alt="${escapeHtml(PHOTOS[key].alt)}" loading="lazy" decoding="async" onerror="this.parentNode.classList.add('ph','ph-failed');this.remove()">`
    : "";

  // + button, which becomes a − qty + stepper once the dish is in the order
  function controlInner(name, price) {
    const qty = (cart.get()[name] || {}).qty || 0;
    if (!qty) return `<button class="addbtn" type="button" data-add aria-label="Add ${escapeHtml(name)} to your order">ADD<span aria-hidden="true">+</span></button>`;
    return `<div class="stepper"><button type="button" data-dec aria-label="One less ${escapeHtml(name)}">−</button><span aria-live="polite">${qty}</span><button type="button" data-add aria-label="One more ${escapeHtml(name)}">+</button></div>`;
  }
  function addButton(item) {
    if (item.price == null) return `<span class="ask">Ask at counter</span>`;
    return `<div class="ctl" data-item="${escapeHtml(item.name)}" data-price="${item.price}">${controlInner(item.name, item.price)}</div>`;
  }

  // A small marigold dot flies from the button to the order button, so it's clear where the dish went.
  function flyToCart(from) {
    const target = $$("[data-open-cart]").find((b) => b.offsetParent !== null);
    if (!target || reduceMotion) return;
    const a = from.getBoundingClientRect(), b = target.getBoundingClientRect();
    const dot = document.createElement("span");
    dot.className = "fly";
    document.body.appendChild(dot);
    const x0 = a.left + a.width / 2, y0 = a.top + a.height / 2, x1 = b.left + b.width / 2, y1 = b.top + b.height / 2;
    dot.animate([
      { transform: `translate(${x0}px, ${y0}px) scale(1)` },
      { transform: `translate(${(x0 + x1) / 2}px, ${Math.min(y0, y1) - 120}px) scale(1.3)`, offset: .45 },
      { transform: `translate(${x1}px, ${y1}px) scale(.4)`, opacity: .6 }
    ], { duration: 700, easing: "cubic-bezier(.5,0,.5,1)" }).onfinish = () => {
      dot.remove();
      target.classList.remove("bump"); void target.offsetWidth; target.classList.add("bump");
    };
  }

  function wireAdd(root) {
    root.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-add], [data-dec]");
      const ctl = btn && btn.closest(".ctl");
      if (!ctl) return;
      if (btn.hasAttribute("data-add")) { cart.add(ctl.dataset.item, Number(ctl.dataset.price)); flyToCart(btn); }
      else cart.dec(ctl.dataset.item);
      const first = ctl.querySelector("button:last-of-type");
      if (first) first.focus({ preventScroll: true });
    });
  }
  document.addEventListener("cart:change", () => {
    $$(".ctl").forEach((ctl) => {
      const html = controlInner(ctl.dataset.item, Number(ctl.dataset.price));
      if (ctl.innerHTML !== html) {
        const had = ctl.contains(document.activeElement);
        ctl.innerHTML = html;
        ctl.classList.remove("pop"); void ctl.offsetWidth; ctl.classList.add("pop");
        if (had) { const b = ctl.querySelector("button:last-of-type"); if (b) b.focus({ preventScroll: true }); }
      }
    });
  });

  /* ---------- full menu page ---------- */
  const app = $("#menu-app");
  if (app) {
    const now = delhiMinutes();
    const tabs = $(".menu-tabs", app);
    const rail = $(".rail", app);
    const list = $(".menu-sections", app);
    const search = $("#menu-search", app);
    const empty = $(".menu-empty", app);
    const isLive = (c) => c.timing.label === "All day" || inSlots(c.timing.slots, now);

    tabs.innerHTML = `<span class="tab-pill" aria-hidden="true"></span>` +
      MENU.map((c) => `<a class="chip" href="#${c.id}" data-cat="${c.id}">${icon(c.icon)}${escapeHtml(c.short)}</a>`).join("");
    rail.innerHTML = `<p class="rail-title">Menu</p>` + MENU.map((c) => `
      <a class="rail-link" href="#${c.id}" data-cat="${c.id}">
        ${icon(c.icon)}<span>${escapeHtml(c.short)}</span><small>${c.items.length}</small>
      </a>`).join("");

    const row = (i, c) => {
      const hasPhoto = i.photo && PHOTOS[i.photo];
      return `
      <li class="item dish" data-name="${escapeHtml(i.name.toLowerCase())}">
        <div class="item-info">
          <div class="item-marks"><span class="veg" title="Vegetarian"></span>${i.tag ? `<span class="star">★ ${escapeHtml(i.tag)}</span>` : ""}</div>
          <h3>${escapeHtml(i.name)}</h3>
          <p class="item-price">${i.price != null ? rupee(i.price) : `<span class="ask">Ask at counter</span>`}</p>
          ${i.note ? `<p class="item-note">${escapeHtml(i.note)}</p>` : ""}
        </div>
        <div class="item-media">
          <div class="item-img ${hasPhoto ? "" : "ph ph-" + c.id}">${hasPhoto ? photo(i.photo, "", 330) : icon(c.icon, "ph-icon")}</div>
          ${i.price != null ? addButton(i) : ""}
        </div>
      </li>`;
    };

    list.innerHTML = MENU.map((c) => `
      <section class="menu-cat" id="${c.id}" data-cat="${c.id}" aria-labelledby="h-${c.id}">
        <header class="${c.photo && PHOTOS[c.photo] ? "has-photo" : ""}">
          ${photo(c.photo, "banner-img", 960)}
          <div class="banner-text">
            ${icon(c.icon)}
            <h2 id="h-${c.id}">${escapeHtml(c.name)}</h2>
            <p class="timing ${isLive(c) ? "live" : ""}">${isLive(c) ? "Serving now, " : "Served "}${escapeHtml(c.timing.label)}</p>
          </div>
        </header>
        <ul class="items">${c.items.map((i) => row(i, c)).join("")}</ul>
      </section>`).join("");

    // search filters; categories scroll (scroll-spy keeps the rail and chips in sync)
    function filter() {
      const q = search.value.trim().toLowerCase();
      let shown = 0;
      $$(".menu-cat", list).forEach((sec) => {
        let any = 0;
        $$(".dish", sec).forEach((d) => { const ok = !q || d.dataset.name.includes(q); d.hidden = !ok; if (ok) any++; });
        sec.hidden = any === 0; shown += any;
      });
      empty.hidden = shown > 0;
    }
    search.addEventListener("input", filter);

    const pill = $(".tab-pill", tabs);
    function setActive(id) {
      $$("[data-cat]", rail).forEach((a) => a.classList.toggle("is-active", a.dataset.cat === id));
      const chip = $(`.chip[data-cat="${id}"]`, tabs);
      $$(".chip", tabs).forEach((c) => c.classList.toggle("is-active", c === chip));
      if (chip) {
        pill.style.width = chip.offsetWidth + "px";
        pill.style.transform = `translateX(${chip.offsetLeft}px)`;
        if (tabs.offsetParent) tabs.scrollTo({ left: chip.offsetLeft - tabs.clientWidth / 2 + chip.offsetWidth / 2, behavior: reduceMotion ? "auto" : "smooth" });
      }
    }
    function jump(e) {
      const a = e.target.closest("[data-cat]");
      if (!a) return;
      e.preventDefault();
      const sec = document.getElementById(a.dataset.cat);
      if (search.value) { search.value = ""; filter(); }
      window.scrollTo({ top: sec.getBoundingClientRect().top + window.scrollY - (tabs.offsetParent ? 190 : 150), behavior: reduceMotion ? "auto" : "smooth" });
      history.replaceState(null, "", "#" + a.dataset.cat);
      setActive(a.dataset.cat);
    }
    tabs.addEventListener("click", jump);
    rail.addEventListener("click", jump);

    let ticking = false;
    window.addEventListener("scroll", () => {
      if (ticking) return; ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const line = (tabs.offsetParent ? 200 : 160);
        let current = MENU[0].id;
        $$(".menu-cat:not([hidden])", list).forEach((sec) => { if (sec.getBoundingClientRect().top - line <= 0) current = sec.id; });
        setActive(current);
      });
    }, { passive: true });
    window.addEventListener("resize", () => setActive(($(".chip.is-active", tabs) || {}).dataset?.cat || MENU[0].id));

    const hash = location.hash.slice(1);
    if (hash && document.getElementById(hash)) setTimeout(() => $(`.rail-link[data-cat="${CSS.escape(hash)}"]`, rail).click(), 50);
    else setActive(MENU[0].id);
    document.fonts && document.fonts.ready.then(() => setActive(($(".chip.is-active", tabs) || {}).dataset?.cat || MENU[0].id));

    wireAdd(list);

    // live order summary (desktop)
    const sc = $(".sidecart", app);
    function renderSide() {
      const entries = Object.entries(cart.get());
      sc.classList.toggle("is-empty", entries.length === 0);
      $(".sc-list", sc).innerHTML = entries.map(([n, it]) => `<li><span><b>${it.qty}×</b> ${escapeHtml(n)}</span><span>${rupee(it.qty * it.price)}</span></li>`).join("");
      $(".sc-sum", sc).textContent = rupee(entries.reduce((t, [, it]) => t + it.qty * it.price, 0));
    }
    document.addEventListener("cart:change", renderSide);
    renderSide();
  }

  /* ---------- bestseller board on the home page ---------- */
  const board = $("[data-featured]");
  if (board) {
    const picks = [];
    MENU.forEach((c) => c.items.forEach((i) => { if (i.pick && i.price != null) picks.push({ ...i, icon: c.icon }); }));
    board.innerHTML = picks.slice(0, 8).map((i) => `
      <li class="board-item">
        ${i.photo && PHOTOS[i.photo] ? photo(i.photo, "board-photo") : icon(i.icon)}
        <div><h3>${escapeHtml(i.name)}</h3>${i.note ? `<p>${escapeHtml(i.note)}</p>` : ""}</div>
        <div class="board-buy"><span class="price">${rupee(i.price)}</span>${addButton(i)}</div>
      </li>`).join("");
    wireAdd(board);
  }
})();
