/* Shared behaviour for every page: nav, live hours, cart and WhatsApp ordering. */
(function () {
  "use strict";
  const S = window.SITE;
  
  /* ---------- helpers ---------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const rupee = (n) => "₹" + n.toLocaleString("en-IN");
  const toMin = (hhmm) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };
  const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // Time in Delhi, whatever the visitor's own timezone is.
  function delhiMinutes() {
    const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
    const h = Number(parts.find((p) => p.type === "hour").value) % 24;
    const m = Number(parts.find((p) => p.type === "minute").value);
    return h * 60 + m;
  }
  const inSlots = (slots, now) => slots.some(([a, b]) => now >= toMin(a) && now < toMin(b));

  function openWhatsApp(text) {
    const a = document.createElement("a");
    a.href = "https://wa.me/" + S.whatsapp + "?text=" + encodeURIComponent(text);
    a.target = "_blank"; a.rel = "noopener";
    document.body.appendChild(a); a.click(); a.remove();
  }
  window.KG = { $, $$, rupee, escapeHtml, delhiMinutes, inSlots, openWhatsApp };

  /* ---------- fill business details ---------- */
  $$("[data-site]").forEach((el) => { const v = S[el.dataset.site]; if (v) el.textContent = v; });
  $$("[data-site-hours]").forEach((el) => (el.textContent = S.hours.label));
  $$("[data-call]").forEach((a) => (a.href = "tel:" + S.phone));
  $$("[data-wa]").forEach((a) => {
    a.href = "https://wa.me/" + S.whatsapp + "?text=" + encodeURIComponent(a.dataset.wa || "Hi Kali Ghata!");
    a.target = "_blank"; a.rel = "noopener";
  });
  $$("[data-directions]").forEach((a) => {
    a.href = "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(S.mapQuery);
    a.target = "_blank"; a.rel = "noopener";
  });
  ["zomato", "swiggy"].forEach((k) => $$("[data-" + k + "]").forEach((a) => {
    if (S[k]) { a.href = S[k]; a.target = "_blank"; a.rel = "noopener"; } else a.remove();
  }));
  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ---------- mobile nav ---------- */
  const navBtn = $(".nav-toggle");
  if (navBtn) navBtn.addEventListener("click", () => {
    const open = document.body.classList.toggle("nav-open");
    navBtn.setAttribute("aria-expanded", String(open));
  });

  /* ---------- live status: open/closed + what's being served ---------- */
  function updateStatus() {
    const now = delhiMinutes();
    const open = now >= toMin(S.hours.open) && now < toMin(S.hours.close);
    const services = [["breakfast", [["08:00", "11:30"]]], ["chaat", [["11:30", "19:00"]]], ["lunch", [["11:30", "16:00"]]], ["dinner", [["18:00", "22:00"]]]];
    const serving = services.filter(([, sl]) => inSlots(sl, now)).map(([n]) => n);
    $$("[data-status]").forEach((el) => {
      el.classList.toggle("is-open", open);
      el.classList.toggle("is-closed", !open);
      el.querySelector(".status-text").textContent = open
        ? "Open now" + (serving.length ? ", serving " + serving.slice(0, 2).join(" and ") : "")
        : "Closed now. Opens at 8:00 AM";
    });
    // "Today at Kali Ghata" list: highlight whichever service is on right now
    // "What's cooking right now": sun on the day track + a status for each counter
    const fmt = (m) => { const h = Math.floor(m / 60), mm = m % 60, ap = h >= 12 ? "PM" : "AM", h12 = ((h + 11) % 12) + 1; return h12 + (mm ? ":" + String(mm).padStart(2, "0") : "") + " " + ap; };
    $$("[data-day]").forEach((day) => {
      const start = toMin(S.hours.open), end = toMin(S.hours.close);
      const sun = day.querySelector(".sun");
      const inDay = now >= start && now <= end;
      sun.hidden = !inDay;
      day.style.setProperty("--now", (inDay ? ((now - start) / (end - start)) * 100 : now < start ? 0 : 100) + "%");
      sun.querySelector(".sun-time").textContent = fmt(now);
      day.querySelectorAll(".svc").forEach((li) => {
        const slots = li.dataset.slots.split(",").map((x) => x.split("-").map(toMin));
        const cur = slots.find(([a, b]) => now >= a && now < b);
        const next = slots.find(([a]) => a > now);
        const st = li.querySelector(".svc-status");
        li.classList.toggle("is-live", !!cur);
        li.classList.toggle("is-soon", !cur && !!next && next[0] - now <= 60);
        st.textContent = cur ? "Serving now, till " + fmt(cur[1])
          : next ? (next[0] - now <= 60 ? "Opens in " + (next[0] - now) + " min" : "Opens at " + fmt(next[0]))
          : "Back tomorrow, " + fmt(slots[0][0]);
      });
    });
  }
  updateStatus();
  setInterval(updateStatus, 60 * 1000);

  /* ---------- ghee-gold drizzle from the storm clouds ---------- */
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    $$(".rain").forEach((rain) => {
      const h = rain.offsetHeight || 600;
      const n = window.innerWidth < 700 ? 14 : 26;
      for (let i = 0; i < n; i++) {
        const d = document.createElement("i");
        d.className = "drop";
        d.style.left = Math.random() * 100 + "%";
        d.style.setProperty("--h", h + 40 + "px");
        d.style.animationDuration = 2.2 + Math.random() * 2.2 + "s";
        d.style.animationDelay = 0.6 + Math.random() * 4 + "s";
        rain.appendChild(d);
      }
    });
  }

  /* ---------- cart ---------- */
  const KEY = "kg-cart-v1";
  let cart = {};
  try { cart = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { cart = {}; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) { /* private mode */ } };

  const drawer = document.createElement("aside");
  drawer.className = "cart";
  drawer.setAttribute("aria-label", "Your order");
  drawer.innerHTML = `
    <div class="cart-head">
      <h2>Your order</h2>
      <button class="icon-btn cart-close" aria-label="Close order">✕</button>
    </div>
    <div class="cart-body">
      <ul class="cart-list"></ul>
      <div class="cart-empty"><svg aria-hidden="true"><use href="#i-thali"/></svg><p>Your thali is empty. Add dishes from the <a href="menu.html">menu</a>.</p></div>
      <form class="cart-form" novalidate>
        <div class="cart-total"><span>Total</span><strong class="cart-sum">₹0</strong></div>
        <p class="fine">GST extra as applicable. Prices from the in-store menu.</p>
        <fieldset class="seg">
          <legend>How would you like it?</legend>
          <label><input type="radio" name="mode" value="Pickup" checked> Pickup</label>
          <label><input type="radio" name="mode" value="Delivery"> Delivery</label>
        </fieldset>
        <label>Name<input name="name" required autocomplete="name"></label>
        <label>Mobile number<input name="phone" required inputmode="tel" autocomplete="tel" pattern="[0-9+ ]{10,14}"></label>
        <label class="only-delivery">Delivery address<textarea name="address" rows="2" autocomplete="street-address"></textarea></label>
        <label><span>Notes for the kitchen <span class="opt">(optional)</span></span><input name="notes" placeholder="Less spicy, extra chutney…"></label>
        <p class="form-error" role="alert"></p>
        <button class="btn btn-wa" type="submit">Send order on WhatsApp</button>
        <p class="fine">Opens WhatsApp with your order written out. Nothing is paid here.</p>
      </form>
    </div>`;
  document.body.appendChild(drawer);
  const scrim = document.createElement("div");
  scrim.className = "scrim";
  document.body.appendChild(scrim);

  const openCart = () => document.body.classList.add("cart-open");
  const closeCart = () => document.body.classList.remove("cart-open");
  $$("[data-open-cart]").forEach((b) => b.addEventListener("click", openCart));
  $(".cart-close", drawer).addEventListener("click", closeCart);
  scrim.addEventListener("click", closeCart);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeCart(); });

  function renderCart() {
    const entries = Object.entries(cart);
    const list = $(".cart-list", drawer);
    list.innerHTML = entries.map(([name, it]) => `
      <li>
        <div><span class="ci-name">${escapeHtml(name)}</span><span class="ci-price">${rupee(it.price * it.qty)}</span></div>
        <div class="qty">
          <button type="button" data-dec="${escapeHtml(name)}" aria-label="One less ${escapeHtml(name)}">−</button>
          <span>${it.qty}</span>
          <button type="button" data-inc="${escapeHtml(name)}" aria-label="One more ${escapeHtml(name)}">+</button>
        </div>
      </li>`).join("");
    const count = entries.reduce((n, [, it]) => n + it.qty, 0);
    const sum = entries.reduce((n, [, it]) => n + it.qty * it.price, 0);
    $(".cart-sum", drawer).textContent = rupee(sum);
    drawer.classList.toggle("is-empty", count === 0);
    $$("[data-cart-count]").forEach((el) => { el.textContent = count; el.hidden = count === 0; });
    $$(".sc-count").forEach((el) => (el.textContent = count + (count === 1 ? " item" : " items") + "  |  " + rupee(sum)));
    document.dispatchEvent(new CustomEvent("cart:change", { detail: cart }));
  }

  function add(name, price) {
    if (price == null) return;
    cart[name] = cart[name] || { price, qty: 0 };
    cart[name].qty += 1;
    save(); renderCart();
  }
  function dec(name) {
    if (!cart[name]) return;
    cart[name].qty -= 1;
    if (cart[name].qty <= 0) delete cart[name];
    save(); renderCart();
  }
  window.KG.cart = { add, dec, get: () => cart };

  drawer.addEventListener("click", (e) => {
    const t = e.target.closest("button");
    if (!t) return;
    if (t.dataset.inc) add(t.dataset.inc, cart[t.dataset.inc].price);
    if (t.dataset.dec) dec(t.dataset.dec);
  });

  const form = $(".cart-form", drawer);
  form.addEventListener("change", () => form.classList.toggle("is-delivery", form.mode.value === "Delivery"));
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const err = $(".form-error", form);
    const entries = Object.entries(cart);
    const phone = form.phone.value.replace(/\D/g, "");
    if (!entries.length) { err.textContent = "Add at least one dish first."; return; }
    if (!form.name.value.trim()) { err.textContent = "Please enter your name."; form.name.focus(); return; }
    if (phone.length < 10) { err.textContent = "Please enter a valid mobile number."; form.phone.focus(); return; }
    if (form.mode.value === "Delivery" && !form.address.value.trim()) { err.textContent = "Please add a delivery address."; form.address.focus(); return; }
    err.textContent = "";
    const sum = entries.reduce((n, [, it]) => n + it.qty * it.price, 0);
    const lines = [
      "*New order – Kali Ghata website*",
      "",
      ...entries.map(([n, it]) => `${it.qty} × ${n} – ${rupee(it.qty * it.price)}`),
      "",
      `*Total: ${rupee(sum)}* (+ GST as applicable)`,
      `${form.mode.value} for ${form.name.value.trim()} · ${form.phone.value.trim()}`
    ];
    if (form.mode.value === "Delivery") lines.push("Address: " + form.address.value.trim());
    if (form.notes.value.trim()) lines.push("Notes: " + form.notes.value.trim());
    openWhatsApp(lines.join("\n"));
  });

  renderCart();
})();
