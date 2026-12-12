# prod.h4nn — Landing de producción musical

Landing estática para reservar sesiones de producción musical (virtuales o presenciales), con chatbot de reservas, confirmación por WhatsApp y pagos en 2 cuotas por Yape o Plin. PayPal y transferencia están incluidos pero desactivados.

🌐 **Sitio:** https://h4nn-sz.github.io/prod-h4nn/

## Cómo personalizar

Todo se edita en **`js/config.js`**:

| Campo | Qué es |
|---|---|
| `whatsapp` | Tu número con código de país, solo dígitos (ej. `51987654321`). Aquí llegan las reservas. |
| `email`, `social` | Correo y redes sociales. |
| `services` | Servicios con cita y precios en soles. |
| `beats`, `plugins` | Licencias de beats y plugins. |
| `launchOffer` | Oferta de lanzamiento (`enabled: false` para quitarla). |
| `availableDays`, `timeSlots` | Días (0 = domingo … 6 = sábado) y horas disponibles. |
| `payments.yape` / `plin` | Número y titular. |
| `payments.paypal.username` | Tu usuario de paypal.me. |
| `payments.bank.accounts` | Cuentas y CCI. |
| `payments.depositPercent` | % de la primera cuota; el resto se paga al terminar. |
| `portfolio` | Videos de YouTube (`https://www.youtube.com/embed/ID`) o embeds de SoundCloud. |
| `faq` | Preguntas frecuentes (el chatbot también las usa). |

**QR de Yape:** reemplaza `assets/yape-qr.svg` por tu QR (por ejemplo `assets/yape-qr.png`) y actualiza `payments.yape.qrImage`.

## Cómo funciona la reserva

1. El cliente elige servicio, modalidad, fecha, hora y método de pago (formulario o chatbot).
2. Se abre WhatsApp con un mensaje ya escrito con todos los datos de la reserva.
3. Confirmas la disponibilidad, recibes la primera cuota y envías el link de Meet, Zoom o Discord.

## Publicar cambios

```bash
git add .
git commit -m "Actualizar datos"
git push
```

GitHub Pages se actualiza en 1 o 2 minutos.

## Ver en local

Abre `index.html` en el navegador o ejecuta `python -m http.server` en la carpeta.
