/* ===========================================================
   NUBE · Conecta la app y el panel con Firebase (Firestore + Auth)
   Solo se activa si el negocio tiene "firebase" en sus datos.
   Cada documento se guarda como { j: JSON del objeto, + campos para buscar }.
   =========================================================== */
(function () {
"use strict";
const R = window.SIROCCO;
if (!R.firebase || !window.firebase) { window.Nube = null; return; }

firebase.initializeApp(R.firebase);
const auth = firebase.auth(), db = firebase.firestore();
// En algunos navegadores (el de WhatsApp/Instagram en iPhone, redes con filtros) la conexión normal se queda colgada: así busca otra forma
try { db.settings({ experimentalAutoDetectLongPolling: true, merge: true }); } catch (e) { console.warn("ajustes firestore", e); }
const pad = (n) => String(n).padStart(2, "0");
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const haceDias = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return d; };

// Colecciones que se sincronizan y qué parte se descarga (para no leer años de datos cada vez)
const COLS = {
  reservas: () => db.collection("reservas").where("fecha", ">=", iso(haceDias(60))),
  fichajes: () => db.collection("fichajes").where("ts", ">=", haceDias(70).getTime()),
  avisos: () => db.collection("avisos").orderBy("ts", "desc").limit(40),
  albaranes: () => db.collection("albaranes").where("fecha", ">=", iso(haceDias(400))),
  ausencias: () => db.collection("ausencias"),
  compra: () => db.collection("compra"),
  facturas: () => db.collection("facturas"),
  recetas: () => db.collection("recetas"),
  usuarios: () => db.collection("usuarios"),
  auditoria: () => db.collection("auditoria").orderBy("at", "desc").limit(60),
  caja: () => db.collection("caja").where("fecha", ">=", iso(haceDias(800)))
};
const SOLO_DUENO = ["auditoria", "caja"]; // colecciones que solo ve el dueño
const CONFIG = ["menuDia", "completo", "horario", "proveedores", "habituales", "ajustes", "sugerencias", "anuncios"];

let S = null, aviso = () => {}, unsubs = [], last = {}, listo = false;
// En la BETA abierta se puede entrar aunque el inicio de sesión anónimo tarde o falle
const miUid = () => (auth.currentUser && auth.currentUser.uid) || localStorage.getItem("uid-demo") || (localStorage.setItem("uid-demo", "d" + Math.random().toString(36).slice(2, 12)), localStorage.getItem("uid-demo"));
function rol() {
  if (R.demoAbierto) { const v = localStorage.getItem("rol-demo"); return v === "dueno" || v === "equipo" ? v : "cliente"; } // BETA: se entra sin contraseña
  const u = auth.currentUser; if (!u) return null;
  if (u.isAnonymous) return "cliente";
  if (u.email === R.cuentas.dueno) return "dueno"; if (u.email === R.cuentas.equipo) return "equipo"; return null;
}
// Campos que van fuera del JSON (para filtrar y para las reglas de seguridad)
function campos(col, o) {
  const c = { j: JSON.stringify(o) };
  if (o.fecha) c.fecha = o.fecha;
  if (o.ts) c.ts = o.ts;
  if (o.at) c.at = o.at;
  if (col === "reservas") { c.estado = o.estado || "confirmada"; c.origen = o.origen || "equipo"; if (o.uid) c.uid = o.uid; }
  if (col === "ausencias") c.estado = o.estado || "pendiente"; // las reglas no dejan al equipo cambiar el estado
  return c;
}

function suscribir() {
  unsubs.forEach((u) => u()); unsubs = []; last = {}; listo = false;
  const r = rol(); if (!r) return;
  const cargadas = new Set(); let total = 0;
  const marca = (n) => { cargadas.add(n); if (cargadas.size >= total) listo = true; aviso("datos"); };
  // Si algo no contesta, a los 8 segundos se sigue con lo que haya (nunca se queda en «Cargando…»)
  const gen = (suscribir.n = (suscribir.n || 0) + 1);
  setTimeout(() => { if (gen === suscribir.n && !listo) { console.warn("nube: sigue sin respuesta de", total - cargadas.size, "partes"); listo = true; aviso("datos"); } }, 8000);
  total = r === "cliente" ? 2 : 1 + Object.keys(COLS).filter((c) => !SOLO_DUENO.includes(c) || r === "dueno").length;
  // Configuración (pública: menú del día, completos…)
  unsubs.push(db.collection("config").onSnapshot((snap) => {
    snap.forEach((d) => { try { S[d.id] = JSON.parse(d.data().j); last["config/" + d.id] = d.data().j; } catch (e) {} });
    marca("config");
  }, (e) => { console.warn("config", e); marca("config"); }));
  if (r === "cliente") {
    unsubs.push(db.collection("reservas").where("uid", "==", miUid()).onSnapshot((snap) => {
      S.reservas = snap.docs.map((d) => { last["reservas/" + d.id] = d.data().j; return JSON.parse(d.data().j); }); marca("reservas");
    }, (e) => { console.warn("reservas", e); marca("reservas"); }));
    return;
  }
  Object.keys(COLS).forEach((col) => {
    if (SOLO_DUENO.includes(col) && r !== "dueno") return;
    unsubs.push(COLS[col]().onSnapshot((snap) => {
      Object.keys(last).forEach((k) => { if (k.startsWith(col + "/")) delete last[k]; });
      S[col] = snap.docs.map((d) => { last[col + "/" + d.id] = d.data().j; return JSON.parse(d.data().j); });
      if (col === "avisos") S.avisos.sort((a, b) => b.ts - a.ts);
      marca(col);
    }, (e) => { console.warn(col, e); marca(col); })); // si una parte falla (p. ej. sin permiso), la app sigue funcionando con el resto
  });
}

// Fotos: se guardan aparte (cada una en su documento) para no pasar del tamaño máximo
async function sacarFotos(col, o, batch) {
  const privado = col === "ausencias";
  const guarda = (dataUrl, i) => { const id = `${col}_${o.id}_${i}_${Date.now().toString(36)}`; batch.set(db.collection("fotos").doc(id), { d: dataUrl, privado, ts: Date.now() }); return "foto:" + id; };
  if (Array.isArray(o.fotos)) o.fotos = o.fotos.map((f, i) => (typeof f === "string" && f.startsWith("data:") ? guarda(f, i) : f));
  if (typeof o.foto === "string" && o.foto.startsWith("data:")) o.foto = Array.isArray(o.fotos) && o.fotos[0] && o.fotos[0].startsWith("foto:") ? o.fotos[0] : guarda(o.foto, "p");
}

let syncT = null, sincronizando = Promise.resolve();
function sync() { clearTimeout(syncT); syncT = setTimeout(() => (sincronizando = sincronizando.then(hacerSync).catch((e) => { console.error(e); aviso("error", e); })), 150); }
async function hacerSync() {
  const r = rol(); if (!r || !listo) return;
  let batch = db.batch(), n = 0; const lotes = [];
  const add = (fn) => { fn(batch); if (++n >= 400) { lotes.push(batch); batch = db.batch(); n = 0; } };
  const cols = r === "cliente" ? ["reservas", "avisos"] : Object.keys(COLS).filter((c) => !SOLO_DUENO.includes(c) || r === "dueno");
  for (const col of cols) {
    const ahora = {};
    for (const o of S[col] || []) {
      if (!o || !o.id) continue;
      if (col === "reservas" && r === "cliente" && !o.uid) o.uid = miUid();
      if (col === "avisos" && !o.ts) o.ts = Date.now();
      const tieneFotos = (Array.isArray(o.fotos) && o.fotos.some((f) => String(f).startsWith("data:"))) || String(o.foto || "").startsWith("data:");
      if (tieneFotos) await sacarFotos(col, o, batch);
      const j = JSON.stringify(o); ahora[o.id] = true;
      if (last[col + "/" + o.id] !== j) { const ref = db.collection(col).doc(o.id); const data = campos(col, o); add((b) => b.set(ref, data)); last[col + "/" + o.id] = j; }
    }
    if (r !== "cliente") Object.keys(last).forEach((k) => { const [c, id] = k.split("/"); if (c === col && !ahora[id]) { add((b) => b.delete(db.collection(col).doc(id))); delete last[k]; } });
  }
  if (r !== "cliente") CONFIG.forEach((k) => { if (S[k] === undefined) return; const j = JSON.stringify(S[k]); if (last["config/" + k] !== j) { add((b) => b.set(db.collection("config").doc(k), { j })); last["config/" + k] = j; } });
  lotes.push(batch);
  if (n || lotes.length > 1) for (const b of lotes) await b.commit();
}

// Muestra las fotos guardadas en la nube (img con data-foto="foto:ID")
const cacheFotos = {};
function pintar(root = document) {
  root.querySelectorAll("img[data-foto]").forEach(async (img) => {
    const ref = img.dataset.foto; img.removeAttribute("data-foto");
    if (ref.startsWith("data:")) return (img.src = ref);
    const id = ref.replace("foto:", "");
    try { if (!cacheFotos[id]) cacheFotos[id] = db.collection("fotos").doc(id).get().then((d) => (d.exists ? d.data().d : "")); img.src = await cacheFotos[id]; } catch (e) { img.alt = "Foto no disponible"; }
  });
}
new MutationObserver(() => pintar()).observe(document.documentElement, { childList: true, subtree: true });

// Cargar los datos de ejemplo en la nube (borra lo que haya)
async function cargarEjemplo(seed) {
  if (rol() !== "dueno") throw new Error("Solo el dueño puede hacerlo");
  const borrar = Object.keys(COLS).concat(["fotos"]);
  for (const col of borrar) { const snap = await db.collection(col).get(); let b = db.batch(), n = 0; for (const d of snap.docs) { b.delete(d.ref); if (++n >= 400) { await b.commit(); b = db.batch(); n = 0; } } await b.commit(); }
  let b = db.batch(), n = 0; const put = async (ref, data) => { b.set(ref, data); if (++n >= 400) { await b.commit(); b = db.batch(); n = 0; } };
  for (const col of Object.keys(COLS)) for (const o of seed[col] || []) await put(db.collection(col).doc(o.id), campos(col, o));
  for (const k of CONFIG) await put(db.collection("config").doc(k), { j: JSON.stringify(seed[k] ?? {}) });
  await b.commit();
}

window.Nube = {
  start(state, cb) { S = state; aviso = cb;
    if (R.demoAbierto) { suscribir(); setTimeout(() => cb("sesion"), 0); } // BETA abierta: no espera a la sesión
    auth.onAuthStateChanged((u) => { if (!u) { auth.signInAnonymously().catch((e) => (R.demoAbierto ? console.warn("anónimo", e) : cb("error", e))); return; } suscribir(); cb("sesion"); }); },
  setState(state) { S = state; },
  rol, sync, pintar, cargarEjemplo,
  listo: () => listo,
  entrar: (quien, pass) => auth.signInWithEmailAndPassword(R.cuentas[quien], pass),
  salir: () => (R.demoAbierto ? (localStorage.setItem("rol-demo", "cliente"), suscribir(), aviso("sesion"), Promise.resolve()) : auth.signOut()),
  ponerRol(r) { localStorage.setItem("rol-demo", r); if (auth.currentUser || R.demoAbierto) { suscribir(); aviso("sesion"); } },
  uid: () => (R.demoAbierto ? miUid() : auth.currentUser && auth.currentUser.uid)
};
})();
