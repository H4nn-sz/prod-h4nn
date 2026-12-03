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

  // WhatsApp: código de país + número, SOLO dígitos (EDITA). Ej: 51987654321
  whatsapp: "51999999999",
  email: "contacto@ejemplo.com", // EDITA

  social: {
    instagram: "https://instagram.com/prod.h4nn", // EDITA
    tiktok: "https://tiktok.com/@prod.h4nn",       // EDITA
    youtube: "https://youtube.com/@prod.h4nn",     // EDITA
    spotify: ""                                     // opcional
  },

  // Servicios y precios (EDITA libremente: agrega o quita elementos)
  services: [
    {
      id: "sesion-virtual",
      name: "Sesión virtual de producción",
      description: "Producimos juntos en vivo por Google Meet/Zoom. Ideal para crear tu idea desde cero.",
      duration: "2 horas",
      pricePEN: 120,
      priceUSD: 35,
      featured: true
    },
    {
      id: "beat-personalizado",
      name: "Beat personalizado",
      description: "Instrumental hecho a tu medida (trap, reggaetón, R&B, pop urbano). Incluye 2 revisiones.",
      duration: "Entrega en 5-7 días",
      pricePEN: 250,
      priceUSD: 70
    },
    {
      id: "mezcla-master",
      name: "Mezcla y master",
      description: "Mezcla profesional de voces e instrumental + master listo para plataformas.",
      duration: "Entrega en 3-5 días",
      pricePEN: 200,
      priceUSD: 55
    },
    {
      id: "asesoria",
      name: "Asesoría / clase 1 a 1",
      description: "Aprende producción, FL Studio, mezcla o arreglos con feedback personalizado.",
      duration: "1 hora",
      pricePEN: 70,
      priceUSD: 20
    }
  ],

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
      number: "999 999 999",
      holder: "Nombre Titular",
      qrImage: "assets/yape-qr.svg" // reemplaza por tu QR real (png/jpg)
    },
    plin: {
      enabled: true,
      number: "999 999 999",
      holder: "Nombre Titular"
    },
    paypal: {
      enabled: true,
      username: "tuusuario" // tu usuario de paypal.me (sin https://paypal.me/)
    },
    bank: {
      enabled: true,
      accounts: [
        { bank: "BCP", type: "Cuenta de ahorros soles", number: "000-00000000-0-00", cci: "002-000-000000000000-00" },
        { bank: "Interbank", type: "Cuenta de ahorros soles", number: "000-0000000000", cci: "003-000-000000000000-00" }
      ],
      holder: "Nombre Titular"
    },
    depositPercent: 50 // % de adelanto para separar la cita
  },

  // Portafolio: URLs de embed de YouTube (formato https://www.youtube.com/embed/ID)
  // o de SoundCloud (iframe src). Deja vacío para mostrar tarjetas de ejemplo.
  portfolio: [
    // { title: "Mi tema", embed: "https://www.youtube.com/embed/XXXXXXXXXXX" }
  ],

  faq: [
    { q: "¿Cómo separo mi cita?", a: "Elige servicio, fecha y hora en el formulario o en el chatbot, confirma por WhatsApp y envía el adelanto del 50% por Yape, Plin, PayPal o transferencia." },
    { q: "¿Las sesiones virtuales cómo funcionan?", a: "Te envío el link de Google Meet, Zoom o Discord. Comparto pantalla y audio en alta calidad para que escuches todo en tiempo real." },
    { q: "¿Cuántas revisiones incluye?", a: "Beats y mezclas incluyen 2 revisiones. Revisiones extra se cotizan aparte." },
    { q: "¿Puedo reprogramar?", a: "Sí, con al menos 24 horas de anticipación sin costo adicional." },
    { q: "¿Pagan desde fuera de Perú?", a: "Claro, puedes pagar con PayPal en dólares." },
    { q: "¿Los derechos del beat son míos?", a: "Los beats personalizados incluyen licencia de uso para tu lanzamiento. Detalles de exclusividad se acuerdan por WhatsApp." }
  ]
};
