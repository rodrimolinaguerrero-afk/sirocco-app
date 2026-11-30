/* ===========================================================
   SIROCCO · Datos del restaurante (carta real de siroccotorrevieja.com)
   y datos de ejemplo para la demo.
   =========================================================== */
window.SIROCCO = {
  nombre: "Sirocco",
  lema: "Gastronomía mediterránea",
  direccion: "Av. de los Marineros 1, 03182 Torrevieja",
  telefonos: ["966 700 987", "602 601 484"],
  whatsapp: "34602601484",
  instagram: "siroccotorrevieja",
  localidad: "Torrevieja", calle: "Av. de los Marineros 1", cp: "03182", provincia: "Alicante",
  logoLight: "img/logo-light.png", logoDark: "img/logo-dark.png", hero: "img/terraza.jpg",
  grupos: "CENAS DE EMPRESA · NAVIDAD",
  agencia: "ClickNoise",
  destacados: [["Paella de marisco", "img/paella.jpg", 17.9, "Por persona · mínimo 2"], ["Pata de pulpo a la brasa", "img/pulpo.jpg", 18.9, "Con patata"], ["Burrata", "img/burrata.jpg", 12.9, "Cherry y pesto de albahaca"], ["Calamar de la bahía", "img/calamar.jpg", 17.9, "A la plancha"]],
  // Seguidores y publicaciones: los reales de Instagram (30/11/2026). El resto, ejemplo hasta conectar con ClickNoise (Metricool)
  marketing: {
    seguidores: 2795, publicaciones: 1276, crecimiento: 2.4,
    alcance: [14200, 15800, 13900, 17400, 19100, 18300, 21600], alcanceMes: 21600, alcanceAntes: 18300,
    interacciones: 1840, interAntes: 1530, visitasWeb: 3120, visitasAntes: 2870, clicsReservar: 214, clicsAntes: 176,
    top: [["img/paella.jpg", "Paella de marisco", 9800, 412], ["img/pulpo.jpg", "Pulpo a la brasa", 7600, 355], ["img/burrata.jpg", "Burrata", 5400, 238]],
    proximas: [["Mañana", "Reel · Menú de grupo Navidad"], ["Jueves", "Historia · Menú del día"], ["Sábado", "Post · Terraza al sol"]],
    cita: "Sesión de fotos de platos de Navidad"
  },
  mapa: "https://maps.google.com/?q=Sirocco+Av.+de+los+Marineros+1+Torrevieja",
  paraLlevar: "De 13:00 a 16:00 y de 19:00 a 22:30", paraLlevarCorto: "13–16 h · 19–22:30 h",
  turnos: {
    comida: ["13:00", "15:45"],
    cena: ["19:30", "22:30"]
  }
};

/* ---------- CARTA ---------- [nombre, descripción, precio, foto] */
window.CARTA = [
  { id: "entrantes", nombre: "Entrantes", ilu: "img/ilu-entrantes.png", platos: [
    ["Bruschetta", "Dos tostas de pan con tomate fresco, ajo, alcaparras y albahaca, aliñadas con balsámico de Módena", 8.5],
    ["Ensaladilla rusa", "Nuestra ensaladilla de la casa", 7.9],
    ["Jamón ibérico con queso curado manchego", "", 17.9],
    ["Carpaccio de buey", "Con rúcula y virutas de parmesano", 14.9],
    ["Croquetas de ibéricos", "Precio por unidad", 2.3, null, "/ud."],
    ["Huevos rotos", "Sobre patata a lo pobre y jamón ibérico", 12.9],
    ["Calamares a la andaluza", "Con salsa tártara", 14.9],
    ["Queso brie frito", "Con confitura de tomate", 8.9],
    ["Pan de ajo con queso al horno", "", 9.9],
    ["Gambas al ajillo", "", 14.9],
    ["Pata de pulpo a la brasa", "Con patata", 18.9, "img/pulpo.jpg"],
    ["Panera sin gluten", "", 2.0]
  ]},
  { id: "ensaladas", nombre: "Ensaladas", platos: [
    ["Mediterránea", "Lechuga, tomate, cebolla, pepino, zanahoria, espárragos, huevo, atún y maíz", 12.5],
    ["Ensalada templada", "Mezcla de lechugas, cherry, crujiente de ibérico, confitura de frambuesa, nueces y queso de cabra flambeado", 14.9],
    ["Burrata", "Con tomate cherry y pesto de albahaca", 12.9, "img/burrata.jpg"],
    ["Sirocco", "Mezcla de lechugas, cherry, gambas, salmón ahumado, aguacate y surimi", 14.5],
    ["César", "Mezcla de lechugas, cherry, pollo, bacon, picatostes, parmesano y salsa césar", 12.9]
  ]},
  { id: "pasta", nombre: "Pasta", ilu: "img/ilu-pasta.png", platos: [
    ["Spaghetti boloñesa", "Ternera con salsa especial de tomate", 12.9],
    ["Spaghetti carbonara", "Bacon, cebolla, nata y huevo", 12.9],
    ["Tagliatelle al salmón", "Nata, gambas y salmón", 15.9],
    ["Tagliatelle fiorentina", "Solomillo de ternera, champiñón, cebolla y nata", 15.9],
    ["Lasaña a la boloñesa", "Ternera con salsa especial de tomate", 12.9],
    ["Rigatoni Sirocco", "Nuestra carbonara tradicional con guanciale, huevo y parmesano", 14.9],
    ["Spaghetti frutti di mare", "Gambas, mejillones, calamar, vino blanco, ajo y perejil", 15.9],
    ["Spaghetti al pesto de pistacho y gambas", "Albahaca, pistacho, gambas, aceite y ajo", 15.5]
  ]},
  { id: "pasta-fresca", nombre: "Pasta fresca", platos: [
    ["Ravioli verdi", "Rellenos de espinaca y grana padano, con salsa de gorgonzola", 15.5],
    ["Ravioli al ragú", "Rellenos de vaca madurada estofada en su jugo", 15.9],
    ["Ravioli tartufo", "Rellenos de trufa, champiñón, cebolla y nata", 15.9],
    ["Ravioli al salmón", "Salmón, gambas, tomate fresco y nata", 15.9],
    ["Gnocchi fiorentina", "Rellenos de gorgonzola, con solomillo, champiñón, cebolla y nata", 15.5]
  ]},
  { id: "pizzas", nombre: "Pizzas", nota: "Todas llevan tomate y mozzarella. Masa sin gluten disponible. Queso sin lactosa +1,50 €", platos: [
    ["Margarita", "Orégano", 12.5],
    ["Prosciutto", "Jamón york", 12.9],
    ["Prosciutto e funghi", "Jamón york y champiñón", 12.9],
    ["Carbonara", "Nata, bacon y cebolla", 12.9],
    ["Neptuno", "Cebolla y atún", 12.9],
    ["Sofía Loren", "Bacon, cebolla y huevo", 12.9],
    ["Hawai", "Jamón york y piña", 12.9],
    ["Diavola", "Pepperoni y guindilla", 12.9],
    ["Quattro formaggi", "Mozzarella, queso de cabra, parmesano y roquefort", 12.5],
    ["Quattro stagioni", "Jamón york, champiñón, salami y alcachofas", 12.9],
    ["Calzone", "Jamón york y champiñón", 12.9],
    ["Frutti di mare", "Calamar, mejillón y gambas", 14.0],
    ["Napoletana", "Anchoas, aceituna negra y albahaca", 12.9],
    ["Parma", "Jamón, parmesano, rúcula y balsámico", 14.0],
    ["Nórdica", "Salmón, cebolla, alcaparras y aceitunas negras", 14.0],
    ["Barbacoa", "Pollo, ternera, cebolla y salsa barbacoa", 14.0],
    ["Vegetal", "Berenjena, calabacín, cebolla, champiñón y espárragos", 12.9],
    ["Sirocco", "Aceite de trufa, pepperoni, bacon y queso de cabra", 14.5]
  ]},
  { id: "carnes", nombre: "Carnes", nota: "Salsas caseras a elegir (+2 €): pimienta verde, roquefort, bearnesa, champiñón o Pedro Ximénez", platos: [
    ["Hamburguesa de Black Angus", "Con cheddar, bacon, cebolla caramelizada y patatas fritas (200 g). Pan sin gluten +1 €", 14.9],
    ["Pollo al curry", "Servido con arroz y piña", 16.9],
    ["Secreto ibérico al mojo picón", "", 17.9],
    ["Magret de pato al foie", "Con patatas, piña y manzana", 20.9],
    ["Bife de lomo bajo argentino", "A la parrilla con patata panadera", 19.9],
    ["Entrecot de vaca nacional madurado", "Lomo alto, con patatas", 25.0],
    ["Solomillo de ternera a la plancha", "Con patatas y verduras", 21.9],
    ["Solomillo al foie gras", "", 25.9]
  ]},
  { id: "pescados", nombre: "Pescados", ilu: "img/ilu-pescado.png", platos: [
    ["Salmón fresco al grill", "", 18.9],
    ["Salmón fresco en salsa de eneldo", "", 18.9],
    ["Calamar de la bahía a la plancha", "", 17.9, "img/calamar.jpg"],
    ["Rodaballo al grill", "Con patatas y verduras", 22.9],
    ["Lubina a la espalda", "", 18.5],
    ["Milhojas de bacalao y berenjena", "Con salsa de piquillo", 18.5]
  ]},
  { id: "arroces", nombre: "Arroces", nota: "Precio por persona, mínimo 2 personas", platos: [
    ["Paella de pollo campero", "", 15.9],
    ["Paella de marisco", "", 17.9, "img/paella.jpg"],
    ["Arroz del señoret", "", 16.9],
    ["Arroz de costilla ibérica", "Con boletus y alcachofa", 15.9]
  ]},
  { id: "postres", nombre: "Postres caseros", ilu: "img/ilu-postre.png", platos: [
    ["Pan de Calatrava de la región", "", 5.9],
    ["Tiramisú de la casa", "", 5.9],
    ["Panacota con frutas del bosque", "", 5.9],
    ["Tarta de queso americana con frambuesa", "", 6.5],
    ["Crepes de chocolate", "", 6.5],
    ["Brownie casero", "Con helado de turrón", 6.5]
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
      { id: "a2", uid: "u4", tipo: "vacaciones", desde: d(40), hasta: d(44), estado: "aprobada", nota: "", creado: ts(-9, 12, 0) }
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
      { id: "r10", fecha: d(0), hora: "22:00", pax: 8, nombre: "Empresa Levante", tel: "", zona: "salon", nota: "Menú grupo", por: "Laura", creado: ts(-6, 11, 0), origen: "equipo" },
      { id: "r4", fecha: d(1), hora: "20:30", pax: 3, nombre: "Peter", tel: "", zona: "terraza", nota: "", por: "App de clientes", creado: ts(0, 8, 30), origen: "app", estado: "pendiente", tel: "611 222 333" }
    ],
    completo: {},
    compra: [
      { id: "c1", producto: "Gamba roja", cantidad: "3 kg", proveedor: "Pescadería", por: "Iván", hecho: false },
      { id: "c2", producto: "Burrata", cantidad: "12 ud", proveedor: "Italiano", por: "Iván", hecho: false },
      { id: "c3", producto: "Tomate cherry", cantidad: "4 kg", proveedor: "Frutería", por: "Sofía", hecho: false },
      { id: "c4", producto: "Agua con gas", cantidad: "2 cajas", proveedor: "Bebidas", por: "Laura", hecho: true }
    ],
    // Cierres de caja de ejemplo (los lunes cerrado)
    caja: Array.from({ length: 75 }, (_, i) => i + 1).filter((i) => new Date(d(-i) + "T12:00").getDay() !== 1).map((i) => { const fin = [0, 6].includes(new Date(d(-i) + "T12:00").getDay()); const t = Math.round((fin ? 2300 : 1450) + ((i * 137) % 420)); const ef = Math.round(t * 0.28 * 100) / 100, bz = Math.round(t * 0.04 * 100) / 100, tj = Math.round((t - ef - bz) * 100) / 100; const des = i % 9 === 0 ? -6.5 : i % 13 === 0 ? 4.2 : 0, sal = i % 7 === 0 ? 23.4 : 0; return { id: "cj" + i, fecha: d(-i), tarjeta: tj, efectivo: ef, otros: bz, fondo: 150, contado: Math.round((150 + ef - sal + des) * 100) / 100, salidas: sal, nota: i % 7 === 0 ? "Pan y hielo pagados en efectivo" : "", por: "Dueño" }; }),
    ajustes: { resenas: "" },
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
      { id: "fa2", proveedor: "Italiano", mes: mesRef, importe: 160.7 }
    ],
    recetas: [
      { id: "e1", plato: "Paella de marisco", precio: 17.9, ingredientes: [["Arroz bomba", 90, 0], ["Gamba roja", 80, 35], ["Mejillón", 60, 45], ["Almeja", 40, 40], ["Fumet de marisco", 300, 0], ["Aceite de oliva virgen extra", 15, 0], ["Pimentón", 2, 0]] },
      { id: "e2", plato: "Pata de pulpo a la brasa", precio: 18.9, ingredientes: [["Pulpo cocido", 220, 5], ["Patata", 180, 15], ["Aceite de oliva virgen extra", 15, 0], ["Pimentón", 2, 0]] },
      { id: "e3", plato: "Burrata", precio: 12.9, ingredientes: [["Burrata", 1, 0], ["Tomate cherry", 120, 5], ["Albahaca", 0.2, 0], ["Aceite de oliva virgen extra", 10, 0]] }
    ],
    menuDia: { fecha: d(0), precio: 15.9, primeros: ["Ensalada mediterránea", "Crema de calabaza", "Fideuá de marisco"], segundos: ["Lubina a la espalda", "Secreto ibérico", "Lasaña a la boloñesa"], postres: ["Tiramisú de la casa", "Fruta del tiempo"], incluye: "Pan, bebida y postre o café" },
    avisos: [],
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
