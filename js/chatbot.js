/* Chatbot de reservas de prod.h4nn — guiado por reglas, sin APIs externas. */
(function () {
  "use strict";
  const C = window.SITE_CONFIG;
  const H = window.H4NN;
  const $ = (s) => document.querySelector(s);

  const chat = $("#chat"), body = $("#chatBody"), opts = $("#chatOptions"),
        form = $("#chatForm"), input = $("#chatInput"), launcher = $("#chatLauncher");

  let booking = {};
  let expecting = null; // qué texto libre espera el bot: "name" | "email" | "notes" | "date" | null
  let started = false;

  /* ---------- UI ---------- */
  function scroll() { body.scrollTop = body.scrollHeight; }

  function addMsg(html, who = "bot") {
    const m = document.createElement("div");
    m.className = `msg ${who}`;
    m.innerHTML = html;
    body.appendChild(m);
    scroll();
    return m;
  }

  function bot(html, delay = 450) {
    return new Promise((resolve) => {
      const t = addMsg('<span class="typing"><i></i><i></i><i></i></span>');
      setTimeout(() => { t.innerHTML = html; scroll(); resolve(); }, delay);
    });
  }

  function user(text) { addMsg(H.escapeHtml(text), "user"); }

  function options(list) {
    opts.innerHTML = "";
    list.forEach((o) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "opt";
      b.textContent = o.label;
      b.addEventListener("click", () => { user(o.label); opts.innerHTML = ""; o.action(); });
      opts.appendChild(b);
    });
  }

  function placeholder(text) { input.placeholder = text || "Escribe un mensaje…"; }

  function open() {
    chat.hidden = false;
    launcher.classList.add("hidden");
    if (!started) { started = true; welcome(); }
    setTimeout(() => input.focus(), 50);
  }
  function close() { chat.hidden = true; launcher.classList.remove("hidden"); }

  /* ---------- Flujo ---------- */
  async function welcome() {
    booking = {}; expecting = null; placeholder();
    await bot(`¡Hola! 👋 Soy el asistente de <strong>${H.escapeHtml(C.artistName)}</strong>.\nTe ayudo a reservar tu sesión de producción musical virtual en menos de 1 minuto.`);
    mainMenu();
  }

  async function mainMenu(text) {
    if (text) await bot(text);
    options([
      { label: "📅 Reservar cita", action: askService },
      { label: "💰 Ver precios", action: showPrices },
      { label: "💳 Métodos de pago", action: showPayments },
      { label: "❓ Preguntas frecuentes", action: showFaq },
      { label: "📲 Hablar por WhatsApp", action: talkWhatsApp }
    ]);
  }

  async function showPrices() {
    const cur = C.currencySymbol;
    const services = C.services.map((s) => `• ${H.escapeHtml(s.name)}: ${H.price(s)}`).join("\n");
    const beats = C.beats.map((b) => `• ${H.escapeHtml(b.name)}: ${cur} ${b.pricePEN}`).join("\n");
    const plugins = C.plugins.map((p) => `• ${H.escapeHtml(p.name)}: ${cur} ${p.pricePEN} / US$ ${p.priceUSD}`).join("\n");
    await bot(`<strong>Servicios</strong>\n${services}\n\n<strong>Licencias de beats</strong>\n${beats}\n\n<strong>Plugins</strong>\n${plugins}` +
      (C.launchOffer.enabled ? `\n\n🎁 ${H.escapeHtml(C.launchOffer.text)}` : ""), 600);
    mainMenu("¿Qué te gustaría hacer?");
  }

  function paymentDetail(method) {
    const P = C.payments;
    switch (method) {
      case "Yape": return `<strong>Yape</strong>: ${H.escapeHtml(P.yape.number)} ${P.yape.holder ? `(${H.escapeHtml(P.yape.holder)})` : ""}`;
      case "Plin": return `<strong>Plin</strong>: ${H.escapeHtml(P.plin.number)} (${H.escapeHtml(P.plin.holder)})`;
      case "PayPal": return `<strong>PayPal</strong>: <a href="${H.paypalLink()}" target="_blank" rel="noopener" style="color:var(--accent-2)">paypal.me/${H.escapeHtml(P.paypal.username)}</a>`;
      case "Transferencia bancaria":
        return `<strong>Transferencia</strong> (${H.escapeHtml(P.bank.holder)}):\n` +
          P.bank.accounts.map((a) => `${H.escapeHtml(a.bank)}: ${H.escapeHtml(a.number)}\nCCI: ${H.escapeHtml(a.cci)}`).join("\n");
      default: return "";
    }
  }

  async function showPayments() {
    await bot(`Aceptamos:\n\n${H.paymentMethods().map(paymentDetail).join("\n\n")}\n\nSe paga en 2 cuotas: 50% al empezar y 50% al terminar. Envía tu comprobante por WhatsApp 🙌`, 600);
    mainMenu("¿Algo más?");
  }

  async function showFaq() {
    await bot("Elige una pregunta:");
    options([
      ...C.faq.map((f) => ({ label: f.q, action: async () => { await bot(H.escapeHtml(f.a)); mainMenu("¿Te ayudo con algo más?"); } })),
      { label: "⬅ Volver", action: () => mainMenu("¿Qué te gustaría hacer?") }
    ]);
  }

  async function talkWhatsApp() {
    await bot(`¡Claro! Escríbeme directamente:\n<a class="btn" href="${H.waLink(`Hola ${C.artistName}! Vengo de tu página web 🎧`)}" target="_blank" rel="noopener">Abrir WhatsApp</a>`);
    mainMenu();
  }

  // Paso 1: servicio
  async function askService() {
    booking = {};
    await bot("¡Genial! 🎶 ¿Qué servicio necesitas?");
    options(C.services.map((s) => ({
      label: `${s.name} · ${C.currencySymbol}${s.pricePEN}`,
      action: () => { booking.serviceId = s.id; askModality(); }
    })));
  }

  // Paso 2: modalidad
  async function askModality() {
    await bot("¿Cómo prefieres la sesión?");
    options(C.modalities.map((m) => ({ label: m, action: () => { booking.modality = m; askDate(); } })));
  }

  // Paso 3: fecha
  async function askDate() {
    expecting = "date";
    placeholder("Ej: 2026-12-15");
    await bot("📅 Elige una fecha disponible (hora de Perú), o escoge otra en el calendario:");
    const dates = H.nextAvailableDates(6);
    options(dates.map((d) => ({ label: H.formatDate(d), action: () => setDate(d) })));
    const { min, max } = H.dateBounds();
    const picker = document.createElement("input");
    picker.type = "date";
    picker.min = H.toISO(min);
    picker.max = H.toISO(max);
    picker.setAttribute("aria-label", "Elegir otra fecha");
    picker.addEventListener("change", () => {
      if (!picker.value) return;
      user(H.formatDate(picker.value));
      opts.innerHTML = "";
      setDate(picker.value);
    });
    opts.appendChild(picker);
  }

  async function setDate(iso) {
    if (!H.isDateAllowed(iso)) {
      await bot("Ese día no tengo disponibilidad 😕. Prueba con otra fecha.");
      return askDate();
    }
    expecting = null; placeholder();
    booking.date = iso;
    askTime();
  }

  // Paso 4: hora
  async function askTime() {
    await bot(`⏰ ¿A qué hora el <strong>${H.formatDate(booking.date)}</strong>?`);
    options(C.timeSlots.map((t) => ({ label: t, action: () => { booking.time = t; askName(); } })));
  }

  // Paso 5: nombre
  async function askName() {
    expecting = "name";
    placeholder("Tu nombre o nombre artístico");
    await bot("¿Cuál es tu nombre o nombre artístico? ✍️");
    input.focus();
  }

  // Paso 6: correo (opcional)
  async function askEmail() {
    expecting = "email";
    placeholder("tu@correo.com");
    await bot(`Un gusto, <strong>${H.escapeHtml(booking.name)}</strong>! ¿Me dejas tu correo para enviarte el link de la sesión? (opcional)`);
    options([{ label: "Omitir", action: () => { expecting = null; askPayment(); } }]);
  }

  // Paso 7: método de pago
  async function askPayment() {
    placeholder();
    const s = C.services.find((x) => x.id === booking.serviceId);
    const d = H.deposit(s);
    await bot(`💳 Pagas en 2 cuotas: <strong>${C.currencySymbol} ${d.pen}</strong> al empezar y <strong>${C.currencySymbol} ${d.rest}</strong> al terminar. ¿Por dónde pagarás?`);
    options(H.paymentMethods().map((m) => ({ label: m, action: () => { booking.payment = m; askNotes(); } })));
  }

  // Paso 8: idea (opcional)
  async function askNotes() {
    expecting = "notes";
    placeholder("Género, referencias, links…");
    await bot("Por último, cuéntame tu idea: género, artistas de referencia o links (opcional) 🎧");
    options([{ label: "Omitir", action: () => { expecting = null; summary(); } }]);
  }

  // Resumen y confirmación
  async function summary() {
    expecting = null; placeholder();
    const s = C.services.find((x) => x.id === booking.serviceId);
    await bot(
      `✅ <strong>Resumen de tu reserva</strong>\n\n` +
      `Servicio: ${H.escapeHtml(s.name)}\n` +
      `Precio: ${H.price(s)}\n` +
      `Modalidad: ${H.escapeHtml(booking.modality)}\n` +
      `Fecha: ${H.formatDate(booking.date)}\n` +
      `Hora: ${booking.time} (Perú)\n` +
      `Nombre: ${H.escapeHtml(booking.name)}` +
      (booking.email ? `\nCorreo: ${H.escapeHtml(booking.email)}` : "") +
      `\nPago: ${H.escapeHtml(booking.payment)}`, 700);
    await bot(`Datos de pago:\n${paymentDetail(booking.payment)}`);
    await bot(`Pulsa el botón para enviarme tu reserva por WhatsApp. Te confirmo el horario y te envío el link 🙌\n<a class="btn" href="${H.waLink(H.bookingMessage(booking))}" target="_blank" rel="noopener">Confirmar por WhatsApp</a>`);
    options([
      { label: "✏️ Cambiar algo", action: askService },
      { label: "🏠 Menú principal", action: () => mainMenu("¿Te ayudo con algo más?") }
    ]);
  }

  /* ---------- Texto libre ---------- */
  const intents = [
    { re: /oferta|promo|gratis|descuento/, faq: "oferta" },
    { re: /entrega|archivo|cu[aá]ndo recibo/, faq: "entrega" },
    { re: /stems|licencia|exclusiv/, faq: "stems" },
    { re: /precio|cu[aá]nto|costo|tarifa|cobras|beat|plugin|orb|omni/, action: showPrices },
    { re: /reserv|agend|cita|sesi[oó]n|turno|separar|mix|mezcla|master/, action: askService },
    { re: /pago|pagar|yape|plin|paypal|transfer|banco|cuenta|cuota/, action: showPayments },
    { re: /whats|hablar|contact|humano|persona/, action: talkWhatsApp },
    { re: /horario|hora|d[ií]as|disponib/, action: async () => {
        const days = C.availableDays.map((d) => ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"][d]).join(", ");
        await bot(`Atiendo ${days} en estos horarios (Perú): ${C.timeSlots.join(", ")}.`);
        mainMenu("¿Quieres reservar?");
      } },
    { re: /virtual|online|meet|zoom|discord/, faq: "virtual" },
    { re: /hola|buenas|hey|saludos/, action: () => mainMenu("¡Hola! 😄 ¿En qué te ayudo?") },
    { re: /gracias|genial|ok|perfecto/, action: () => mainMenu("¡Con gusto! 🎧 ¿Algo más?") }
  ];

  async function handleText(text) {
    if (expecting === "name") {
      if (text.length < 2) return bot("Escribe un nombre válido, por favor 🙂");
      booking.name = text.slice(0, 60); expecting = null; opts.innerHTML = "";
      return askEmail();
    }
    if (expecting === "email") {
      if (!/^\S+@\S+\.\S+$/.test(text)) return bot("Ese correo no parece válido. Inténtalo otra vez o pulsa «Omitir».");
      booking.email = text.slice(0, 80); expecting = null; opts.innerHTML = "";
      return askPayment();
    }
    if (expecting === "notes") {
      booking.notes = text.slice(0, 300); expecting = null; opts.innerHTML = "";
      return summary();
    }
    if (expecting === "date") {
      const m = text.match(/(\d{4})-(\d{1,2})-(\d{1,2})/) || text.match(/(\d{1,2})[/.-](\d{1,2})(?:[/.-](\d{2,4}))?/);
      if (m) {
        let iso;
        if (m[0].includes("-") && m[1].length === 4) iso = `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`;
        else {
          const y = m[3] ? (m[3].length === 2 ? "20" + m[3] : m[3]) : String(new Date().getFullYear());
          iso = `${y}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
        }
        opts.innerHTML = "";
        return setDate(iso);
      }
      return bot("No entendí la fecha. Usa el formato DD/MM (ej: 15/12) o elige un botón.");
    }
    const t = text.toLowerCase();
    const hit = intents.find((i) => i.re.test(t));
    opts.innerHTML = "";
    if (!hit) return mainMenu("Mmm, no estoy seguro de entenderte 🤔. Elige una opción o escríbeme por WhatsApp:");
    if (hit.faq) {
      const f = C.faq.find((x) => x.key === hit.faq);
      if (f) await bot(H.escapeHtml(f.a));
      return mainMenu("¿Te ayudo con algo más?");
    }
    return hit.action();
  }

  /* ---------- Eventos ---------- */
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    input.value = "";
    user(text);
    handleText(text);
  });
  launcher.addEventListener("click", open);
  $("#chatClose").addEventListener("click", close);
  $("#chatRestart").addEventListener("click", () => { body.innerHTML = ""; opts.innerHTML = ""; welcome(); });
  document.querySelectorAll("[data-open-chat]").forEach((b) => b.addEventListener("click", open));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !chat.hidden) close(); });
})();
