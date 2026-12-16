/* Settings for the wedding photo pages. Edit here; nothing else needs to change. */
window.WEDDING = {
  // Paste the Apps Script "Web app" URL here after deploying (see SETUP.md).
  // While it is empty the pages run in DEMO mode with fake photos.
  scriptUrl: "",

  // Public address guests land on (used for the QR code on the slideshow).
  shareUrl: "https://conchasolutions.com/ivan-and-maena/",

  names: "Ivan + Maena",
  date: { en: "December 19, 2026", es: "19 de diciembre de 2026" },

  // Top scrolling banner and bottom banner (white bands, dark-gold text)
  ticker: ["Bienvenidos", "Welcome", "Lo que Dios ha unido, que no lo separe el hombre. Mateo 19,6"],
  footerText: "conchasolutions.com/ivan-and-maena",
  poweredBy: "@concha_solutions",

  slideSeconds: 7,     // time each photo stays on screen
  pollSeconds: 10,     // how often the slideshow checks for new photos
  maxPixels: 2000,     // uploads are shrunk to this size (long edge)
  jpegQuality: 0.85
};

window.I18N = {
  en: {
    welcome: "Share your photos with us",
    sub: "Add the moments you capture today. They will appear on the big screen in real time.",
    choose: "Choose photos",
    camera: "Take a photo",
    hint: "You can select several at once.",
    uploading: "Uploading…",
    done: "Sent ✓",
    failed: "Failed – tap to retry",
    thanks: "Thank you! Your photos are on their way to the big screen.",
    more: "Add more photos",
    waiting: "Waiting for the first photo…",
    scan: "Scan to share your photos",
    offline: "Reconnecting…",
    onlyImages: "Only photos can be uploaded."
  },
  es: {
    welcome: "Comparte tus fotos con nosotros",
    sub: "Sube los momentos que captures hoy. Aparecerán en la pantalla grande en tiempo real.",
    choose: "Elegir fotos",
    camera: "Tomar una foto",
    hint: "Puedes seleccionar varias a la vez.",
    uploading: "Subiendo…",
    done: "Enviada ✓",
    failed: "Error – toca para reintentar",
    thanks: "¡Gracias! Tus fotos van camino a la pantalla grande.",
    more: "Subir más fotos",
    waiting: "Esperando la primera foto…",
    scan: "Escanea para compartir tus fotos",
    offline: "Reconectando…",
    onlyImages: "Solo se pueden subir fotos."
  }
};

window.LANG = (function () {
  var q = new URLSearchParams(location.search).get("lang");
  var l = (q || navigator.language || "en").slice(0, 2).toLowerCase();
  return window.I18N[l] ? l : "en";
})();
window.T = window.I18N[window.LANG];
window.IS_DEMO = !window.WEDDING.scriptUrl || new URLSearchParams(location.search).has("demo");
