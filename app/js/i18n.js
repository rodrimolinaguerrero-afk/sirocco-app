/* ===========================================================
   Idiomas de la app del cliente (español / inglés)
   Traduce lo que se ve en pantalla. Los textos propios de cada
   restaurante (carta, platos…) van en SIROCCO.en, en su data.js.
   La parte del equipo y del dueño se queda siempre en español.
   =========================================================== */
(function () {
  const R = window.SIROCCO || {};
  if (!R.en) { window.I18N = { activo: () => false, lang: () => "es", boton: () => "", t: (s) => s }; return; }
  const LKEY = "idioma";
  let LANG = localStorage.getItem(LKEY) || ((navigator.language || "es").toLowerCase().startsWith("es") ? "es" : "en");

  const UI = {
    "Reservar": "Book", "La carta": "Menu", "Carta": "Menu", "Menú del día": "Daily menu", "Publicado hoy": "Published today", "Ver el último": "See the latest",
    "Para llevar": "Takeaway", "Haz tu pedido": "Order now", "Llamar": "Call", "Cómo llegar": "Directions", "Abrir en el mapa": "Open in maps", "Ver": "See",
    "De nuestra cocina": "From our kitchen", "Menús de grupo": "Group menus", "Comidas y cenas para grupos. Pregúntanos por los menús y las fechas libres.": "Lunches and dinners for groups. Ask us about menus and available dates.",
    "Pedir info": "Ask for info", "Compartir": "Share", "Acceso equipo": "Staff access", "Inicio": "Home", "Contacto": "Contact", "Secciones": "Sections", "Categorías": "Categories",
    "Precio por unidad": "Price per piece", "/ud.": "/pc", "Alérgenos:": "Allergens:", "Alérgenos": "Allergens",
    "pregunta a nuestro equipo por los alérgenos de cada plato. Tenemos pan, pasta y masa de pizza sin gluten, y queso sin lactosa. Precios con IVA incluido.": "ask our team about the allergens in each dish. We have gluten-free bread, pasta and pizza dough, and lactose-free cheese. Prices include VAT.",
    "Primeros": "Starters", "Segundos": "Mains", "Postres": "Desserts", "Volver": "Back", "Añadir": "Add", "Reservar mesa": "Book a table", "Día": "Day", "Hoy": "Today",
    "Comida": "Lunch", "Cena": "Dinner", "Hora": "Time", "Personas": "Guests", "Zona": "Area", "Salón": "Indoors", "Terraza": "Terrace", "Me da igual": "No preference",
    "Nombre": "Name", "Teléfono (WhatsApp)": "Phone (WhatsApp)", "Comentario (opcional)": "Comments (optional)", "Tu reserva queda": "Your booking stays",
    "pendiente": "pending", "hasta que el restaurante la confirme. Te avisaremos": "until the restaurant confirms it. We'll let you know", "por la app o por WhatsApp": "in the app or by WhatsApp",
    "Elige la hora": "Choose the time", "Menos": "Fewer", "Más": "More", "A nombre de…": "Name for the booking…", "Te confirmamos por aquí": "We'll confirm here", "Trona, celebración, alergias…": "High chair, celebration, allergies…",
    "Reservas y pedidos": "Bookings and orders", "Llama y pásalo a recoger. Toda la carta disponible.": "Call and pick it up. The whole menu is available.", "Hacer pedido": "Order",
    "Trabajamos con estos 14 alérgenos. Pregunta a nuestro equipo por cualquier plato.": "These are the 14 allergens we work with. Ask our team about any dish.",
    "Gluten": "Gluten", "Crustáceos": "Crustaceans", "Huevo": "Egg", "Pescado": "Fish", "Cacahuetes": "Peanuts", "Soja": "Soy", "Lácteos": "Dairy", "Frutos de cáscara": "Tree nuts",
    "Apio": "Celery", "Mostaza": "Mustard", "Sésamo": "Sesame", "Sulfitos": "Sulphites", "Altramuces": "Lupin", "Moluscos": "Molluscs",
    "Quitar uno": "Remove one", "Añadir otro": "Add another", "Tu pedido": "Your order", "Total": "Total", "Pulsa": "Tap",
    "y dile al restaurante este pedido. Cuando vuelvas a la app, la lista seguirá aquí para que la tengas delante.": "and tell the restaurant this order. When you come back to the app, the list will still be here so you can read it out.",
    "Añadir más": "Add more", "Vaciar": "Clear", "¿Seguro?": "Sure?", "Solicitud enviada": "Request sent", "Pendiente de confirmar": "Awaiting confirmation", "Confirmada": "Confirmed", "No disponible": "Not available",
    "El restaurante revisará tu reserva y te la confirmará": "The restaurant will review your booking and confirm it", "en esta app y por WhatsApp": "in this app and by WhatsApp",
    "Volver al inicio": "Back to home", "Tu reserva": "Your booking", "Tienes una reserva": "You have a booking", "Hacer otra reserva": "Make another booking",
    "El restaurante la está revisando. Te avisaremos por WhatsApp.": "The restaurant is reviewing it. We'll let you know by WhatsApp.",
    "No había sitio a esa hora. Puedes pedir otra abajo.": "There was no table at that time. You can request another one below.",
    "Te esperamos. Si no puedes venir, anúlala para liberar la mesa.": "See you soon! If you can't come, please cancel it to free up the table.",
    "Anular reserva": "Cancel booking", "¿Seguro? Pulsa otra vez para anular": "Sure? Tap again to cancel", "Todavía no has añadido nada.": "You haven't added anything yet.", "Ver la carta": "See the menu", "Ubicación": "Location", "Sugerencias": "Specials", "Menús de Navidad": "Christmas menus", "Reservar para un grupo": "Book for a group", "Menú de grupo": "Group menu", "Navidad": "Christmas", "IVA incluido": "VAT included", "Fuera de carta · las cambia la cocina cada día": "Off the menu · the kitchen changes them every day", "Nuevo en carta": "New on the menu", "Oferta": "Offer", "Evento": "Event", "Aviso": "News", "Ahora no": "Not now", "Pedir para llevar": "Order takeaway", "Quitar de mi lista": "Remove from my list", "Cambiar": "Change", "He leído que": "I understand that", "no tengo la mesa hasta que el restaurante confirme": "I don't have the table until the restaurant confirms", "la reserva. Me avisarán por la app o por WhatsApp.": "the booking. They'll let me know in the app or by WhatsApp.",
    "He leído que el cambio": "I understand that the change", "no vale hasta que el restaurante lo confirme": "isn't valid until the restaurant confirms it", ". Me avisarán por la app o por WhatsApp.": ". They'll let me know in the app or by WhatsApp.",
    "Marca que lo has leído para enviar la reserva": "Tick the box to send the booking", "Marca que lo has leído para enviar el cambio": "Tick the box to send the change", "Anular": "Cancel", "Cambiar reserva": "Change booking", "Enviar cambio": "Send change", "Prefiero llamar": "I'd rather call",
    "Falta menos de una hora. Para cambiarla, llámanos y lo intentamos.": "It's less than an hour away. To change it, call us and we'll try.",
    "El restaurante tendrá que confirmar el cambio. Te avisaremos por WhatsApp.": "The restaurant needs to confirm the change. We'll let you know by WhatsApp.",
    "¿Sois más de 10? Llámanos y te buscamos sitio.": "More than 10 of you? Call us and we'll find you a table.", "Cambio enviado. El restaurante te lo confirmará": "Change sent. The restaurant will confirm it",
    "Falta menos de una hora. Llámanos para cambiarla": "It's less than an hour away. Call us to change it", "Terraza · completa": "Terrace · full", "Salón · completa": "Indoors · full", "Quitada de tu lista": "Removed from your list",
    "Instalar": "Install", "Reserva y mira el menú en un toque": "Book and see the menu in one tap", "Síguenos en Instagram": "Follow us on Instagram",
    "Enviar por WhatsApp": "Send by WhatsApp", "Atrás": "Back", "Ya no quedan horas para comer hoy. Prueba otro turno u otro día.": "No lunch times left today. Try dinner or another day.",
    "Ya no quedan horas para cenar hoy. Prueba otro turno u otro día.": "No dinner times left today. Try lunch or another day.",
    // avisos que salen abajo (toasts)
    "Elige una hora": "Choose a time", "Pon un nombre para la reserva": "Enter a name for the booking", "Pon un teléfono para confirmarte": "Enter a phone number so we can confirm",
    // portada nueva
    "Ver la carta": "See the menu", "Ubicación": "Location", "Quitar de mi lista": "Remove from my list", "Cambiar": "Change", "Anular": "Cancel", "Cambiar reserva": "Change booking", "Enviar cambio": "Send change", "Prefiero llamar": "I'd rather call",
    "Falta menos de una hora. Para cambiarla, llámanos y lo intentamos.": "It's less than an hour away. To change it, call us and we'll try.",
    "El restaurante tendrá que confirmar el cambio. Te avisaremos por WhatsApp.": "The restaurant needs to confirm the change. We'll let you know by WhatsApp.",
    "¿Sois más de 10? Llámanos y te buscamos sitio.": "More than 10 of you? Call us and we'll find you a table.", "Cambio enviado. El restaurante te lo confirmará": "Change sent. The restaurant will confirm it",
    "Falta menos de una hora. Llámanos para cambiarla": "It's less than an hour away. Call us to change it", "Terraza · completa": "Terrace · full", "Salón · completa": "Indoors · full", "Quitada de tu lista": "Removed from your list", "Instagram": "Instagram", "Sugerencias de hoy": "Today's specials", "Toda la carta": "Full menu",
    "Fuera de carta · las cambia la cocina cada día": "Off the menu · the kitchen changes them every day", "Foto": "Photo", "Ver foto ›": "See photo ›",
    "Reservar para probarla": "Book to try it", "Horario": "Opening hours", "Abierto ahora": "Open now", "Cerrado ahora": "Closed now",
    "Mediodía": "Lunch", "Noche": "Dinner", "Cerrado": "Closed", "Grupos y celebraciones": "Groups and celebrations",
    "Reserva anulada. ¡Gracias por avisar!": "Booking cancelled. Thanks for letting us know!", "Enlace copiado": "Link copied"
  };
  const DIAS = { "Dom": "Sun", "Lun": "Mon", "Mar": "Tue", "Mié": "Wed", "Jue": "Thu", "Vie": "Fri", "Sáb": "Sat" };
  const DL = { domingo: "Sunday", lunes: "Monday", martes: "Tuesday", "miércoles": "Wednesday", jueves: "Thursday", viernes: "Friday", "sábado": "Saturday" };
  const ML = { enero: "January", febrero: "February", marzo: "March", abril: "April", mayo: "May", junio: "June", julio: "July", agosto: "August", septiembre: "September", octubre: "October", noviembre: "November", diciembre: "December" };
  const MC = { ene: "Jan", feb: "Feb", mar: "Mar", abr: "Apr", may: "May", jun: "Jun", jul: "Jul", ago: "Aug", sep: "Sep", oct: "Oct", nov: "Nov", dic: "Dec" };
  const DICT = Object.assign({}, UI, DIAS, MC, R.en || {});
  const fecha = (s) => s.replace(/(domingo|lunes|martes|miércoles|jueves|viernes|sábado) (\d{1,2}) de (\p{L}+)/giu, (m, d, n, mes) => `${DL[d.toLowerCase()]} ${n} ${ML[mes.toLowerCase()] || mes}`);
  const pers = (n) => (+n === 1 ? "1 guest" : `${n} guests`);
  // Frases que llevan datos dentro
  const REGLAS = [
    [/^Último publicado: (.+)$/, (m, f) => `Last published: ${fecha(f)}`],
    [/^(.*) · (\d{1,2}:\d{2}) · a nombre de (.+)$/, (m, f, h, n) => `${fecha(f)} · ${h} · name: ${n}`],
    [/^Abierto · cocina hasta las (\d{1,2}:\d{2})$/, (m, h) => `Open · kitchen until ${h}`],
    [/^Cerrado · abrimos a las (\d{1,2}:\d{2})$/, (m, h) => `Closed · opens at ${h}`],
    [/^Cerrado · mañana desde las (\d{1,2}:\d{2})$/, (m, h) => `Closed · opens tomorrow at ${h}`],
    [/^Cerrado · abrimos el (\p{L}+) a las (\d{1,2}:\d{2})$/u, (m, d, h) => `Closed · opens ${DL[d] || d} at ${h}`],
    [/^((?:domingo|lunes|martes|miércoles|jueves|viernes|sábado)(?:, )?)+$/u, (m) => m.split(", ").map((d) => DL[d] || d).join(", ")],
    [/^(.*) a las$/, (m, f) => `${fecha(f)} at`],
    [/^Solicitar reserva · (\d{1,2}:\d{2})$/, (m, h) => `Request booking · ${h}`],
    [/^Solicitar reserva$/, () => "Request booking"],
    [/^(.+?) ?\/ ?ud\.$/, (m, p) => `${p} /pc`],
    [/^Ver pedido · (\d+) platos?$/, (m, n) => `View order · ${n} ${+n === 1 ? "item" : "items"}`],
    [/^Llamar y pedir · (.+)$/, (m, t) => `Call to order · ${t}`],
    [/^Gracias, (.+)$/, (m, n) => `Thank you, ${n}`],
    [/^(\d+) platos para elegir ·$/, (m, n) => `${n} dishes to choose from ·`],
    [/^Para grupos de más de 10 personas, llámanos al (.+)\.$/, (m, t) => `For groups of more than 10, call us on ${t}.`],
    [/^al (.+)\. La reserva no es definitiva hasta entonces\.$/, (m, t) => `on ${t}. The booking is not final until then.`],
    [/^(\d+) personas? · (Salón|Terraza)(.*)$/, (m, n, z, resto) => `${pers(n)} · ${z === "Terraza" ? "Terrace" : "Indoors"}${resto.replace(" · Te avisaremos por WhatsApp", " · We'll let you know by WhatsApp").replace(/ · a nombre de (.+)$/, " · name: $1")}`],
    [/^(.+)\. Pago al recoger\.$/, (m, h) => `${tr(h)}. Pay on collection.`],
    [/^Quitar (.+)$/, (m, n) => `Remove ${tr(n)}`],
    [/^Instala la app de (.+)$/, (m, n) => `Install the ${n} app`],
    [/^De (\d{1,2}:\d{2}) a (\d{1,2}:\d{2}) y de (\d{1,2}:\d{2}) a (\d{1,2}:\d{2})$/, (m, a, b, c, d) => `${a}–${b} and ${c}–${d}`],
    [/^Esa zona está completa en ese turno\. Prueba con otra zona u otro día, o llámanos al (.+)\.$/, (m, t) => `That area is full for that service. Try another area or day, or call us on ${t}.`],
    [/^(.+) · (.+)$/, (m, a, b) => (DICT[a] || DICT[b] ? `${tr(a)} · ${tr(b)}` : null)],
    [/(domingo|lunes|martes|miércoles|jueves|viernes|sábado) \d{1,2} de \p{L}+/giu, (m) => fecha(m)]
  ];
  function tr(s) {
    if (s in DICT) return DICT[s];
    const ex = window.I18N && I18N.extra ? I18N.extra() : null; if (ex && s in ex) return ex[s];
    for (const [re, f] of REGLAS) {
      if (re.global) { re.lastIndex = 0; if (re.test(s)) { re.lastIndex = 0; return s.replace(re, f); } continue; }
      const m = s.match(re); if (m) { const r = f(...m); if (r != null && r !== s) return r; }
    }
    return s;
  }
  function traducir(root) {
    if (LANG !== "en" || !root) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); const ns = []; let n; while ((n = w.nextNode())) ns.push(n);
    ns.forEach((x) => { if (x.parentElement && x.parentElement.closest("script,style,[data-no-tr]")) return; const v = x.nodeValue, t = v.trim(); if (!t) return; const r = tr(t); if (r !== t) x.nodeValue = v.replace(t, r); });
    root.querySelectorAll && root.querySelectorAll("[placeholder],[aria-label],[title]").forEach((e) => ["placeholder", "aria-label", "title"].forEach((a) => { const v = e.getAttribute(a); if (v) { const r = tr(v); if (r !== v) e.setAttribute(a, r); } }));
  }
  let obs = null;
  function activar(siCliente) {
    document.documentElement.lang = siCliente && LANG === "en" ? "en" : "es";
    if (obs) { obs.disconnect(); obs = null; }
    if (!siCliente || LANG !== "en") return;
    traducir(document.getElementById("app"));
    obs = new MutationObserver((ms) => ms.forEach((m) => { m.addedNodes.forEach((x) => (x.nodeType === 3 ? traducir(x.parentElement) : traducir(x))); if (m.type === "characterData") traducir(m.target.parentElement); }));
    obs.observe(document.body, { childList: true, subtree: true });
  }
  window.I18N = {
    activo: () => true, lang: () => LANG, t: (s) => (LANG === "en" ? tr(s) : s), activar,
    boton: () => `<button class="lang-btn" data-lang aria-label="${LANG === "en" ? "Cambiar a español" : "Switch to English"}">${LANG === "en" ? "ES" : "EN"}</button>`,
    cambiar() { LANG = LANG === "en" ? "es" : "en"; localStorage.setItem(LKEY, LANG); }
  };
})();
