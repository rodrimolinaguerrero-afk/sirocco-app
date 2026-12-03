/* ===========================================================
   DEMO GENÉRICA · "Tu Restaurante"
   App de ejemplo para enseñar a otros negocios. Todos los datos son inventados.
   =========================================================== */
window.SIROCCO = {
  nombre: "Tu Restaurante",
  lema: "Cocina mediterránea",
  direccion: "Calle Mayor 1, 03181 Torrevieja",
  telefonos: ["600 000 000"],
  whatsapp: "",
  instagram: "",
  localidad: "Torrevieja", calle: "Calle Mayor 1", cp: "03181", provincia: "Alicante",
  logoLight: "", logoDark: "", hero: "img/terraza.jpg",
  grupos: "COMIDAS Y CENAS DE GRUPO",
  agencia: "tu agencia de marketing",
  // Conexión a la nube (Firebase, proyecto tu-restaurante-beta-rm). Mientras sea null, la app funciona en modo local.
  firebase: {
    apiKey: "AIzaSyApYiaxc7-GqaobRO0ggvp_a6dDG-kpyK4",
    authDomain: "tu-restaurante-beta-rm.firebaseapp.com",
    projectId: "tu-restaurante-beta-rm",
    storageBucket: "tu-restaurante-beta-rm.firebasestorage.app",
    messagingSenderId: "1031456889994",
    appId: "1:1031456889994:web:e7dddb48b9d3f187216173"
  },
  cuentas: { dueno: "dueno@demo.app", equipo: "equipo@demo.app" },
  recaptcha: "6LcYLjouAAAAADDda6_23WBE_UYYFXm2gH-CN2Ws",
  destacados: [["Paella de marisco", "img/paella.jpg", 18.5, "Por persona · mínimo 2"], ["Pescado del día a la sal", "img/pescado.jpg", 21.0, "Con verduras de temporada"], ["Burrata", "img/burrata.jpg", 13.5, "Tomate cherry y albahaca"]],
  marketing: {
    seguidores: 3480, publicaciones: 412, crecimiento: 3.1,
    alcance: [9800, 11200, 10400, 12900, 14100, 15600, 17300], alcanceMes: 17300, alcanceAntes: 15600,
    interacciones: 1420, interAntes: 1190, visitasWeb: 2650, visitasAntes: 2380, clicsReservar: 188, clicsAntes: 149,
    top: [["img/paella.jpg", "Paella de marisco", 8700, 390], ["img/pescado.jpg", "Pescado del día", 6100, 284], ["img/burrata.jpg", "Burrata", 4300, 201]],
    proximas: [["Mañana", "Reel · Menú de grupo"], ["Jueves", "Historia · Menú del día"], ["Sábado", "Post · La terraza de noche"]],
    cita: "Sesión de fotos de la nueva carta"
  },
  mapa: "https://maps.google.com/?q=Torrevieja",
  paraLlevar: "De 13:00 a 16:00 y de 20:00 a 23:00", paraLlevarCorto: "13–16 h · 20–23 h",
  pedidos: true,
  turnos: { comida: ["13:00", "15:30"], cena: ["19:00", "22:30"] },
  // Portada nueva (clásica mejorada + sugerencias con foto) y horario de apertura (0 = domingo, 1 = lunes…)
  portada: "v2",
  portadaFoto: "img/portada.jpg", // foto de la portada a pantalla completa
  animado: true, // transiciones y movimiento suaves (solo la BETA)
  horarioLocal: { dias: "De martes a domingo", tramos: [["13:00", "16:00"], ["20:00", "23:30"]], cerrado: [1] }
};

/* ---------- CARTA DE EJEMPLO ---------- [nombre, descripción, precio, foto] */
window.CARTA = [
  { id: "entrantes", nombre: "Para compartir", platos: [
    ["Croquetas caseras de jamón", "Precio por unidad", 2.2, null, "/ud."],
    ["Ensaladilla de la casa", "Con ventresca de atún", 9.5],
    ["Burrata", "Con tomate cherry, albahaca y aceite de oliva virgen", 13.5, "img/burrata.jpg"],
    ["Calamares a la andaluza", "Con alioli de lima", 14.0],
    ["Pulpo a la brasa", "Sobre parmentier de patata y pimentón", 19.0],
    ["Gambas al ajillo", "", 15.0]
  ]},
  { id: "ensaladas", nombre: "Ensaladas", platos: [
    ["Mediterránea", "Tomate, cebolla morada, aceitunas, atún y huevo", 12.0],
    ["De queso de cabra", "Mezclum, nueces, frutos rojos y vinagreta de miel", 13.5]
  ]},
  { id: "arroces", nombre: "Arroces", nota: "Precio por persona, mínimo 2 personas", platos: [
    ["Paella de marisco", "", 18.5, "img/paella.jpg"],
    ["Arroz del señoret", "Todo pelado, listo para comer", 17.5],
    ["Arroz negro", "Con sepia y alioli", 17.0],
    ["Paella de verduras", "", 15.5]
  ]},
  { id: "pescados", nombre: "Pescados", platos: [
    ["Pescado del día a la sal", "Con verduras de temporada", 21.0, "img/pescado.jpg"],
    ["Lubina a la espalda", "", 19.5],
    ["Bacalao confitado", "Sobre pisto casero", 19.0]
  ]},
  { id: "carnes", nombre: "Carnes", platos: [
    ["Entrecot de vaca madurada", "Con patatas y pimientos de padrón", 24.0],
    ["Secreto ibérico", "Con mojo verde", 18.0],
    ["Hamburguesa de la casa", "Cheddar, cebolla caramelizada y patatas", 14.5]
  ]},
  { id: "postres", nombre: "Postres caseros", platos: [
    ["Tarta de queso", "", 6.5],
    ["Tiramisú", "", 6.0],
    ["Coulant de chocolate", "Con helado de vainilla", 6.5]
  ]}
];

window.ALERGENOS = ["Gluten", "Crustáceos", "Huevo", "Pescado", "Cacahuetes", "Soja", "Lácteos",
  "Frutos de cáscara", "Apio", "Mostaza", "Sésamo", "Sulfitos", "Altramuces", "Moluscos"];

/* ---------- DATOS DE EJEMPLO (modo demo) ---------- */
window.SEED = function () {
  const hoy = new Date(); const d = (n) => { const x = new Date(hoy); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
  const ref = new Date(hoy); ref.setDate(ref.getDate() - 2); const mesRef = ref.toISOString().slice(0, 7);
  const da = (n) => { const v = d(n); return v.slice(0, 7) < mesRef ? mesRef + "-01" : v; };
  const ts = (n, h, m) => { const x = new Date(hoy); x.setDate(x.getDate() + n); x.setHours(h, m, 0, 0); return x.getTime(); };
  const o = {
    version: 9,
    usuarios: [
      { id: "u0", nombre: "Dueño", rol: "dueno", puesto: "Dirección", pin: "0000" },
      { id: "u1", nombre: "Laura", rol: "equipo", puesto: "Encargada de sala", pin: "1111" },
      { id: "u2", nombre: "Marcos", rol: "equipo", puesto: "Camarero", pin: "2222" },
      { id: "u3", nombre: "Iván", rol: "equipo", puesto: "Cocina", pin: "3333" },
      { id: "u4", nombre: "Sofía", rol: "equipo", puesto: "Pizzería", pin: "4444" }
    ],
    horario: {
      u1: ["12:00-16:30 · 19:30-23:30", "12:00-16:30", "Libre", "19:30-23:30", "12:00-16:30 · 19:30-23:30", "12:00-16:30 · 19:30-23:30", "12:00-16:30"],
      u2: ["Libre", "12:00-16:30 · 19:30-23:30", "12:00-16:30 · 19:30-23:30", "12:00-16:30", "19:30-23:30", "12:00-16:30 · 19:30-23:30", "12:00-16:30 · 19:30-23:30"],
      u3: ["11:00-16:00 · 19:00-23:00", "Libre", "11:00-16:00 · 19:00-23:00", "11:00-16:00", "11:00-16:00 · 19:00-23:00", "11:00-16:00 · 19:00-23:00", "11:00-16:00"],
      u4: ["19:00-23:30", "19:00-23:30", "Libre", "19:00-23:30", "19:00-23:30", "13:00-16:00 · 19:00-23:30", "13:00-16:00 · 19:00-23:30"]
    },
    fichajes: [
      { id: "f1", uid: "u1", tipo: "entrada", ts: ts(-1, 11, 58) }, { id: "f2", uid: "u1", tipo: "salida", ts: ts(-1, 16, 34) },
      { id: "f3", uid: "u3", tipo: "entrada", ts: ts(-1, 10, 55) }, { id: "f4", uid: "u3", tipo: "salida", ts: ts(-1, 16, 2) },
      { id: "f5", uid: "u3", tipo: "entrada", ts: Date.now() - 52 * 60000 }
    ],
    ausencias: [
      { id: "a1", uid: "u2", tipo: "vacaciones", desde: d(20), hasta: d(26), estado: "pendiente", nota: "Viaje familiar", creado: ts(-2, 17, 10) },
      { id: "a2", uid: "u4", tipo: "vacaciones", desde: d(12), hasta: d(16), estado: "aprobada", nota: "", creado: ts(-9, 12, 0) },
      { id: "a3", uid: "u3", tipo: "dia", desde: d(2), hasta: d(2), motivo: "Médico", estado: "pendiente", nota: "Cita en el centro de salud a las 10:00", creado: ts(0, 9, 40) },
      { id: "a4", uid: "u1", tipo: "dia", desde: d(5), hasta: d(5), motivo: "Asunto personal", estado: "aprobada", nota: "Boda de mi prima", creado: ts(-4, 18, 5) }
    ],
    reservas: [
      { id: "r1", fecha: d(0), hora: "14:00", pax: 4, nombre: "Amelia", tel: "600 000 000", zona: "terraza", nota: "Una trona", por: "Laura", creado: ts(-1, 20, 12), origen: "equipo" },
      { id: "r2", fecha: d(0), hora: "14:30", pax: 2, nombre: "Familia Ruiz", tel: "", zona: "salon", nota: "", por: "App de clientes", creado: ts(-1, 22, 41), origen: "app", estado: "confirmada" },
      { id: "r3", fecha: d(0), hora: "21:00", pax: 6, nombre: "Javier", tel: "", zona: "salon", nota: "Cumpleaños", por: "Marcos", creado: ts(0, 10, 5), origen: "equipo" },
      { id: "r5", fecha: d(0), hora: "13:30", pax: 2, nombre: "Carmen", tel: "", zona: "salon", nota: "", por: "Iván", creado: ts(-2, 12, 40), origen: "equipo" },
      { id: "r6", fecha: d(0), hora: "14:00", pax: 5, nombre: "Hnos. Pérez", tel: "", zona: "salon", nota: "Mesa redonda", por: "Laura", creado: ts(-1, 13, 5), origen: "equipo" },
      { id: "r7", fecha: d(0), hora: "15:00", pax: 3, nombre: "Mike", tel: "", zona: "terraza", nota: "", por: "Marcos", creado: ts(0, 9, 10), origen: "equipo" },
      { id: "r11", fecha: d(0), hora: "15:00", pax: 2, nombre: "Lucía", tel: "", zona: "salon", nota: "", por: "Laura", creado: ts(-1, 19, 20), origen: "equipo" },
      { id: "r12", fecha: d(0), hora: "15:00", pax: 6, nombre: "Familia Gómez", tel: "", zona: "salon", nota: "2 tronas", por: "Marcos", creado: ts(-2, 14, 0), origen: "equipo" },
      { id: "r13", fecha: d(0), hora: "15:00", pax: 4, nombre: "Hans", tel: "", zona: "terraza", nota: "", por: "App de clientes", creado: ts(-1, 10, 15), origen: "app", estado: "confirmada" },
      { id: "r14", fecha: d(0), hora: "15:00", pax: 3, nombre: "Rosa", tel: "", zona: "terraza", nota: "Celíaca", por: "Iván", creado: ts(0, 9, 40), origen: "equipo" },
      { id: "r8", fecha: d(0), hora: "20:30", pax: 4, nombre: "Olga", tel: "", zona: "terraza", nota: "Perro pequeño", por: "Laura", creado: ts(-3, 21, 0), origen: "equipo" },
      { id: "r9", fecha: d(0), hora: "21:30", pax: 2, nombre: "Antonio", tel: "", zona: "salon", nota: "", por: "Dueño", creado: ts(-1, 18, 30), origen: "equipo" },
      { id: "r10", fecha: d(0), hora: "22:00", pax: 8, nombre: "Empresa Costa", tel: "", zona: "salon", nota: "Menú grupo", por: "Laura", creado: ts(-6, 11, 0), origen: "equipo" },
      { id: "r4", fecha: d(1), hora: "20:30", pax: 3, nombre: "Peter", tel: "", zona: "terraza", nota: "", por: "App de clientes", creado: ts(0, 8, 30), origen: "app", estado: "pendiente", tel: "611 222 333" }
    ],
    completo: {},
    compra: [
      { id: "c1", producto: "Gamba roja", cantidad: "3 kg", proveedor: "Pescadería", por: "Iván", hecho: false },
      { id: "c2", producto: "Burrata", cantidad: "12 ud", proveedor: "Italiano", por: "Iván", hecho: false },
      { id: "c3", producto: "Tomate cherry", cantidad: "4 kg", proveedor: "Frutería", por: "Sofía", hecho: false },
      { id: "c4", producto: "Agua con gas", cantidad: "2 cajas", proveedor: "Bebidas", por: "Laura", hecho: true },
      { id: "c5", producto: "Pan de burger", cantidad: "", por: "Iván", hecho: false, lista: "pedidos" },
      { id: "c6", producto: "Harina", cantidad: "", por: "Sofía", hecho: false, lista: "pedidos" },
      { id: "c7", producto: "Levadura", cantidad: "", por: "Sofía", hecho: false, lista: "pedidos" }
    ],
    // Cierres de caja de ejemplo (los lunes cerrado)
    caja: Array.from({ length: 75 }, (_, i) => i + 1).filter((i) => new Date(d(-i) + "T12:00").getDay() !== 1).map((i) => { const fin = [0, 6].includes(new Date(d(-i) + "T12:00").getDay()); const t = Math.round((fin ? 2300 : 1450) + ((i * 137) % 420)); const ef = Math.round(t * 0.28 * 100) / 100, bz = Math.round(t * 0.04 * 100) / 100, tj = Math.round((t - ef - bz) * 100) / 100; const des = i % 9 === 0 ? -6.5 : i % 13 === 0 ? 4.2 : 0, sal = i % 7 === 0 ? 23.4 : 0; return { id: "cj" + i, fecha: d(-i), tarjeta: tj, efectivo: ef, otros: bz, fondo: 150, contado: Math.round((150 + ef - sal + des) * 100) / 100, salidas: sal, nota: i % 7 === 0 ? "Pan y hielo pagados en efectivo" : "", por: "Dueño" }; }),
    ajustes: { resenas: "" },
    // Sugerencias de hoy (fuera de carta, con foto) que salen en la portada
    sugerencias: [
      { id: "sg1", n: "Lubina salvaje a la sal", d: "Del mercado de Torrevieja · para 2", p: 21, img: "img/pescado.jpg", on: true },
      { id: "sg2", n: "Arroz meloso de bogavante", d: "Por persona · mínimo 2", p: 24, img: "img/paella.jpg", on: true },
      { id: "sg3", n: "Burrata con tomate raf", d: "Albahaca y aceite de la Vega Baja", p: 13.5, img: "img/burrata.jpg", on: true }
    ],
    habituales: {
      "servilletas": { nombre: "Servilletas", n: 9, ultima: ts(-6, 11, 0) }, "papel film": { nombre: "Papel film", n: 6, ultima: ts(-6, 11, 0) },
      "limones": { nombre: "Limones", n: 8, ultima: ts(-3, 10, 0) }, "nata para cocinar": { nombre: "Nata para cocinar", n: 5, ultima: ts(-10, 10, 0) },
      "palillos": { nombre: "Palillos", n: 3, ultima: ts(-20, 10, 0) }, "bolsas de basura": { nombre: "Bolsas de basura", n: 4, ultima: ts(-13, 10, 0) },
      "agua con gas": { nombre: "Agua con gas", n: 2, ultima: ts(-1, 10, 0) }
    },
    proveedores: ["Pescadería", "Frutería", "Carnicería", "Italiano", "Distribuidor", "Bebidas"],
    albaranes: [
      { id: "al1", proveedor: "Pescadería", fecha: da(-12), por: "Iván", lineas: [["Gamba roja", 4, "kg", 24], ["Pulpo cocido", 5, "kg", 21.5], ["Calamar", 6, "kg", 13.8]] },
      { id: "al2", proveedor: "Pescadería", fecha: da(-5), por: "Iván", lineas: [["Gamba roja", 3, "kg", 25.5], ["Mejillón", 5, "kg", 3.2], ["Almeja", 2, "kg", 14]] },
      { id: "al3", proveedor: "Frutería", fecha: da(-6), por: "Sofía", lineas: [["Tomate cherry", 5, "kg", 3.4], ["Albahaca", 4, "manojo", 1.2], ["Patata", 25, "kg", 0.9], ["Limón", 5, "kg", 1.6]] },
      { id: "al4", proveedor: "Italiano", fecha: da(-7), por: "Iván", lineas: [["Burrata", 12, "ud", 2.6], ["Mozzarella", 10, "kg", 7.4], ["Parmesano", 3, "kg", 18.5]] },
      { id: "al5", proveedor: "Distribuidor", fecha: da(-7), por: "Iván", lineas: [["Arroz bomba", 10, "kg", 3.1], ["Aceite de oliva virgen extra", 10, "l", 8.2], ["Fumet de marisco", 10, "l", 1.9], ["Pimentón", 1, "kg", 12]] },
      { id: "al6", proveedor: "Frutería", fecha: da(-2), por: "Sofía", lineas: [["Tomate cherry", 4, "kg", 3.6], ["Rúcula", 2, "kg", 6.5], ["Ajo", 2, "kg", 4.5]] }
    ],
    facturas: [
      { id: "fa1", proveedor: "Pescadería", mes: mesRef, importe: 441.3 },
      { id: "fa2", proveedor: "Italiano", mes: mesRef, importe: 160.7 },
      // Gastos fijos (importe de cada pago, IVA incluido)
      { id: "fx1", tipo: "fijo", concepto: "Alquiler del local", proveedor: "Alquiler del local", categoria: "Alquiler", importe: 2178, iva: 21, cada: 1, dia: 1, desde: "2026-01", hasta: "", mes: "2026-01" },
      { id: "fx2", tipo: "fijo", concepto: "Luz", proveedor: "Luz", categoria: "Luz", importe: 640, iva: 21, cada: 1, dia: 8, desde: "2026-01", hasta: "", mes: "2026-01" },
      { id: "fx3", tipo: "fijo", concepto: "Gestoría", proveedor: "Gestoría", categoria: "Gestoría", importe: 145.2, iva: 21, cada: 1, dia: 5, desde: "2026-01", hasta: "", mes: "2026-01" },
      { id: "fx4", tipo: "fijo", concepto: "Seguro del local", proveedor: "Seguro del local", categoria: "Seguros", importe: 1140, iva: 0, cada: 12, dia: 15, desde: "2026-03", hasta: "", mes: "2026-03" },
      { id: "fx5", tipo: "fijo", concepto: "Programa del TPV", proveedor: "Programa del TPV", categoria: "Programas y licencias", importe: 59.29, iva: 21, cada: 1, dia: 3, desde: "2026-01", hasta: "", mes: "2026-01" },
      { id: "fx6", tipo: "fijo", concepto: "Teléfono e internet", proveedor: "Teléfono e internet", categoria: "Teléfono e internet", importe: 72.6, iva: 21, cada: 1, dia: 20, desde: "2026-01", hasta: "", mes: "2026-01" },
      { id: "fx7", tipo: "fijo", concepto: "Basuras", proveedor: "Basuras", categoria: "Basuras e impuestos", importe: 210, iva: 0, cada: 3, dia: 10, desde: "2026-01", hasta: "", mes: "2026-01" }
    ],
    recetas: [
      { id: "e1", plato: "Paella de marisco", precio: 18.5, ingredientes: [["Arroz bomba", 90, 0], ["Gamba roja", 80, 35], ["Mejillón", 60, 45], ["Almeja", 40, 40], ["Fumet de marisco", 300, 0], ["Aceite de oliva virgen extra", 15, 0], ["Pimentón", 2, 0]] },
      { id: "e2", plato: "Pulpo a la brasa", precio: 19.0, ingredientes: [["Pulpo cocido", 220, 5], ["Patata", 180, 15], ["Aceite de oliva virgen extra", 15, 0], ["Pimentón", 2, 0]] },
      { id: "e3", plato: "Burrata", precio: 13.5, ingredientes: [["Burrata", 1, 0], ["Tomate cherry", 120, 5], ["Albahaca", 0.2, 0], ["Aceite de oliva virgen extra", 10, 0]] }
    ],
    menuDia: { fecha: d(0), precio: 15.9, primeros: ["Ensalada mediterránea", "Crema de calabaza", "Fideuá de marisco"], segundos: ["Lubina a la espalda", "Secreto ibérico", "Lasaña a la boloñesa"], postres: ["Tiramisú de la casa", "Fruta del tiempo"], incluye: "Pan, bebida y postre o café" },
    avisos: [
      { id: "av1", texto: "Nueva reserva desde la app: Peter, 3 personas, mañana a las 20:30. Pendiente de confirmar", para: "dueno", ir: "#/e/reservas", ts: ts(0, 8, 30), leido: false },
      { id: "av2", texto: "Marcos pide vacaciones del " + d(20).slice(8) + "/" + d(20).slice(5, 7) + " al " + d(26).slice(8) + "/" + d(26).slice(5, 7), para: "dueno", ir: "#/d/personal?t=ausencias", ts: ts(-2, 17, 10), leido: false },
      { id: "av3", texto: "Iván ha subido un albarán de Carnicería (82,20 €)", para: "dueno", ir: "", ts: ts(0, 11, 5), leido: true }
    ],
    auditoria: []
  };
  // Más albaranes de ejemplo de las últimas semanas, para ver el gasto por día, semana y mes
  const cat = {
    "Pescadería": [["Gamba roja", 3, "kg", 23.8], ["Calamar", 5, "kg", 13.2], ["Lubina", 6, "kg", 11.5], ["Salmón", 5, "kg", 12.9], ["Mejillón", 5, "kg", 3]],
    "Frutería": [["Tomate cherry", 4, "kg", 3.3], ["Lechuga", 12, "ud", 0.8], ["Patata", 25, "kg", 0.85], ["Limón", 4, "kg", 1.5], ["Cebolla", 10, "kg", 1.1]],
    "Carnicería": [["Secreto ibérico", 4, "kg", 16.5], ["Solomillo de ternera", 3, "kg", 32], ["Entrecot de vaca", 4, "kg", 27.5], ["Pollo campero", 6, "kg", 6.2], ["Carne picada", 5, "kg", 8.9]],
    "Italiano": [["Mozzarella", 8, "kg", 7.2], ["Burrata", 12, "ud", 2.5], ["Parmesano", 2, "kg", 18], ["Harina de pizza", 25, "kg", 1.1]],
    "Bebidas": [["Agua mineral", 4, "caja", 6.5], ["Cerveza barril", 2, "barril", 89], ["Refrescos", 3, "caja", 14.5], ["Vino blanco", 12, "ud", 5.9]]
  };
  const provs = Object.keys(cat); let k = 0;
  for (let n = 75; n >= 1; n--) {
    const f = d(-n); if (n % 2 && n % 3) continue;
    const p = provs[(k++) % provs.length];
    if (f >= mesRef + "-01" && !["Carnicería", "Bebidas"].includes(p)) continue; // el mes actual de facturas queda como está
    const ls = cat[p].filter((_, i) => (i + n) % 3 !== 0).map(([nm, q, u, pr]) => [nm, q, u, Math.round(pr * (0.96 + ((n * 7 + nm.length) % 9) / 100) * 100) / 100]);
    o.albaranes.push({ id: "g" + n, proveedor: p, fecha: f, por: p === "Bebidas" ? "Laura" : "Iván", lineas: ls });
  }
  o.albaranes.push({ id: "g0a", proveedor: "Bebidas", fecha: d(0), por: "Laura", lineas: [["Agua mineral", 3, "caja", 6.5], ["Refrescos", 2, "caja", 14.5]] });
  o.albaranes.push({ id: "g0b", proveedor: "Carnicería", fecha: d(0), por: "Iván", lineas: [["Secreto ibérico", 3, "kg", 16.9], ["Pollo campero", 5, "kg", 6.3]] });
  return o;
};

// Traducción al inglés de los textos propios de este restaurante (carta, platos…).
// Lo que no esté aquí se queda en español.
window.SIROCCO.en = {
  "Lubina salvaje a la sal": "Wild sea bass baked in salt", "Del mercado de Torrevieja · para 2": "From Torrevieja market · for 2",
  "Arroz meloso de bogavante": "Creamy lobster rice", "Por persona · mínimo 2": "Per person · minimum 2",
  "Burrata con tomate raf": "Burrata with Raf tomato", "Albahaca y aceite de la Vega Baja": "Basil and Vega Baja olive oil",
  "Cocina mediterránea": "Mediterranean cuisine", "De martes a domingo": "Tuesday to Sunday",
  "Para compartir": "To share", "Croquetas caseras de jamón": "Homemade ham croquettes", "Precio por unidad": "Price per piece",
  "Ensaladilla de la casa": "House Russian salad", "Con ventresca de atún": "With tuna belly", "Burrata": "Burrata",
  "Con tomate cherry, albahaca y aceite de oliva virgen": "With cherry tomatoes, basil and virgin olive oil", "Calamares a la andaluza": "Andalusian-style fried squid",
  "Con alioli de lima": "With lime aioli", "Pulpo a la brasa": "Grilled octopus", "Sobre parmentier de patata y pimentón": "On potato parmentier with paprika",
  "Gambas al ajillo": "Garlic prawns", "Ensaladas": "Salads", "Mediterránea": "Mediterranean", "Tomate, cebolla morada, aceitunas, atún y huevo": "Tomato, red onion, olives, tuna and egg",
  "De queso de cabra": "Goat's cheese", "Mezclum, nueces, frutos rojos y vinagreta de miel": "Mixed leaves, walnuts, red berries and honey vinaigrette",
  "Arroces": "Rice dishes", "Precio por persona, mínimo 2 personas": "Price per person, minimum 2 people", "Paella de marisco": "Seafood paella",
  "Arroz del señoret": "Señoret rice (all peeled)", "Todo pelado, listo para comer": "Everything peeled, ready to eat", "Arroz negro": "Black rice",
  "Con sepia y alioli": "With cuttlefish and aioli", "Paella de verduras": "Vegetable paella", "Pescados": "Fish", "Pescado del día a la sal": "Catch of the day baked in salt",
  "Con verduras de temporada": "With seasonal vegetables", "Lubina a la espalda": "Butterflied sea bass", "Bacalao confitado": "Confit cod", "Sobre pisto casero": "On homemade ratatouille",
  "Carnes": "Meat", "Entrecot de vaca madurada": "Dry-aged beef entrecôte", "Con patatas y pimientos de padrón": "With potatoes and padrón peppers", "Secreto ibérico": "Iberian pork secreto",
  "Con mojo verde": "With green mojo sauce", "Hamburguesa de la casa": "House burger", "Cheddar, cebolla caramelizada y patatas": "Cheddar, caramelised onion and fries",
  "Postres caseros": "Homemade desserts", "Tarta de queso": "Cheesecake", "Tiramisú": "Tiramisu", "Coulant de chocolate": "Chocolate fondant", "Con helado de vainilla": "With vanilla ice cream",
  "Por persona · mínimo 2": "Per person · minimum 2", "Tomate cherry y albahaca": "Cherry tomatoes and basil", "Cocina mediterránea": "Mediterranean cuisine",
  "Gastronomía mediterránea": "Mediterranean food", "COMIDAS Y CENAS DE GRUPO": "GROUP LUNCHES & DINNERS", "De 13:00 a 16:00 y de 20:00 a 23:00": "13:00–16:00 and 20:00–23:00", "13–16 h · 20–23 h": "1–4 pm · 8–11 pm",
  "Ensalada mediterránea": "Mediterranean salad", "Crema de calabaza": "Pumpkin soup", "Fideuá de marisco": "Seafood fideuà", "Lasaña a la boloñesa": "Lasagne bolognese",
  "Tiramisú de la casa": "House tiramisu", "Fruta del tiempo": "Seasonal fruit", "Pan, bebida y postre o café": "Bread, drink and dessert or coffee"
};
