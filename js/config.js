/* =========================================================
   CONFIGURACIÓN DE prod.h4nn
   Este es el ÚNICO archivo que necesitas editar.
   Reemplaza los valores marcados con "EDITA" por tus datos reales.
   ========================================================= */
window.SITE_CONFIG = {
  artistName: "prod.h4nn",
  tagline: "Producción musical, mezcla y master con sonido profesional.",
  city: "Lima, Perú",
  timezone: "America/Lima",
  currencySymbol: "S/",

  // WhatsApp: código de país + número, SOLO dígitos. Ej: 51987654321
  whatsapp: "51952467395",
  email: "", // opcional

  social: {
    instagram: "https://instagram.com/prod.h4nn", // EDITA
    tiktok: "https://tiktok.com/@prod.h4nn",       // EDITA
    youtube: "https://youtube.com/@prod.h4nn",     // EDITA
    spotify: ""                                     // opcional
  },

  // Servicios que se reservan con cita (precios en soles)
  services: [
    { id: "paquete", name: "Paquete completo", description: "Beat personalizado + mix + master.", duration: "Beat + mix + master", pricePEN: 160, oldPricePEN: 210, featured: true },
    { id: "beat-personalizado", name: "Beat personalizado", description: "Hecho a tu medida. Exclusivo y con stems.", duration: "Exclusivo · con stems", pricePEN: 130 },
    { id: "mix-master", name: "Mix + master", description: "Mezcla y masterización de tu tema.", duration: "Mix y master", pricePEN: 80 },
    { id: "mix", name: "Mix", description: "Mezcla de voces e instrumental.", duration: "Solo mezcla", pricePEN: 60 },
    { id: "master", name: "Master", description: "Masterización final de tu tema.", duration: "Solo master", pricePEN: 30 }
  ],

  // Licencias de beats (se compran por WhatsApp)
  beats: [
    { name: "MP3", pricePEN: 30 },
    { name: "WAV", pricePEN: 60 },
    { name: "WAV + stems", pricePEN: 90 },
    { name: "Exclusivo", note: "Incluye stems", pricePEN: 120 }
  ],

  plugins: [
    {
      name: "Orb",
      tag: "VST3 · IA",
      description: "Dos modelos de IA en un VST3: Astra construye el sonido que describes y CLYRA arma tu cadena de efectos.",
      url: "https://offszn.lat/plugins/orb",
      image: "https://offszn.lat/images/plugins/orb/card.jpg",
      priceUSD: 25, pricePEN: 79
    },
    {
      name: "Omni",
      tag: "VST3 · Mastering",
      description: "Mastering todo en uno: loudness, EQ, glue, estéreo y Reference Match con presets por género.",
      url: "https://offszn.lat/plugins/omni",
      image: "https://offszn.lat/plugins/omni.png",
      priceUSD: 15, pricePEN: 49
    }
  ],

  // Pon enabled: false cuando ya se hayan cubierto los 3 cupos
  launchOffer: {
    enabled: true,
    text: "Oferta de lanzamiento: a los 3 primeros artistas se les regala el master."
  },

  // Disponibilidad para reservas
  // Días: 0=Domingo, 1=Lunes ... 6=Sábado
  availableDays: [1, 2, 3, 4, 5, 6],
  timeSlots: ["10:00", "12:00", "15:00", "17:00", "19:00", "21:00"],
  minDaysAhead: 1,   // reservas a partir de mañana
  maxDaysAhead: 45,

  modalities: ["Virtual (Google Meet)", "Virtual (Zoom)", "Virtual (Discord)", "Presencial"],

  // Métodos de pago (EDITA)
  payments: {
    yape: {
      enabled: true,
      number: "952 467 395",
      holder: "", // opcional: nombre del titular
      qrImage: "" // opcional: sube tu QR a assets/ y pon aquí su ruta, ej. "assets/yape-qr.png"
    },
    plin: {
      enabled: false,
      number: "999 999 999",
      holder: "Nombre Titular"
    },
    paypal: {
      enabled: false,
      username: "tuusuario" // tu usuario de paypal.me (sin https://paypal.me/)
    },
    bank: {
      enabled: false,
      accounts: [
        { bank: "BCP", type: "Cuenta de ahorros soles", number: "000-00000000-0-00", cci: "002-000-000000000000-00" },
        { bank: "Interbank", type: "Cuenta de ahorros soles", number: "000-0000000000", cci: "003-000-000000000000-00" }
      ],
      holder: "Nombre Titular"
    },
    depositPercent: 50 // % de la primera cuota (al empezar); el resto al terminar
  },

  // Portafolio: URLs de embed de YouTube (formato https://www.youtube.com/embed/ID)
  // o de SoundCloud (iframe src). Deja vacío para mostrar tarjetas de ejemplo.
  portfolio: [
    // { title: "Mi tema", embed: "https://www.youtube.com/embed/XXXXXXXXXXX" }
  ],

  faq: [
    { key: "reserva", q: "¿Cómo separo mi cita?", a: "Elige servicio, fecha y hora en el formulario o en el chatbot, confirma por WhatsApp y paga el 50% al empezar por Yape." },
    { key: "pago", q: "¿Cómo se paga?", a: "En 2 cuotas por Yape: 50% al empezar y 50% al terminar." },
    { key: "entrega", q: "¿Cuándo recibo mis archivos?", a: "Los archivos finales se entregan cuando llega el último pago." },
    { key: "virtual", q: "¿Las sesiones virtuales cómo funcionan?", a: "Coordinamos por Google Meet, Zoom o Discord. Te envío el link al confirmar tu cita." },
    { key: "stems", q: "¿Qué licencias de beats incluyen stems?", a: "WAV + stems, la licencia Exclusiva y el beat personalizado." },
    { key: "oferta", q: "¿Hay alguna oferta?", a: "Sí: a los 3 primeros artistas se les regala el master." }
  ]
};
