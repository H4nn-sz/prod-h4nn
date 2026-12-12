(function () {
  "use strict";
  const C = window.SITE_CONFIG;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---------- Helpers compartidos (también los usa el chatbot) ---------- */
  const DAY_NAMES = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function toISO(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }
  function parseISO(iso) {
    const [y, m, d] = iso.split("-").map(Number);
    return new Date(y, m - 1, d);
  }
  function formatDate(iso) {
    const d = parseISO(iso);
    return `${DAY_NAMES[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
  }
  function addDays(base, n) {
    const d = new Date(base.getFullYear(), base.getMonth(), base.getDate());
    d.setDate(d.getDate() + n);
    return d;
  }
  function dateBounds() {
    const today = new Date();
    return { min: addDays(today, C.minDaysAhead), max: addDays(today, C.maxDaysAhead) };
  }
  function isDateAllowed(iso) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
    const d = parseISO(iso);
    const { min, max } = dateBounds();
    return d >= min && d <= max && C.availableDays.includes(d.getDay());
  }
  function nextAvailableDates(count) {
    const out = [];
    const { min, max } = dateBounds();
    for (let d = new Date(min); d <= max && out.length < count; d = addDays(d, 1)) {
      if (C.availableDays.includes(d.getDay())) out.push(toISO(d));
    }
    return out;
  }
  function price(s) {
    return `${C.currencySymbol} ${s.pricePEN}` + (s.priceUSD ? ` / US$ ${s.priceUSD}` : "");
  }
  // Primera cuota (al empezar) y segunda (al terminar)
  function deposit(s) {
    const pen = Math.ceil((s.pricePEN * C.payments.depositPercent) / 100);
    return { pen, rest: s.pricePEN - pen };
  }
  function paymentMethods() {
    const P = C.payments, m = [];
    if (P.yape.enabled) m.push("Yape");
    if (P.plin.enabled) m.push("Plin");
    if (P.paypal.enabled) m.push("PayPal");
    if (P.bank.enabled) m.push("Transferencia bancaria");
    return m;
  }
  function waLink(text) {
    return `https://wa.me/${C.whatsapp}${text ? "?text=" + encodeURIComponent(text) : ""}`;
  }
  function paypalLink(amountUSD) {
    return `https://paypal.me/${C.payments.paypal.username}${amountUSD ? "/" + amountUSD + "USD" : ""}`;
  }
  function bookingMessage(b) {
    const s = C.services.find((x) => x.id === b.serviceId);
    const dep = deposit(s);
    return [
      `Hola ${C.artistName}! 🎧 Quiero reservar una cita:`,
      ``,
      `• Servicio: ${s.name} (${price(s)})`,
      `• Modalidad: ${b.modality}`,
      `• Fecha: ${formatDate(b.date)}`,
      `• Hora: ${b.time} (hora Perú)`,
      `• Nombre: ${b.name}`,
      b.email ? `• Correo: ${b.email}` : null,
      `• Pago: ${b.payment}`,
      `• 1ra cuota (al empezar): ${C.currencySymbol} ${dep.pen}`,
      `• 2da cuota (al terminar): ${C.currencySymbol} ${dep.rest}`,
      C.launchOffer.enabled ? `• Quiero consultar la oferta de lanzamiento (master gratis)` : null,
      b.notes ? `• Idea: ${b.notes}` : null,
      ``,
      `¿Está disponible ese horario?`
    ].filter((l) => l !== null).join("\n");
  }

  window.H4NN = { escapeHtml, formatDate, isDateAllowed, nextAvailableDates, dateBounds, toISO, price, deposit, paymentMethods, waLink, paypalLink, bookingMessage, toast };

  /* ---------- Toast ---------- */
  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
  }

  /* ---------- Textos generales ---------- */
  $$("[data-artist]").forEach((el) => (el.textContent = C.artistName));
  $("#heroTagline").textContent = C.tagline;
  $("#heroCity").textContent = C.city;
  $("#year").textContent = new Date().getFullYear();
  $("#depositPct").textContent = C.payments.depositPercent;
  $("#fabWa").href = waLink(`Hola ${C.artistName}! Quiero información sobre tus servicios de producción.`);

  /* ---------- Servicios ---------- */
  $("#servicesGrid").innerHTML = C.services.map((s) => `
    <article class="card reveal ${s.featured ? "featured" : ""}">
      ${s.featured ? '<span class="badge">Más pedido</span>' : ""}
      <h3>${escapeHtml(s.name)}</h3>
      <span class="meta">⏱ ${escapeHtml(s.duration)}</span>
      <p>${escapeHtml(s.description)}</p>
      <div class="price">${s.oldPricePEN ? `<s>${C.currencySymbol} ${s.oldPricePEN}</s> ` : ""}${C.currencySymbol} ${s.pricePEN}</div>
      <a href="#reservar" class="btn btn-ghost" data-pick="${s.id}">Reservar</a>
    </article>`).join("");

  $$("[data-pick]").forEach((a) => a.addEventListener("click", () => {
    $("#fService").value = a.dataset.pick;
    updateTotal();
  }));

  /* ---------- Beats y plugins ---------- */
  const buyCard = (title, note, priceHtml, message) => `
    <article class="card reveal">
      <h3>${escapeHtml(title)}</h3>
      <p>${escapeHtml(note)}</p>
      <div class="price">${priceHtml}</div>
      <a class="btn btn-ghost" target="_blank" rel="noopener" href="${waLink(message)}">Comprar por WhatsApp</a>
    </article>`;
  $("#beatsGrid").innerHTML = C.beats.map((b) => buyCard(b.name, b.note || "Licencia de beat",
    `${C.currencySymbol} ${b.pricePEN}`,
    `Hola ${C.artistName}! Quiero la licencia ${b.name} de un beat (${C.currencySymbol} ${b.pricePEN}).`)).join("");
  $("#pluginsGrid").innerHTML = C.plugins.map((p) => `
    <article class="card plugin-card reveal">
      <a class="plugin-media" href="${escapeHtml(p.url)}" target="_blank" rel="noopener" aria-label="Ver ${escapeHtml(p.name)}">
        <img src="${escapeHtml(p.image)}" alt="Plugin ${escapeHtml(p.name)}" loading="lazy" onerror="this.remove()" />
        <span class="plugin-tag">${escapeHtml(p.tag || "Plugin")}</span>
      </a>
      <div class="plugin-body">
        <h3>${escapeHtml(p.name)}</h3>
        <p>${escapeHtml(p.description || "")}</p>
        <div class="price">${C.currencySymbol} ${p.pricePEN} <small>/ US$ ${p.priceUSD}</small></div>
        <div class="plugin-actions">
          <a class="btn" href="${escapeHtml(p.url)}" target="_blank" rel="noopener">Ver plugin ↗</a>
          <a class="btn btn-ghost" target="_blank" rel="noopener" href="${waLink(`Hola ${C.artistName}! Quiero el plugin ${p.name} (${C.currencySymbol} ${p.pricePEN}).`)}">WhatsApp</a>
        </div>
      </div>
    </article>`).join("");

  const offer = $("#offer");
  offer.textContent = "🎁 " + C.launchOffer.text;
  offer.hidden = !C.launchOffer.enabled;

  /* ---------- Portafolio ---------- */
  const port = C.portfolio.length
    ? C.portfolio.map((p) => `
      <div class="port-item reveal">
        <iframe src="${escapeHtml(p.embed)}" title="${escapeHtml(p.title)}" loading="lazy" allow="autoplay; encrypted-media" allowfullscreen></iframe>
        <h4>${escapeHtml(p.title)}</h4>
      </div>`).join("")
    : ["Beat trap — demo", "Reggaetón — mezcla y master", "R&B — sesión en vivo"].map((t) => `
      <div class="port-item reveal">
        <div class="port-placeholder"><div class="wave">${Array.from({ length: 28 }, (_, i) => `<i style="--i:${i};height:${10 + Math.round(Math.random() * 50)}px"></i>`).join("")}</div></div>
        <h4>${t} <span class="muted small">· próximamente</span></h4>
      </div>`).join("");
  $("#portfolioGrid").innerHTML = port;

  /* ---------- Pagos ---------- */
  const P = C.payments;
  const copyRow = (label, value) => `
    <div class="copy-row"><span><span class="muted">${label}</span><br><code>${escapeHtml(value)}</code></span>
    <button class="copy-btn" data-copy="${escapeHtml(value)}">Copiar</button></div>`;
  const cards = [];
  if (P.yape.enabled) cards.push(`
    <div class="pay-card reveal">
      <h3><span class="pay-logo yape">Y</span>Yape</h3>
      ${P.yape.qrImage ? `<img class="pay-qr" src="${escapeHtml(P.yape.qrImage)}" alt="QR de Yape" loading="lazy" />` : ""}
      ${copyRow("Número", P.yape.number)}
      ${P.yape.holder ? `<p class="muted">Titular: ${escapeHtml(P.yape.holder)}</p>` : ""}
    </div>`);
  if (P.plin.enabled) cards.push(`
    <div class="pay-card reveal">
      <h3><span class="pay-logo plin">P</span>Plin</h3>
      ${copyRow("Número", P.plin.number)}
      <p class="muted">Titular: ${escapeHtml(P.plin.holder)}</p>
      <p class="muted">Funciona desde BBVA, Interbank, Scotiabank y más.</p>
    </div>`);
  if (P.paypal.enabled) cards.push(`
    <div class="pay-card reveal">
      <h3><span class="pay-logo paypal">PP</span>PayPal</h3>
      <p class="muted">Ideal para pagos desde fuera de Perú (USD). Paga el adelanto del servicio:</p>
      <div class="paypal-amounts">
        ${C.services.map((s) => `<a class="btn btn-sm btn-paypal" target="_blank" rel="noopener" href="${paypalLink(deposit(s).usd)}">${escapeHtml(s.name.split(" ")[0])} · $${deposit(s).usd}</a>`).join("")}
      </div>
      <a class="btn btn-ghost btn-sm" target="_blank" rel="noopener" href="${paypalLink()}">Otro monto en PayPal.me</a>
    </div>`);
  if (P.bank.enabled) cards.push(`
    <div class="pay-card reveal">
      <h3><span class="pay-logo bank">🏦</span>Transferencia</h3>
      ${P.bank.accounts.map((a) => `<p><strong>${escapeHtml(a.bank)}</strong> <span class="muted">· ${escapeHtml(a.type)}</span></p>${copyRow("Cuenta", a.number)}${copyRow("CCI", a.cci)}`).join("")}
      <p class="muted">Titular: ${escapeHtml(P.bank.holder)}</p>
    </div>`);
  $("#payGrid").innerHTML = cards.join("");

  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-copy]");
    if (!b) return;
    const v = b.dataset.copy;
    (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject())
      .then(() => toast("Copiado: " + v))
      .catch(() => {
        const ta = document.createElement("textarea");
        ta.value = v; document.body.appendChild(ta); ta.select();
        document.execCommand("copy"); ta.remove(); toast("Copiado: " + v);
      });
  });

  /* ---------- FAQ ---------- */
  $("#faqList").innerHTML = C.faq.map((f) => `<details class="reveal"><summary>${escapeHtml(f.q)}</summary><p>${escapeHtml(f.a)}</p></details>`).join("");

  /* ---------- Redes ---------- */
  const icons = {
    instagram: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.2c3.2 0 3.6 0 4.8.1 3.3.1 4.8 1.7 4.9 4.9.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 3.2-1.7 4.8-4.9 4.9-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-3.3-.1-4.8-1.7-4.9-4.9C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8C2.4 3.9 3.9 2.4 7.2 2.3 8.4 2.2 8.8 2.2 12 2.2zM12 0C8.7 0 8.3 0 7.1.1 2.7.3.3 2.7.1 7.1 0 8.3 0 8.7 0 12s0 3.7.1 4.9c.2 4.4 2.6 6.8 7 7 1.2.1 1.6.1 4.9.1s3.7 0 4.9-.1c4.4-.2 6.8-2.6 7-7 .1-1.2.1-1.6.1-4.9s0-3.7-.1-4.9c-.2-4.4-2.6-6.8-7-7C15.7 0 15.3 0 12 0zm0 5.8a6.2 6.2 0 1 0 0 12.4 6.2 6.2 0 0 0 0-12.4zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.4-11.8a1.4 1.4 0 1 0 0 2.9 1.4 1.4 0 0 0 0-2.9z"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19.6 6.7a4.8 4.8 0 0 1-3.8-4.2V2h-3.4v13.7a2.9 2.9 0 0 1-5.2 1.7 2.9 2.9 0 0 1 3.2-4.5V9.4a6.3 6.3 0 0 0-5.4 10.7 6.3 6.3 0 0 0 10.8-4.4V8.7a8.2 8.2 0 0 0 4.8 1.5V6.8z"/></svg>',
    youtube: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8zM9.6 15.6V8.4l6.2 3.6-6.2 3.6z"/></svg>',
    spotify: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 0a12 12 0 1 0 0 24 12 12 0 0 0 0-24zm5.5 17.3a.7.7 0 0 1-1 .3c-2.8-1.7-6.4-2.1-10.6-1.2a.7.7 0 1 1-.3-1.4c4.6-1 8.5-.6 11.6 1.3.4.2.5.6.3 1zm1.5-3.3a.9.9 0 0 1-1.2.3c-3.2-2-8.2-2.6-12-1.4a.9.9 0 1 1-.5-1.7c4.4-1.3 9.8-.7 13.5 1.6.4.2.5.8.2 1.2zm.1-3.4C15.3 8.3 8.9 8.1 5.2 9.2a1.1 1.1 0 1 1-.6-2.1c4.3-1.3 11.3-1 15.7 1.6a1.1 1.1 0 0 1-1.2 1.9z"/></svg>'
  };
  const handle = (url) => "@" + url.replace(/\/+$/, "").split("/").pop().replace(/^@/, "");
  const labels = { instagram: "Instagram", tiktok: "TikTok", youtube: "YouTube", spotify: "Spotify" };
  const waIcon = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2z"/></svg>';
  const socialRows = Object.entries(C.social).filter(([, url]) => url)
    .map(([k, url]) => ({ name: labels[k] || k, url, icon: icons[k] || "", sub: handle(url) }));
  socialRows.push({ name: "WhatsApp", url: waLink(`Hola ${C.artistName}! Vengo de tu página 🎧`), icon: waIcon, sub: C.payments.yape.number });
  $("#socialList").innerHTML = socialRows.map((r, i) => `
    <li class="reveal" style="--delay:${(i * 0.08).toFixed(2)}s"><a href="${escapeHtml(r.url)}" target="_blank" rel="noopener">
      <span class="s-ico">${r.icon}</span><span class="s-name">${escapeHtml(r.name)}</span>
      <span class="s-handle">${escapeHtml(r.sub)}</span><span class="s-arrow" aria-hidden="true">↗</span>
    </a></li>`).join("");

  $("#socials").innerHTML = Object.entries(C.social)
    .filter(([, url]) => url)
    .map(([k, url]) => `<a href="${escapeHtml(url)}" target="_blank" rel="noopener" aria-label="${k}">${icons[k] || k}</a>`)
    .join("") + (C.email ? `<a href="mailto:${escapeHtml(C.email)}" aria-label="email"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/></svg></a>` : "");

  /* ---------- Formulario de reserva ---------- */
  const fService = $("#fService"), fModality = $("#fModality"), fDate = $("#fDate"),
        fTime = $("#fTime"), fPayment = $("#fPayment");
  fService.innerHTML = C.services.map((s) => `<option value="${s.id}">${escapeHtml(s.name)} — ${price(s)}</option>`).join("");
  fModality.innerHTML = C.modalities.map((m) => `<option>${escapeHtml(m)}</option>`).join("");
  fTime.innerHTML = '<option value="">Elige una hora</option>' + C.timeSlots.map((t) => `<option>${t}</option>`).join("");
  fPayment.innerHTML = paymentMethods().map((m) => `<option>${m}</option>`).join("");
  const { min, max } = dateBounds();
  fDate.min = toISO(min);
  fDate.max = toISO(max);

  function updateTotal() {
    const s = C.services.find((x) => x.id === fService.value);
    if (!s) return;
    const d = deposit(s);
    $("#formTotal").innerHTML = `Total: <strong>${price(s)}</strong> · Al empezar: <strong>${C.currencySymbol} ${d.pen}</strong> · Al terminar: <strong>${C.currencySymbol} ${d.rest}</strong>`;
  }
  fService.addEventListener("change", updateTotal);
  updateTotal();

  const availNames = C.availableDays.map((d) => DAY_NAMES[d]).join(", ");
  fDate.addEventListener("change", () => {
    $("#formError").textContent = fDate.value && !isDateAllowed(fDate.value)
      ? `Ese día no está disponible. Días de atención: ${availNames}.` : "";
  });

  $("#bookingForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const err = $("#formError");
    const b = {
      serviceId: fService.value, modality: fModality.value, date: fDate.value, time: fTime.value,
      name: $("#fName").value.trim(), email: $("#fEmail").value.trim(), payment: fPayment.value,
      notes: $("#fNotes").value.trim()
    };
    if (!b.date || !isDateAllowed(b.date)) return (err.textContent = `Elige una fecha válida (${availNames}).`);
    if (!b.time) return (err.textContent = "Elige una hora.");
    if (b.name.length < 2) return (err.textContent = "Escribe tu nombre.");
    if (b.email && !/^\S+@\S+\.\S+$/.test(b.email)) return (err.textContent = "El correo no parece válido.");
    err.textContent = "";
    window.open(waLink(bookingMessage(b)), "_blank", "noopener");
    toast("Abriendo WhatsApp con tu reserva…");
  });

  /* ---------- Nav ---------- */
  const nav = $("#nav"), links = $("#navLinks");
  window.addEventListener("scroll", () => nav.classList.toggle("scrolled", scrollY > 20), { passive: true });
  $("#navToggle").addEventListener("click", () => links.classList.toggle("open"));
  $$("a", links).forEach((a) => a.addEventListener("click", () => links.classList.remove("open")));

  /* ---------- Animaciones al hacer scroll ---------- */
  $$(".kicker, .section-title, .section-sub, .step, .booking-form").forEach((el) => el.classList.add("reveal"));
  $$(".cards, .plugin-grid, .steps, .pay-grid, .portfolio, .faq").forEach((g) =>
    [...g.children].forEach((c, i) => c.style.setProperty("--delay", `${Math.min(i, 6) * 0.08}s`)));
  const io = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("visible"); io.unobserve(en.target); }
      }), { threshold: 0.12 })
    : null;
  $$(".reveal").forEach((el) => (io ? io.observe(el) : el.classList.add("visible")));
})();
