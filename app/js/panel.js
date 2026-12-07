/* ===========================================================
   SIROCCO · Panel de PC del dueño
   Usa los mismos datos que la app del móvil.
   =========================================================== */
(function () {
"use strict";
const R = window.SIROCCO, KEY = "sirocco-demo-v1", PKEY = "sirocco-panel";
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const root = $("#panel");
let S;
const NUBE = window.Nube;
if (R.demoAbierto) try { localStorage.setItem("rol-demo", "dueno"); } catch (e) {} // BETA: el panel se abre sin contraseña
const traducirSug = (x) => { if (!window.IA || !window.IA.traducir || !(window.SIROCCO.en)) return; const l = [x.n, x.d].filter(Boolean); window.IA.traducir(l).then((en) => { if (!en) return; const o = (S.sugerencias || []).find((y) => y.id === x.id); if (!o) return; o.tr = {}; l.forEach((t, i) => (o.tr[t] = en[i])); save(); }).catch((e) => console.warn("[IA] traducción sugerencia", e)); };
const traducirMenu = (m) => { if (!window.IA || !window.IA.traducir || !(window.SIROCCO.en)) return; const l = [...m.primeros, ...m.segundos, ...m.postres, m.incluye].filter(Boolean); window.IA.traducir(l).then((en) => { if (!en || S.menuDia.fecha !== m.fecha) return; const tr = {}; l.forEach((x, i) => (tr[x] = en[i])); S.menuDia.tr = tr; save(); }).catch((e) => console.warn("[IA] traducción del menú", e)); };
function vacio() { const s = SEED(); ["usuarios", "fichajes", "ausencias", "reservas", "compra", "albaranes", "facturas", "recetas", "avisos", "auditoria", "caja"].forEach((k) => (s[k] = [])); return s; }
function load() {
  if (NUBE) { if (!S) { S = vacio(); NUBE.start(S, alCambiarNube); } return; }
  if (S) return;
  try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; } if (!S || S.version !== SEED().version) { S = SEED(); save(); }
}
function save() { if (NUBE) return NUBE.sync(); localStorage.setItem(KEY, JSON.stringify(S)); }
window.addEventListener("storage", (e) => { if (!NUBE && e.key === KEY) { S = null; load(); render(); } }); // si se cambia en otra pestaña
let pend = false, repT;
function alCambiarNube(tipo, err) {
  if (tipo === "error") { console.error(err); return toast("No se ha podido guardar en la nube. Revisa la conexión."); }
  clearTimeout(repT); repT = setTimeout(() => { if (document.querySelector(".scrim") || (document.activeElement && document.activeElement.matches("input,textarea,select") && document.activeElement.id !== "pw")) { pend = true; return; } refrescar(); }, 150);
}
function refrescar() { pend = false; const y = window.scrollY; render(); window.scrollTo(0, y); }
const fsrc = (f) => (String(f || "").startsWith("foto:") ? `data-foto="${f}" src="data:image/gif;base64,R0lGODlhAQABAAAAACw="` : `src="${f}"`);
const conectado = () => (NUBE ? NUBE.rol() === "dueno" : !!localStorage.getItem(PKEY));

/* ---------- Utilidades ---------- */
const uid = () => Math.random().toString(36).slice(2, 9);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const eur = (n) => (Math.round(n * 100) / 100).toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
const pad = (n) => String(n).padStart(2, "0");
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => iso(new Date());
const addDays = (s, n) => { const d = new Date(s + "T12:00"); d.setDate(d.getDate() + n); return iso(d); };
const DIAS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const DIAS_L = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const fechaLarga = (s) => { const d = new Date(s + "T12:00"); return `${DIAS_L[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`; };
const fechaCorta = (s) => { const d = new Date(s + "T12:00"); return `${d.getDate()} ${MESES[d.getMonth()].slice(0, 3)}`; };
const hora = (ts) => { const d = new Date(ts); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const hace = (ts) => { const m = Math.round((Date.now() - ts) / 60000); if (m < 1) return "ahora"; if (m < 60) return `hace ${m} min`; const h = Math.round(m / 60); if (h < 24) return `hace ${h} h`; return `hace ${Math.round(h / 24)} d`; };
const horas = (ms) => { const m = Math.max(0, Math.round(ms / 60000)); return `${Math.floor(m / 60)}:${pad(m % 60)} h`; };
const wd = (s) => (new Date(s + "T12:00").getDay() + 6) % 7;
const lunesDe = (s) => addDays(s, -wd(s));
const ini = (n) => (n || "?").trim().charAt(0).toUpperCase();
const userName = (id) => (S.usuarios.find((u) => u.id === id) || {}).nombre || "—";
const equipo = () => S.usuarios.filter((u) => u.rol !== "dueno");
const num = (v) => parseFloat(String(v).replace(",", ".")) || 0;

const P = {
  menu2: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  wa: '<path d="M4 20l1.3-4A8 8 0 1 1 8 18.8z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1.2-1.4-1.9-1-1 .8a4 4 0 0 1-2.2-2.2l.8-1-1-1.9z"/>', cart: '<path d="M3 4h2.2l2.3 11h10.8L21 7.5H7"/><circle cx="9.5" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/>',
  camera: '<path d="M4 8h3l1.6-2.5h6.8L17 8h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.5"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14a6.5 6.5 0 0 1 3.5 6"/>',
  receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  chart: '<path d="M12 3a9 9 0 1 0 9 9h-9z"/><path d="M15 3.5A9 9 0 0 1 20.5 9H15z"/>',
  coffee: '<path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 3.5v2.5M12 3.5v2.5"/>',
  plug: '<path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0z"/><path d="M12 17v4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 21h4"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', plus: '<path d="M12 5v14M5 12h14"/>',
  down: '<path d="M12 3v12M7.5 10.5 12 15l4.5-4.5"/><path d="M4 19h16"/>', back: '<path d="M15 5 8 12l7 7"/>', next: '<path d="m9 5 7 7-7 7"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.5v.01"/>', logout: '<path d="M10 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h5"/><path d="M15 8l4 4-4 4M19 12H9"/>',
  phone: '<path d="M5 4h3.5l1.8 4.6-2.3 1.4a11.5 11.5 0 0 0 6 6l1.4-2.3L20 15.5V19a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  cash: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 9v.01M18 15v.01"/>',
  file: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 13h6M9 17h4"/>', bag: '<path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>', bank: '<path d="M3 10 12 4l9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>',
  insta: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/>', truck: '<path d="M2.5 6h11v10h-11zM13.5 9h4.5l3 3.5V16h-7.5"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
  mobile: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>'
};
const logoHTML = (k) => (k === "light" ? R.logoLight : R.logoDark) ? `<img src="${k === "light" ? R.logoLight : R.logoDark}" alt="${esc(R.nombre)}">` : `<div class="wordmark ${k}"><span>${esc(R.nombre)}</span><small>${esc(R.lema)}</small></div>`;
const I = (n) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ""}</svg>`;

let toastT;
function toast(t) { $$(".toast").forEach((e) => e.remove()); const el = document.createElement("div"); el.className = "toast"; el.textContent = t; document.body.appendChild(el); clearTimeout(toastT); toastT = setTimeout(() => el.remove(), 2600); }
function modal(html, mount) {
  closeModal(); const s = document.createElement("div"); s.className = "scrim";
  s.innerHTML = `<div class="modal" role="dialog" aria-modal="true">${html}</div>`;
  s.onclick = (e) => { if (e.target === s) closeModal(); };
  document.body.appendChild(s); document.documentElement.classList.add("con-modal"); $$("[data-close]", s).forEach((b) => (b.onclick = closeModal));
  const f = $("input,select,textarea", s); f && f.focus();
  if (mount) mount(s); return s;
}
function closeModal() { const habia = $(".scrim"); $$(".scrim").forEach((e) => e.remove()); document.documentElement.classList.remove("con-modal"); if (habia && pend) setTimeout(refrescar, 50); }
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });

/* ---------- Cálculos (los mismos que la app) ---------- */
const fichDia = (u, f) => S.fichajes.filter((x) => x.uid === u && iso(new Date(x.ts)) === f).sort((a, b) => a.ts - b.ts);
function estado(u) { const l = fichDia(u, today()).slice(-1)[0]; return !l || l.tipo === "salida" ? "fuera" : l.tipo === "pausa" ? "pausa" : "dentro"; }
function trabajado(list, hasta = Date.now()) { let t = 0, i = null; list.forEach((x) => { if (x.tipo === "entrada" || x.tipo === "vuelta") i = x.ts; else if (i) { t += x.ts - i; i = null; } }); if (i) t += hasta - i; return t; }
const finDia = (f) => (f === today() ? Date.now() : new Date(f + "T23:59").getTime());
const TIPO = { entrada: "Entrada", pausa: "Pausa", vuelta: "Vuelta", salida: "Salida" };
const totAlb = (a) => a.lineas.reduce((s, l) => s + l[1] * l[3], 0);
let FMES = null; // mes que se mira en Facturas
function mesActivo() { if (FMES) return FMES; const ms = S.albaranes.map((a) => a.fecha.slice(0, 7)).sort(); return ms.slice(-1)[0] || today().slice(0, 7); }
const facturasReales = () => S.facturas.filter((f) => f.tipo !== "gasto" && f.tipo !== "fijo");
const gastosMano = ([a, b]) => S.facturas.filter((f) => f.tipo === "gasto" && f.fecha >= a && f.fecha <= b);
const normN = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "").replace(/^0+/, "");
const leerArchivo = (f) => new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(f); });
const reducirImg = (d, max = 2000, q = 0.85) => new Promise((res) => { const im = new Image(); im.onload = () => { const k = Math.min(1, max / Math.max(im.width, im.height)); const c = document.createElement("canvas"); c.width = im.width * k; c.height = im.height * k; c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL("image/jpeg", q)); }; im.src = d; });
function cuadre(mes) {
  const provs = [...new Set(S.albaranes.filter((a) => a.fecha.startsWith(mes)).map((a) => a.proveedor).concat(facturasReales().filter((f) => f.mes === mes).map((f) => f.proveedor)))];
  return provs.map((p) => { const al = S.albaranes.filter((a) => a.proveedor === p && a.fecha.startsWith(mes)); const sum = al.reduce((s, a) => s + totAlb(a), 0); const fl = facturasReales().filter((x) => x.proveedor === p && x.mes === mes); const f = fl.length ? { importe: fl.reduce((s, x) => s + x.importe, 0), lista: fl } : null; const dif = f ? f.importe - sum : null; return { p, al, sum, f, dif, estado: !f ? "falta" : Math.abs(dif) < 0.05 ? "ok" : "mal" }; })
    .sort((a, b) => ({ mal: 0, falta: 1, ok: 2 }[a.estado] - { mal: 0, falta: 1, ok: 2 }[b.estado]) || b.sum - a.sum);
}
// Para buscar sin importar acentos ni mayúsculas ("melon" encuentra "Melón")
const sa = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim();
function productos() { const m = {}; S.albaranes.slice().sort((a, b) => a.fecha.localeCompare(b.fecha)).forEach((a) => a.lineas.forEach(([n, q, u, p]) => { const k = sa(n); const prev = m[k]; m[k] = { nombre: n, ud: u, precio: p, prov: a.proveedor, fecha: a.fecha, antes: prev ? prev.precio : null, compras: (prev ? prev.compras : 0) + q * p }; })); return Object.values(m).sort((a, b) => a.nombre.localeCompare(b.nombre)); }
function costeReceta(r) { const ps = productos(); let coste = 0; const filas = r.ingredientes.map(([n, q, merma, pm, um, est]) => { const p = ps.find((x) => sa(x.nombre) === sa(n)) || (pm ? { nombre: n, precio: pm, ud: um || "kg", manual: true, est: !!est } : null); const c = p ? (p.ud === "kg" || p.ud === "l" ? q / 1000 : q) * p.precio / (1 - (merma || 0) / 100) : 0; coste += c; return { n, q, merma, p, c }; }); const rac = Math.max(1, +r.raciones || 1); filas.forEach((f) => (f.c = f.c / rac)); coste = coste / rac; return { coste, filas, rac, fc: r.precio ? coste / (r.precio / 1.1) * 100 : 0 }; }
const fcBadge = (fc) => `<span class="badge ${fc <= 30 ? "ok" : fc <= 38 ? "warn" : "bad"}">${fc.toFixed(1).replace(".", ",")} %</span>`;
const pendientes = () => S.reservas.filter((r) => r.estado === "pendiente" && r.fecha >= today());
const solicitudes = () => S.ausencias.filter((a) => a.estado === "pendiente" || (a.tipo === "medica" && a.estado === "enviado"));
const tipoAus = (a) => a.tipo === "vacaciones" ? "Vacaciones" : a.tipo === "dia" ? "Día" + (a.motivo ? " · " + a.motivo : "") : "Justificante médico";
const COL_AUS = { vacaciones: "#2E9E6A", dia: "#2C6E91", medica: "#B5543C" };
const cubreAus = (a, d) => a.estado !== "rechazada" && a.desde <= d && (a.hasta || a.desde) >= d;
let CALM = 0;

// Días de vacaciones del año (naturales, como marca la ley): por defecto 30, se cambia por persona en Equipo
const diasVacAno = (u) => +u.diasVac || R.diasVacaciones || 30;
function vacUsadas(uidx, est) {
  const y = today().slice(0, 4), ini = y + "-01-01", fin = y + "-12-31";
  return S.ausencias.filter((a) => a.uid === uidx && a.tipo === "vacaciones" && a.estado === est).reduce((n, a) => { const d = a.desde < ini ? ini : a.desde, h = a.hasta > fin ? fin : a.hasta; return h < d ? n : n + Math.round((new Date(h + "T12:00") - new Date(d + "T12:00")) / 864e5) + 1; }, 0);
}
// Días pedidos este año (médico, asunto personal…): total y por motivo. Solo cuentan los aprobados
function diasPedidos(uidx) {
  const y = today().slice(0, 4), ini = y + "-01-01", fin = y + "-12-31", por = {}; let tot = 0;
  S.ausencias.filter((a) => a.uid === uidx && (a.tipo === "dia" || a.tipo === "medica") && a.estado !== "rechazada" && a.estado !== "pendiente").forEach((a) => { const d = a.desde < ini ? ini : a.desde, h = (a.hasta || a.desde) > fin ? fin : a.hasta || a.desde; if (h < d) return; const n = Math.round((new Date(h + "T12:00") - new Date(d + "T12:00")) / 864e5) + 1; const k = a.tipo === "medica" ? "Médico" : a.motivo || "Otro"; por[k] = (por[k] || 0) + n; tot += n; });
  return { tot, txt: Object.entries(por).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(" · ") };
}
const saldoVac = (u) => { const tot = diasVacAno(u), us = vacUsadas(u.id, "aprobada"), pe = vacUsadas(u.id, "pendiente"); return { tot, us, pe, quedan: tot - us }; };
// Calendario de ausencias del mes (como el de ClickNoise): una fila por persona, una columna por día
function calAusHTML() {
  // 5 semanas a partir del lunes de esta semana (las flechas avanzan 4 semanas)
  const lun = new Date(today() + "T12:00"); lun.setDate(lun.getDate() - ((lun.getDay() + 6) % 7) + CALM * 28);
  const dias = Array.from({ length: 35 }, (_, i) => { const x = new Date(lun); x.setDate(lun.getDate() + i); return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`; });
  const MES = `${fechaCorta(dias[0])} – ${fechaCorta(dias[34])}`;
  return `<div class="card mt"><div class="card-h"><h2>Calendario del equipo</h2><div class="row"><button class="btn sm outline" data-cm="-1" aria-label="Mes anterior">${I("back")}</button><b style="min-width:150px;text-align:center;">${MES}</b><button class="btn sm outline" data-cm="1" aria-label="Mes siguiente">${I("next")}</button>${CALM ? `<button class="link" data-cm="0">Hoy</button>` : ""}</div></div>
    <div class="aus-cal-w"><table class="aus-cal"><thead><tr><th></th>${dias.map((d) => { const w = new Date(d + "T12:00").getDay(); return `<th class="${w === 0 || w === 6 ? "fin" : ""} ${d === today() ? "hoy" : ""}"><small>${+d.slice(8) === 1 ? ["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"][+d.slice(5, 7) - 1] : "DLMXJVS"[w]}</small>${+d.slice(8)}</th>`; }).join("")}</tr></thead>
    <tbody>${equipo().map((u) => `<tr><th>${esc(u.nombre)}</th>${dias.map((d) => { const w = new Date(d + "T12:00").getDay(); const x = S.ausencias.find((a) => a.uid === u.id && cubreAus(a, d)); return `<td class="${w === 0 || w === 6 ? "fin" : ""} ${d === today() ? "hoy" : ""}">${x ? `<button class="aus-c ${x.estado === "pendiente" ? "pend" : ""}" style="--c:${COL_AUS[x.tipo] || COL_AUS.medica}" data-aus="${x.id}" title="${esc(u.nombre)}: ${esc(tipoAus(x))}${x.nota ? " · " + esc(x.nota) : ""}${x.estado === "pendiente" ? " (pendiente)" : ""}"></button>` : ""}</td>`; }).join("")}</tr>`).join("")}</tbody></table></div>
    <div class="aus-ley"><span><i style="background:${COL_AUS.vacaciones}"></i>Vacaciones</span><span><i style="background:${COL_AUS.dia}"></i>Día pedido (médico, asunto personal…)</span><span><i class="pend"></i>Pendiente de aprobar</span><span class="muted">· Pasa el ratón por encima para ver el motivo, o pulsa para abrirlo</span></div>
    <div class="vac-saldos"><div class="vs-t">${today().slice(0, 4)} · vacaciones que le quedan y días pedidos de cada uno</div>${equipo().map((u) => { const s = saldoVac(u); return `<div class="vs ${s.quedan < 0 ? "mal" : ""}"><b>${esc(u.nombre)}</b><span class="vs-n num">${s.quedan}</span><small>le quedan de ${s.tot} · ${s.us} usados${s.pe ? ` · <em>${s.pe} pendientes</em>` : ""}</small>${(() => { const p = diasPedidos(u.id); return `<div class="vs-p">${p.tot ? `<b>${p.tot} ${p.tot === 1 ? "día pedido" : "días pedidos"}</b><span>${esc(p.txt)}</span>` : `<span>Ningún día pedido</span>`}</div>`; })()}</div>`; }).join("")}</div></div>`;
}
function ausModal(a) {
  modal(`<h2>${esc(userName(a.uid))}</h2><p class="muted" style="margin-top:-8px"><b style="color:${COL_AUS[a.tipo] || COL_AUS.medica}">${esc(tipoAus(a))}</b> · ${fechaLarga(a.desde)}${a.hasta !== a.desde ? " al " + fechaLarga(a.hasta) : ""}</p>
    ${a.nota ? `<p>${esc(a.nota)}</p>` : ""}${a.foto ? `<img ${fsrc(a.foto)} alt="Justificante" style="width:100%;border-radius:14px;margin:6px 0">` : a.tipo === "dia" ? `<p class="small muted">Sin justificante (es opcional; lo puede añadir desde su móvil).</p>` : ""}
    <div class="row mt" style="justify-content:flex-end">${a.estado === "pendiente" ? `<button class="btn outline" id="au-re">Rechazar</button><button class="btn olive" id="au-ap">${I("check")} Aprobar</button>` : `<span class="badge ${a.estado === "rechazada" ? "bad" : "ok"}" style="margin-right:auto">${a.estado === "rechazada" ? "Rechazada" : a.estado === "recibido" ? "Recibido" : "Aprobada"}</span><button class="btn outline" data-close>Cerrar</button>`}</div>`, (m) => {
    const ap = $("#au-ap", m), re = $("#au-re", m);
    if (ap) ap.onclick = () => { a.estado = "aprobada"; save(); closeModal(); toast("Aprobado. Sale en el calendario"); render(); };
    if (re) re.onclick = () => { a.estado = "rechazada"; save(); closeModal(); render(); };
  });
}

/* ---------- Acceso ---------- */
let PIN = "";
function vLoginNube() {
  root.innerHTML = `<div class="login"><div class="ph"></div><div class="box">
    <div class="login-logo">${logoHTML("light")}</div>
    <div class="eyebrow" style="color:rgba(255,255,255,.6)">Panel del restaurante</div>
    <h1 style="font-size:40px;margin:8px 0 6px">Hola</h1>
    <p style="color:rgba(255,255,255,.65);margin:0 0 22px">Escribe la contraseña del dueño. Este ordenador la recordará.</p>
    <input class="input" id="pw" type="password" autocomplete="current-password" aria-label="Contraseña del dueño" style="background:rgba(255,255,255,.08);border-color:rgba(255,255,255,.2);color:#fff;font-size:18px;min-height:52px">
    <button class="btn" id="go" style="margin-top:14px;min-height:50px;background:#fff;color:var(--ink)">Entrar</button></div></div>`;
  const go = async () => { const b = $("#go"); b.disabled = true; b.textContent = "Entrando…"; try { await NUBE.entrar("dueno", $("#pw").value); document.activeElement.blur(); render(); } catch (e) { b.disabled = false; b.textContent = "Entrar"; toast("Contraseña incorrecta"); } };
  $("#go").onclick = go; $("#pw").onkeydown = (e) => { if (e.key === "Enter") go(); }; $("#pw").focus();
}
function vLogin() {
  if (NUBE) return vLoginNube();
  PIN = "";
  root.innerHTML = `<div class="login"><div class="ph"></div><div class="box">
    <div class="login-logo">${logoHTML("light")}</div>
    <div class="eyebrow" style="color:rgba(255,255,255,.6)">Panel del restaurante</div>
    <h1 style="font-size:40px;margin:8px 0 6px">Hola</h1>
    <p style="color:rgba(255,255,255,.65);margin:0 0 22px">Escribe el PIN del dueño con el teclado o pulsando los números.</p>
    <div class="pin-dots" id="dots" aria-live="polite">${[0, 1, 2, 3].map(() => "<i></i>").join("")}</div>
    <div class="keypad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, "", 0, "⌫"].map((k) => k === "" ? "<span></span>" : `<button data-k="${k}" aria-label="${k === "⌫" ? "Borrar" : k}">${k}</button>`).join("")}</div>
    <p class="tiny" style="color:rgba(255,255,255,.45);margin-top:22px">Demo · PIN 0000</p></div></div>`;
  const pintar = () => $$("#dots i").forEach((d, i) => d.classList.toggle("on", PIN.length > i));
  const pulsar = (k) => {
    PIN = k === "⌫" ? PIN.slice(0, -1) : (PIN + k).slice(0, 4); pintar();
    if (PIN.length === 4) { const u = S.usuarios.find((x) => x.rol === "dueno" && x.pin === PIN); if (u) { localStorage.setItem(PKEY, u.id); document.removeEventListener("keydown", teclado); render(); } else { const d = $("#dots"); d.classList.add("shake"); setTimeout(() => { PIN = ""; pintar(); d.classList.remove("shake"); }, 400); toast("PIN incorrecto"); } }
  };
  function teclado(e) { if (!$("#dots")) return document.removeEventListener("keydown", teclado); if (/^[0-9]$/.test(e.key)) pulsar(e.key); else if (e.key === "Backspace") pulsar("⌫"); }
  document.addEventListener("keydown", teclado);
  $$("[data-k]").forEach((b) => (b.onclick = () => pulsar(b.dataset.k)));
}

/* ---------- Estructura ---------- */
const NAV = [["resumen", "home", "Mi negocio"], ["reservas", "cal", "Reservas"], ["personal", "users", "Personal"], ["compras", "receipt", "Gastos y facturas"], ["caja", "cash", "Caja"], ["costes", "chart", "Costes de platos"], ["menu", R.menuDia === false ? "camera" : "coffee", R.menuDia === false ? "Sugerencias" : "Menú del día"], ["compra", "cart", "Lista de la compra"], ["clientes", "bell", "Avisos a clientes"]];
function shell(sec, title, body, actions = "") {
  const cnt = { compra: S.compra.filter((c) => (c.lista || "compra") === "compra" && !c.hecho && semDe(c) <= lunesDe(today())).length, reservas: pendientes().length, personal: solicitudes().length, compras: cuadre(mesActivo()).filter((c) => c.estado === "mal").length };
  root.innerHTML = `<div class="shell"><aside class="side">
    <div class="logo">${logoHTML("light")}</div>
    <button class="side-cerrar" data-act="menu-cerrar" aria-label="Cerrar el menú">${I("next")}<span>Bajar menú</span></button><nav aria-label="Secciones"><button class="nav-rapido" data-act="leer-albaran">${I("camera")}<span><b>Leer albarán</b><small>Foto y se guarda en Albaranes</small></span></button>${NAV.map(([k, ic, t]) => `<a href="#${k}" class="${k === sec ? "on" : ""}">${I(ic)}${t}${cnt[k] ? `<span class="cnt">${cnt[k]}</span>` : ""}</a>`).join("")}
      <div class="sec">Móvil</div>
      <a href="./" target="_blank" rel="noopener">${I("mobile")}Abrir app del móvil</a></nav>
    <div class="foot"><div>Sesión: Dueño</div><button data-act="logout">${I("logout")} ${R.demoAbierto ? "Cambiar de vista" : "Cerrar sesión"}</button></div>
  </aside><div class="side-scrim" data-act="menu-cerrar"></div>
  <nav class="mtab" aria-label="Accesos rápidos">${[["resumen", "home", "Inicio"], ["reservas", "cal", "Reservas"], null, ["personal", "users", "Personal"], ["compras", "receipt", "Gastos"]].map((x) => x ? `<a href="#${x[0]}" class="${x[0] === sec ? "on" : ""}">${I(x[1])}<span>${x[2]}</span>${cnt[x[0]] ? `<i>${cnt[x[0]]}</i>` : ""}</a>` : `<button class="mtab-menu" data-act="menu-abrir" aria-label="Abrir el menú de secciones" aria-expanded="false">${I("menu2")}<span>Menú</span></button>`).join("")}</nav><main class="main">
    <div class="mbar">${R.demoAbierto ? `<a class="mbar-volver" href="./#/vista" aria-label="Volver a elegir">${I("back")}</a>` : ""}<span class="mbar-logo">${logoHTML("dark")}</span></div>
    <div class="demo"><span>${NUBE ? "BETA · conectada en tiempo real con los móviles del equipo" : "Demostración · datos de ejemplo, los mismos que la app del móvil en este navegador"}</span>${R.demoAbierto ? "" : `<span class="row" style="gap:8px">${NUBE ? `<button data-act="cero">Empezar de cero</button>` : ""}<button data-act="reset">${NUBE ? "Cargar datos de ejemplo" : "Reiniciar datos"}</button></span>`}</div>
    ${NUBE && !S.usuarios.length && !R.demoAbierto ? `<div class="note warn" style="margin:16px 34px 0">${I("info")}<div><b>La base de datos está vacía.</b> Arriba a la derecha: «Empezar de cero» para meter tus datos reales, o «Cargar datos de ejemplo» para enseñarla con datos de prueba.</div></div>` : ""}
    <header class="topbar"><h1>${title}</h1><span class="date">${fechaLarga(today())}</span>${actions}</header>
    <div class="content">${body}</div></main></div>`;
  if (R.animado && !matchMedia("(prefers-reduced-motion: reduce)").matches) { const c = $(".content"); if (c && c.dataset.sec !== sec) { c.classList.add("entra"); } if (c) c.dataset.sec = sec; if (shell.ult !== sec) { $$(".content > *").forEach((el, i) => el.style.setProperty("--i", Math.min(i, 8))); } else c && c.classList.remove("entra"); shell.ult = sec; }
}

/* ---------- Resumen ---------- */
let KP = "semana";
function vResumen() {
  setTimeout(compraBind, 0);
  const rs = S.reservas.filter((r) => r.fecha === today() && !["rechazada", "anulada"].includes(r.estado)).sort((a, b) => a.hora.localeCompare(b.hora));
  const pax = rs.reduce((a, r) => a + r.pax, 0);
  const dentro = equipo().filter((u) => estado(u.id) !== "fuera");
  const mes = mesActivo(); const cs = cuadre(mes); const gasto = cs.reduce((a, c) => a + c.sum, 0);
  const semana = Array.from({ length: 7 }, (_, i) => addDays(today(), i));
  const paxDia = semana.map((d) => S.reservas.filter((r) => r.fecha === d && !["rechazada", "anulada"].includes(r.estado)).reduce((a, r) => a + r.pax, 0));
  const maxP = Math.max(8, ...paxDia);
  const recs = S.recetas.map((r) => ({ r, c: costeReceta(r) })).sort((a, b) => b.c.fc - a.c.fc);
  const avisos = S.avisos.slice(0, 6);
  const cpC = compraDatosHoy("compra"), cpP = compraDatosHoy("pedidos");
  shell("resumen", "Mi negocio", `
  ${cpC.n + cpP.n ? `<a class="cp-recordar" href="#compra">${I("cart")}<span class="grow"><b>Tienes cosas en la lista de la compra.</b> ${[cpC.n ? `${cpC.n} por comprar` : "", cpP.n ? `${cpP.n} por pedir` : ""].filter(Boolean).join(" · ")}${cpC.atras + cpP.atras ? ` · <span class="cp-viejo">${cpC.atras + cpP.atras} de semanas anteriores</span>` : ""}</span><span class="link">Ver la lista →</span></a>` : ""}
  <div class="g g4">
    <a class="card kpi teal" href="#reservas" style="text-decoration:none"><span class="ic">${I("cal")}</span><small>Reservas hoy</small><b class="num">${rs.length}</b><div class="sub">${pax} comensales${pendientes().length ? ` · ${pendientes().length} por confirmar` : ""}</div></a>
    <a class="card kpi" href="#personal" style="text-decoration:none;color:inherit"><span class="ic">${I("clock")}</span><small>Trabajando ahora</small><b class="num">${dentro.length}<span style="font-size:22px;color:var(--muted)"> / ${equipo().length}</span></b><div class="sub">${dentro.map((u) => esc(u.nombre)).join(", ") || "Nadie ha fichado aún"}</div></a>
    <div class="card kpi"><span class="ic">${I("receipt")}</span><small>Albaranes ${KP === "dia" ? "de hoy" : KP === "semana" ? "esta semana" : "este mes"}</small><b class="num" style="font-size:34px">${eur(sumEn(rango(today(), KP)))}</b>
      <div class="seg mini" style="margin-top:10px">${[["dia", "Día"], ["semana", "Semana"], ["mes", "Mes"]].map(([k, n]) => `<button class="${KP === k ? "on" : ""}" data-kp="${k}">${n}</button>`).join("")}</div>
      <div class="sub">${(() => { const n = cs.filter((c) => c.estado === "mal").length; return n ? `<a href="#compras?t=facturas" style="color:var(--red);font-weight:600">${n} ${n === 1 ? "factura no cuadra" : "facturas no cuadran"}</a>` : "Facturas al día"; })()} · <a href="#compras" style="font-weight:600">Ver gastos</a></div></div>
    <a class="card kpi" href="#personal?t=ausencias" style="text-decoration:none;color:inherit"><span class="ic">${I("bell")}</span><small>Solicitudes del equipo</small><b class="num">${solicitudes().length}</b><div class="sub">${solicitudes().length ? "Vacaciones o justificantes" : "Todo al día"}</div></a>
  </div>
  <div class="g g21 mt">
    <div class="card pad0"><div class="card-h" style="padding:18px 20px 0"><h2>Reservas de hoy</h2><a class="link" href="#reservas">Ver la semana →</a></div>
      ${rs.length ? `<table class="tbl"><thead><tr><th>Hora</th><th>Nombre</th><th class="r">Pax</th><th>Zona</th><th>Nota</th><th>Estado</th></tr></thead><tbody>${rs.map((r) => `<tr class="click" data-res="${r.id}"><td class="num"><b>${r.hora}</b></td><td>${esc(r.nombre)}</td><td class="r num">${r.pax}</td><td>${r.zona === "terraza" ? "Terraza" : "Salón"}</td><td class="muted small">${esc(r.nota) || "—"}</td><td>${r.estado === "pendiente" ? '<span class="badge warn">Por confirmar</span>' : '<span class="badge ok">Confirmada</span>'}</td></tr>`).join("")}</tbody></table>` : `<div class="empty">No hay reservas hoy.</div>`}
    </div>
<div style="display:flex;flex-direction:column;gap:20px;min-width:0">    <div class="card"><div class="card-h"><h2>Avisos</h2>${S.avisos.some((a) => !a.leido) ? `<button class="link" data-act="leidos">Marcar leídos</button>` : ""}</div>
      ${avisos.length ? `<div class="list">${avisos.map((a) => `<a class="it" href="${(a.ir || "").replace("#/e/reservas", "#reservas").replace("#/d/personal?t=ausencias", "#personal?t=ausencias").replace("#/d/costes", "#costes").replace("#/d/compras", "#compras").replace("#/d/compras", "#compras") || "#resumen"}" style="text-decoration:none;color:inherit"><span style="color:${a.leido ? "#B9B0A0" : "var(--teal)"};width:20px">${I("bell")}</span><div style="flex:1"><div style="font-weight:${a.leido ? 500 : 650}">${esc(a.texto)}</div><div class="tiny muted">${hace(a.ts)}</div></div></a>`).join("")}</div>` : `<div class="empty small">Aquí aparecen las reservas desde la app, las solicitudes de vacaciones, los justificantes y los albaranes que sube el equipo.</div>`}
    </div>
    ${compraHTML(true)}</div>
  </div>
  <div class="g g3 mt">
    <div class="card"><div class="card-h"><h2>Comensales · 7 días</h2></div>
      <div class="vbars">${semana.map((d, i) => `<div class="vb ${i === 0 ? "today" : ""}"><b class="num">${paxDia[i] || ""}</b><i style="height:${Math.max(3, (paxDia[i] / maxP) * 120)}px"></i><span>${i === 0 ? "Hoy" : DIAS[new Date(d + "T12:00").getDay()]}</span></div>`).join("")}</div></div>
    <div class="card"><div class="card-h"><h2>Personal ahora</h2><a class="link" href="#personal">Fichajes →</a></div>
      <div class="list">${equipo().map((u) => { const st = estado(u.id); const l = fichDia(u.id, today()); return `<div class="it"><div class="ava">${ini(u.nombre)}</div><div style="flex:1"><b>${esc(u.nombre)}</b><div class="tiny muted">${esc(u.puesto)} · ${esc((S.horario[u.id] || [])[wd(today())] || "")}</div></div><div style="text-align:right"><span class="badge ${st === "dentro" ? "ok" : st === "pausa" ? "warn" : "grey"}">${st === "dentro" ? "Trabajando" : st === "pausa" ? "En pausa" : "Descansando"}</span><div class="tiny muted num" style="margin-top:3px">${l.length ? horas(trabajado(l)) : ""}</div></div></div>`; }).join("")}</div></div>
    <div class="card"><div class="card-h"><h2>Platos que menos dejan</h2><a class="link" href="#costes">Costes →</a></div>
      <div class="list">${recs.slice(0, 5).map(({ r, c }) => `<a class="it" href="#costes?r=${r.id}" style="text-decoration:none;color:inherit"><div style="flex:1"><b>${esc(r.plato)}</b><div class="tiny muted">Coste ${eur(c.coste)} · Carta ${eur(r.precio)}</div></div>${fcBadge(c.fc)}</a>`).join("")}</div></div>
  </div>
  ${marketing()}`, `<button class="btn" data-act="nueva-res">${I("plus")} Nueva reserva</button>`);
  $$("[data-res]").forEach((tr) => (tr.onclick = () => resModal(S.reservas.find((r) => r.id === tr.dataset.res))));
  $$("[data-kp]").forEach((b) => (b.onclick = () => { KP = b.dataset.kp; render(); }));
}


/* ---------- Marketing (ClickNoise) ---------- */
// Datos de ejemplo: seguidores y publicaciones son los reales de Instagram (30/11/2026); el resto se llenará con ClickNoise (Metricool)
const MKT = R.marketing;
const varPct = (a, b) => { const v = (a - b) / b * 100; return `<span style="color:${v >= 0 ? "var(--olive)" : "var(--red)"};font-weight:600">${v >= 0 ? "▲" : "▼"} ${Math.abs(v).toFixed(0)} %</span>`; };
const miles = (n) => n.toLocaleString("es-ES");
function marketing() {
  const m = MKT, mx = Math.max(...m.alcance);
  const mesesN = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setMonth(d.getMonth() - 6 + i); return MESES[d.getMonth()].slice(0, 3); });
  return `<div class="between mt-l" style="margin-bottom:14px"><div class="row"><h2 style="font-size:30px">Marketing</h2><span class="badge grey">Con ${esc(R.agencia)}</span></div><span class="tiny muted">Datos de ejemplo hasta conectar las estadísticas de ${esc(R.agencia)}</span></div>
  <div class="g g4">
    <div class="card kpi"><span class="ic">${I("insta")}</span><small>Seguidores en Instagram</small><b class="num">${miles(m.seguidores)}</b><div class="sub">${miles(m.publicaciones)} publicaciones</div></div>
    <div class="card kpi"><span class="ic">${I("chart")}</span><small>Alcance este mes</small><b class="num">${miles(m.alcanceMes)}</b><div class="sub">personas que han visto tus publicaciones</div></div>
    <div class="card kpi"><span class="ic">${I("star")}</span><small>Interacciones</small><b class="num">${miles(m.interacciones)}</b><div class="sub">me gusta, comentarios y guardados</div></div>
    <div class="card kpi teal"><span class="ic">${I("cal")}</span><small>Clics en «Reservar»</small><b class="num">${miles(m.clicsReservar)}</b><div class="sub">desde redes y web</div></div>
  </div>
  <div class="g g3 mt">
    <div class="card"><div class="card-h"><h2>Alcance · 7 meses</h2></div><div class="vbars">${m.alcance.map((v, i) => `<div class="vb ${i === 6 ? "today" : ""}"><b class="num" style="font-size:11px">${(v / 1000).toFixed(1).replace(".", ",")}k</b><i style="height:${(v / mx) * 120}px"></i><span>${mesesN[i]}</span></div>`).join("")}</div></div>
    <div class="card"><div class="card-h"><h2>Lo que mejor funciona</h2></div><div class="list">${m.top.map(([img, t, al, int]) => `<div class="it"><img src="${img}" alt="" style="width:48px;height:48px;border-radius:10px;object-fit:cover"><div style="flex:1"><b>${t}</b><div class="tiny muted">${miles(al)} de alcance · ${int} interacciones</div></div></div>`).join("")}</div></div>
    <div class="card"><div class="card-h"><h2>Próximamente</h2></div><div class="list">${m.proximas.map(([d, t]) => `<div class="it"><span class="badge">${d}</span><div style="flex:1">${t}</div></div>`).join("")}</div>
      <div class="note mt">${I("cal")}<div><b>Próxima cita con ${esc(R.agencia)}</b><br>${m.cita} · <span class="muted">fecha por confirmar</span></div></div>
      <div class="between mt small"><span class="muted">Visitas a la web este mes</span><b class="num">${miles(m.visitasWeb)}</b></div></div>
  </div>`;
}

/* ---------- Reservas ---------- */
const turnoDe = (h) => (h < "17:00" ? "comida" : "cena");
function lleno(f, z, t) { const c = S.completo[f] || {}; return !!(c[z] || c[z + "-" + t]); }
let SEM = lunesDe(today()), AG = today(), RV = "agenda", FLIP = "";
const SLOTS = (a, b) => { const o = []; let [h, m] = a.split(":").map(Number); const [h2, m2] = b.split(":").map(Number); while (h * 60 + m <= h2 * 60 + m2) { o.push(`${pad(h)}:${pad(m)}`); m += 15; if (m >= 60) { m -= 60; h++; } } return o; };
function pagina(d, turno) {
  const rs = S.reservas.filter((r) => r.fecha === d && !["rechazada", "anulada"].includes(r.estado) && (turno === "comida" ? r.hora < "17:00" : r.hora >= "17:00")).sort((a, b) => a.hora.localeCompare(b.hora) || a.creado - b.creado);
  const slots = SLOTS(...R.turnos[turno]);
  const slotDe = (h) => { let s = slots[0]; slots.forEach((x) => { if (x <= h) s = x; }); return s; };
  const lineas = []; slots.forEach((s) => { const aqui = rs.filter((r) => slotDe(r.hora) === s); if (!aqui.length) lineas.push({ s, r: null }); aqui.forEach((r, i) => lineas.push({ s: i ? "" : s, r, libre: s })); });
  const pax = (z) => rs.filter((r) => r.zona === z).reduce((a, r) => a + r.pax, 0);
  const c = S.completo[d] || {}; const dd = new Date(d + "T12:00");
  return `<div class="page ${turno === "comida" ? "left" : "right"}">
    <div class="ph-head"><div class="big-day">${dd.getDate()}</div><div><div class="wd">${DIAS_L[dd.getDay()]}</div><div class="my">${MESES[dd.getMonth()]} ${dd.getFullYear()}</div></div>
      <div class="turno-tag">${turno === "comida" ? "Mediodía" : "Noche"}</div></div>
    <div class="ph-sum">${rs.length} reservas · ${pax("salon") + pax("terraza")} personas <span>· Salón ${pax("salon")} · Terraza ${pax("terraza")}</span></div>
    <div class="ln-head" aria-hidden="true"><span>Hora</span><span class="pxh">${I("user")}</span><span>Nombre · zona</span></div>
    <div class="lines">${lineas.map((l) => l.r ? `<button class="ln ${l.r.estado === "pendiente" ? "pend" : ""}" data-res="${l.r.id}"><span class="t">${l.s}</span><span class="px">${l.r.pax}</span><span class="w">${esc(l.r.nombre)} <span class="zn ${l.r.zona}">${l.r.zona === "terraza" ? "TERRAZA" : "SALÓN"}</span>${l.r.hora !== l.libre ? ` <small>(${l.r.hora})</small>` : ""}${l.r.nota ? ` <small>— ${esc(l.r.nota)}</small>` : ""}${l.r.estado === "pendiente" ? ' <em>¿confirmar?</em>' : ""}</span><span class="by">${esc((l.r.por || "").replace("App de clientes", "App").replace("Dueño (panel)", "Dueño"))}</span></button>` : `<button class="ln empty-ln" data-new="${d}|${l.s}"><span class="t">${l.s}</span><span class="px"></span><span class="w"></span></button>`).join("")}</div>
    ${(() => { const s = lleno(d, "salon", turno), t = lleno(d, "terraza", turno); return s || t ? `<div class="stamp">${s && t ? "Todo completo" : s ? "Salón completo" : "Terraza completa"}</div>` : ""; })()}
    <div class="page-num">${(() => { const n = Math.round((dd - new Date(dd.getFullYear(), 0, 1)) / 864e5) + 1; return turno === "comida" ? n * 2 - 1 : n * 2; })()}</div></div>`;
}
function vReservas() {
  const pen = pendientes();
  const penHtml = pen.length ? `<div class="card" style="border-color:var(--sand);margin-bottom:18px"><div class="card-h"><h2>Por confirmar desde la app</h2><span class="badge warn">${pen.length}</span></div>
    <table class="tbl"><thead><tr><th>Día</th><th>Hora</th><th>Nombre</th><th class="r">Pax</th><th>Zona</th><th>Teléfono</th><th>Nota</th><th></th></tr></thead><tbody>${pen.map((r) => `<tr><td>${fechaCorta(r.fecha)}</td><td class="num"><b>${r.hora}</b></td><td>${esc(r.nombre)}${r.cambioDe ? ' <span class="badge warn">Cambio</span>' : ""}</td><td class="r">${r.pax}</td><td>${r.zona === "terraza" ? "Terraza" : "Salón"}</td><td class="num">${esc(r.tel)}</td><td class="small muted">${esc(r.nota) || "—"}</td><td class="r"><button class="btn sm olive" data-conf="${r.id}">${I("check")} Confirmar</button> <button class="btn sm outline" data-rech="${r.id}">${r.cambioDe ? "No se puede el cambio" : "No hay sitio"}</button></td></tr>`).join("")}</tbody></table>
    <p class="tiny muted" style="margin:10px 0 0">Al confirmar o rechazar se abre WhatsApp Web con el mensaje para el cliente ya escrito.</p></div>` : "";
  const segV = `<div class="seg">${[["agenda", "Agenda del día"], ["semana", "Semana"]].map(([k, n]) => `<button class="${RV === k ? "on" : ""}" data-rv="${k}">${n}</button>`).join("")}</div>`;
  let body;
  if (RV === "agenda") {
    const tira = Array.from({ length: 14 }, (_, i) => addDays(today(), i - 1));
    body = `<div class="between ag-ctl" style="margin-bottom:16px;flex-wrap:wrap">${segV}
      <div class="row"><button class="btn sm outline" data-ag="-1" aria-label="Día anterior">${I("back")}</button><input type="date" class="input" id="agd" value="${AG}" style="width:170px;min-height:34px"><button class="btn sm outline" data-ag="1" aria-label="Día siguiente">${I("next")}</button>${AG !== today() ? '<button class="link" data-ag="0">Hoy</button>' : ""}</div></div>
      <div class="full-bar"><span class="small muted">Completo:</span>${[["salon-comida", "Salón mediodía"], ["salon-cena", "Salón noche"], ["terraza-comida", "Terraza mediodía"], ["terraza-cena", "Terraza noche"]].map(([k, t]) => { const [z, tu] = k.split("-"); const on = lleno(AG, z, tu); return `<button class="fchip ${on ? "on" : ""}" data-fk="${k}" aria-pressed="${on}">${on ? I("check").replace("<svg", '<svg width="14" height="14"') + " " : ""}${t}</button>`; }).join("")}</div>
      <div class="agenda ${FLIP}">${pagina(AG, "comida")}<div class="rings" aria-hidden="true">${Array.from({ length: 14 }, () => "<i></i>").join("")}</div>${pagina(AG, "cena")}</div>
      ${(() => { const rs = S.reservas.filter((r) => r.fecha === AG && !["rechazada", "anulada"].includes(r.estado)); const p = (z, t) => rs.filter((r) => (!z || r.zona === z) && (!t || (t === "c" ? r.hora < "17:00" : r.hora >= "17:00"))).reduce((a, r) => a + r.pax, 0); const m = (z, t) => rs.filter((r) => (!z || r.zona === z) && (!t || (t === "c" ? r.hora < "17:00" : r.hora >= "17:00"))).length;
        const ms = (n) => `${n} ${n === 1 ? "mesa" : "mesas"}`;
        const box = (cls, t, z) => `<div class="tb ${cls}"><div class="tb-t">${t}</div><div class="tb-n num">${p(z)}<span> personas en total</span></div>
          <div class="tb-rows"><div><span>Mediodía</span><b class="num">${p(z, "c")} personas</b><em>${ms(m(z, "c"))}</em></div><div><span>Noche</span><b class="num">${p(z, "n")} personas</b><em>${ms(m(z, "n"))}</em></div></div></div>`;
        return `<div class="tot-bar">${box("salon", "Salón", "salon")}${box("terraza", "Terraza", "terraza")}${box("total", "Total del día", "")}</div>`; })()}
      <div class="strip">${tira.map((d) => { const dd = new Date(d + "T12:00"); const n = S.reservas.filter((r) => r.fecha === d && !["rechazada", "anulada"].includes(r.estado)); return `<button class="${d === AG ? "on" : ""}" data-agd="${d}"><small>${d === today() ? "Hoy" : DIAS[dd.getDay()]}</small><b>${dd.getDate()}</b><small>${n.length ? n.reduce((a, r) => a + r.pax, 0) + " pax" : "·"}</small></button>`; }).join("")}</div>
      <p class="tiny muted" style="text-align:center">Pulsa una línea vacía para apuntar una reserva a esa hora, o una reserva para cambiarla.</p>`;
    FLIP = "";
  } else {
    const dias = Array.from({ length: 7 }, (_, i) => addDays(SEM, i));
    const col = (d) => {
      const rs = S.reservas.filter((r) => r.fecha === d && !["rechazada", "anulada"].includes(r.estado)).sort((a, b) => a.hora.localeCompare(b.hora));
      const c = S.completo[d] || {}; const dd = new Date(d + "T12:00");
      const card = (r) => `<button class="res ${r.zona} ${r.estado === "pendiente" ? "pend" : ""}" data-res="${r.id}"><b>${r.hora} · ${esc(r.nombre)}</b>${r.pax}p · ${r.zona === "terraza" ? "Terraza" : "Salón"}${r.estado === "pendiente" ? " · <span style='color:#7A5A23;font-weight:600'>por confirmar</span>" : ""}</button>`;
      const co = rs.filter((r) => r.hora < "17:00"), ce = rs.filter((r) => r.hora >= "17:00");
      return `<div class="dcol ${d === today() ? "today" : ""}"><div class="dh"><div class="between"><span class="eyebrow" style="font-size:13px">${DIAS[dd.getDay()]}</span><span class="tiny muted">${MESES[dd.getMonth()].slice(0, 3)}</span></div><button class="link" data-agd="${d}" style="font-size:20px;font-weight:700;color:var(--ink)">${dd.getDate()}</button><div class="tot">${rs.length} res. · ${rs.reduce((a, r) => a + r.pax, 0)} pax</div>
        <div style="margin-top:6px">${[["salon", "comida", "Salón med."], ["salon", "cena", "Salón noche"], ["terraza", "comida", "Terraza med."], ["terraza", "cena", "Terraza noche"]].filter(([z, t]) => lleno(d, z, t)).map((x) => `<span class="full-tag">${x[2]}</span>`).join("")}</div></div>
        <div class="turno">Comida</div>${co.map(card).join("") || '<div class="tiny muted" style="padding:2px 12px">—</div>'}
        <div class="turno">Cena</div>${ce.map(card).join("") || '<div class="tiny muted" style="padding:2px 12px">—</div>'}
        <div style="margin-top:auto;padding:10px 8px;display:flex;gap:6px;flex-wrap:wrap"><button class="btn sm outline" data-add="${d}" style="flex:1">${I("plus")}</button><button class="btn sm outline" data-full="${d}" title="Marcar completo">Completo</button></div></div>`;
    };
    body = `<div class="between" style="margin-bottom:14px;flex-wrap:wrap">${segV}<div class="row"><button class="btn sm outline" data-sem="-7" aria-label="Semana anterior">${I("back")}</button><b style="font-size:16px">Semana del ${fechaCorta(dias[0])} al ${fechaCorta(dias[6])}</b><button class="btn sm outline" data-sem="7" aria-label="Semana siguiente">${I("next")}</button>${SEM !== lunesDe(today()) ? `<button class="link" data-sem="0">Hoy</button>` : ""}</div>
      <div class="row small"><span><span class="dot" style="background:var(--teal)"></span>Salón</span><span><span class="dot" style="background:var(--sand)"></span>Terraza</span><span><span class="dot" style="border:1.5px dashed var(--sand)"></span>Por confirmar</span></div></div>
      <div class="week">${dias.map(col).join("")}</div>`;
  }
  shell("reservas", "Reservas", penHtml + waClientesHTML() + body, `<button class="btn" data-act="nueva-res">${I("plus")} Nueva reserva</button>`);
  $$("[data-rv]").forEach((b) => (b.onclick = () => { RV = b.dataset.rv; render(); }));
  $$("[data-warec]").forEach((b) => b.addEventListener("click", () => { const r = S.reservas.find((x) => x.id === b.dataset.warec); r.recordado = Date.now(); save(); setTimeout(render, 300); }));

  $$("[data-ag]").forEach((b) => (b.onclick = () => { const n = +b.dataset.ag; FLIP = n > 0 ? "flip-next" : n < 0 ? "flip-prev" : ""; AG = n ? addDays(AG, n) : today(); render(); }));
  const agd = $("#agd"); if (agd) agd.onchange = () => { if (agd.value) { AG = agd.value; render(); } };
  $$("[data-agd]").forEach((b) => (b.onclick = () => { FLIP = b.dataset.agd > AG ? "flip-next" : "flip-prev"; AG = b.dataset.agd; RV = "agenda"; render(); }));
  $$("[data-new]").forEach((b) => (b.onclick = () => { const [d, h] = b.dataset.new.split("|"); resModal(null, d, h); }));
  $$("[data-sem]").forEach((b) => (b.onclick = () => { SEM = +b.dataset.sem ? addDays(SEM, +b.dataset.sem) : lunesDe(today()); render(); }));
  $$("[data-res]").forEach((b) => (b.onclick = () => resModal(S.reservas.find((r) => r.id === b.dataset.res))));
  $$("[data-add]").forEach((b) => (b.onclick = () => resModal(null, b.dataset.add)));
  $$("[data-conf]").forEach((b) => (b.onclick = () => confirmar(S.reservas.find((r) => r.id === b.dataset.conf), true)));
  $$("[data-rech]").forEach((b) => (b.onclick = () => confirmar(S.reservas.find((r) => r.id === b.dataset.rech), false)));
  $$("[data-fk]").forEach((b) => (b.onclick = () => { const [z, t] = b.dataset.fk.split("-"); const c = { ...(S.completo[AG] || {}) }; const era = lleno(AG, z, t); if (c[z]) { c[z + "-comida"] = c[z + "-cena"] = true; delete c[z]; } c[b.dataset.fk] = !era; S.completo[AG] = c; save(); toast(`${z === "salon" ? "Salón" : "Terraza"} ${t === "comida" ? "mediodía" : "noche"}: ${era ? "vuelve a estar libre" : "completo"}`); render(); }));
  $$("[data-full]").forEach((b) => (b.onclick = () => { const d = b.dataset.full; const c = S.completo[d] || {}; const opt = (k, t) => `<label class="row" style="padding:10px 0;border-bottom:1px solid var(--line-2);cursor:pointer"><input type="checkbox" data-ck="${k}" ${c[k] || c[k.split("-")[0]] ? "checked" : ""} style="width:18px;height:18px;accent-color:var(--red)"> ${t}</label>`;
    modal(`<h2>Completos · ${fechaLarga(d)}</h2><p class="muted">Lo que marques deja de ofrecerse en la app de clientes, y si alguien intenta apuntar ahí le saldrá un aviso.</p>${opt("salon-comida", "Salón · mediodía")}${opt("salon-cena", "Salón · noche")}${opt("terraza-comida", "Terraza · mediodía")}${opt("terraza-cena", "Terraza · noche")}<div class="row mt" style="justify-content:flex-end"><button class="btn outline" data-close>Cancelar</button><button class="btn" id="fok">Guardar</button></div>`, (m) => { $("#fok", m).onclick = () => { const o = {}; $$("[data-ck]", m).forEach((i) => (o[i.dataset.ck] = i.checked)); S.completo[d] = o; save(); closeModal(); render(); }; }); }));
}
// WhatsApp a clientes: recordar la reserva el día antes y pedir reseña después de venir
const telOk = (r) => (r.tel || "").replace(/\D/g, "").length >= 9;
const waUrl = (r, txt) => { const n = (r.tel || "").replace(/\D/g, ""); return `https://wa.me/${n.length === 9 ? "34" + n : n}?text=${encodeURIComponent(txt)}`; };
const txtRecordatorio = (r) => `Hola ${r.nombre}, te recordamos tu reserva en ${R.nombre} mañana, ${fechaLarga(r.fecha).toLowerCase()}, a las ${r.hora} para ${r.pax} ${r.pax === 1 ? "persona" : "personas"}. Si no puedes venir, avísanos por aquí. ¡Te esperamos!`;
const txtResena = (r) => `Hola ${r.nombre}, gracias por venir a ${R.nombre}. Si te gustó, nos ayudaría muchísimo que nos dejaras una reseña en Google${(S.ajustes || {}).resenas ? ": " + S.ajustes.resenas : "."} ¡Gracias y hasta pronto!`;
function waClientesHTML() {
  const vivas = (r) => !["rechazada", "anulada"].includes(r.estado) && telOk(r);
  const man = S.reservas.filter((r) => r.fecha === addDays(today(), 1) && vivas(r)).sort((x, y) => x.hora.localeCompare(y.hora));
  const ahoraHM = new Date().toTimeString().slice(0, 5);
  const res = S.reservas.filter((r) => vivas(r) && r.estado !== "pendiente" && (r.fecha === addDays(today(), -1) || (r.fecha === today() && r.hora < ahoraHM))).sort((x, y) => (y.fecha + y.hora).localeCompare(x.fecha + x.hora));
  const fila = (r, tipo) => { const hecho = tipo === "rec" ? r.recordado : r.resena; return `<div class="it between" style="${hecho ? "opacity:.55" : ""}"><span><b>${esc(r.nombre)}</b> · ${r.pax}p · ${tipo === "rec" ? r.hora : (r.fecha === today() ? "hoy" : "ayer") + " " + r.hora}</span><a class="btn sm ${hecho ? "outline" : "olive"}" href="${waUrl(r, tipo === "rec" ? txtRecordatorio(r) : txtResena(r))}" target="_blank" rel="noopener" data-wa${tipo}="${r.id}">${hecho ? "Enviado ✓" : tipo === "rec" ? "Recordar" : "Pedir reseña"}</a></div>`; };
  if (!man.length) return "";
  return `<div class="card" style="margin-bottom:18px"><div class="card-h"><h2>Recordar las reservas de mañana</h2><span class="tiny muted">Se abre WhatsApp con el mensaje ya escrito; solo tienes que darle a enviar</span></div>
    <div><div class="eyebrow">${man.filter((r) => !r.recordado).length} sin recordar</div><div class="list" style="margin-top:6px">${man.map((r) => fila(r, "rec")).join("") || '<div class="it muted">Mañana no hay reservas con teléfono.</div>'}</div></div>
</div></div>`;
}
function waCliente(r, txt) { const n = (r.tel || "").replace(/\D/g, ""); if (n.length >= 9) window.open(`https://wa.me/${n.length === 9 ? "34" + n : n}?text=${encodeURIComponent(txt)}`, "_blank"); }
// Si se rechaza un cambio pedido por el cliente, vuelve a valer su reserva de antes
function restaurarCambio(r) {
  const o = r.cambioDe && S.reservas.find((x) => x.id === r.cambioDe && x.estado === "anulada" && x.cambiadaPor === r.id);
  if (!o) return null; o.estado = o.estadoAntes || "confirmada"; delete o.anuladaEn; delete o.cambiadaPor; return o;
}
const textoRechazo = (r, o) => o ? `Hola ${r.nombre}, lo sentimos: no podemos hacer el cambio a ${r.pax} ${r.pax === 1 ? "persona" : "personas"} en ${r.zona === "terraza" ? "terraza" : "salón"}. Mantienes tu reserva del ${fechaLarga(o.fecha)} a las ${o.hora}, ${o.pax} ${o.pax === 1 ? "persona" : "personas"} (${o.zona === "terraza" ? "terraza" : "salón"}). Si quieres, llámanos y lo intentamos.` : `Hola ${r.nombre}, lo sentimos: el ${fechaLarga(r.fecha)} a las ${r.hora} no tenemos mesa disponible. Si quieres, dinos otra hora u otro día y te buscamos sitio.`;
function confirmar(r, si) {
  r.estado = si ? "confirmada" : "rechazada"; r.confirmadaPor = "Dueño"; const o = si ? null : restaurarCambio(r); save();
  waCliente(r, si ? `Hola ${r.nombre}, te confirmamos tu reserva en ${R.nombre} para el ${fechaLarga(r.fecha)} a las ${r.hora}, ${r.pax} ${r.pax === 1 ? "persona" : "personas"} (${r.zona === "terraza" ? "terraza" : "salón"}). ¡Te esperamos! Si no puedes venir, avísanos por aquí.` : textoRechazo(r, o));
  toast(si ? "Reserva confirmada" : o ? "Cambio rechazado · sigue valiendo la reserva de antes" : "Reserva marcada como no disponible"); closeModal(); render();
}
function resModal(r, fecha, horaIni) {
  const nueva = !r; r = r || { fecha: fecha && fecha >= today() ? fecha : today(), hora: horaIni || "", pax: 2, nombre: "", tel: "", zona: "salon", nota: "" };
  const horasT = (t) => { const l = SLOTS(...R.turnos[t]); if (r.hora && turnoDe(r.hora) === t && !l.includes(r.hora)) l.push(r.hora); return l.sort(); };
  const optH = ["comida", "cena"].map((t) => `<optgroup label="${t === "comida" ? "Mediodía" : "Noche"}">${horasT(t).map((h) => `<option ${h === r.hora ? "selected" : ""}>${h}</option>`).join("")}</optgroup>`).join("");
  modal(`<h2>${nueva ? "Nueva reserva" : esc(r.nombre)}</h2>
    ${!nueva && r.estado === "pendiente" ? `<div class="note warn" style="margin-bottom:12px">${I("bell")}<div><b>Pendiente de confirmar.</b> Llegó desde la app de clientes.</div></div>` : ""}
    <div class="g g2"><label class="field"><span>Nombre</span><input class="input" id="m-n" value="${esc(r.nombre)}"></label><label class="field"><span>Teléfono</span><input class="input" id="m-t" value="${esc(r.tel)}"></label>
    <label class="field"><span>Día</span><input class="input" type="date" id="m-f" value="${r.fecha}" min="${nueva || r.fecha >= today() ? today() : r.fecha}"></label><label class="field"><span>Hora</span><select class="input" id="m-h">${r.hora ? "" : '<option value="">Elige la hora</option>'}${optH}</select></label>
    <label class="field"><span>Personas</span><input class="input" type="number" min="1" id="m-p" value="${r.pax}"></label><label class="field"><span>Zona</span><select class="input" id="m-z"><option value="salon" ${r.zona === "salon" ? "selected" : ""}>Salón</option><option value="terraza" ${r.zona === "terraza" ? "selected" : ""}>Terraza</option></select></label></div>
    <label class="field mt"><span>Nota</span><input class="input" id="m-o" value="${esc(r.nota)}"></label>
    ${!nueva ? `<p class="tiny muted">Apuntada por ${esc(r.por)} · ${new Date(r.creado).toLocaleString("es-ES", { dateStyle: "short", timeStyle: "short" })}</p>` : ""}
    <div class="row mt" style="justify-content:flex-end;flex-wrap:wrap">${!nueva ? `<button class="btn outline" id="m-del" style="color:var(--red);margin-right:auto">Anular</button>` : ""}${!nueva && r.estado === "pendiente" ? `<button class="btn olive" id="m-conf">${I("check")} Confirmar</button>` : ""}<button class="btn outline" data-close>Cancelar</button><button class="btn" id="m-ok">Guardar</button></div>`, (m) => {
    $("#m-ok", m).onclick = () => { const o = { nombre: $("#m-n", m).value.trim(), tel: $("#m-t", m).value.trim(), fecha: $("#m-f", m).value, hora: $("#m-h", m).value, pax: +$("#m-p", m).value || 1, zona: $("#m-z", m).value, nota: $("#m-o", m).value.trim() }; if (!o.nombre || !o.hora || !o.fecha) return toast("Faltan nombre, día u hora");
      if (o.fecha < today() && (nueva || o.fecha !== r.fecha)) return toast("No se pueden apuntar reservas en días que ya han pasado");
      const cambia = nueva || o.fecha !== r.fecha || o.zona !== r.zona || turnoDe(o.hora) !== turnoDe(r.hora); const okb = $("#m-ok", m);
      if (cambia && lleno(o.fecha, o.zona, turnoDe(o.hora)) && !okb.dataset.forzar) { okb.dataset.forzar = 1; okb.classList.add("danger"); okb.textContent = "Apuntar igualmente"; if (!$("#m-warn", m)) okb.closest(".row").insertAdjacentHTML("beforebegin", `<div class="note warn mt" id="m-warn">${I("info")}<div><b>${o.zona === "terraza" ? "La terraza" : "El salón"} está completo</b> ${turnoDe(o.hora) === "comida" ? "al mediodía" : "por la noche"} de ese día. Si aun así quieres apuntarla, pulsa «Apuntar igualmente».</div></div>`); return; } if (nueva) S.reservas.push({ id: uid(), ...o, por: "Dueño (panel)", creado: Date.now(), origen: "equipo", estado: "confirmada" }); else Object.assign(r, o); save(); closeModal(); toast("Reserva guardada"); render(); };
    const d = $("#m-del", m); if (d) d.onclick = () => { if (d.dataset.s) { S.reservas = S.reservas.filter((x) => x.id !== r.id); save(); closeModal(); render(); } else { d.dataset.s = 1; d.textContent = "Pulsa otra vez para anular"; } };
    const c = $("#m-conf", m); if (c) c.onclick = () => confirmar(r, true);
  });
}

/* ---------- Personal ---------- */
let PSEM = lunesDe(today());
let CUAD = "turnos"; // cuadrante: "turnos" (ver) o "persona" (tabla para editar)
function vPersonal(q) {
  const t = q.get("t") || "cuadrante";
  const dias = Array.from({ length: 7 }, (_, i) => addDays(PSEM, i));
  const seg = `<div class="seg">${[["personas", "Equipo"], ["cuadrante", "Cuadrante"], ["fichajes", "Fichajes y horas"], ["ausencias", `Ausencias${solicitudes().length ? " (" + solicitudes().length + ")" : ""}`]].map(([k, n]) => `<button class="${t === k ? "on" : ""}" data-t="${k}">${n}</button>`).join("")}</div>`;
  let body = "";
  if (t === "personas") {
    body = `<div class="between mt" style="margin-bottom:12px"><p class="muted" style="margin:0">Cada persona entra en el móvil eligiendo su nombre y su PIN de 4 números.</p><button class="btn" id="u-new">${I("plus")} Añadir persona</button></div>
    <div class="card pad0 scroll"><table class="tbl"><thead><tr><th>Nombre</th><th>Puesto</th><th>Tipo</th><th>PIN</th><th></th></tr></thead><tbody>
      ${S.usuarios.map((u) => `<tr><td><div class="row"><div class="ava">${ini(u.nombre)}</div><b>${esc(u.nombre)}</b></div></td><td>${esc(u.puesto || "")}</td><td>${u.rol === "dueno" ? '<span class="badge ok">Dueño</span>' : '<span class="badge grey">Equipo</span>'}</td><td class="num">${"•".repeat(4)}</td><td class="r"><button class="btn sm outline" data-ued="${u.id}">Editar</button></td></tr>`).join("")}
    </tbody></table></div>
    <p class="tiny muted">El dueño ve todo (dinero, justificantes médicos, correcciones de fichajes). El equipo ficha, sube albaranes, apunta reservas y la lista de la compra. Cambia el PIN 0000 del dueño en cuanto empieces.</p>`;
  } else if (t === "cuadrante" && CUAD !== "persona") {
    // Cuadrante en rejilla: todos los empleados (filas) y todos los días (columnas) a la vez
    const eq = equipo();
    const tramos = (h) => String(h || "").split(/\n| · /).map((x) => x.trim()).filter((x) => /^\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}$/.test(x)).map((x) => x.replace(/\s/g, ""));
    const noche = (x) => parseInt(x, 10) >= 17;
    const hoyI = (new Date().getDay() + 6) % 7;
    const corto = (x) => x.replace(/:00/g, "").replace("-", "–");
    const celda = (u, i) => { const l = tramos((S.horario[u.id] || [])[i]);
      return `<td class="cg-c${i === hoyI ? " hoy" : ""}"><button class="cg-b" data-cq="${u.id}|${i}" aria-label="${esc(u.nombre)} ${DIAS[(i + 1) % 7]}: ${l.length ? l.join(" y ") : "libre"}">${l.length ? l.map((x) => { const [a, b] = x.split("-"); return `<span class="cg-p ${noche(x) ? "n" : "m"}"><i>${a}</i><i>${b}</i></span>`; }).join("") : `<span class="cg-l">Libre</span>`}</button></td>`; };
    const cuenta = (i, n) => eq.filter((u) => tramos((S.horario[u.id] || [])[i]).some((x) => noche(x) === n)).length;
    body = `<div class="cg-ley mt"><span><i class="m"></i>Mediodía</span><span><i class="n"></i>Noche</span><span class="muted">Toca una casilla para cambiar el turno</span><button class="link small" data-cuad="persona" style="margin-left:auto">Escribir horarios</button></div>
    <div class="card pad0 cg-wrap"><table class="cg"><thead><tr><th class="cg-nm"></th>${[0, 1, 2, 3, 4, 5, 6].map((i) => `<th class="${i === hoyI ? "hoy" : ""}">${DIAS[(i + 1) % 7]}</th>`).join("")}</tr></thead>
    <tbody>${eq.map((u) => `<tr><th class="cg-nm"><b>${esc(u.nombre.split(" ")[0])}</b><small>${esc(u.puesto || "")}</small></th>${[0, 1, 2, 3, 4, 5, 6].map((i) => celda(u, i)).join("")}</tr>`).join("")}</tbody>
    <tfoot><tr><th class="cg-nm">Personas</th>${[0, 1, 2, 3, 4, 5, 6].map((i) => `<td class="${i === hoyI ? "hoy" : ""}"><span class="cg-t m">${cuenta(i, false)}</span><span class="cg-t n">${cuenta(i, true)}</span></td>`).join("")}</tr></tfoot></table></div>`;
  } else if (t === "cuadrante") {
    body = `<div class="cq-bar mt"><span></span><button class="link small" data-cuad="turnos">Volver al cuadrante</button></div><div class="card pad0 scroll"><table class="tbl"><thead><tr><th style="width:170px">Empleado</th>${[1, 2, 3, 4, 5, 6, 0].map((d) => `<th>${DIAS[d]}</th>`).join("")}</tr></thead><tbody>
      ${equipo().map((u) => `<tr><td><div class="row"><div class="ava">${ini(u.nombre)}</div><div><b>${esc(u.nombre)}</b><div class="tiny muted">${esc(u.puesto)}</div></div></div></td>${(S.horario[u.id] || Array(7).fill("Libre")).map((h, i) => `<td style="padding:6px"><textarea rows="2" class="cell-in ${/libre/i.test(h) ? "libre" : ""}" data-u="${u.id}" data-i="${i}" aria-label="${esc(u.nombre)} ${DIAS[(i + 1) % 7]}">${esc(h.replace(" · ", "\n"))}</textarea></td>`).join("")}</tr>`).join("")}
    </tbody></table></div><p class="tiny muted">Escribe directamente en cada casilla: un turno por línea, o «Libre». Se guarda solo y cada empleado lo ve en su móvil.</p>`;
  } else if (t === "fichajes") {
    const tot = (u) => dias.reduce((a, d) => a + trabajado(fichDia(u.id, d), finDia(d)), 0);
    body = `<div class="between mt" style="margin-bottom:12px"><div class="row"><button class="btn sm outline" data-ps="-7">${I("back")}</button><b>Semana del ${fechaCorta(dias[0])} al ${fechaCorta(dias[6])}</b><button class="btn sm outline" data-ps="7">${I("next")}</button></div><div class="row"><button class="btn outline" data-act="csv">${I("down")} Excel</button><button class="btn" data-act="registro">${I("file")} Registro horario (PDF)</button></div></div>
    <div class="card pad0 scroll"><table class="tbl"><thead><tr><th>Empleado</th>${dias.map((d) => `<th class="r">${DIAS[new Date(d + "T12:00").getDay()]} ${new Date(d + "T12:00").getDate()}</th>`).join("")}<th class="r">Total</th></tr></thead><tbody>
      ${equipo().map((u) => `<tr><td><b>${esc(u.nombre)}</b></td>${dias.map((d) => { const l = fichDia(u.id, d); return `<td class="r">${l.length ? `<button class="link num" data-dia="${u.id}|${d}" style="font-weight:600">${horas(trabajado(l, finDia(d)))}</button>${l.some((x) => x.editado) ? ' <span title="Corregido" style="color:var(--red)">✎</span>' : ""}` : '<span class="muted">—</span>'}</td>`; }).join("")}<td class="r num"><b>${horas(tot(u))}</b></td></tr>`).join("")}
    </tbody></table></div>
    <p class="tiny muted">Pulsa las horas de un día para ver las entradas y salidas y corregirlas. La hora original no se borra: queda guardado quién la cambió y por qué.</p>
    ${S.auditoria.length ? `<div class="card mt"><div class="card-h"><h2>Registro de correcciones</h2></div><table class="tbl"><thead><tr><th>Empleado</th><th>Cambio</th><th>Motivo</th><th>Hecho por</th><th>Cuándo</th></tr></thead><tbody>${S.auditoria.map((a) => `<tr><td>${esc(a.quien)}</td><td class="num">${a.antes} → <b>${a.despues}</b></td><td>${esc(a.motivo)}</td><td>${esc(a.por)}</td><td class="muted">${hace(a.at)}</td></tr>`).join("")}</tbody></table></div>` : ""}`;
  } else {
    const pen = S.ausencias.filter((a) => a.estado === "pendiente" || (a.tipo === "medica" && a.estado === "enviado")).sort((a, b) => a.desde.localeCompare(b.desde));
    const resto = S.ausencias.filter((a) => !pen.includes(a)).sort((a, b) => b.desde.localeCompare(a.desde)).slice(0, 40);
    const eb = (a) => a.estado === "aprobada" ? '<span class="badge ok">Aprobada</span>' : a.estado === "rechazada" ? '<span class="badge bad">Rechazada</span>' : a.estado === "recibido" ? '<span class="badge ok">Recibido</span>' : '<span class="badge warn">Pendiente</span>';
    const fila = (a) => `<tr data-aus="${a.id}" style="cursor:pointer"><td><b>${esc(userName(a.uid))}</b></td><td><span style="display:inline-block;width:9px;height:9px;border-radius:3px;background:${COL_AUS[a.tipo] || COL_AUS.medica};margin-right:6px"></span>${esc(tipoAus(a))}</td><td>${fechaCorta(a.desde)}${a.hasta !== a.desde ? " – " + fechaCorta(a.hasta) : ""}</td><td class="r num">${Math.round((new Date(a.hasta) - new Date(a.desde)) / 864e5) + 1}</td><td class="small muted">${esc(a.nota) || "—"}</td><td>${a.foto ? `${I("file").replace("<svg", '<svg width="15" height="15" style="vertical-align:-3px"')} Sí` : '<span class="muted">—</span>'}</td><td>${eb(a)}</td><td class="r">${a.estado === "pendiente" ? `<button class="btn sm olive" data-ap="${a.id}">${I("check")} Aprobar</button> <button class="btn sm outline" data-re="${a.id}">Rechazar</button>` : ""}</td></tr>`;
    const tabla = (l) => `<table class="tbl"><thead><tr><th>Empleado</th><th>Tipo</th><th>Fechas</th><th class="r">Días</th><th>Detalle</th><th>Justificante</th><th>Estado</th><th></th></tr></thead><tbody>${l.map(fila).join("")}</tbody></table>`;
    body = calAusHTML() + `<div class="card pad0 mt"><div class="card-h" style="padding:18px 20px 0"><h2>Por aprobar</h2>${pen.length ? `<span class="badge warn">${pen.length}</span>` : ""}</div>${pen.length ? tabla(pen) : `<p class="muted" style="padding:0 20px 18px">No hay nada pendiente.</p>`}</div>
      ${resto.length ? `<div class="card pad0 mt"><div class="card-h" style="padding:18px 20px 0"><h2>Historial</h2><span class="tiny muted">${I("info").replace("<svg", '<svg width="13" height="13" style="vertical-align:-2px"')} Los justificantes solo los ves tú</span></div>${tabla(resto)}</div>` : ""}`;
  }
  shell("personal", "Personal", seg + body);
  $$("[data-t]").forEach((b) => (b.onclick = () => (location.hash = "#personal?t=" + b.dataset.t)));
  if ($("#u-new")) $("#u-new").onclick = () => personaModal(null);
  $$("[data-ued]").forEach((b) => (b.onclick = () => personaModal(b.dataset.ued)));
  $$("[data-cuad]").forEach((b) => (b.onclick = () => { CUAD = b.dataset.cuad; render(); }));
  $$("[data-cq]").forEach((b) => (b.onclick = () => {
    const [id, i] = b.dataset.cq.split("|"), u = S.usuarios.find((x) => x.id === id); if (!u) return;
    const h = S.horario[id] || Array(7).fill("Libre"), actual = String(h[i] || "Libre");
    // Los turnos que más se usan en el cuadrante, para elegirlos con un toque
    const cuenta = {}; Object.values(S.horario).forEach((a) => (a || []).forEach((d) => String(d).split(" · ").forEach((x) => { x = x.trim(); if (/^\d{1,2}:\d{2}-\d{1,2}:\d{2}$/.test(x)) cuenta[x] = (cuenta[x] || 0) + 1; })));
    const top = Object.keys(cuenta).sort((a, c) => cuenta[c] - cuenta[a]).slice(0, 4);
    const med = top.filter((x) => parseInt(x, 10) < 17), noc = top.filter((x) => parseInt(x, 10) >= 17);
    const ops = [...med.map((x) => [x, "Mediodía " + x]), ...noc.map((x) => [x, "Noche " + x])];
    if (med[0] && noc[0]) ops.push([med[0] + " · " + noc[0], "Partido"]);
    ops.push(["Libre", "Libre"]);
    modal(`<h2>${esc(u.nombre)} · ${DIAS[(+i + 1) % 7]}</h2>
      <div class="cq-ops">${ops.map(([v, t]) => `<button class="${v === actual ? "on" : ""}" data-v="${esc(v)}">${esc(t)}</button>`).join("")}</div>
      <label class="small muted" for="cq-otro" style="display:block;margin:14px 0 6px">Otro horario (un turno por línea)</label>
      <textarea class="input" id="cq-otro" rows="2">${esc(/libre/i.test(actual) ? "" : actual.replace(/ · /g, "\n"))}</textarea>
      <div class="row" style="justify-content:flex-end;gap:8px;margin-top:14px"><button class="btn outline" data-close>Cancelar</button><button class="btn" id="cq-ok">Guardar</button></div>`);
    const guarda = (v) => { h[i] = v || "Libre"; S.horario[id] = h; save(); closeModal(); render(); toast("Turno guardado"); };
    $$(".cq-ops [data-v]").forEach((x) => (x.onclick = () => guarda(x.dataset.v)));
    $("#cq-ok").onclick = () => guarda($("#cq-otro").value.trim().split(/\n+/).map((x) => x.trim()).filter(Boolean).join(" · "));
  }));
  $$(".cell-in").forEach((inp) => (inp.onchange = () => { const h = S.horario[inp.dataset.u] || Array(7).fill("Libre"); h[inp.dataset.i] = inp.value.trim().split(/\n+/).map((x) => x.trim()).filter(Boolean).join(" · ") || "Libre"; S.horario[inp.dataset.u] = h; save(); inp.classList.toggle("libre", /libre/i.test(inp.value)); toast("Horario guardado"); }));
  $$("[data-ps]").forEach((b) => (b.onclick = () => { PSEM = addDays(PSEM, +b.dataset.ps); render(); }));
  $$("[data-dia]").forEach((b) => (b.onclick = () => { const [u, d] = b.dataset.dia.split("|"); diaModal(u, d); }));
  $$("[data-ap]").forEach((b) => (b.onclick = (e) => { e.stopPropagation(); S.ausencias.find((a) => a.id === b.dataset.ap).estado = "aprobada"; save(); toast("Aprobado. Sale en el calendario"); render(); }));
  $$("[data-re]").forEach((b) => (b.onclick = (e) => { e.stopPropagation(); S.ausencias.find((a) => a.id === b.dataset.re).estado = "rechazada"; save(); render(); }));
  $$("[data-aus]").forEach((b) => (b.onclick = () => ausModal(S.ausencias.find((a) => a.id === b.dataset.aus))));
  $$("[data-cm]").forEach((b) => (b.onclick = () => { CALM = +b.dataset.cm ? CALM + +b.dataset.cm : 0; render(); }));
  $$("[data-jm]").forEach((tr) => (tr.onclick = () => { const a = S.ausencias.find((x) => x.id === tr.dataset.jm); modal(`<h2>Justificante · ${esc(userName(a.uid))}</h2>${a.foto ? `<img ${fsrc(a.foto)} alt="Justificante" style="width:100%;border-radius:14px">` : ""}<p class="muted">${fechaLarga(a.desde)}${a.hasta !== a.desde ? " al " + fechaLarga(a.hasta) : ""}${a.nota ? " · " + esc(a.nota) : ""}</p><div class="row" style="justify-content:flex-end"><button class="btn outline" data-close>Cerrar</button><button class="btn olive" id="jok">Marcar como recibido</button></div>`, (m) => { $("#jok", m).onclick = () => { a.estado = "recibido"; save(); closeModal(); render(); }; }); }));
}
function personaModal(id) {
  const u = id ? S.usuarios.find((x) => x.id === id) : { nombre: "", puesto: "", rol: "equipo", pin: "" };
  const duenos = S.usuarios.filter((x) => x.rol === "dueno").length;
  modal(`<h2>${id ? "Editar persona" : "Añadir persona"}</h2>
    <label class="field"><span>Nombre</span><input class="input" id="p-n" value="${esc(u.nombre)}" placeholder="Ej. Laura"></label>
    <label class="field mt"><span>Puesto</span><input class="input" id="p-p" value="${esc(u.puesto || "")}" placeholder="Ej. Camarera, Cocina…"></label>
    <label class="field mt"><span>Tipo</span><select class="input" id="p-r"><option value="equipo" ${u.rol !== "dueno" ? "selected" : ""}>Equipo</option><option value="dueno" ${u.rol === "dueno" ? "selected" : ""}>Dueño (lo ve todo)</option></select></label>
    <label class="field mt"><span>Días de vacaciones al año</span><input class="input" id="p-vac" type="number" min="0" inputmode="numeric" value="${u.diasVac || R.diasVacaciones || 30}"></label>
    <label class="field mt"><span>PIN de 4 números${id ? " (déjalo vacío para no cambiarlo)" : ""}</span><input class="input" id="p-pin" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="••••"></label>
    <div class="row mt" style="justify-content:space-between">${id ? `<button class="btn outline" id="p-del" style="color:var(--bad)">Quitar</button>` : "<span></span>"}<span class="row"><button class="btn outline" data-close>Cancelar</button><button class="btn" id="p-ok">Guardar</button></span></div>`, (m) => {
    $("#p-ok", m).onclick = () => {
      const nombre = $("#p-n", m).value.trim(), pin = $("#p-pin", m).value.trim(), rol = $("#p-r", m).value;
      if (!nombre) return toast("Escribe el nombre");
      if ((!id || pin) && !/^\d{4}$/.test(pin)) return toast("El PIN tiene que ser de 4 números");
      if (pin && S.usuarios.some((x) => x.id !== id && x.pin === pin)) return toast("Ese PIN ya lo usa otra persona");
      if (id && u.rol === "dueno" && rol !== "dueno" && duenos < 2) return toast("Tiene que quedar al menos un dueño");
      const diasVac = Math.max(0, +$("#p-vac", m).value || 0);
      if (id) Object.assign(u, { nombre, puesto: $("#p-p", m).value.trim(), rol, diasVac }, pin ? { pin } : {});
      else S.usuarios.push({ id: "u" + Date.now().toString(36), nombre, puesto: $("#p-p", m).value.trim(), rol, pin, diasVac });
      save(); closeModal(); toast(id ? "Guardado" : `${nombre} añadido. Ya puede entrar en el móvil con su PIN`); render();
    };
    if ($("#p-del", m)) $("#p-del", m).onclick = (e) => {
      if (u.rol === "dueno" && duenos < 2) return toast("Tiene que quedar al menos un dueño");
      if (!e.target.dataset.s) { e.target.dataset.s = 1; e.target.textContent = "¿Seguro?"; return; }
      S.usuarios = S.usuarios.filter((x) => x.id !== id); delete S.horario[id]; save(); closeModal(); toast("Quitado"); render();
    };
  });
}
function diaModal(u, d) {
  const l = fichDia(u, d);
  modal(`<h2>${esc(userName(u))}</h2><p class="muted" style="margin-top:-8px">${fechaLarga(d)} · ${horas(trabajado(l, finDia(d)))}</p>
    <table class="tbl"><thead><tr><th>Tipo</th><th>Hora</th><th>Corregir a</th></tr></thead><tbody>${l.map((f) => `<tr><td>${TIPO[f.tipo]}${f.editado ? ` <span class="badge bad">Corregido · original ${hora(f.original)}</span>` : ""}</td><td class="num"><b>${hora(f.ts)}</b></td><td><input class="input" type="time" data-f="${f.id}" value="${hora(f.ts)}" style="min-height:34px"></td></tr>`).join("")}</tbody></table>
    <label class="field mt"><span>Motivo de la corrección (obligatorio si cambias algo)</span><input class="input" id="mot" placeholder="Ej. se olvidó de fichar la salida"></label>
    <div class="row mt" style="justify-content:flex-end"><button class="btn outline" data-close>Cerrar</button><button class="btn" id="dok">Guardar cambios</button></div>`, (m) => {
    $("#dok", m).onclick = () => {
      const cambios = $$("[data-f]", m).filter((i) => i.value !== hora(S.fichajes.find((f) => f.id === i.dataset.f).ts));
      if (!cambios.length) return closeModal(); const mot = $("#mot", m).value.trim(); if (!mot) return toast("Escribe el motivo");
      cambios.forEach((i) => { const f = S.fichajes.find((x) => x.id === i.dataset.f); const nd = new Date(f.ts); const [h, mm] = i.value.split(":"); nd.setHours(+h, +mm, 0, 0); S.auditoria.unshift({ fid: f.id, quien: userName(f.uid), antes: hora(f.ts), despues: hora(nd.getTime()), motivo: mot, por: "Dueño", at: Date.now() }); if (!f.original) f.original = f.ts; f.ts = nd.getTime(); f.editado = true; });
      save(); closeModal(); toast("Corrección guardada"); render();
    };
  });
}
function descargarCSV() {
  const mes = today().slice(0, 7); const filas = [["Empleado", "Fecha", "Tipo", "Hora", "Corregido", "Hora original"]];
  S.fichajes.filter((f) => iso(new Date(f.ts)).startsWith(mes)).sort((a, b) => a.ts - b.ts).forEach((f) => filas.push([userName(f.uid), iso(new Date(f.ts)), TIPO[f.tipo], hora(f.ts), f.editado ? "Sí" : "No", f.original ? hora(f.original) : ""]));
  const csv = "﻿" + filas.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";")).join("\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = `fichajes-sirocco-${mes}.csv`; a.click();
}

/* ---------- Compras ---------- */
let PQ = "";
function vCompras(q) {
  const t = q.get("t") || "gastos"; const mes = mesActivo(); const cs = cuadre(mes); const total = cs.reduce((a, c) => a + c.sum, 0);
  const seg = `<div class="seg">${[["gastos", "Resumen"], ["fijos", "Gastos fijos"], ["diarios", "Gastos del día"], ["facturas", "Facturas"], ["iva", "IVA trimestral"], ["albaranes", "Albaranes"], ["precios", "Precios"]].map(([k, n]) => `<button class="${t === k ? "on" : ""}" data-t="${k}">${n}</button>`).join("")}</div>`;
  let body = "";
  if (t === "gastos") body = kpiGastos() + gastos();
  else if (t === "fijos") body = vFijos();
  else if (t === "diarios") body = vDiarios();
  else if (t === "iva") body = vIva();
  else if (t === "facturas") {
    const maxS = Math.max(...cs.map((c) => c.sum), 1);
    const mm = (n) => { const d = new Date(mes + "-15T12:00"); d.setMonth(d.getMonth() + n); return d.toISOString().slice(0, 7); };
    body = `<div class="between mt" style="flex-wrap:wrap"><div class="row"><button class="btn sm outline" data-fm="${mm(-1)}" aria-label="Mes anterior">${I("back")}</button><b style="font-size:16px;min-width:160px;text-align:center">${MESES[+mes.slice(5) - 1]} ${mes.slice(0, 4)}</b><button class="btn sm outline" data-fm="${mm(1)}" aria-label="Mes siguiente">${I("next")}</button></div><button class="btn" data-fnew="">${I("plus")} Subir factura</button></div>
    <div class="g g12 mt"><div class="card"><div class="eyebrow">Albaranes · ${MESES[+mes.slice(5) - 1]} ${mes.slice(0, 4)}</div><div class="num" style="font-family:var(--serif);font-size:44px;font-weight:600;margin:6px 0 18px">${eur(total)}</div>
      <div class="bars">${cs.map((c) => `<div class="barrow"><span>${esc(c.p)}</span><div class="bar"><i style="width:${(c.sum / maxS) * 100}%"></i></div><b class="num" style="text-align:right">${eur(c.sum)}</b></div>`).join("")}</div></div>
      <div class="card pad0"><div class="card-h" style="padding:18px 20px 0"><h2>Facturas contra albaranes</h2></div>
      <table class="tbl"><thead><tr><th>Proveedor</th><th class="r">Albaranes</th><th class="r">Suma albaranes</th><th class="r">Factura (sin IVA)</th><th class="r">Diferencia</th><th>Estado</th></tr></thead><tbody>
      ${cs.map((c) => `<tr class="click" data-pv="${esc(c.p)}"><td><b>${esc(c.p)}</b></td><td class="r">${c.al.length}</td><td class="r num">${eur(c.sum)}</td><td class="r num">${c.f ? eur(c.f.importe) : "—"}</td><td class="r num" style="color:${c.estado === "mal" ? "var(--red)" : c.estado === "ok" ? "var(--olive)" : "inherit"};font-weight:600">${c.dif === null ? "—" : (c.dif > 0 ? "+" : "") + eur(c.dif)}</td><td>${c.estado === "ok" ? '<span class="badge ok">Cuadra</span>' : c.estado === "mal" ? '<span class="badge bad">No cuadra</span>' : '<span class="badge warn">Falta factura</span>'}</td></tr>`).join("")}
      </tbody></table><p class="tiny muted" style="padding:0 20px 16px">Se compara la base de la factura (sin IVA) con la suma de los albaranes de ese mes. Pulsa un proveedor para ver albarán por albarán.</p></div></div>`;
  } else if (t === "albaranes") {
    const al = S.albaranes.slice().sort((a, b) => b.fecha.localeCompare(a.fecha));
    body = `<div class="between mt" style="flex-wrap:wrap;gap:10px"><p class="small muted" style="margin:0">Los sube el equipo desde el móvil o tú desde aquí: pásate las fotos del móvil al ordenador y súbelas, o arrástralas.</p><button class="btn" id="alnew">${I("plus")} Subir albarán</button></div>
    <div class="card pad0 mt"><table class="tbl"><thead><tr><th>Fecha</th><th>Proveedor</th><th>Productos</th><th>Subido por</th><th class="r">Total</th></tr></thead><tbody>${al.map((a) => `<tr class="click" data-al="${a.id}"><td>${fechaCorta(a.fecha)}</td><td><b>${esc(a.proveedor)}</b></td><td class="small muted">${a.lineas.map((l) => esc(l[0])).join(", ") || (a.foto ? "Solo foto" : "—")}</td><td>${esc(a.por)}</td><td class="r num"><b>${eur(totAlb(a))}</b></td></tr>`).join("")}</tbody></table></div>`;
  } else {
    const ps = productos().filter((p) => sa(p.nombre).includes(sa(PQ)));
    body = `<div class="row mt" style="margin-bottom:12px"><input class="input" id="pq" placeholder="Buscar producto…" value="${esc(PQ)}" style="max-width:340px"></div>
    <div class="card pad0"><table class="tbl"><thead><tr><th>Producto</th><th>Proveedor</th><th>Última compra</th><th class="r">Precio actual</th><th class="r">Antes</th><th class="r">Variación</th><th class="r">Gastado este mes</th></tr></thead><tbody>
    ${ps.map((p) => { const d = p.antes ? (p.precio - p.antes) / p.antes * 100 : 0; return `<tr><td><b>${esc(p.nombre)}</b></td><td>${esc(p.prov)}</td><td>${fechaCorta(p.fecha)}</td><td class="r num"><b>${eur(p.precio)}</b>/${p.ud}</td><td class="r num muted">${p.antes ? eur(p.antes) : "—"}</td><td class="r num" style="color:${d > 0.5 ? "var(--red)" : d < -0.5 ? "var(--olive)" : "inherit"};font-weight:600">${p.antes && Math.abs(d) >= 0.5 ? (d > 0 ? "▲ " : "▼ ") + Math.abs(d).toFixed(1).replace(".", ",") + " %" : "="}</td><td class="r num">${(() => { const mesA = today().slice(0, 7); const g = S.albaranes.filter((x) => x.fecha.startsWith(mesA)).reduce((s, x) => s + x.lineas.filter((l) => l[0].toLowerCase() === p.nombre.toLowerCase()).reduce((t, l) => t + l[1] * l[3], 0), 0); return g ? eur(g) : '<span class="muted">—</span>'; })()}</td></tr>`; }).join("")}
    </tbody></table></div><p class="tiny muted">Los precios salen solos de los albaranes que sube el equipo desde el móvil.</p>`;
  }
  shell("compras", "Gastos y facturas", seg + body);
  $$("[data-gm]").forEach((b) => (b.onclick = () => { GP.modo = b.dataset.gm; GP.ref = today(); render(); }));
  $$("[data-gs]").forEach((b) => (b.onclick = () => { GP.ref = +b.dataset.gs ? mover(GP.ref, +b.dataset.gs) : today(); render(); }));
  $$("[data-gp]").forEach((b) => (b.onclick = () => { GP.ref = b.dataset.gp; render(); }));
  $$("[data-t]").forEach((b) => (b.onclick = () => (location.hash = "#compras?t=" + b.dataset.t)));
  $$("[data-km]").forEach((b) => (b.onclick = () => { KMES = b.dataset.km || null; render(); }));
  $$("[data-fjn]").forEach((b) => (b.onclick = () => fijoModal(null)));
  $$("[data-fj]").forEach((tr) => (tr.onclick = () => fijoModal(S.facturas.find((x) => x.id === tr.dataset.fj))));
  $$("[data-dm]").forEach((b) => (b.onclick = () => { DMES = b.dataset.dm; render(); }));
  $$("[data-iy]").forEach((b) => (b.onclick = () => { IVAQ.y += +b.dataset.iy; render(); }));
  $$("[data-iq]").forEach((b) => (b.onclick = () => { IVAQ.q = +b.dataset.iq; render(); }));
  $$("[data-pv]").forEach((tr) => (tr.onclick = () => facturaModal(tr.dataset.pv, mes)));
  $$("[data-fm]").forEach((b) => (b.onclick = () => { FMES = b.dataset.fm; render(); }));
  $$("[data-fnew]").forEach((b) => (b.onclick = () => subirFactura(b.dataset.fnew)));
  const aln = $("#alnew"); if (aln) aln.onclick = albaranModal;
  $$("[data-gnew]").forEach((b) => (b.onclick = () => gastoModal(null)));
  $$("[data-gma]").forEach((tr) => (tr.onclick = () => gastoModal(S.facturas.find((x) => x.id === tr.dataset.gma))));
  $$("[data-al]").forEach((tr) => (tr.onclick = () => { const a = S.albaranes.find((x) => x.id === tr.dataset.al); modal(`<div class="between"><h2>${esc(a.proveedor)}</h2><b class="num" style="font-family:var(--serif);font-size:26px">${eur(totAlb(a))}</b></div><p class="muted" style="margin-top:-6px">${fechaLarga(a.fecha)} · subido por ${esc(a.por)}</p>${(a.fotos && a.fotos.length ? a.fotos : a.foto ? [a.foto] : []).map((f, i, arr) => `<img ${fsrc(f)} alt="Foto ${i + 1} de ${arr.length}" style="width:100%;border-radius:12px;margin-bottom:12px">`).join("")}<table class="tbl"><thead><tr><th>Producto</th><th class="r">Cantidad</th><th class="r">Precio</th><th class="r">Total</th></tr></thead><tbody>${a.lineas.map((l) => `<tr><td>${esc(l[0])}</td><td class="r">${String(l[1]).replace(".", ",")} ${l[2]}</td><td class="r num">${eur(l[3])}</td><td class="r num">${eur(l[1] * l[3])}</td></tr>`).join("")}</tbody></table><div class="row mt" style="justify-content:flex-end"><button class="btn outline" data-close>Cerrar</button></div>`); }));
  const pq = $("#pq"); if (pq) pq.oninput = () => { PQ = pq.value; const p = pq.selectionStart; render(); const n = $("#pq"); n.focus(); n.setSelectionRange(p, p); };
}
function facturaModal(p, mes) {
  const c = cuadre(mes).find((x) => x.p === p); const fl = c.f ? c.f.lista : [];
  const refs = fl.flatMap((f) => (f.albaranes || []).map((x) => ({ ...x, n: normN(x.numero) }))).filter((x) => x.n);
  const enFactura = (a) => !refs.length ? null : refs.some((x) => x.n && normN(a.numero) === x.n);
  const faltan = refs.filter((x) => !c.al.some((a) => normN(a.numero) === x.n));
  modal(`<div class="between"><h2>${esc(p)}</h2><span>${c.estado === "ok" ? '<span class="badge ok">Cuadra</span>' : c.estado === "mal" ? '<span class="badge bad">No cuadra</span>' : '<span class="badge warn">Falta la factura</span>'}</span></div><p class="muted" style="margin-top:-8px">${MESES[+mes.slice(5) - 1]} ${mes.slice(0, 4)}</p>
    <div class="g g3" style="margin:6px 0 14px"><div><div class="tiny muted">Suma de ${c.al.length} albaranes</div><b class="num" style="font-size:20px">${eur(c.sum)}</b></div><div><div class="tiny muted">Factura${fl.length > 1 ? "s" : ""} (sin IVA)</div><b class="num" style="font-size:20px">${c.f ? eur(c.f.importe) : "—"}</b></div><div><div class="tiny muted">Diferencia</div><b class="num" style="font-size:20px;color:${c.estado === "mal" ? "var(--red)" : c.estado === "ok" ? "var(--olive)" : "inherit"}">${c.dif === null ? "—" : (c.dif > 0 ? "+" : "") + eur(c.dif)}</b></div></div>
    <table class="tbl"><thead><tr><th>Fecha</th><th>Albarán</th><th>Productos</th><th class="r">Importe</th>${refs.length ? "<th>En la factura</th>" : ""}</tr></thead><tbody>${c.al.map((a) => { const e = enFactura(a); return `<tr><td>${fechaCorta(a.fecha)}</td><td class="num">${esc(a.numero || "—")}</td><td class="small muted">${a.lineas.map((l) => esc(l[0])).join(", ")}</td><td class="r num"><b>${eur(totAlb(a))}</b></td>${refs.length ? `<td>${e ? '<span class="badge ok">Sí</span>' : '<span class="badge bad">No aparece</span>'}</td>` : ""}</tr>`; }).join("") || '<tr><td class="muted" colspan="4">Sin albaranes este mes</td></tr>'}</tbody></table>
    ${faltan.length ? `<div class="note warn mt">${I("info")}<div><b>La factura incluye ${faltan.length === 1 ? "un albarán que no está subido" : faltan.length + " albaranes que no están subidos"}:</b> ${faltan.map((x) => `nº ${esc(x.numero)}${x.importe != null ? " (" + eur(x.importe) + ")" : ""}`).join(", ")}</div></div>` : ""}
    ${fl.length ? `<div class="eyebrow mt">Factura${fl.length > 1 ? "s" : ""} de este mes</div><div class="list" style="margin-top:6px">${fl.map((f) => `<div class="it between"><span>${f.numero ? `Nº <b>${esc(f.numero)}</b>` : "Factura"}${f.fecha ? " · " + fechaCorta(f.fecha) : ""} · base <b class="num">${eur(f.importe)}</b>${f.total ? ` · total ${eur(f.total)}` : ""}</span><span class="row">${f.foto ? `<button class="link" data-ffoto="${f.id}">Ver</button>` : ""}<button class="link" data-fdel="${f.id}" style="color:var(--red)">Quitar</button></span></div>`).join("")}</div>` : ""}
    <div class="row mt" style="justify-content:flex-end"><button class="btn outline" data-close>Cerrar</button><button class="btn" id="fsub">${I("plus")} Subir factura de ${esc(p)}</button></div>`, (m) => {
    $("#fsub", m).onclick = () => subirFactura(p, mes);
    $$("[data-fdel]", m).forEach((b) => (b.onclick = () => { if (!b.dataset.s) { b.dataset.s = 1; b.textContent = "¿Seguro?"; return; } S.facturas = S.facturas.filter((x) => x.id !== b.dataset.fdel); save(); closeModal(); render(); }));
    $$("[data-ffoto]", m).forEach((b) => (b.onclick = () => { const f = S.facturas.find((x) => x.id === b.dataset.ffoto); modal(`<h2>Factura ${esc(f.numero || "")}</h2>${String(f.foto).startsWith("data:application/pdf") ? `<a class="btn" href="${f.foto}" download="factura.pdf">Descargar PDF</a>` : `<img ${fsrc(f.foto)} alt="Factura" style="width:100%;border-radius:12px">`}<div class="row mt" style="justify-content:flex-end"><button class="btn outline" data-close>Cerrar</button></div>`); }));
  });
}
// Subir albarán desde el ordenador, con la misma lectura con IA que en el móvil
function albaranModal() {
  const fotos = [], paraIA = [], lineas = [["", "", "kg", ""]]; let numAlb = "", dupOk = false;
  const provs = [...new Set([...S.proveedores, ...S.albaranes.map((a) => a.proveedor)])].sort();
  modal(`<h2>Subir albarán</h2><p class="muted" style="margin-top:-8px">Haz la foto o elige el PDF del albarán (puedes poner varias hojas). La IA lo lee y rellena los productos.</p>
    <div class="al-drop al-dos" id="adrop"><label class="al-b">${I("camera")}<b>Fotos</b><input type="file" id="af" accept="image/*" multiple hidden></label><label class="al-b">${I("file")}<b>PDF</b><input type="file" id="afp" accept="application/pdf,.pdf" multiple hidden></label><span class="al-arr small muted">o arrástralos aquí</span></div>
    <div class="al-thumbs" id="athumbs"></div>
    ${window.IA || NUBE ? `<button class="btn olive block mt-s" id="aia" disabled>${I("file")} Leer el albarán con IA</button>` : `<p class="tiny muted">La lectura con IA solo está en la app conectada a la nube. Puedes apuntarlo a mano.</p>`}<div id="ares"></div>
    <div class="g g2 mt"><label class="field"><span>Proveedor</span><select class="input" id="ap">${provs.map((x) => `<option>${esc(x)}</option>`).join("")}<option value="__otro">Otro…</option></select></label><label class="field"><span>Fecha</span><input class="input" type="date" id="afe" value="${today()}"></label></div>
    <div class="field mt"><span>Productos (cantidad · unidad · precio por unidad sin IVA)</span><div id="alin"></div><button class="link" id="aadd" style="text-align:left">+ Añadir línea</button></div>
    <datalist id="aprods">${productos().map((p) => `<option value="${esc(p.nombre)}">${sa(p.nombre) !== p.nombre.toLowerCase() ? esc(sa(p.nombre)) : ""}</option>`).join("")}</datalist>
    <div class="between mt" style="padding:12px 16px;background:var(--paper-2,#F4EFE4);border-radius:12px"><span class="muted">Total albarán</span><b class="num" style="font-size:20px" id="atot">0,00 €</b></div>
    <div class="row mt" style="justify-content:flex-end"><button class="btn outline" data-close>Cancelar</button><button class="btn" id="aok">${I("check")} Guardar albarán</button></div>`, (m) => {
    const tot = () => ($("#atot", m).textContent = eur(lineas.reduce((a, l) => a + num(l[1]) * num(l[3]), 0)));
    const pintar = () => {
      $("#alin", m).innerHTML = lineas.map((l, i) => `<div class="al-lin"><input class="input" data-i="${i}" data-k="0" list="aprods" placeholder="Producto" value="${esc(l[0])}" aria-label="Producto"><input class="input" data-i="${i}" data-k="1" inputmode="decimal" placeholder="Cant." value="${l[1]}" aria-label="Cantidad"><select class="input" data-i="${i}" data-k="2" aria-label="Unidad">${["kg", "l", "ud", "caja", "manojo"].map((u) => `<option ${u === l[2] ? "selected" : ""}>${u}</option>`).join("")}</select><input class="input" data-i="${i}" data-k="3" inputmode="decimal" placeholder="€/ud" value="${l[3]}" aria-label="Precio por unidad"><button class="btn sm outline" data-qi="${i}" aria-label="Quitar línea">${I("x")}</button></div>`).join("");
      $$("[data-i]", m).forEach((e) => (e.oninput = e.onchange = () => { lineas[e.dataset.i][e.dataset.k] = e.value; tot(); }));
      $$("[data-qi]", m).forEach((b) => (b.onclick = () => { lineas.splice(+b.dataset.qi, 1); if (!lineas.length) lineas.push(["", "", "kg", ""]); pintar(); tot(); }));
    };
    pintar();
    const iaBtn = $("#aia", m);
    const pintarFotos = () => {
      $("#athumbs", m).innerHTML = paraIA.map((f, i) => `<div class="al-th">${f.startsWith("data:application/pdf") ? `<span>PDF</span>` : `<img src="${fotos[i] || f}" alt="Hoja ${i + 1}">`}<button data-qf="${i}" aria-label="Quitar hoja ${i + 1}">${I("x")}</button></div>`).join("");
      $$("[data-qf]", m).forEach((b) => (b.onclick = () => { fotos.splice(+b.dataset.qf, 1); paraIA.splice(+b.dataset.qf, 1); pintarFotos(); }));
      if (iaBtn) iaBtn.disabled = !paraIA.length;
    };
    // Como en el móvil: a la IA se le manda la foto grande (2000 px) y se guarda una más ligera (1600 px)
    const añadir = async (lista) => {
      const fs = [...lista].filter((f) => f.type.startsWith("image/") || f.type === "application/pdf"); if (!fs.length) return toast("Elige fotos o un PDF");
      toast(fs.length > 1 ? `Preparando ${fs.length} archivos…` : "Preparando…");
      for (const f of fs) {
        if (f.size > 12e6) { toast("Ese archivo es demasiado grande"); continue; }
        const d = await leerArchivo(f);
        if (f.type === "application/pdf") { paraIA.push(d); fotos.push(""); continue; }
        paraIA.push(await reducirImg(d, 2000, 0.85)); fotos.push(await reducirImg(d, 1600, 0.74));
      }
      pintarFotos();
    };
    ["#af", "#afp"].forEach((id) => ($(id, m).onchange = (e) => { añadir(e.target.files); e.target.value = ""; }));
    const dz = $("#adrop", m);
    dz.ondragover = (e) => { e.preventDefault(); dz.classList.add("on"); }; dz.ondragleave = () => dz.classList.remove("on");
    dz.ondrop = (e) => { e.preventDefault(); dz.classList.remove("on"); añadir(e.dataTransfer.files); };
    const sel = $("#ap", m); sel.onchange = () => { if (sel.value === "__otro") { const n = prompt("Nombre del proveedor"); if (n) { sel.insertAdjacentHTML("afterbegin", `<option>${esc(n)}</option>`); sel.value = n; } else sel.value = provs[0]; } };
    if (iaBtn) iaBtn.onclick = async () => {
      if (!window.IA) return toast("La IA aún se está cargando, prueba en unos segundos");
      iaBtn.disabled = true; let seg = 0; const pinta = () => (iaBtn.textContent = `Leyendo el albarán… ${seg} s`); pinta(); const reloj = setInterval(() => { seg++; pinta(); }, 1000);
      try {
        const d = await window.IA.leerAlbaran(paraIA, productos().map((p) => p.nombre));
        const uds = { kg: "kg", kilo: "kg", kilos: "kg", kgs: "kg", g: "kg", gr: "kg", l: "l", lt: "l", litro: "l", litros: "l", cl: "l", ml: "l", ud: "ud", u: "ud", uds: "ud", unidad: "ud", unidades: "ud", pieza: "ud", piezas: "ud", docena: "ud", bandeja: "ud", paquete: "ud", botella: "ud", lata: "ud", saco: "ud", caja: "caja", cajas: "caja", bulto: "caja", bultos: "caja", manojo: "manojo", manojos: "manojo" };
        const r4 = (x) => String(Math.round(x * 10000) / 10000).replace(".", ",");
        const ls = (d.lineas || []).filter((l) => (l.nombreGenerico || l.descripcion) && (l.cantidad || l.cantidadBase)).map((l) => {
          const nombre = l.nombreGenerico || l.descripcion;
          const importe = l.importe ?? (l.precio != null && l.cantidad ? l.precio * l.cantidad * (1 - (l.descuento || 0) / 100) : null);
          if ((l.unidadBase === "kg" || l.unidadBase === "l") && l.cantidadBase > 0 && importe != null) return [nombre, r4(l.cantidadBase), l.unidadBase, r4(importe / l.cantidadBase)];
          let u = String(l.unidad || "").toLowerCase().replace(/\.$/, ""), q = l.cantidad || l.cantidadBase;
          if (u === "g" || u === "gr") q = q / 1000; if (u === "ml") q = q / 1000; if (u === "cl") q = q / 100;
          return [nombre, r4(q), uds[u] || "ud", r4(importe != null ? importe / q : l.precio || 0)];
        });
        if (ls.length) { lineas.splice(0, lineas.length, ...ls); pintar(); tot(); }
        if (d.proveedor) { const pv = sa(d.proveedor); const hit = provs.find((x) => sa(x) === pv || pv.includes(sa(x)) || sa(x).includes(pv)); const nombre = hit || d.proveedor; if (!hit) sel.insertAdjacentHTML("afterbegin", `<option>${esc(nombre)}</option>`); sel.value = nombre; }
        if (d.fecha && /^\d{4}-\d{2}-\d{2}$/.test(d.fecha)) $("#afe", m).value = d.fecha;
        numAlb = d.numero || ""; dupOk = false;
        const suma = ls.reduce((s2, l) => s2 + num(l[1]) * num(l[3]), 0), ref = d.base ?? (d.total != null && d.iva != null ? d.total - d.iva : null), cuadra = ref == null || Math.abs(ref - suma) < 0.06;
        $("#ares", m).innerHTML = `<div class="note ${cuadra ? "" : "warn"} mt-s">${I(cuadra ? "check" : "info")}<div><b>Leído en ${seg} s${d.numero ? " · albarán nº " + esc(d.numero) : ""}.</b> ${ls.length} productos · suma ${eur(suma)}${ref != null ? ` · base del albarán ${eur(ref)}` : ""}${d.total != null ? ` · total con IVA ${eur(d.total)}` : ""}.<br>${cuadra ? "Cuadra. Revisa los productos y guarda." : "La suma no coincide con la base del albarán: revisa las cantidades y los precios antes de guardar."}</div></div>`;
        toast("Albarán leído. Revísalo y guarda");
      } catch (e) { console.error(e); $("#ares", m).innerHTML = `<div class="note warn mt-s">${I("info")}<div>${esc(e.message || e)}. Puedes apuntarlo a mano.</div></div>`; }
      clearInterval(reloj); iaBtn.disabled = false; iaBtn.textContent = "Volver a leer con IA";
    };
    $("#aadd", m).onclick = () => { lineas.push(["", "", "kg", ""]); pintar(); };
    $("#aok", m).onclick = () => {
      const ls = lineas.filter((l) => String(l[0]).trim() && num(l[1]) && num(l[3])).map((l) => [String(l[0]).trim(), num(l[1]), l[2], num(l[3])]);
      if (!ls.length && !paraIA.length) return toast("Sube la foto o apunta algún producto");
      const prov = sel.value === "__otro" ? "" : sel.value; if (!prov) return toast("Elige el proveedor");
      const okb = $("#aok", m);
      if (numAlb && !dupOk && S.albaranes.some((x) => x.numero && x.proveedor === prov && x.numero.replace(/\s/g, "").toLowerCase() === numAlb.replace(/\s/g, "").toLowerCase())) { dupOk = true; okb.textContent = "Guardar igualmente"; return toast("Ya hay un albarán de este proveedor con ese número. Si no es repetido, pulsa otra vez"); }
      const fs = fotos.filter(Boolean), a = { id: uid(), proveedor: prov, fecha: $("#afe", m).value, por: "Dueño", lineas: ls, fotos: fs, foto: fs[0] || null, numero: numAlb || "" };
      const antes = productos();
      const subidas = ls.map(([n, , u, pr]) => { const p0 = antes.find((x) => sa(x.nombre) === sa(n) && x.ud === u); return p0 && p0.precio > 0 && pr > p0.precio * 1.1 && a.fecha >= p0.fecha ? `${n} de ${eur(p0.precio)} a ${eur(pr)}/${u} (+${Math.round((pr / p0.precio - 1) * 100)} %)` : null; }).filter(Boolean);
      if (!S.proveedores.includes(prov)) S.proveedores.push(prov);
      S.albaranes.push(a);
      subidas.forEach((t) => S.avisos.unshift({ id: uid(), texto: `Sube el precio: ${t} · ${prov}`, para: "dueno", ir: "#/d/costes", ts: Date.now(), leido: false }));
      S.avisos = S.avisos.slice(0, 40);
      save(); closeModal(); toast(subidas.length ? `Albarán guardado · ${subidas.length} ${subidas.length === 1 ? "producto sube" : "productos suben"} de precio` : "Albarán guardado"); render();
    };
  });
}

function subirFactura(prov, mes) {
  let archivos = [], foto = null, refs = [];
  const provs = [...new Set([...S.proveedores, ...S.albaranes.map((a) => a.proveedor)])].sort();
  modal(`<h2>Subir factura</h2><p class="muted" style="margin-top:-8px">Haz una foto o sube el PDF. La IA la lee y la compara con los albaranes de ese proveedor.</p>
    <label class="btn outline block" style="cursor:pointer">${I("camera")} Elegir foto o PDF de la factura<input type="file" id="ff" accept="image/*,application/pdf" multiple hidden></label>
    <div id="ffn" class="small muted" style="margin-top:6px"></div>
    ${window.IA ? `<button class="btn olive block mt-s" id="fia" disabled>${I("file")} Leer la factura con IA</button>` : ""}<div id="fres"></div>
    <div class="g g2 mt"><label class="field"><span>Proveedor</span><select class="input" id="fp">${provs.map((x) => `<option ${x === prov ? "selected" : ""}>${esc(x)}</option>`).join("")}<option value="__otro">Otro…</option></select></label><label class="field"><span>Nº de factura</span><input class="input" id="fn"></label>
    <label class="field"><span>Fecha</span><input class="input" type="date" id="ffe" value="${mes ? mes + "-" + String(new Date(+mes.slice(0, 4), +mes.slice(5), 0).getDate()).padStart(2, "0") : today()}"></label><label class="field"><span>Base imponible (sin IVA) €</span><input class="input" id="fb" inputmode="decimal" placeholder="0,00"></label>
    <label class="field"><span>Total con IVA € (opcional)</span><input class="input" id="ft" inputmode="decimal" placeholder="0,00"></label><label class="field"><span>Mes que factura</span><input class="input" type="month" id="fmes" value="${mes || today().slice(0, 7)}"></label></div>
    <div class="row mt" style="justify-content:flex-end"><button class="btn outline" data-close>Cancelar</button><button class="btn" id="fok">Guardar y comparar</button></div>`, (m) => {
    const sel = $("#fp", m); sel.onchange = () => { if (sel.value === "__otro") { const n = prompt("Nombre del proveedor"); if (n) { sel.insertAdjacentHTML("afterbegin", `<option>${esc(n)}</option>`); sel.value = n; } else sel.value = provs[0]; } };
    $("#ffe", m).onchange = () => ($("#fmes", m).value = $("#ffe", m).value.slice(0, 7));
    $("#ff", m).onchange = async (e) => { archivos = []; for (const f of e.target.files) { if (f.size > 9e6) { toast("Archivo demasiado grande"); continue; } let d = await leerArchivo(f); if (f.type.startsWith("image/")) d = await reducirImg(d); archivos.push(d); } foto = archivos[0] || null; $("#ffn", m).textContent = archivos.length ? `${archivos.length} ${archivos.length === 1 ? "archivo listo" : "archivos listos"}` : ""; const b = $("#fia", m); if (b) b.disabled = !archivos.length; };
    const ia = $("#fia", m); if (ia) ia.onclick = async () => {
      ia.disabled = true; let s = 0; const t = setInterval(() => (ia.textContent = `Leyendo la factura… ${++s} s`), 1000); ia.textContent = "Leyendo la factura…";
      try {
        const d = await window.IA.leerFactura(archivos);
        if (d.proveedor) { const pv = sa(d.proveedor); const hit = provs.find((x) => sa(x) === pv || pv.includes(sa(x)) || sa(x).includes(pv)); const nombre = hit || d.proveedor; if (!hit) sel.insertAdjacentHTML("afterbegin", `<option>${esc(nombre)}</option>`); sel.value = nombre; }
        if (d.numero) $("#fn", m).value = d.numero;
        if (d.fecha && /^\d{4}-\d{2}-\d{2}$/.test(d.fecha)) { $("#ffe", m).value = d.fecha; $("#fmes", m).value = d.fecha.slice(0, 7); }
        const base = d.base ?? (d.total != null && d.iva != null ? d.total - d.iva : null);
        if (base != null) $("#fb", m).value = String(Math.round(base * 100) / 100).replace(".", ",");
        if (d.total != null) $("#ft", m).value = String(d.total).replace(".", ",");
        refs = d.albaranes || [];
        $("#fres", m).innerHTML = `<div class="note mt-s">${I("check")}<div><b>Factura leída en ${s} s.</b> ${refs.length ? `Incluye ${refs.length} ${refs.length === 1 ? "albarán" : "albaranes"}.` : "No detalla los albaranes."} Revisa los datos y guarda.${d.notas ? `<br><span class="tiny">${esc(d.notas)}</span>` : ""}</div></div>`;
      } catch (e) { $("#fres", m).innerHTML = `<div class="note warn mt-s">${I("info")}<div>${esc(e.message)}. Rellénala a mano.</div></div>`; }
      clearInterval(t); ia.disabled = false; ia.textContent = "Volver a leer con IA";
    };
    $("#fok", m).onclick = () => {
      const p = sel.value, b = num($("#fb", m).value), mesF = $("#fmes", m).value; if (!p || p === "__otro") return toast("Elige el proveedor"); if (!b) return toast("Pon la base imponible (sin IVA)"); if (!mesF) return toast("Elige el mes");
      const n = $("#fn", m).value.trim();
      if (n && facturasReales().some((x) => x.proveedor === p && normN(x.numero) === normN(n))) return toast("Esa factura ya está subida");
      S.facturas.push({ id: uid(), proveedor: p, mes: mesF, importe: b, total: num($("#ft", m).value) || null, numero: n, fecha: $("#ffe", m).value, foto: foto && foto.length < 900000 ? foto : null, albaranes: refs.map((x) => ({ numero: x.numero || "", importe: x.importe ?? null })) });
      save(); closeModal(); FMES = mesF; const c = cuadre(mesF).find((x) => x.p === p); toast(c && c.estado === "ok" ? "La factura cuadra con los albaranes" : c && c.dif != null ? `Diferencia con los albaranes: ${eur(c.dif)}` : "Factura guardada");
      location.hash = "#compras?t=facturas"; render(); setTimeout(() => facturaModal(p, mesF), 50);
    };
  });
}
// Comparativa por meses: total y por proveedor (o tipo de gasto), mes del periodo elegido y los 4 anteriores
function comparativaMeses() {
  const base = new Date(rango(GP.ref, "mes")[0] + "T12:00");
  const meses = Array.from({ length: 5 }, (_, i) => { const d = new Date(base.getFullYear(), base.getMonth() - 4 + i, 1); return rango(iso(d), "mes"); });
  const porMes = meses.map((r) => { const o = {}; albEn(r).forEach((x) => (o[x.proveedor] = (o[x.proveedor] || 0) + totAlb(x))); gastosMano(r).forEach((g) => (o[g.categoria] = (o[g.categoria] || 0) + g.importe)); return o; });
  const provs = [...new Set(porMes.flatMap((o) => Object.keys(o)))].sort((x, y) => (porMes[4][y] || 0) - (porMes[4][x] || 0) || (porMes[3][y] || 0) - (porMes[3][x] || 0));
  const tot = porMes.map((o) => Object.values(o).reduce((s, v) => s + v, 0));
  const nm = (r) => MESES[new Date(r[0] + "T12:00").getMonth()].slice(0, 3);
  const vari = (a2, b2) => { if (!b2) return a2 ? '<span class="muted" title="El mes anterior no hay gastos de esto">sin datos</span>' : ""; const d = (a2 - b2) / b2 * 100; if (Math.abs(d) < 0.5) return '<span class="muted">=</span>'; return `<span style="color:${d > 0 ? "var(--red)" : "var(--olive)"};font-weight:600">${d > 0 ? "▲" : "▼"} ${Math.abs(d).toFixed(0)} %</span>`; };
  const mesN = MESES[base.getMonth()], antN = MESES[new Date(base.getFullYear(), base.getMonth() - 1, 1).getMonth()];
  const top = provs.slice(0, 3).filter((p) => porMes[4][p]);
  return `<div class="card pad0 mt"><div class="card-h" style="padding:18px 20px 0"><h2>Comparativa por meses</h2><span class="tiny muted">Albaranes y gastos a mano, sin IVA</span></div>
    <div style="padding:2px 20px 12px;font-size:14.5px">En <b>${mesN}</b> lleváis <b class="num">${eur(tot[4])}</b> ${tot[3] ? `${vari(tot[4], tot[3])} <span class="muted">que en ${antN} (${eur(tot[3])})</span>` : `<span class="muted">· aún no hay gastos de ${antN} con los que comparar</span>`}${top.length ? `<div class="small muted" style="margin-top:4px">${top.map((p) => `${esc(p)}: <b style="color:var(--ink)">${eur(porMes[4][p])}</b>${porMes[3][p] ? ` (en ${antN} ${eur(porMes[3][p])})` : ""}`).join(" · ")}</div>` : ""}</div>
    <div class="scroll"><table class="tbl"><thead><tr><th>Proveedor / tipo</th>${meses.map((r, i) => `<th class="r" style="${i === 4 ? "color:var(--teal)" : ""}">${nm(r)}</th>`).join("")}<th class="r">vs. ${antN.slice(0, 3)}</th></tr></thead><tbody>
    ${provs.map((p) => `<tr><td><b>${esc(p)}</b></td>${porMes.map((o, i) => `<td class="r num" style="${i === 4 ? "font-weight:700" : "color:var(--muted)"}">${o[p] ? eur(o[p]) : "—"}</td>`).join("")}<td class="r">${vari(porMes[4][p] || 0, porMes[3][p] || 0)}</td></tr>`).join("") || `<tr><td class="muted" colspan="7">Aún no hay gastos.</td></tr>`}
    </tbody><tfoot><tr><td>Total</td>${tot.map((v, i) => `<td class="r num" style="${i === 4 ? "" : "color:var(--muted)"}">${v ? eur(v) : "—"}</td>`).join("")}<td class="r">${vari(tot[4], tot[3])}</td></tr></tfoot></table></div>
    <p class="tiny muted" style="padding:0 20px 16px">El mes en curso va hasta hoy, así que puede salir más bajo que los anteriores. Con las flechas de arriba cambias de mes.</p></div>`;
}
const CAT_GASTO = ["Luz", "Agua", "Gas", "Alquiler", "Teléfono e internet", "Mantenimiento y arreglos", "Limpieza", "Súper sin albarán", "Seguros", "Gestoría", "Otros"];
function gastoModal(g) {
  const nuevo = !g; g = g || { fecha: today(), concepto: "", categoria: "Otros", importe: "", nota: "" };
  modal(`<h2>${nuevo ? "Añadir gasto" : "Gasto"}</h2>
    <div class="g g2"><label class="field"><span>Concepto</span><input class="input" id="gc" value="${esc(g.concepto)}" placeholder="Ej. Recibo de la luz"></label><label class="field"><span>Tipo</span><select class="input" id="gt">${CAT_GASTO.map((c) => `<option ${c === g.categoria ? "selected" : ""}>${c}</option>`).join("")}</select></label>
    <label class="field"><span>Fecha</span><input class="input" type="date" id="gf" value="${g.fecha}"></label><label class="field"><span>Importe pagado (con IVA) €</span><input class="input" id="gi" inputmode="decimal" value="${g.importe === "" ? "" : String(g.importe).replace(".", ",")}" placeholder="0,00"></label>
    <label class="field"><span>IVA incluido</span><select class="input" id="gv">${[[21, "21 %"], [10, "10 %"], [4, "4 %"], [0, "Sin IVA / sin factura"]].map(([v, n]) => `<option value="${v}" ${(g.iva ?? 21) === v ? "selected" : ""}>${n}</option>`).join("")}</select></label></div>
    <label class="field mt"><span>Nota (opcional)</span><input class="input" id="gn" value="${esc(g.nota || "")}"></label>
    <div class="row mt" style="justify-content:flex-end">${nuevo ? "" : `<button class="btn outline" id="gdel" style="color:var(--red);margin-right:auto">Borrar</button>`}<button class="btn outline" data-close>Cancelar</button><button class="btn" id="gok">Guardar</button></div>`, (m) => {
    $("#gc", m).focus();
    $("#gok", m).onclick = () => { const o = { concepto: $("#gc", m).value.trim(), categoria: $("#gt", m).value, fecha: $("#gf", m).value, importe: num($("#gi", m).value), iva: +$("#gv", m).value, nota: $("#gn", m).value.trim() }; if (!o.concepto) return toast("Escribe el concepto"); if (!o.importe) return toast("Pon el importe"); if (!o.fecha) return toast("Pon la fecha");
      if (nuevo) S.facturas.push({ id: uid(), tipo: "gasto", proveedor: o.categoria, mes: o.fecha.slice(0, 7), ...o }); else Object.assign(g, o, { proveedor: o.categoria, mes: o.fecha.slice(0, 7) }); save(); closeModal(); toast("Gasto guardado"); render(); };
    const d = $("#gdel", m); if (d) d.onclick = () => { if (!d.dataset.s) { d.dataset.s = 1; d.textContent = "¿Seguro?"; return; } S.facturas = S.facturas.filter((x) => x.id !== g.id); save(); closeModal(); render(); };
  });
}

/* ---------- Gastos por día, semana o mes ---------- */
const GP = { modo: "semana", ref: today() };

/* ---------- Gastos fijos, gastos del día e IVA trimestral ---------- */
// Importes de gastos fijos y del día: lo que se paga, IVA incluido. Albaranes y facturas de proveedor: base sin IVA.
let DMES = null; const IVAQ = { y: +today().slice(0, 4), q: Math.floor((+today().slice(5, 7) - 1) / 3) + 1 };
const CAT_FIJO = ["Alquiler", "Luz", "Agua", "Gas", "Teléfono e internet", "Seguros", "Gestoría", "Programas y licencias", "Préstamo o leasing", "Basuras e impuestos", "Mantenimiento", "Otros"];
const CADA = { 1: "Cada mes", 3: "Cada trimestre", 12: "Cada año" };
const IVA_VENTAS = 10; // hostelería: 10 %
const cuota = (total, iva) => total - total / (1 + (iva || 0) / 100);
const fijos = () => S.facturas.filter((f) => f.tipo === "fijo");
const fijoActivo = (f, mes) => (!f.desde || f.desde <= mes) && (!f.hasta || f.hasta >= mes);
const fijoMes = (f) => (+f.importe || 0) / (+f.cada || 1);
const fijosMes = (mes) => fijos().filter((f) => fijoActivo(f, mes)).reduce((a, f) => a + fijoMes(f), 0);
const mesMas = (mes, n) => { const d = new Date(mes + "-15T12:00"); d.setMonth(d.getMonth() + n); return d.toISOString().slice(0, 7); };
const nomMes = (mes) => `${MESES[+mes.slice(5) - 1]} ${mes.slice(0, 4)}`;
const cajaMes = (mes) => (S.caja || []).filter((c) => c.fecha.startsWith(mes)).reduce((a, c) => a + ventasCaja(c), 0);
function ivaDe(meses) {
  let rep = 0, ventas = 0, prov = 0, provB = 0, estim = false, fij = 0, dia = 0;
  meses.forEach((mes) => {
    const v = cajaMes(mes); ventas += v; rep += cuota(v, IVA_VENTAS);
    const ps = new Set([...S.albaranes.filter((a) => a.fecha.startsWith(mes)).map((a) => a.proveedor), ...facturasReales().filter((f) => f.mes === mes).map((f) => f.proveedor)]);
    ps.forEach((p) => {
      const fs = facturasReales().filter((f) => f.mes === mes && f.proveedor === p);
      if (fs.length) fs.forEach((f) => { provB += +f.importe || 0; if (f.total) prov += f.total - f.importe; else { prov += (+f.importe || 0) * 0.1; estim = true; } });
      else { const b = S.albaranes.filter((a) => a.fecha.startsWith(mes) && a.proveedor === p).reduce((a, x) => a + totAlb(x), 0); provB += b; prov += b * 0.1; estim = true; }
    });
    fijos().filter((f) => fijoActivo(f, mes)).forEach((f) => (fij += cuota(fijoMes(f), f.iva ?? 21)));
    S.facturas.filter((g) => g.tipo === "gasto" && g.fecha && g.fecha.startsWith(mes)).forEach((g) => (dia += cuota(+g.importe || 0, g.iva ?? 21)));
  });
  const sop = prov + fij + dia;
  return { rep, sop, res: rep - sop, ventas, prov, provB, fij, dia, estim };
}
const mesesQ = (y, q) => [0, 1, 2].map((i) => `${y}-${String((q - 1) * 3 + i + 1).padStart(2, "0")}`);
const PLAZO = { 1: "20 de abril", 2: "20 de julio", 3: "20 de octubre", 4: "30 de enero" };
function qActual() { const y = +today().slice(0, 4), q = Math.floor((+today().slice(5, 7) - 1) / 3) + 1; const ini = new Date(`${mesesQ(y, q)[0]}-01T00:00`), fin = new Date(ini); fin.setMonth(fin.getMonth() + 3); const frac = Math.min(1, Math.max(0.02, (Date.now() - ini) / (fin - ini))); return { y, q, frac, ...ivaDe(mesesQ(y, q)) }; }

let KMES = null; // mes que se mira en el resumen de Gastos
function datosMes(mes, hasta) { // hasta = día del mes hasta el que se cuenta (para comparar lo mismo)
  const dMes = new Date(+mes.slice(0, 4), +mes.slice(5), 0).getDate(), h = Math.min(hasta || dMes, dMes), r = [mes + "-01", mes + "-" + String(h).padStart(2, "0")], parte = h / dMes;
  const v = (S.caja || []).filter((c) => c.fecha >= r[0] && c.fecha <= r[1]).reduce((a, c) => a + ventasCaja(c), 0), varb = sumEn(r), fm = fijosMes(mes);
  const fijBase = fijos().filter((f) => fijoActivo(f, mes)).reduce((a, f) => a + fijoMes(f) - cuota(fijoMes(f), f.iva ?? 21), 0);
  const varBase = albEn(r).reduce((a, x) => a + totAlb(x), 0) + gastosMano(r).reduce((a, g) => a + (g.importe - cuota(g.importe, g.iva ?? 21)), 0);
  return { v, varb, fm, gastos: varb + fm * parte, resul: v / (1 + IVA_VENTAS / 100) - varBase - fijBase * parte };
}
function kpiGastos() {
  const mes = KMES || today().slice(0, 7), ant = mesMas(mes, -1), esHoy = mes === today().slice(0, 7), hd = esHoy ? +today().slice(8) : 0;
  const d = Object.assign(datosMes(mes, hd), { esHoy }), a = datosMes(ant, hd), full = datosMes(mes);
  const tramo = esHoy ? `${hd === 1 ? "1" : "1–" + hd} ${MESES[+ant.slice(5) - 1].slice(0, 3)}` : MESES[+ant.slice(5) - 1];
  const y = +mes.slice(0, 4), q = Math.floor((+mes.slice(5) - 1) / 3) + 1, qa = qActual(), esQa = y === qa.y && q === qa.q;
  const iq = esQa ? qa.res / qa.frac : ivaDe(mesesQ(y, q)).res;
  const cmp = (x, y2, maloSiSube) => { if (!y2) return `<span class="muted">${tramo}: sin datos</span>`; const p2 = (x - y2) / Math.abs(y2) * 100, sube = p2 > 0, malo = maloSiSube ? sube : !sube; return `<span style="color:${Math.abs(p2) < 0.5 ? "inherit" : malo ? "var(--red)" : "#2F6B3A"}">${sube ? "▲" : "▼"} ${Math.abs(Math.round(p2))} %</span> <span class="muted">vs ${tramo} (${eur(y2)})</span>`; };
  return `<div class="between mt" style="flex-wrap:wrap;gap:10px"><div class="row"><button class="btn sm outline" data-km="${ant}" aria-label="Mes anterior">${I("back")}</button><b style="font-size:16px;min-width:170px;text-align:center">${nomMes(mes)}</b><button class="btn sm outline" data-km="${mesMas(mes, 1)}" aria-label="Mes siguiente" ${d.esHoy ? "disabled" : ""}>${I("next")}</button>${d.esHoy ? "" : `<button class="link small" data-km="">Volver a este mes</button>`}</div><span class="small muted">${d.esHoy ? `Mes en curso: se compara con los mismos días de ${MESES[+ant.slice(5) - 1]}` : "Mes cerrado"}</span></div>
  <div class="kg mt-s">
    <div class="kg-i"><small>Ventas${d.esHoy ? " hasta hoy" : ""}</small><b class="num">${eur(d.v)}</b><span>${d.v || a.v ? cmp(d.v, a.v, false) : "sin cierres de caja"}</span></div>
    <div class="kg-i"><small>Gastos${d.esHoy ? " hasta hoy" : ""}</small><b class="num">${eur(d.gastos)}</b><span>${eur(d.varb)} variables · ${eur(d.gastos - d.varb)} fijos${d.esHoy ? ` (de ${eur(full.fm)} del mes)` : ""}</span><span>${d.gastos || a.gastos ? cmp(d.gastos, a.gastos, true) : ""}</span></div>
    <div class="kg-i"><small>Resultado${d.esHoy ? " hasta hoy" : ""}</small><b class="num" style="color:${d.resul >= 0 ? "#2F6B3A" : "var(--red)"}">${eur(d.resul)}</b><span>ventas menos gastos, sin IVA ni nóminas</span><span>${d.v || a.v ? cmp(d.resul, a.resul, false) : ""}</span></div>
    <a class="kg-i" href="#compras?t=iva"><small>IVA del ${q}.º trimestre${esQa ? "" : " de " + y}</small><b class="num">${eur(Math.abs(iq))}</b><span>${iq >= 0 ? "a pagar" : "a compensar"}${esQa ? " si sigue así" : ""} · plazo ${PLAZO[q]}</span></a>
  </div>`;
}

function vFijos() {
  const mes = today().slice(0, 7), fs = fijos().slice().sort((a, b) => fijoMes(b) - fijoMes(a));
  const act = fs.filter((f) => fijoActivo(f, mes)), alMes = act.reduce((a, f) => a + fijoMes(f), 0);
  const hoyD = +today().slice(8), prox = act.filter((f) => f.dia).map((f) => { let m = mes; if (+f.dia < hoyD) m = mesMas(mes, 1); return { f, fecha: `${m}-${String(f.dia).padStart(2, "0")}` }; }).filter((x) => { const k = (+x.f.cada || 1); if (k === 1) return true; const d = x.f.desde || mes; const diff = (+x.fecha.slice(0, 4) - +d.slice(0, 4)) * 12 + (+x.fecha.slice(5, 7) - +d.slice(5, 7)); return diff % k === 0; }).sort((a, b) => a.fecha.localeCompare(b.fecha)).slice(0, 6);
  const porCat = {}; act.forEach((f) => (porCat[f.categoria] = (porCat[f.categoria] || 0) + fijoMes(f)));
  return `<div class="gx-grid mt"><div class="card pad0"><div class="card-h" style="padding:18px 20px 0"><h2>Gastos fijos</h2><button class="btn sm outline" data-fjn="1">${I("plus")} Añadir gasto fijo</button></div>
    ${fs.length ? `<table class="tbl esc-t"><thead><tr><th>Concepto</th><th>Tipo</th><th>Se paga</th><th class="r">Importe</th><th class="r">IVA</th><th class="r">Al mes</th></tr></thead><tbody>${fs.map((f) => { const on = fijoActivo(f, mes); return `<tr class="click" data-fj="${f.id}" style="${on ? "" : "opacity:.5"}"><td>${esc(f.concepto)}${on ? "" : ' <span class="tiny muted">· de baja</span>'}${f.dia ? `<div class="tiny muted">día ${f.dia}</div>` : ""}</td><td class="muted">${esc(f.categoria)}</td><td class="muted">${CADA[f.cada || 1]}</td><td class="r num">${eur(f.importe)}</td><td class="r num muted">${f.iva ? f.iva + " %" : "—"}</td><td class="r num"><b>${eur(fijoMes(f))}</b></td></tr>`; }).join("")}</tbody><tfoot><tr><td colspan="5">Total al mes</td><td class="r num">${eur(alMes)}</td></tr></tfoot></table>`
    : `<div class="empty" style="margin:16px 20px 20px">Apunta lo que pagas siempre: alquiler, luz, seguros, gestoría, programas… y se suma solo cada mes.</div>`}</div>
    <div style="display:flex;flex-direction:column;gap:20px;min-width:0">
      <div class="card"><div class="kg2"><div><small>Al mes</small><b class="num">${eur(alMes)}</b></div><div><small>Al año</small><b class="num">${eur(alMes * 12)}</b></div></div>
        ${Object.keys(porCat).length ? `<div class="bars" style="margin-top:16px">${Object.entries(porCat).sort((a, b) => b[1] - a[1]).map(([c, v]) => `<div class="barrow"><span>${esc(c)}</span><div class="bar"><i style="width:${(v / alMes) * 100}%"></i></div><b class="num" style="text-align:right">${eur(v)}</b></div>`).join("")}</div>` : ""}</div>
      <div class="card"><div class="card-h"><h2>Próximos cobros</h2></div>${prox.length ? `<ul class="cp-list">${prox.map((x) => `<li class="between" style="padding:9px 0;border-bottom:1px solid #F0EADD;font-size:14px"><span>${esc(x.f.concepto)} <span class="muted small">· ${fechaCorta(x.fecha)}</span></span><b class="num">${eur(x.f.importe)}</b></li>`).join("")}</ul>` : `<p class="small muted">Pon el día de cobro en cada gasto fijo y aquí verás los próximos.</p>`}</div>
    </div></div>`;
}
function fijoModal(f) {
  const nuevo = !f; f = f || { concepto: "", categoria: "Alquiler", importe: "", iva: 21, cada: 1, dia: "", desde: today().slice(0, 7), hasta: "" };
  modal(`<h2>${nuevo ? "Nuevo gasto fijo" : esc(f.concepto)}</h2>
    <div class="g g2"><label class="field"><span>Concepto</span><input class="input" id="fjc" value="${esc(f.concepto)}" placeholder="Ej. Alquiler del local"></label><label class="field"><span>Tipo</span><select class="input" id="fjt">${CAT_FIJO.map((c) => `<option ${c === f.categoria ? "selected" : ""}>${c}</option>`).join("")}</select></label>
    <label class="field"><span>Importe de cada pago (con IVA) €</span><input class="input" id="fji" inputmode="decimal" value="${f.importe === "" ? "" : String(f.importe).replace(".", ",")}" placeholder="0,00"></label><label class="field"><span>IVA incluido</span><select class="input" id="fjv">${[[21, "21 %"], [10, "10 %"], [4, "4 %"], [0, "Sin IVA (seguros, préstamos…)"]].map(([v, n]) => `<option value="${v}" ${(f.iva ?? 21) === v ? "selected" : ""}>${n}</option>`).join("")}</select></label>
    <label class="field"><span>Se paga</span><select class="input" id="fjk">${Object.entries(CADA).map(([k, n]) => `<option value="${k}" ${+k === +(f.cada || 1) ? "selected" : ""}>${n}</option>`).join("")}</select></label><label class="field"><span>Día de cobro (opcional)</span><input class="input" id="fjd" type="number" min="1" max="31" value="${f.dia || ""}" placeholder="1"></label>
    <label class="field"><span>Desde</span><input class="input" id="fjs" type="month" value="${f.desde || ""}"></label><label class="field"><span>Hasta (si se da de baja)</span><input class="input" id="fjh" type="month" value="${f.hasta || ""}"></label></div>
    <p class="tiny muted">Si se paga cada trimestre o cada año, la app lo reparte entre los meses para que veas el gasto real de cada mes.</p>
    <div class="row mt" style="justify-content:flex-end">${nuevo ? "" : `<button class="btn outline" id="fjx" style="color:var(--red);margin-right:auto">Borrar</button>`}<button class="btn outline" data-close>Cancelar</button><button class="btn" id="fjok">Guardar</button></div>`, (m) => {
    $("#fjok", m).onclick = () => {
      const o = { concepto: $("#fjc", m).value.trim(), categoria: $("#fjt", m).value, importe: num($("#fji", m).value), iva: +$("#fjv", m).value, cada: +$("#fjk", m).value, dia: +$("#fjd", m).value || "", desde: $("#fjs", m).value || today().slice(0, 7), hasta: $("#fjh", m).value || "" };
      if (!o.concepto) return toast("Escribe el concepto"); if (!o.importe) return toast("Pon el importe");
      if (nuevo) S.facturas.push({ id: uid(), tipo: "fijo", proveedor: o.concepto, mes: o.desde, ...o }); else Object.assign(f, o, { proveedor: o.concepto, mes: o.desde });
      save(); closeModal(); toast("Gasto fijo guardado"); render();
    };
    const x = $("#fjx", m); if (x) x.onclick = () => { if (!x.dataset.s) { x.dataset.s = 1; x.textContent = "¿Seguro?"; return; } S.facturas = S.facturas.filter((y) => y.id !== f.id); save(); closeModal(); render(); };
  });
}

function vDiarios() {
  const mes = DMES || today().slice(0, 7), gm = gastosMano([mes + "-01", mes + "-31"]).sort((a, b) => b.fecha.localeCompare(a.fecha));
  const tot = gm.reduce((a, g) => a + g.importe, 0), iv = gm.reduce((a, g) => a + cuota(g.importe, g.iva ?? 21), 0);
  const porCat = {}; gm.forEach((g) => (porCat[g.categoria] = (porCat[g.categoria] || 0) + g.importe));
  return `<div class="between mt" style="flex-wrap:wrap;gap:10px"><div class="row"><button class="btn sm outline" data-dm="${mesMas(mes, -1)}" aria-label="Mes anterior">${I("back")}</button><b style="font-size:16px;min-width:170px;text-align:center">${nomMes(mes)}</b><button class="btn sm outline" data-dm="${mesMas(mes, 1)}" aria-label="Mes siguiente" ${mes >= today().slice(0, 7) ? "disabled" : ""}>${I("next")}</button></div><button class="btn sm outline" data-gnew="1">${I("plus")} Añadir gasto</button></div>
    <div class="gx-grid mt"><div class="card pad0"><div class="card-h" style="padding:18px 20px 0"><h2>Gastos del día</h2><span class="tiny muted">Lo que se paga sin albarán</span></div>
      ${gm.length ? `<table class="tbl esc-t"><thead><tr><th>Fecha</th><th>Concepto</th><th>Tipo</th><th class="r">IVA</th><th class="r">Importe</th></tr></thead><tbody>${gm.map((g) => `<tr class="click" data-gma="${g.id}"><td class="muted">${fechaCorta(g.fecha)}</td><td>${esc(g.concepto)}${g.nota ? ` <span class="small muted">· ${esc(g.nota)}</span>` : ""}</td><td class="muted">${esc(g.categoria)}</td><td class="r num muted">${(g.iva ?? 21) ? (g.iva ?? 21) + " %" : "—"}</td><td class="r num"><b>${eur(g.importe)}</b></td></tr>`).join("")}</tbody><tfoot><tr><td colspan="4">Total del mes</td><td class="r num">${eur(tot)}</td></tr></tfoot></table>`
      : `<div class="empty" style="margin:16px 20px 20px">Un arreglo, una compra en el súper sin albarán, la gasolina de la furgoneta… apúntalo aquí.</div>`}</div>
      <div class="card"><div class="kg2"><div><small>Total del mes</small><b class="num">${eur(tot)}</b></div><div><small>IVA que te puedes deducir</small><b class="num">${eur(iv)}</b></div></div>
        ${Object.keys(porCat).length ? `<div class="bars" style="margin-top:16px">${Object.entries(porCat).sort((a, b) => b[1] - a[1]).map(([c, v]) => `<div class="barrow"><span>${esc(c)}</span><div class="bar"><i style="width:${(v / tot) * 100}%"></i></div><b class="num" style="text-align:right">${eur(v)}</b></div>`).join("")}</div>` : ""}
        <p class="tiny muted" style="margin-top:14px">Solo se deduce el IVA si te dan factura a nombre del restaurante; un ticket simple no vale.</p></div></div>`;
}

function vIva() {
  const { y, q } = IVAQ, ya = qActual();
  const cards = [1, 2, 3, 4].map((k) => {
    const d = ivaDe(mesesQ(y, k)), esActual = y === ya.y && k === ya.q, futuro = y > ya.y || (y === ya.y && k > ya.q);
    const val = esActual ? d.res / ya.frac : d.res;
    return `<button class="iva-q ${k === q ? "on" : ""} ${futuro ? "fut" : ""}" data-iq="${k}"><span class="iva-t">${k}.º trimestre <span class="muted">· ${MESES[(k - 1) * 3].slice(0, 3)}–${MESES[(k - 1) * 3 + 2].slice(0, 3)}</span></span>
      ${futuro ? `<b class="num muted">—</b><span class="small muted">Aún no ha empezado</span>` : `<b class="num">${eur(Math.abs(val))}</b><span class="small ${val >= 0 ? "" : "ok"}">${val >= 0 ? "a pagar" : "a compensar"}${esActual ? " si sigue así" : ""}</span>`}
      <span class="tiny muted">Plazo: ${PLAZO[k]}${k === 4 ? " de " + (y + 1) : ""}${esActual ? " · en curso" : futuro ? "" : " · cerrado"}</span></button>`;
  }).join("");
  const d = ivaDe(mesesQ(y, q)), esActual = y === ya.y && q === ya.q;
  const semanas = esActual ? Math.max(1, Math.round((1 - ya.frac) * 13)) : 0, proy = esActual ? d.res / ya.frac : d.res;
  const fila = (t, sub, base, iv, neg) => `<tr><td>${t}${sub ? `<div class="tiny muted">${sub}</div>` : ""}</td><td class="r num muted">${base == null ? "—" : eur(base)}</td><td class="r num">${neg ? "−" : ""}${eur(iv)}</td></tr>`;
  return `<div class="between mt" style="flex-wrap:wrap;gap:10px"><div class="row"><button class="btn sm outline" data-iy="-1" aria-label="Año anterior">${I("back")}</button><b style="font-size:16px;min-width:90px;text-align:center">${y}</b><button class="btn sm outline" data-iy="1" aria-label="Año siguiente" ${y >= ya.y ? "disabled" : ""}>${I("next")}</button></div><span class="small muted">IVA de las ventas (10 %) menos el IVA de lo que pagas</span></div>
    <div class="iva-qs mt">${cards}</div>
    <div class="gx-grid mt"><div class="card pad0"><div class="card-h" style="padding:18px 20px 0"><h2>${q}.º trimestre de ${y}</h2><span class="tiny muted">${mesesQ(y, q).map((m) => MESES[+m.slice(5) - 1]).join(", ")}</span></div>
      <table class="tbl esc-t"><thead><tr><th>Concepto</th><th class="r">Base</th><th class="r">IVA</th></tr></thead><tbody>
      ${fila("IVA de las ventas", "Cierres de caja · 10 %", d.ventas / (1 + IVA_VENTAS / 100), d.rep)}
      ${fila("Compras a proveedores", d.estim ? "Con factura cuando la hay; si no, se estima un 10 % sobre los albaranes" : "Según las facturas", d.provB, d.prov, true)}
      ${fila("Gastos fijos", "Alquiler, luz, programas…", null, d.fij, true)}
      ${fila("Gastos del día", "Con factura a nombre del restaurante", null, d.dia, true)}
      </tbody><tfoot><tr><td>${d.res >= 0 ? "A pagar" : "A compensar"}${esActual ? " hasta hoy" : ""}</td><td></td><td class="r num">${eur(Math.abs(d.res))}</td></tr></tfoot></table>
      <p class="tiny muted" style="padding:0 20px 16px">Cálculo orientativo con los datos de la app (caja, albaranes, facturas y gastos). El importe exacto lo calcula tu gestoría en el modelo 303.</p></div>
      <div style="display:flex;flex-direction:column;gap:20px;min-width:0">
        ${esActual ? `<div class="card"><small class="muted">Si el trimestre sigue igual</small><div class="num" style="font-family:var(--serif);font-size:42px;font-weight:600;line-height:1.1;margin:4px 0">${eur(Math.max(0, proy))}</div><p class="small muted" style="margin:0">${proy > 0 ? `a pagar antes del ${PLAZO[q]}. Para que no te pille, aparta unos <b style="color:var(--ink)">${eur(Math.max(0, proy - d.res) / semanas)}</b> a la semana.` : "No tendrías que pagar: compensas para el siguiente trimestre."}</p></div>` : ""}
        <div class="card"><div class="card-h"><h2>Mes a mes</h2></div><table class="tbl esc-t"><tbody>${mesesQ(y, q).map((m) => { const x = ivaDe([m]); return `<tr><td>${MESES[+m.slice(5) - 1]}</td><td class="r num muted">ventas ${eur(x.ventas)}</td><td class="r num"><b>${eur(x.res)}</b></td></tr>`; }).join("")}</tbody></table></div>
      </div></div>`;
}
function rango(ref, modo = GP.modo) {
  if (modo === "dia") return [ref, ref];
  if (modo === "semana") { const l = lunesDe(ref); return [l, addDays(l, 6)]; }
  const d = new Date(ref + "T12:00"); const a = iso(new Date(d.getFullYear(), d.getMonth(), 1)); const b = iso(new Date(d.getFullYear(), d.getMonth() + 1, 0)); return [a, b];
}
function mover(ref, n, modo = GP.modo) { if (modo === "dia") return addDays(ref, n); if (modo === "semana") return addDays(ref, 7 * n); const d = new Date(ref + "T12:00"); return iso(new Date(d.getFullYear(), d.getMonth() + n, 1)); }
const albEn = ([a, b]) => S.albaranes.filter((x) => x.fecha >= a && x.fecha <= b);
const sumEn = (r) => albEn(r).reduce((s, x) => s + totAlb(x), 0) + gastosMano(r).reduce((s, x) => s + x.importe, 0);
function nombreRango([a, b], modo = GP.modo) {
  if (modo === "dia") return a === today() ? "Hoy" : fechaLarga(a);
  if (modo === "semana") return `Semana del ${fechaCorta(a)} al ${fechaCorta(b)}`;
  const d = new Date(a + "T12:00"); return `${MESES[d.getMonth()].charAt(0).toUpperCase() + MESES[d.getMonth()].slice(1)} ${d.getFullYear()}`;
}
function gastos() {
  const r = rango(GP.ref), prev = rango(mover(GP.ref, -1)), tot = sumEn(r), tPrev = sumEn(prev);
  const serie = Array.from({ length: 8 }, (_, i) => { const ref = mover(GP.ref, i - 7); const rr = rango(ref); return { ref, rr, v: sumEn(rr) }; });
  const mx = Math.max(1, ...serie.map((s) => s.v));
  const lbl = (s) => { const d = new Date(s.rr[0] + "T12:00"); return GP.modo === "dia" ? `${DIAS[d.getDay()]} ${d.getDate()}` : GP.modo === "semana" ? `${d.getDate()} ${MESES[d.getMonth()].slice(0, 3)}` : MESES[d.getMonth()].slice(0, 3); };
  const al = albEn(r).sort((a, b) => b.fecha.localeCompare(a.fecha)), gm = gastosMano(r).sort((a, b) => b.fecha.localeCompare(a.fecha));
  const porProv = {}; al.forEach((a) => (porProv[a.proveedor] = (porProv[a.proveedor] || 0) + totAlb(a))); gm.forEach((g) => (porProv[g.categoria] = (porProv[g.categoria] || 0) + g.importe));
  const pp = Object.entries(porProv).sort((a, b) => b[1] - a[1]); const mp = Math.max(1, ...pp.map((x) => x[1]));
  const actual = rango(today());
  const dif = tPrev ? (tot - tPrev) / tPrev * 100 : null;
  return `<div class="between mt" style="flex-wrap:wrap">
    <div class="seg">${[["dia", "Día"], ["semana", "Semana"], ["mes", "Mes"]].map(([k, n]) => `<button class="${GP.modo === k ? "on" : ""}" data-gm="${k}">${n}</button>`).join("")}</div>
    <div class="row"><button class="btn sm outline" data-gs="-1" aria-label="Anterior">${I("back")}</button><b style="font-size:15px;min-width:220px;text-align:center">${nombreRango(r)}</b><button class="btn sm outline" data-gs="1" aria-label="Siguiente">${I("next")}</button>${r[0] !== actual[0] ? `<button class="link" data-gs="0">Ir a hoy</button>` : ""}</div></div>
  <div class="g g12 mt">
    <div class="card"><div class="eyebrow">Gasto ${GP.modo === "dia" ? "del día" : GP.modo === "semana" ? "de la semana" : "del mes"}</div>
      <div class="num" style="font-family:var(--serif);font-size:48px;font-weight:600;margin:6px 0 4px">${eur(tot)}</div>
      <div class="small muted">${al.length} albaranes${gm.length ? ` + ${gm.length} ${gm.length === 1 ? "gasto" : "gastos"} a mano` : ""} · ${dif === null ? "sin datos del periodo anterior" : `<span style="color:${dif > 0 ? "var(--red)" : "var(--olive)"};font-weight:600">${dif > 0 ? "▲" : "▼"} ${Math.abs(dif).toFixed(0)} %</span> que ${GP.modo === "dia" ? "el día anterior" : GP.modo === "semana" ? "la semana anterior" : "el mes anterior"} (${eur(tPrev)})`}</div>
      <div class="bars mt-l">${pp.map(([p, v]) => `<div class="barrow"><span>${esc(p)}</span><div class="bar"><i style="width:${(v / mp) * 100}%"></i></div><b class="num" style="text-align:right">${eur(v)}</b></div>`).join("") || '<div class="empty small">No hay gastos en este periodo.</div>'}</div></div>
    <div class="card"><div class="card-h"><h2>${GP.modo === "dia" ? "Últimos 8 días" : GP.modo === "semana" ? "Últimas 8 semanas" : "Últimos 8 meses"}</h2><span class="tiny muted">Pulsa una barra para verla</span></div>
      <div class="vbars" style="height:200px">${serie.map((s, i) => `<button class="vb ${i === 7 ? "today" : ""}" data-gp="${s.ref}" style="background:none;border:0;padding:0;cursor:pointer"><b class="num" style="font-size:11px">${s.v ? Math.round(s.v).toLocaleString("es-ES") + " €" : ""}</b><i style="height:${Math.max(3, (s.v / mx) * 140)}px"></i><span>${lbl(s)}</span></button>`).join("")}</div></div>
  </div>
  ${comparativaMeses()}
  <div class="card pad0 mt"><div class="card-h" style="padding:18px 20px 0"><h2>Albaranes del periodo</h2></div>${al.length ? `<table class="tbl"><thead><tr><th>Fecha</th><th>Proveedor</th><th>Productos</th><th>Subido por</th><th class="r">Total</th></tr></thead><tbody>${al.map((a) => `<tr class="click" data-al="${a.id}"><td>${fechaCorta(a.fecha)}</td><td><b>${esc(a.proveedor)}</b></td><td class="small muted">${a.lineas.map((l) => esc(l[0])).join(", ")}</td><td>${esc(a.por)}</td><td class="r num"><b>${eur(totAlb(a))}</b></td></tr>`).join("")}</tbody><tfoot><tr><td colspan="4">Total albaranes</td><td class="r num">${eur(al.reduce((s, x) => s + totAlb(x), 0))}</td></tr></tfoot></table>` : '<div class="empty">Sin albaranes.</div>'}</div>`;
}

/* ---------- Costes ---------- */
let CFIL = "todos"; // filtro de la carta en escandallos
const normPl = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
function vCostes(q) {
  const sel = S.recetas.find((r) => r.id === q.get("r")) || S.recetas[0];
  // La carta entera, con su escandallo si lo tiene (se une por el nombre del plato)
  const usadas = new Set();
  const cats = (window.CARTA || []).map((c) => ({ nombre: c.nombre, platos: c.platos.map((pl) => { const r = S.recetas.find((x) => normPl(x.plato) === normPl(pl[0])); if (r) usadas.add(r.id); return { n: pl[0], p: pl[2], r, c: r ? costeReceta(r) : null }; }) }));
  const otras = S.recetas.filter((r) => !usadas.has(r.id));
  if (otras.length) cats.push({ nombre: "Fuera de carta", platos: otras.map((r) => ({ n: r.plato, p: r.precio, r, c: costeReceta(r) })) });
  const enCarta = cats.filter((c) => c.nombre !== "Fuera de carta").flatMap((c) => c.platos);
  const total = enCarta.length, hechos = enCarta.filter((x) => x.r && x.r.ingredientes.length).length, faltan = total - hechos;
  const rows = S.recetas.map((r) => ({ r, c: costeReceta(r) })).sort((a, b) => b.c.fc - a.c.fc);
  const ps = productos();
  let det = "";
  if (sel) {
    const c = costeReceta(sel); const sinIva = sel.precio / 1.1;
    const udQ = (ud) => (ud === "kg" ? "g" : ud === "l" ? "ml" : "ud");
    det = `<div class="card"><div class="card-h"><div><div class="eyebrow">Escandallo${c.rac > 1 ? ` · receta para ${c.rac} raciones` : ""}</div><h2 style="font-size:30px">${esc(sel.plato)}</h2></div><div class="row">${fcBadge(c.fc)}<button class="btn sm outline" id="redit">Editar</button></div></div>
      <div class="g g3" style="margin-bottom:16px"><div><div class="tiny muted">Coste por ración</div><b class="num" style="font-size:22px">${eur(c.coste)}</b></div><div><div class="tiny muted">Precio en carta (con IVA)</div><b class="num" style="font-size:22px">${eur(sel.precio)}</b></div><div><div class="tiny muted">Te deja por ración (sin IVA)</div><b class="num" style="font-size:22px;color:var(--olive)">${eur(sinIva - c.coste)}</b></div></div>
      <div style="overflow-x:auto;margin:0 -4px"><table class="tbl"><thead><tr><th>Ingrediente</th><th class="r">Precio</th><th class="r">Cantidad${c.rac > 1 ? " (receta)" : ""}</th><th class="r">Merma %</th><th class="r">Coste ración</th><th style="width:80px"></th></tr></thead><tbody>
      ${c.filas.map((f, i) => `<tr><td><b>${esc(f.n)}</b>${!f.p ? `<div class="tiny" style="color:var(--red)">Sin precio${window.IA ? ` · <button class="link tiny" data-est="${i}">Estimar con IA</button>` : ": ponlo a mano →"}</div>` : f.p.manual ? `<div class="tiny muted">${f.p.est ? `<span title="${esc(sel.ingredientes[i][6] || "")}" style="text-decoration:underline dotted;text-underline-offset:2px;cursor:help">Estimado por IA</span>` : "Puesto a mano"}${window.IA ? ` · <button class="link tiny" data-est="${i}">${f.p.est ? "Volver a estimar" : "Estimar"}</button>` : ""}</div>` : `<div class="tiny muted">${esc(f.p.prov)} · ${fechaCorta(f.p.fecha)}</div>`}</td>
        <td class="r num">${!f.p || f.p.manual ? `<input class="cell-in num" style="width:70px;text-align:right" data-pm="${i}" value="${f.p ? String(f.p.precio).replace(".", ",") : ""}" placeholder="€"> <select class="cell-in" data-um="${i}" style="width:62px">${["kg", "l", "ud"].map((u) => `<option ${(f.p ? f.p.ud : sel.ingredientes[i][4] || "kg") === u ? "selected" : ""}>${u}</option>`).join("")}</select>` : `${eur(f.p.precio)}/${f.p.ud}${f.p.antes && f.p.precio > f.p.antes * 1.005 ? ` <span style="color:var(--red);font-weight:700" title="Antes ${eur(f.p.antes)}">▲</span>` : ""}`}</td>
        <td class="r"><input class="cell-in num" style="width:80px;text-align:right" data-q="${i}" value="${String(f.q).replace(".", ",")}"> <span class="tiny muted">${udQ(f.p ? f.p.ud : sel.ingredientes[i][4] || "kg")}</span></td>
        <td class="r"><input class="cell-in num" style="width:56px;text-align:right" data-m="${i}" value="${f.merma || 0}"></td><td class="r num"><b>${eur(f.c)}</b></td><td class="r"><button class="esc-quitar" data-del="${i}" aria-label="Quitar ${esc(f.n)}" title="Quitar ingrediente">Quitar</button></td></tr>`).join("") || '<tr><td colspan="6" class="muted">Añade los ingredientes del plato abajo.</td></tr>'}
      </tbody><tfoot><tr><td colspan="4">Total por ración</td><td class="r num">${eur(c.coste)}</td><td></td></tr></tfoot></table></div>
      <div class="row mt" style="flex-wrap:wrap"><input class="input" id="np" list="prods" placeholder="Ingrediente (de los albaranes o nuevo)" style="flex:1;min-width:220px"><input class="input" id="nq" inputmode="decimal" placeholder="Cantidad" style="max-width:110px"><select class="input" id="nu" style="max-width:84px"><option value="kg">g</option><option value="l">ml</option><option value="ud">ud</option></select><button class="btn outline" id="nadd">${I("plus")} Añadir</button></div>
      <datalist id="prods">${ps.map((p) => `<option value="${esc(p.nombre)}">${eur(p.precio)}/${p.ud}${sa(p.nombre) !== p.nombre.toLowerCase() ? " · " + esc(sa(p.nombre)) : ""}</option>`).join("")}</datalist>
      <p class="tiny muted" style="margin:8px 0 0">Cantidad en gramos, mililitros o unidades (1 diente de ajo = 1 ud). Si el ingrediente no está en los albaranes, la IA estima su precio y luego puedes cambiarlo. La merma es lo que se pierde al limpiar (espinas, piel…). Los precios se actualizan solos con cada albarán nuevo; ▲ = ha subido.</p>
      <div class="note ${c.fc > 35 ? "warn" : ""} mt">${I("info")}<div>Se suele buscar que los ingredientes no pasen del 30–35 % del precio sin IVA. ${c.fc > 35 ? "<b>Este plato está por encima:</b> revisa el precio o la ración." : c.coste ? "Este plato está dentro." : ""}</div></div></div>`;
  }
  shell("costes", "Costes de platos", `<div class="esc-grid ${q.get("r") ? "con-sel" : ""}">
    <div class="card pad0"><div class="card-h" style="padding:18px 20px 0"><h2>La carta</h2><button class="btn sm outline" data-act="nueva-rec">${I("plus")} Otro plato</button></div>
      <div style="padding:0 20px"><div class="esc-prog"><div class="between"><span><b class="num">${hechos}</b> <span class="muted">de ${total} platos con escandallo</span></span><span class="small muted">${faltan ? `Faltan <b class="num" style="color:var(--ink)">${faltan}</b>` : "Carta completa"}</span></div><div class="bar"><i style="width:${total ? Math.round(hechos / total * 100) : 0}%"></i></div></div>
      <div class="seg" style="margin:12px 0 4px">${[["todos", "Todos"], ["faltan", `Faltan (${faltan})`], ["hechos", `Hechos (${hechos})`]].map(([k, n]) => `<button class="${CFIL === k ? "on" : ""}" data-cf="${k}">${n}</button>`).join("")}</div></div>
      <table class="tbl esc-t"><thead><tr><th>Plato</th><th class="r">Carta</th><th class="r">Coste</th><th class="r">Margen</th><th class="r">% coste</th></tr></thead>
      ${cats.map((c) => { const ps2 = c.platos.filter((x) => CFIL === "todos" || (CFIL === "faltan" ? !(x.r && x.r.ingredientes.length) : x.r && x.r.ingredientes.length)); return ps2.length ? `<tbody><tr class="esc-cat"><th colspan="5">${esc(c.nombre)}</th></tr>${ps2.map((x) => { const hecho = x.r && x.r.ingredientes.length; return x.r ? `<tr class="click ${sel && x.r.id === sel.id ? "on" : ""}" data-r="${x.r.id}" tabindex="0"><td><span class="esc-dot ${hecho ? "si" : "medio"}" aria-hidden="true"></span>${esc(x.n)}${hecho ? "" : '<span class="esc-sin">sin ingredientes</span>'}</td><td class="r num">${eur(x.r.precio)}</td><td class="r num">${hecho ? eur(x.c.coste) : '<span class="esc-vacio">—</span>'}</td><td class="r num">${hecho ? `<b class="esc-mg">${eur(x.r.precio / 1.1 - x.c.coste)}</b>` : '<span class="esc-vacio">—</span>'}</td><td class="r num">${hecho ? `<span class="esc-pc ${x.c.fc <= 30 ? "ok" : x.c.fc <= 38 ? "warn" : "bad"}">${x.c.fc.toFixed(1).replace(".", ",")} %</span>` : '<span class="esc-vacio">—</span>'}</td></tr>` : `<tr class="click esc-falta" data-hacer="${esc(x.n)}" data-pr="${x.p}" tabindex="0" aria-label="Crear escandallo de ${esc(x.n)}"><td><span class="esc-dot" aria-hidden="true"></span>${esc(x.n)}</td><td class="r num">${eur(x.p)}</td><td class="r num"><span class="esc-vacio">—</span></td><td class="r num"><span class="esc-vacio">—</span></td><td class="r"><span class="esc-vacio">—</span><span class="esc-crear">Crear ›</span></td></tr>`; }).join("")}</tbody>` : ""; }).join("")}</table>
      ${CFIL === "faltan" && !faltan ? `<div class="empty" style="margin:12px 20px">Todos los platos de la carta tienen su escandallo.</div>` : ""}
      <p class="tiny muted" style="padding:10px 20px 16px"><span class="esc-dot si" aria-hidden="true"></span>con escandallo &nbsp; <span class="esc-dot" aria-hidden="true"></span>sin escandallo: pulsa el plato para crearlo. «Otro plato» es para lo que no está en la carta (salsas, menús…).</p></div>
    ${det || `<div class="card"><div class="empty">Aquí verás el escandallo del plato que elijas.</div></div>`}</div>`);
  $$("[data-r]").forEach((tr) => (tr.onclick = () => (location.hash = "#costes?r=" + tr.dataset.r)));
  $$("[data-cf]").forEach((b) => (b.onclick = () => { CFIL = b.dataset.cf; render(); }));
  $$(".esc-t tr[tabindex]").forEach((tr) => (tr.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tr.click(); } }));
  $$("[data-hacer]").forEach((b) => (b.onclick = () => { const x = { id: uid(), plato: b.dataset.hacer, precio: +b.dataset.pr || 0, raciones: 1, ingredientes: [] }; S.recetas.push(x); save(); location.hash = "#costes?r=" + x.id; toast("Añade los ingredientes de una ración"); setTimeout(() => { const np = $("#np"); if (np) { np.scrollIntoView({ block: "center", behavior: "smooth" }); np.focus(); } }, 300); }));
  if (!sel) return;
  $("#redit").onclick = () => recetaModal(sel);
  $$("[data-q]").forEach((i) => (i.onchange = () => { sel.ingredientes[i.dataset.q][1] = num(i.value); save(); render(); }));
  $$("[data-m]").forEach((i) => (i.onchange = () => { sel.ingredientes[i.dataset.m][2] = num(i.value); save(); render(); }));
  $$("[data-pm]").forEach((i) => (i.onchange = () => { const g = sel.ingredientes[i.dataset.pm]; g[3] = num(i.value) || null; g[4] = $(`[data-um="${i.dataset.pm}"]`).value; g[5] = false; g[6] = ""; save(); render(); }));
  $$("[data-um]").forEach((s2) => (s2.onchange = () => { const g = sel.ingredientes[s2.dataset.um]; g[4] = s2.value; save(); render(); }));
  $$("[data-del]").forEach((b) => (b.onclick = () => { sel.ingredientes.splice(+b.dataset.del, 1); save(); render(); }));
  const np = $("#np"), nu = $("#nu"); np.oninput = () => { const p = ps.find((x) => x.nombre.toLowerCase() === np.value.trim().toLowerCase()); nu.disabled = !!p; if (p) nu.value = p.ud === "l" ? "l" : p.ud === "ud" ? "ud" : "kg"; };
  const estimar = async (i, aviso) => {
    const g = sel.ingredientes[i]; if (!window.IA) return; toast(aviso || `Estimando el precio de ${g[0]}…`);
    try { const r = await window.IA.estimarPrecio(g[0], g[4] || "kg"); if (!(r.precio > 0)) throw new Error("Sin precio"); const x = S.recetas.find((y) => y.id === sel.id); const gg = x && x.ingredientes[i]; if (!gg || gg[0] !== g[0]) return; gg[3] = Math.round(r.precio * 1000) / 1000; gg[5] = true; gg[6] = r.nota || ""; save(); toast(`${g[0]}: ${eur(r.precio)}/${g[4] === "l" ? "l" : g[4] === "ud" ? "ud" : "kg"} (estimado)`); render(); }
    catch (e) { toast(`${e.message}. Ponle el precio a mano`); }
  };
  $$("[data-est]").forEach((b) => (b.onclick = () => estimar(+b.dataset.est)));
  $("#nadd").onclick = () => { const n = np.value.trim(), q = num($("#nq").value); if (!n) return toast("Escribe el ingrediente"); if (!q) return toast("Pon la cantidad"); const p = ps.find((x) => sa(x.nombre) === sa(n));
    if (sel.ingredientes.some((g) => g[0].toLowerCase() === n.toLowerCase()) && !$("#nadd").dataset.s) { $("#nadd").dataset.s = 1; return toast(`${n} ya está en el plato. Cambia su cantidad en la tabla, o pulsa Añadir otra vez para ponerlo dos veces`); }
    sel.ingredientes.push(p ? [p.nombre, q, 0] : [n, q, 0, null, nu.value]); save(); render(); if (!p) { if (window.IA) estimar(sel.ingredientes.length - 1, `${n} no está en los albaranes: la IA está estimando su precio…`); else toast("No está en los albaranes: ponle el precio a mano en la tabla"); } };
}
function recetaModal(r) {
  const nuevo = !r; r = r || { plato: "", precio: "", raciones: 1 };
  const carta = CARTA.flatMap((c) => c.platos.map((p) => [p[0], p[2]]));
  modal(`<h2>${nuevo ? "Nuevo plato" : "Editar plato"}</h2>
    <label class="field"><span>Nombre del plato</span><input class="input" id="rn" list="carta-pl" value="${esc(r.plato)}" placeholder="Ej. Lubina a la espalda"></label><datalist id="carta-pl">${carta.map(([n]) => `<option value="${esc(n)}">`).join("")}</datalist>
    <div class="g g2 mt"><label class="field"><span>Precio en carta, con IVA (€)</span><input class="input" id="rp" inputmode="decimal" value="${r.precio === "" ? "" : String(r.precio).replace(".", ",")}" placeholder="0,00"></label><label class="field"><span>La receta sale para (raciones)</span><input class="input" id="rr" type="number" min="1" value="${r.raciones || 1}"></label></div>
    <p class="tiny muted">Si apuntas los ingredientes de una receta grande (una olla de salsa, una bandeja), pon cuántas raciones salen y la app reparte el coste.</p>
    <div class="row mt" style="justify-content:flex-end">${nuevo ? "" : `<button class="btn outline" id="rdel" style="color:var(--red);margin-right:auto">Borrar plato</button>`}<button class="btn outline" data-close>Cancelar</button><button class="btn" id="rok">${nuevo ? "Crear" : "Guardar"}</button></div>`, (m) => {
    $("#rn", m).oninput = () => { const hit = carta.find(([n]) => n === $("#rn", m).value); if (hit && !$("#rp", m).value) $("#rp", m).value = String(hit[1]).replace(".", ","); };
    $("#rok", m).onclick = () => { const plato = $("#rn", m).value.trim(), precio = num($("#rp", m).value), raciones = Math.max(1, Math.round(+$("#rr", m).value || 1)); if (!plato) return toast("Escribe el nombre"); if (!precio) return toast("Pon el precio de carta");
      if (nuevo) { const x = { id: uid(), plato, precio, raciones, ingredientes: [] }; S.recetas.push(x); save(); closeModal(); location.hash = "#costes?r=" + x.id; } else { Object.assign(r, { plato, precio, raciones }); save(); closeModal(); render(); } };
    const d = $("#rdel", m); if (d) d.onclick = () => { if (!d.dataset.s) { d.dataset.s = 1; d.textContent = "¿Seguro?"; return; } S.recetas = S.recetas.filter((x) => x.id !== r.id); save(); closeModal(); location.hash = "#costes"; render(); };
  });
}

/* ---------- Registro horario mensual (obligatorio: RD-ley 8/2019) ---------- */
function registroModal() {
  const mesA = today().slice(0, 7), d0 = new Date(today() + "T12:00"); d0.setDate(1); d0.setMonth(d0.getMonth() - 1); const mesP = iso(d0).slice(0, 7);
  modal(`<h2>Registro horario</h2><p class="muted" style="margin-top:-8px">Hoja mensual de cada trabajador con su entrada, salida y pausas de cada día, lista para imprimir o guardar en PDF y firmar. La ley obliga a guardarla 4 años.</p>
    <div class="g g2"><label class="field"><span>Trabajador</span><select class="input" id="rgu"><option value="">Todos (una hoja por persona)</option>${equipo().map((u) => `<option value="${u.id}">${esc(u.nombre)}</option>`).join("")}</select></label><label class="field"><span>Mes</span><input class="input" type="month" id="rgm" value="${mesP}" max="${mesA}"></label></div>
    <p class="tiny muted">En el cuadro de imprimir, elige «Guardar como PDF» si lo quieres en archivo.</p>
    <div class="row mt" style="justify-content:flex-end"><button class="btn outline" data-close>Cancelar</button><button class="btn" id="rgok">${I("file")} Abrir para imprimir</button></div>`, (m) => {
    $("#rgok", m).onclick = () => { const u = $("#rgu", m).value, mes = $("#rgm", m).value; if (!mes) return toast("Elige el mes"); const w = window.open("", "_blank"); if (!w) return toast("El navegador ha bloqueado la ventana: permite las ventanas emergentes"); w.document.write(registroHTML(u ? [u] : equipo().map((x) => x.id), mes)); w.document.close(); setTimeout(() => { try { w.focus(); w.print(); } catch (e) {} }, 400); closeModal(); };
  });
}
function registroHTML(uids, mes) {
  const [y, mo] = mes.split("-").map(Number), nd = new Date(y, mo, 0).getDate();
  const h = (ts) => new Date(ts).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
  const hm = (ms) => { const m = Math.round(ms / 60000); return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`; };
  const hoja = (uidx) => {
    const u = S.usuarios.find((x) => x.id === uidx) || { nombre: "", puesto: "" }; let total = 0, dias = 0; const notas = [];
    const filas = Array.from({ length: nd }, (_, i) => { const f = `${mes}-${String(i + 1).padStart(2, "0")}`; const l = fichDia(uidx, f); const dd = new Date(f + "T12:00");
      const tramos = []; let ini = null, pausa = 0, pIni = null;
      l.forEach((x) => { if (x.tipo === "entrada") ini = x; else if (x.tipo === "pausa") pIni = x.ts; else if (x.tipo === "vuelta" && pIni) { pausa += x.ts - pIni; pIni = null; } else if (x.tipo === "salida" && ini) { tramos.push([ini, x]); ini = null; } if (x.editado) notas.push(`${dd.getDate()}/${mo}: ${TIPO[x.tipo] || x.tipo} corregida (antes ${h(x.original)})`); });
      if (ini) tramos.push([ini, null]);
      const t = l.length ? trabajado(l, finDia(f)) : 0; total += t; if (l.length) dias++;
      const aus = S.ausencias.find((a) => a.uid === uidx && a.estado === "aprobada" && a.desde <= f && (a.hasta || a.desde) >= f);
      return `<tr${dd.getDay() === 0 || dd.getDay() === 6 ? ' class="fin"' : ""}><td>${dd.getDate()}</td><td>${DIAS[dd.getDay()]}</td><td>${tramos.map(([e]) => h(e.ts) + (e.editado ? "*" : "")).join("<br>") || ""}</td><td>${tramos.map(([, s]) => (s ? h(s.ts) + (s.editado ? "*" : "") : "—")).join("<br>")}</td><td>${pausa ? hm(pausa) : ""}</td><td><b>${t ? hm(t) : ""}</b></td><td class="o">${aus ? (aus.tipo === "vacaciones" ? "Vacaciones" : "Ausencia: " + (aus.motivo || "permiso")) : !l.length ? "" : ""}</td></tr>`; }).join("");
    return `<section><header><div><div class="t">Registro diario de jornada</div><div class="s">${MESES[mo - 1]} ${y}</div></div><div class="emp"><b>${esc(R.nombre)}</b>${R.cif ? `<br>CIF ${esc(R.cif)}` : ""}${R.calle ? `<br>${esc(R.calle)} · ${esc(R.localidad || "")}` : ""}</div></header>
      <p class="w">Trabajador/a: <b>${esc(u.nombre)}</b>${u.puesto ? ` · ${esc(u.puesto)}` : ""}</p>
      <table><thead><tr><th>Día</th><th></th><th>Entrada</th><th>Salida</th><th>Pausas</th><th>Horas</th><th>Observaciones</th></tr></thead><tbody>${filas}</tbody>
      <tfoot><tr><td colspan="5">Total del mes · ${dias} ${dias === 1 ? "día trabajado" : "días trabajados"}</td><td><b>${hm(total)}</b></td><td></td></tr></tfoot></table>
      ${notas.length ? `<p class="n">* Fichajes corregidos por la empresa: ${notas.map(esc).join(" · ")}. Queda guardado quién hizo cada corrección y el motivo.</p>` : ""}
      <div class="firmas"><div>Firma de la empresa</div><div>Firma del trabajador/a</div></div>
      <p class="pie">Registro de jornada conforme al art. 34.9 del Estatuto de los Trabajadores. Generado el ${new Date().toLocaleDateString("es-ES")} desde la app del restaurante con los fichajes del móvil. Conservar 4 años.</p></section>`;
  };
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Registro horario ${MESES[mo - 1]} ${y}</title><style>
    @page{size:A4;margin:14mm}body{font:11px/1.35 Arial,Helvetica,sans-serif;color:#111;margin:0}section{page-break-after:always}section:last-child{page-break-after:auto}
    header{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #111;padding-bottom:8px}.t{font-size:18px;font-weight:700}.s{font-size:13px;color:#444}.emp{text-align:right;font-size:11px}
    .w{font-size:13px;margin:10px 0}table{width:100%;border-collapse:collapse}th,td{border:1px solid #999;padding:3px 6px;text-align:center}th{background:#eee}td.o{text-align:left;font-size:10px}tr.fin td{background:#f5f5f5}
    tfoot td{font-weight:700;background:#eee;text-align:right}tfoot td:last-child{text-align:left}.n{font-size:10px;color:#444}.firmas{display:flex;gap:40px;margin-top:34px}.firmas div{flex:1;border-top:1px solid #111;padding-top:4px;text-align:center}.pie{font-size:9px;color:#666;margin-top:14px}
  </style></head><body>${uids.map(hoja).join("")}</body></html>`;
}

/* ---------- Caja diaria (solo el jefe) ---------- */
let CJM = 0;
const ventasCaja = (c) => (+c.tarjeta || 0) + (+c.efectivo || 0) + (+c.otros || 0);
const esperadoCaja = (c) => (+c.fondo || 0) + (+c.efectivo || 0) - (+c.salidas || 0);
const descuadre = (c) => (c.contado === "" || c.contado == null ? null : Math.round(((+c.contado || 0) - esperadoCaja(c)) * 100) / 100);
function vCaja(q) {
  const caja = S.caja || [];
  const b = new Date(today() + "T12:00"); b.setDate(1); b.setMonth(b.getMonth() + CJM);
  const mes = iso(b).slice(0, 7), prevD = new Date(b); prevD.setMonth(prevD.getMonth() - 1); const prev = iso(prevD).slice(0, 7);
  const delMes = caja.filter((c) => c.fecha.startsWith(mes)).sort((x, y) => y.fecha.localeCompare(x.fecha));
  const tot = delMes.reduce((s, c) => s + ventasCaja(c), 0), totPrev = caja.filter((c) => c.fecha.startsWith(prev)).reduce((s, c) => s + ventasCaja(c), 0);
  const tj = delMes.reduce((s, c) => s + (+c.tarjeta || 0), 0), ef = delMes.reduce((s, c) => s + (+c.efectivo || 0), 0), ot = tot - tj - ef;
  const desc = delMes.map(descuadre).filter((x) => x); const dsum = desc.reduce((s, x) => s + x, 0);
  const sel = caja.find((c) => c.id === q.get("d")) || (q.get("d") === "nuevo" ? null : caja.find((c) => c.fecha === today())) || { fecha: today(), tarjeta: "", efectivo: "", otros: "", fondo: (caja.slice().sort((x, y) => y.fecha.localeCompare(x.fecha))[0] || {}).fondo ?? 150, salidas: "", contado: "", nota: "" };
  const nuevo = !sel.id;
  const nd = new Date(b.getFullYear(), b.getMonth() + 1, 0).getDate();
  const porDia = Array.from({ length: nd }, (_, i) => { const f = `${mes}-${pad(i + 1)}`; const c = caja.find((x) => x.fecha === f); return { f, v: c ? ventasCaja(c) : 0 }; });
  const mx = Math.max(1, ...porDia.map((x) => x.v));
  const v = (x) => (x === "" || x == null ? "" : String(x).replace(".", ","));
  const dif = totPrev ? (tot - totPrev) / totPrev * 100 : null;
  shell("caja", "Caja", `<div class="note" style="margin-bottom:16px">${I("info")}<div>Solo la ves tú. Cada noche apunta lo que marca el TPV (tarjeta, efectivo y otros) y el efectivo que hay en el cajón: la app te dice si cuadra.</div></div>
    <div class="between" style="flex-wrap:wrap;margin-bottom:14px"><div class="row"><button class="btn sm outline" data-cjm="-1" aria-label="Mes anterior">${I("back")}</button><b style="font-size:16px;min-width:160px;text-align:center">${MESES[b.getMonth()]} ${b.getFullYear()}</b><button class="btn sm outline" data-cjm="1" aria-label="Mes siguiente" ${CJM >= 0 ? "disabled" : ""}>${I("next")}</button>${CJM ? '<button class="link" data-cjm="0">Este mes</button>' : ""}</div></div>
    <div class="g g4">
      <div class="card kpi"><small>Ventas del mes</small><b class="num">${eur(tot)}</b><div class="sub">${dif === null ? `${delMes.length} días cerrados` : `<span style="color:${dif >= 0 ? "var(--olive)" : "var(--red)"};font-weight:600">${dif >= 0 ? "▲" : "▼"} ${Math.abs(dif).toFixed(0)} %</span> que ${MESES[prevD.getMonth()]}`}</div></div>
      <div class="card kpi"><small>Media por día abierto</small><b class="num">${eur(delMes.length ? tot / delMes.length : 0)}</b><div class="sub">${delMes.length} ${delMes.length === 1 ? "día" : "días"} con caja cerrada</div></div>
      <div class="card kpi"><small>Tarjeta · Efectivo · Otros</small><b class="num" style="font-size:22px">${tot ? Math.round(tj / tot * 100) : 0} % · ${tot ? Math.round(ef / tot * 100) : 0} % · ${tot ? Math.round(ot / tot * 100) : 0} %</b><div class="sub">${eur(tj)} · ${eur(ef)} · ${eur(ot)}</div></div>
      <div class="card kpi"><small>Descuadres del mes</small><b class="num" style="color:${dsum < -0.005 ? "var(--red)" : "inherit"}">${dsum > 0 ? "+" : ""}${eur(dsum)}</b><div class="sub">${desc.length ? `${desc.length} ${desc.length === 1 ? "día no cuadra" : "días no cuadran"}` : "Todos los días cuadran"}</div></div>
    </div>
    <div class="g g12 mt">
      <div class="card"><div class="card-h"><h2>${nuevo ? "Cerrar caja" : "Caja del " + fechaCorta(sel.fecha)}</h2>${nuevo ? "" : `<button class="link" data-cjnew="1">+ Otro día</button>`}</div>
        <label class="field"><span>Día</span><input class="input" type="date" id="cf" value="${sel.fecha}" max="${today()}"></label>
        <div class="eyebrow mt">Ventas según el TPV</div>
        <div class="g g3"><label class="field"><span>Tarjeta €</span><input class="input num" id="ct" inputmode="decimal" value="${v(sel.tarjeta)}"></label><label class="field"><span>Efectivo €</span><input class="input num" id="ce" inputmode="decimal" value="${v(sel.efectivo)}"></label><label class="field"><span>Otros (Bizum…) €</span><input class="input num" id="co" inputmode="decimal" value="${v(sel.otros)}"></label></div>
        <div class="eyebrow mt">Cajón</div>
        <div class="g g3"><label class="field"><span>Fondo al abrir €</span><input class="input num" id="cfo" inputmode="decimal" value="${v(sel.fondo)}"></label><label class="field"><span>Pagos en efectivo €</span><input class="input num" id="cs" inputmode="decimal" value="${v(sel.salidas)}" placeholder="0"></label><label class="field"><span>Efectivo contado €</span><input class="input num" id="cc" inputmode="decimal" value="${v(sel.contado)}"></label></div>
        <div id="cres" class="mt"></div>
        <label class="field mt"><span>Nota (opcional)</span><input class="input" id="cn" value="${esc(sel.nota || "")}" placeholder="Ej. pagado el pan en efectivo"></label>
        <div class="row mt" style="justify-content:flex-end">${nuevo ? "" : `<button class="btn outline" id="cdel" style="color:var(--red);margin-right:auto">Borrar</button>`}<button class="btn" id="cok">${I("check")} Guardar caja</button></div></div>
      <div class="card"><div class="card-h"><h2>Ventas por día</h2><span class="tiny muted">Pulsa un día para verlo</span></div>
        <div class="vbars" style="height:150px;gap:3px">${porDia.map((x) => `<button class="vb ${x.f === today() ? "today" : ""}" ${x.v ? `data-cjd="${(caja.find((c) => c.fecha === x.f) || {}).id}"` : "disabled"} title="${fechaCorta(x.f)}: ${eur(x.v)}" style="background:none;border:0;padding:0;cursor:${x.v ? "pointer" : "default"}"><i style="height:${Math.max(2, (x.v / mx) * 120)}px;${x.v ? "" : "background:var(--line)"}"></i><span style="font-size:9.5px">${+x.f.slice(8)}</span></button>`).join("")}</div>
        <table class="tbl mt"><thead><tr><th>Día</th><th class="r">Ventas</th><th class="r">Tarjeta</th><th class="r">Efectivo</th><th class="r">Descuadre</th></tr></thead><tbody>
        ${delMes.map((c) => { const d2 = descuadre(c); return `<tr class="click" data-cjd="${c.id}" style="${c.id === sel.id ? "background:var(--teal-soft)" : ""}"><td>${DIAS[new Date(c.fecha + "T12:00").getDay()]} ${fechaCorta(c.fecha)}${c.nota ? ` <span class="tiny muted">· ${esc(c.nota)}</span>` : ""}</td><td class="r num"><b>${eur(ventasCaja(c))}</b></td><td class="r num">${eur(+c.tarjeta || 0)}</td><td class="r num">${eur(+c.efectivo || 0)}</td><td class="r num" style="font-weight:600;color:${d2 === null ? "inherit" : Math.abs(d2) < 0.01 ? "var(--olive)" : "var(--red)"}">${d2 === null ? "—" : Math.abs(d2) < 0.01 ? "Cuadra" : (d2 > 0 ? "+" : "") + eur(d2)}</td></tr>`; }).join("") || '<tr><td colspan="5" class="muted">Aún no hay cajas cerradas este mes.</td></tr>'}
        </tbody></table></div></div>`);
  $$("[data-cjm]").forEach((x) => (x.onclick = () => { CJM = +x.dataset.cjm ? Math.min(0, CJM + +x.dataset.cjm) : 0; location.hash = "#caja"; render(); }));
  $$("[data-cjd]").forEach((x) => (x.onclick = () => (location.hash = "#caja?d=" + x.dataset.cjd)));
  $$("[data-cjnew]").forEach((x) => (x.onclick = () => (location.hash = "#caja?d=nuevo")));
  const lee = () => ({ fecha: $("#cf").value, tarjeta: num($("#ct").value), efectivo: num($("#ce").value), otros: num($("#co").value), fondo: num($("#cfo").value), salidas: num($("#cs").value), contado: $("#cc").value.trim() === "" ? "" : num($("#cc").value), nota: $("#cn").value.trim() });
  const pinta = () => { const o = lee(); const d2 = descuadre(o); $("#cres").innerHTML = `<div class="note ${d2 !== null && Math.abs(d2) >= 0.01 ? "warn" : ""}">${I("cash")}<div>Ventas del día: <b class="num">${eur(ventasCaja(o))}</b> · En el cajón debería haber <b class="num">${eur(esperadoCaja(o))}</b> <span class="tiny muted">(fondo + efectivo − pagos)</span>${d2 === null ? "" : Math.abs(d2) < 0.01 ? `<br><b style="color:var(--olive)">Cuadra</b>` : `<br><b style="color:var(--red)">${d2 > 0 ? "Sobran" : "Faltan"} ${eur(Math.abs(d2))}</b>`}</div></div>`; };
  ["#ct", "#ce", "#co", "#cfo", "#cs", "#cc"].forEach((id) => ($(id).oninput = pinta)); pinta();
  $("#cok").onclick = () => { const o = lee(); if (!o.fecha) return toast("Elige el día"); if (o.fecha > today()) return toast("No se puede cerrar un día que aún no ha llegado"); if (!ventasCaja(o)) return toast("Pon las ventas del TPV");
    if (!S.caja) S.caja = [];
    const ya = S.caja.find((c) => c.fecha === o.fecha && c.id !== sel.id); if (ya) { location.hash = "#caja?d=" + ya.id; return toast("Ese día ya tiene la caja cerrada: aquí la tienes para corregirla"); }
    if (nuevo) S.caja.push({ id: uid(), ...o, por: "Dueño", creado: Date.now() }); else Object.assign(sel, o);
    save(); const d2 = descuadre(o); toast(d2 === null ? "Caja guardada" : Math.abs(d2) < 0.01 ? "Caja guardada · cuadra" : `Caja guardada · ${d2 > 0 ? "sobran" : "faltan"} ${eur(Math.abs(d2))}`); location.hash = "#caja?d=" + (nuevo ? S.caja.slice(-1)[0].id : sel.id); render(); };
  const del = $("#cdel"); if (del) del.onclick = () => { if (!del.dataset.s) { del.dataset.s = 1; del.textContent = "¿Seguro?"; return; } S.caja = S.caja.filter((c) => c.id !== sel.id); save(); location.hash = "#caja"; render(); };
}

/* ---------- Menú del día ---------- */
/* ---------- Avisos a clientes ---------- */
const TIPO_ANU = { plato: "Nuevo en carta", oferta: "Oferta", evento: "Evento", aviso: "Aviso" };
const traducirAnu = (x) => { if (!window.IA || !window.IA.traducir || !(window.SIROCCO.en)) return; const l = [x.titulo, x.texto].filter(Boolean); window.IA.traducir(l).then((en) => { if (!en) return; const o = (S.anuncios || []).find((y) => y.id === x.id); if (!o) return; o.tr = {}; l.forEach((t, i) => (o.tr[t] = en[i])); save(); }).catch((e) => console.warn("[IA] traducción aviso", e)); };
let ANU = null; // borrador del aviso
/* ---------- Lista de la compra (la apunta el equipo desde el móvil) ---------- */
let CL = "compra", CW = 0; // lista y semana (0 = esta, -1 = la anterior…)
const semDe = (c) => lunesDe(c.creado ? iso(new Date(c.creado)) : today());
function compraDatos(l = CL) {
  const lun = addDays(lunesDe(today()), CW * 7), dom = addDays(lun, 6);
  const deL = (c) => (c.lista || "compra") === l && semDe(c) === lun;
  const atras = CW ? [] : S.compra.filter((c) => (c.lista || "compra") === l && !c.hecho && semDe(c) < lun).sort((a, b) => (a.creado || 0) - (b.creado || 0));
  return { lun, dom, atras, pend: S.compra.filter((c) => deL(c) && !c.hecho).reverse(), hechos: S.compra.filter((c) => deL(c) && c.hecho) };
}
// Para el recordatorio de "Mi negocio": lo pendiente de esta semana y lo que se quedó de semanas anteriores
function compraDatosHoy(l) { const w = CW; CW = 0; const d = compraDatos(l); CW = w; return { n: d.pend.length + d.atras.length, atras: d.atras.length }; }
function compraHTML(compacta) {
  const { lun, dom, atras, pend, hechos } = compraDatos();
  const n = (l) => { const d = compraDatos(l); return CW ? d.pend.length : d.pend.length + d.atras.length; };
  const ped = CL === "pedidos";
  const fila = (c) => `<li><label class="cp-it ${c.hecho ? "hecho" : ""}"><input type="checkbox" data-cp="${c.id}" ${c.hecho ? "checked" : ""}><span class="grow">${esc(c.producto)}${c.cantidad && c.cantidad !== "—" ? ` <span class="muted">· ${esc(c.cantidad)}</span>` : ""}</span><span class="cp-por">${semDe(c) < lun ? `sem. ${fechaCorta(semDe(c))} · ` : ""}${esc(c.por || "")}</span></label></li>`;
  const max = compacta ? 8 : 999, todo = atras.concat(pend);
  return `<div class="card cp"><div class="card-h"><h2>Lista de la compra</h2>${compacta ? `<a class="link" href="#compra">Abrir →</a>` : ""}</div>
    <div class="seg mini" style="margin-bottom:10px">${[["compra", "Comprar"], ["pedidos", "Pedidos"]].map(([k, t]) => `<button class="${CL === k ? "on" : ""}" data-cl="${k}">${t}${n(k) ? ` · ${n(k)}` : ""}</button>`).join("")}</div>
    <div class="cp-sem"><button class="cp-flecha" data-cw="-1" aria-label="Semana anterior">${I("back")}</button><span><b>Semana del ${fechaCorta(lun)} al ${fechaCorta(dom)}</b>${CW ? ` · <button class="link small" data-cw="0">volver a esta</button>` : ` <span class="muted small">· esta semana</span>`}</span><button class="cp-flecha" data-cw="1" aria-label="Semana siguiente" ${CW >= 0 ? "disabled" : ""}>${I("next")}</button></div>
    ${CW ? "" : `<form class="cp-add" id="cpf"><input class="input" id="cpi" placeholder="¿Qué falta?" autocomplete="off" aria-label="Producto"><button class="btn sm outline" type="submit">${I("plus")} Añadir</button></form>`}
    ${atras.length ? `<div class="cp-atras">Sin ${ped ? "pedir" : "comprar"} de semanas anteriores · ${atras.length}</div><ul class="cp-list">${atras.map(fila).join("")}</ul>` : ""}
    ${pend.length ? `${atras.length ? `<div class="cp-atras neutro">Esta semana</div>` : ""}<ul class="cp-list">${pend.slice(0, max).map(fila).join("")}</ul>${pend.length > max ? `<a class="link small" href="#compra" style="display:block;margin-top:6px">y ${pend.length - max} más →</a>` : ""}` : atras.length ? "" : `<p class="small muted" style="margin:10px 0">${CW ? "Esa semana no quedó nada pendiente." : ped ? "No hay nada pendiente de pedir." : "No falta nada."}</p>`}
    ${(!compacta || CW) && hechos.length ? `<div class="eyebrow" style="margin-top:14px">${ped ? "Pedido" : "Comprado"} esa semana · ${hechos.length}</div><ul class="cp-list">${hechos.map(fila).join("")}</ul>` : compacta && hechos.length ? `<p class="tiny muted" style="margin:8px 0 0">${hechos.length} ${ped ? (hechos.length === 1 ? "pedido" : "pedidos") : hechos.length === 1 ? "comprado" : "comprados"} esta semana · <a href="#compra" class="link">ver</a></p>` : ""}
    <button class="btn block outline cp-wa" id="cpwa" ${todo.length ? "" : "disabled"}>${I("wa")} Enviar por WhatsApp</button></div>`;
}
function compraBind() {
  if (!$(".cp")) return;
  $$("[data-cl]").forEach((b) => (b.onclick = () => { CL = b.dataset.cl; CW = 0; render(); }));
  $$("[data-cw]").forEach((b) => (b.onclick = () => { const k = +b.dataset.cw; CW = k ? Math.min(0, CW + k) : 0; render(); }));
  $$("[data-cp]").forEach((b) => (b.onchange = () => { const c = S.compra.find((x) => x.id === b.dataset.cp); c.hecho = b.checked; save(); render(); }));
  const f = $("#cpf"); if (f) f.onsubmit = (e) => {
    e.preventDefault(); const t = $("#cpi").value.trim(); if (!t) return;
    const { pend, hechos, atras, lun } = compraDatos(); const nm = (x) => x.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ").trim();
    const ya = atras.concat(pend, hechos).find((c) => nm(c.producto) === nm(t));
    if (ya) return toast(ya.hecho ? `«${ya.producto}» ya está ${CL === "pedidos" ? "pedido" : "comprado"} esta semana` : `«${ya.producto}» ya está apuntado${semDe(ya) < lun ? " desde la semana del " + fechaCorta(semDe(ya)) : ""}`);
    S.compra.push({ id: uid(), producto: t, cantidad: "", por: "Dueño", hecho: false, lista: CL, creado: Date.now() }); save(); render(); setTimeout(() => $("#cpi") && $("#cpi").focus(), 30);
  };
  $("#cpwa").onclick = () => {
    const { lun, dom, atras, pend } = compraDatos();
    const t = `${CL === "pedidos" ? "Pedido" : "Lista de la compra"} · ${R.nombre}\nSemana del ${fechaCorta(lun)} al ${fechaCorta(dom)}\n\n` + atras.concat(pend).map((c) => `• ${c.producto}${c.cantidad && c.cantidad !== "—" ? " — " + c.cantidad : ""}`).join("\n");
    window.open("https://wa.me/?text=" + encodeURIComponent(t), "_blank", "noopener");
  };
}

function vAnuncios() {
  if (!Array.isArray(S.anuncios)) S.anuncios = [];
  const fotosCarta = [...(Array.isArray(S.sugerencias) ? S.sugerencias : []).map((x) => [x.n, x.img, x.d || "", x.p]), ...(R.destacados || []).map(([n, img, p, d]) => [n, img, d, p])].filter((x, i, l) => x[1] && l.findIndex((y) => y[1] === x[1]) === i);
  if (!ANU) ANU = { tipo: "plato", img: "", titulo: "", texto: "", res: true, llevar: true, cuando: "ahora", fecha: "", dias: 7 };
  const t = Date.now();
  const estado = (x) => x.desde > t ? ["Programado", "warn"] : x.hasta > t ? ["Activo", "ok"] : ["Terminado", ""];
  const lista = S.anuncios.slice().sort((a, b) => b.desde - a.desde);
  shell("clientes", "Avisos a clientes", `<p class="muted" style="margin:-6px 0 18px;max-width:760px">Un plato nuevo, una oferta o un evento. Al abrir la app, el cliente lo ve una vez en grande y después se queda en la portada mientras dure. Cuando activemos el plan Blaze, además les sonará en el móvil.</p>
    <div class="g g2"><div class="card">
      <div class="card-h"><h2>Nuevo aviso</h2></div>
      <div class="seg" style="margin-bottom:14px">${Object.entries(TIPO_ANU).map(([k, n]) => `<button class="${ANU.tipo === k ? "on" : ""}" data-at="${k}">${n === "Aviso" ? "Otro aviso" : n}</button>`).join("")}</div>
      <div class="field"><span>Foto</span><div class="anu-fotos">${fotosCarta.map(([n, img, d, p], i) => `<button class="anu-f ${ANU.img === img ? "on" : ""}" data-af="${i}" title="${esc(n)}"><img src="${img}" alt="${esc(n)}"></button>`).join("")}<label class="anu-f up" title="Subir otra foto">${I("camera")}<input type="file" id="anf" accept="image/*" hidden></label>${ANU.img && !fotosCarta.some((x) => x[1] === ANU.img) ? `<span class="anu-f on"><img src="${ANU.img}" alt="Foto subida"></span>` : ""}<button class="anu-f none ${!ANU.img ? "on" : ""}" data-af="-1">Sin foto</button></div><span class="tiny muted">Toca una sugerencia o un plato y se rellena solo el título y el texto.</span></div>
      <label class="field mt"><span>Título</span><input class="input" id="ant" value="${esc(ANU.titulo)}" placeholder="Lubina salvaje a la sal" maxlength="70"></label>
      <label class="field mt"><span>Texto</span><textarea class="input" id="anx" rows="3" maxlength="220" placeholder="Del mercado de Torrevieja, al horno en costra de sal. Para 2 personas, 21 €.">${esc(ANU.texto)}</textarea></label>
      <div class="field mt"><span>Botones que verá el cliente</span><div class="row" style="gap:18px"><label class="chk"><input type="checkbox" id="anr" ${ANU.res ? "checked" : ""}> Reservar mesa</label><label class="chk"><input type="checkbox" id="anl" ${ANU.llevar ? "checked" : ""}> Pedir para llevar</label></div></div>
      <div class="g g2 mt"><label class="field"><span>Cuándo</span><select class="input" id="anc"><option value="ahora" ${ANU.cuando === "ahora" ? "selected" : ""}>Ahora</option><option value="prog" ${ANU.cuando === "prog" ? "selected" : ""}>Programar día y hora</option></select></label>
      <label class="field"><span>Se ve durante</span><select class="input" id="and">${[[1, "Hoy y mañana"], [3, "3 días"], [7, "7 días"], [14, "2 semanas"], [30, "1 mes"]].map(([d, n]) => `<option value="${d}" ${+ANU.dias === d ? "selected" : ""}>${n}</option>`).join("")}</select></label></div>
      ${ANU.cuando === "prog" ? `<label class="field mt"><span>Día y hora</span><input class="input" type="datetime-local" id="anfe" value="${ANU.fecha}" min="${new Date(t - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16)}"></label>` : ""}
      <button class="btn olive block mt" id="anok">${I("check")} ${ANU.cuando === "prog" ? "Programar aviso" : "Publicar aviso"}</button>
    </div>
    <div class="card"><div class="card-h"><h2>Así lo verán</h2></div><div id="anprev"></div></div></div>
    <div class="card pad0 mt"><div class="card-h" style="padding:18px 20px 0"><h2>Avisos enviados</h2></div>
    ${lista.length ? `<table class="tbl"><thead><tr><th></th><th>Aviso</th><th>Desde</th><th>Hasta</th><th class="r">Reservas desde el aviso</th><th>Estado</th><th></th></tr></thead><tbody>${lista.map((x) => { const [e, c] = estado(x); const nr = S.reservas.filter((r) => r.desdeAviso === x.id && r.estado !== "anulada"); return `<tr><td style="width:56px">${x.img ? `<img src="${x.img}" alt="" style="width:44px;height:44px;border-radius:8px;object-fit:cover;display:block">` : ""}</td><td><div class="tiny muted">${TIPO_ANU[x.tipo]}</div><b>${esc(x.titulo)}</b></td><td>${fechaCorta(iso(new Date(x.desde)))} ${new Date(x.desde).toTimeString().slice(0, 5)}</td><td>${fechaCorta(iso(new Date(x.hasta)))}</td><td class="r num">${nr.length ? `<b>${nr.length}</b> · ${nr.reduce((a, r) => a + r.pax, 0)} pax` : "—"}</td><td><span class="badge ${c}">${e}</span></td><td class="r">${x.hasta > t ? `<button class="btn sm outline" data-afin="${x.id}">${x.desde > t ? "Cancelar" : "Quitar ya"}</button>` : `<button class="btn sm outline" data-adel="${x.id}" aria-label="Borrar">${I("x")}</button>`}</td></tr>`; }).join("")}</tbody></table>` : `<div class="empty" style="margin:16px 20px 20px">Aún no has enviado ningún aviso.</div>`}</div>`);
  const prev = () => {
    const x = ANU;
    $("#anprev").innerHTML = `<div class="anu-prev">${x.img ? `<img src="${x.img}" alt="">` : ""}<div style="padding:16px"><div class="tiny" style="font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#8A5E17">${TIPO_ANU[x.tipo]}</div><div style="font-family:var(--serif);font-size:25px;font-weight:600;line-height:1.1;margin-top:4px">${esc(x.titulo) || '<span class="muted">Título del aviso</span>'}</div>${x.texto ? `<div class="small muted" style="margin-top:6px">${esc(x.texto)}</div>` : ""}${x.res || x.llevar ? `<div class="g ${x.res && x.llevar ? "g2" : ""}" style="gap:8px;margin-top:12px">${x.res ? `<span class="btn sm" style="pointer-events:none">Reservar mesa</span>` : ""}${x.llevar ? `<span class="btn sm outline" style="pointer-events:none">Pedir para llevar</span>` : ""}</div>` : ""}<div class="tiny muted" style="text-align:center;margin-top:10px">Ahora no</div></div></div><p class="tiny muted" style="text-align:center">Sale en grande una vez al abrir la app y luego queda en la portada.</p>`;
  };
  prev();
  $$("[data-at]").forEach((b) => (b.onclick = () => { ANU.tipo = b.dataset.at; render(); }));
  $$("[data-af]").forEach((b) => (b.onclick = () => { const i = +b.dataset.af; if (i < 0) { ANU.img = ""; return render(); } const [n, img, d, p] = fotosCarta[i]; ANU.img = img; if (ANU.tipo === "plato") { ANU.titulo = n; ANU.texto = [d, p ? eur(p).replace(",00", "") : ""].filter(Boolean).join(" · "); } render(); }));
  $("#anf").onchange = (e) => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = async () => { ANU.img = await reducirImg(r.result, 900, 0.7); render(); }; r.readAsDataURL(f); };
  $("#ant").oninput = (e) => { ANU.titulo = e.target.value; prev(); };
  $("#anx").oninput = (e) => { ANU.texto = e.target.value; prev(); };
  $("#anr").onchange = (e) => { ANU.res = e.target.checked; prev(); };
  $("#anl").onchange = (e) => { ANU.llevar = e.target.checked; prev(); };
  $("#anc").onchange = (e) => { ANU.cuando = e.target.value; render(); };
  $("#and").onchange = (e) => (ANU.dias = +e.target.value);
  const fe = $("#anfe"); if (fe) fe.onchange = () => (ANU.fecha = fe.value);
  $("#anok").onclick = () => {
    const x = ANU; if (!x.titulo.trim()) return toast("Pon un título al aviso");
    let desde = Date.now();
    if (x.cuando === "prog") { if (!x.fecha) return toast("Elige el día y la hora"); desde = new Date(x.fecha).getTime(); if (desde < Date.now() - 60000) return toast("Esa hora ya ha pasado"); }
    const o = { id: uid(), tipo: x.tipo, titulo: x.titulo.trim(), texto: x.texto.trim(), img: x.img, res: x.res, llevar: x.llevar, desde, hasta: desde + x.dias * 864e5, creado: Date.now() };
    // Se guardan como mucho 8 avisos (con foto ocupan sitio): fuera los terminados más antiguos
    S.anuncios.push(o); S.anuncios = S.anuncios.sort((a, b) => b.desde - a.desde).filter((y, i) => i < 8 || y.hasta > Date.now());
    save(); traducirAnu(o); ANU = null; toast(x.cuando === "prog" ? "Aviso programado" : "Aviso publicado. Los clientes lo verán al abrir la app"); render();
  };
  $$("[data-afin]").forEach((b) => (b.onclick = () => { const x = S.anuncios.find((y) => y.id === b.dataset.afin); if (x.desde > Date.now()) S.anuncios = S.anuncios.filter((y) => y !== x); else x.hasta = Date.now(); save(); render(); }));
  $$("[data-adel]").forEach((b) => (b.onclick = () => { S.anuncios = S.anuncios.filter((y) => y.id !== b.dataset.adel); save(); render(); }));
}

function vMenu() {
  const m = S.menuDia; if (!Array.isArray(S.sugerencias)) S.sugerencias = []; const sugs = S.sugerencias;
  const sinMenu = R.menuDia === false;
  shell("menu", sinMenu ? "Sugerencias" : "Menú del día", `${sinMenu ? "" : `<div class="g g2"><div class="card">
    <div class="card-h"><h2>Editar</h2>${m.fecha === today() ? '<span class="badge ok">Publicado hoy</span>' : `<span class="badge warn">Último: ${fechaCorta(m.fecha)}</span>`}</div>
    <div class="g g3"><label class="field"><span>Primeros (uno por línea)</span><textarea class="input" id="m1" rows="5">${esc(m.primeros.join("\n"))}</textarea></label><label class="field"><span>Segundos</span><textarea class="input" id="m2" rows="5">${esc(m.segundos.join("\n"))}</textarea></label><label class="field"><span>Postres</span><textarea class="input" id="m3" rows="5">${esc(m.postres.join("\n"))}</textarea></label></div>
    <div class="g g2 mt"><label class="field"><span>Precio (€)</span><input class="input" id="mp" value="${String(m.precio).replace(".", ",")}"></label><label class="field"><span>Incluye</span><input class="input" id="mi" value="${esc(m.incluye)}"></label></div>
    <button class="btn olive mt" id="mok">${I("check")} Publicar menú de hoy</button>
    <p class="tiny muted">Se publica en la app de clientes. Cuando conectemos la app al servidor, también les llegará como notificación al móvil.</p></div>
    <div class="card" style="background:var(--teal) url(img/azulejo.jpg) center/cover;padding:40px"><div style="background:#F4EFE4;border-radius:16px;padding:28px;text-align:center;border:3px solid var(--teal-dk)">
      <div style="width:140px;margin:0 auto 10px">${logoHTML("dark")}</div><div class="eyebrow" style="color:var(--sand)">${fechaLarga(m.fecha)}</div>
      ${[["Primeros", m.primeros], ["Segundos", m.segundos], ["Postres", m.postres]].map(([t, a]) => a.length ? `<div style="margin-top:12px"><div class="eyebrow" style="font-size:12px;color:var(--sand)">${t}</div>${a.map((x) => `<div style="font-family:var(--serif);font-size:19px">${esc(x)}</div>`).join("")}</div>` : "").join("")}
      <div style="font-family:var(--serif);font-size:30px;font-weight:600;color:var(--teal);margin-top:14px">${eur(m.precio)}</div><div class="tiny muted">${esc(m.incluye)}</div></div><p class="tiny" style="color:rgba(255,255,255,.8);text-align:center;margin:12px 0 0">Así lo ven los clientes en la app</p></div></div>`}
    ${R.portada === "v2" ? `<div class="card ${sinMenu ? "" : "mt"}"><div class="card-h"><h2>Sugerencias de hoy</h2><button class="btn small" id="sadd">${I("plus")} Añadir sugerencia</button></div>
      <p class="small muted" style="margin-top:-6px">Platos fuera de carta con su foto. Salen en la portada de la app de clientes; el cliente toca y ve la foto grande. Las ocultas no se ven.</p>
      ${sugs.length ? `<div class="g g4">${sugs.map((x) => `<div class="card tight" style="overflow:hidden;${x.on === false ? "opacity:.55" : ""}"><img src="${x.img}" alt="" style="width:100%;height:150px;object-fit:cover;display:block"><div style="padding:12px"><div class="between" style="align-items:flex-start;gap:8px"><b style="font-family:var(--serif);font-size:19px;line-height:1.1">${esc(x.n)}</b><b style="white-space:nowrap">${eur(x.p)}</b></div><div class="tiny muted" style="min-height:16px">${esc(x.d || "")}</div><div class="row mt" style="gap:6px"><button class="btn small outline" data-sv="${x.id}">${x.on === false ? "Mostrar" : "Ocultar"}</button><button class="btn small outline" data-se="${x.id}">${I("edit")} Editar</button></div></div></div>`).join("")}</div>` : `<div class="empty">Aún no hay sugerencias. Añade la primera con una foto del plato.</div>`}
    </div>` : ""}`);
  const ls = (id) => $(id).value.split("\n").map((x) => x.trim()).filter(Boolean);
  const sa = $("#sadd"); if (sa) sa.onclick = () => { if (sugs.length >= 8) return toast("Máximo 8 sugerencias. Quita alguna antigua"); sugModal(null); };
  $$("[data-sv]").forEach((b) => (b.onclick = () => { const x = sugs.find((y) => y.id === b.dataset.sv); x.on = x.on === false; save(); render(); }));
  $$("[data-se]").forEach((b) => (b.onclick = () => sugModal(sugs.find((y) => y.id === b.dataset.se))));
  if ($("#mok")) $("#mok").onclick = () => { S.menuDia = { fecha: today(), primeros: ls("#m1"), segundos: ls("#m2"), postres: ls("#m3"), precio: num($("#mp").value), incluye: $("#mi").value.trim() }; traducirMenu(S.menuDia); save(); toast("Menú publicado en la app de clientes"); render(); };
}

function sugModal(x) {
  let foto = x ? x.img : "";
  modal(`<h2>${x ? "Editar sugerencia" : "Nueva sugerencia"}</h2>
    <div class="g g2"><div><label class="btn outline block" style="cursor:pointer">${I("camera")} ${foto ? "Cambiar foto" : "Elegir foto del plato"}<input type="file" id="sf" accept="image/*" hidden></label><div id="sprev" style="margin-top:10px">${foto ? `<img src="${foto}" alt="" style="width:100%;height:190px;object-fit:cover;border-radius:12px">` : ""}</div></div>
    <div><label class="field"><span>Nombre del plato</span><input class="input" id="sn" value="${esc(x ? x.n : "")}" placeholder="Lubina salvaje a la sal"></label>
    <label class="field mt"><span>Descripción corta (opcional)</span><input class="input" id="sd" value="${esc(x ? x.d || "" : "")}" placeholder="Del mercado · para 2"></label>
    <label class="field mt"><span>Precio (€)</span><input class="input" id="sp" inputmode="decimal" value="${x ? String(x.p).replace(".", ",") : ""}" placeholder="0,00"></label></div></div>
    <p class="tiny muted">El nombre y la descripción se traducen solos al inglés para los clientes extranjeros.</p>
    <div class="row mt" style="justify-content:flex-end">${x ? `<button class="btn outline" id="sdel" style="color:var(--red);margin-right:auto">Quitar</button>` : ""}<button class="btn outline" data-close>Cancelar</button><button class="btn" id="sok">Guardar</button></div>`, (m) => {
    $("#sf", m).onchange = (e) => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = async () => { foto = await reducirImg(r.result, 900, 0.7); $("#sprev", m).innerHTML = `<img src="${foto}" alt="" style="width:100%;height:190px;object-fit:cover;border-radius:12px">`; }; r.readAsDataURL(f); };
    $("#sok", m).onclick = () => {
      const n = $("#sn", m).value.trim(), d = $("#sd", m).value.trim(), p = num($("#sp", m).value);
      if (!foto) return toast("Pon una foto del plato"); if (!n) return toast("Pon el nombre del plato");
      let o = x; if (!o) { o = { id: uid(), on: true }; S.sugerencias.unshift(o); }
      const cambia = o.n !== n || o.d !== d; Object.assign(o, { n, d, p, img: foto }); if (cambia) delete o.tr;
      save(); if (cambia) traducirSug(o); closeModal(); toast("Sugerencia guardada"); render();
    };
    const del = $("#sdel", m); if (del) del.onclick = () => { if (!del.dataset.s) { del.dataset.s = 1; del.textContent = "¿Seguro?"; return; } S.sugerencias = S.sugerencias.filter((y) => y.id !== x.id); save(); closeModal(); render(); };
  });
}

/* ---------- Conexiones ---------- */
function vConexiones() {
  const items = [["cash", "Caja / TPV", "Ventas del día, tickets y platos más vendidos dentro del panel."], ["file", "Facturación y contabilidad", "Que las facturas de proveedores y gastos lleguen solas (por ejemplo Holded o la gestoría)."], ["cal", "Reservas externas", "Juntar en una sola agenda las reservas de TheFork, Google o la web."], ["truck", "Pedidos a domicilio", "Pedidos de Glovo, Just Eat o Uber Eats en el panel."], ["users", "Nóminas y gestoría", "Enviar a la gestoría las horas del mes ya calculadas."], ["star", "Reseñas de Google", "Ver y contestar reseñas desde el panel."], ["insta", "Instagram", "Publicar el menú del día en historias a la vez que en la app."], ["bank", "Banco", "Ver los pagos a proveedores y cuadrarlos con las facturas."]];
  shell("conexiones", "Programas del restaurante", `<div class="note" style="margin-bottom:18px">${I("plug")}<div>Aquí se conectarán los programas que ya usa el restaurante para tenerlo todo en un solo sitio. <b>Pendiente de saber qué programas usa ${esc(R.nombre)}</b>: cada conexión se activa cuando lo confirmemos.</div></div>
    <div class="g g4">${items.map(([ic, t, d]) => `<div class="card integ"><div class="logo-b">${I(ic)}</div><b style="font-size:15px">${t}</b><div class="small muted" style="flex:1">${d}</div><span class="badge grey" style="align-self:flex-start">Por conectar</span></div>`).join("")}</div>`);
}

/* ---------- Acciones y router ---------- */
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-act]"); if (!b) return; const a = b.dataset.act;
  if (a === "leer-albaran") { $(".shell") && $(".shell").classList.remove("side-open"); if (location.hash !== "#compras?t=albaranes") location.hash = "#compras?t=albaranes"; setTimeout(albaranModal, 120); return; }
  if (a === "menu-abrir" || a === "menu-cerrar") { const sh = $(".shell"); const abre = a === "menu-abrir"; sh.classList.toggle("side-open", abre); const mb = $(".mtab-menu"); if (mb) mb.setAttribute("aria-expanded", abre); if (abre) { const f = $(".side nav a"); f && f.focus(); } return; }
  if (a === "logout") { if (R.demoAbierto) { try { sessionStorage.removeItem("vista-elegida"); } catch (e) {} location.href = "./#/vista"; return; } if (NUBE) NUBE.salir(); else localStorage.removeItem(PKEY); render(); }
  else if (a === "cero" && NUBE) { if (b.dataset.s) { b.textContent = "Vaciando…"; const s = vacio(); s.usuarios = [{ id: "u0", nombre: "Dueño", rol: "dueno", puesto: "Dirección", pin: "0000" }]; s.horario = {}; s.completo = {}; s.sugerencias = []; s.anuncios = []; NUBE.cargarEjemplo(s).then(() => { toast("App vacía. Ahora da de alta a tu equipo"); location.hash = "#personal?t=personas"; render(); }).catch((e) => toast("No se pudo: " + e.message)); } else { b.dataset.s = 1; b.textContent = "¿Seguro? Se borran todos los datos de prueba"; } }
  else if (a === "reset" && NUBE) { if (b.dataset.s) { b.textContent = "Cargando datos de ejemplo…"; NUBE.cargarEjemplo(SEED()).then(() => toast("Datos de ejemplo cargados")).catch((e) => toast("No se pudo: " + e.message)); } else { b.dataset.s = 1; b.textContent = "¿Seguro? Se borra todo lo que haya"; } }
  else if (a === "reset") { if (b.dataset.s) { S = SEED(); save(); toast("Datos de ejemplo restaurados"); render(); } else { b.dataset.s = 1; b.textContent = "¿Seguro? Pulsa otra vez"; } }
  else if (a === "nueva-res") resModal(null);
  else if (a === "csv") descargarCSV();
  else if (a === "registro") registroModal();
  else if (a === "leidos") { S.avisos.forEach((x) => (x.leido = true)); save(); render(); }
  else if (a === "nueva-rec") recetaModal(null);
});
function render() {
  closeModal(); load();
  if (!conectado()) return vLogin();
  if (NUBE && !NUBE.listo()) { root.innerHTML = `<div class="cargando-p"><div class="cargando-logo">${logoHTML("light")}</div><p>Cargando los datos del restaurante…</p><span class="cargando-barra"><i></i></span></div>`; return; }
  const [sec, qs] = (location.hash.slice(1) || "resumen").split("?"); const q = new URLSearchParams(qs || "");
  ({ resumen: vResumen, reservas: vReservas, personal: () => vPersonal(q), compras: () => vCompras(q), costes: () => vCostes(q), menu: vMenu, clientes: vAnuncios, compra: () => shell("compra", "Lista de la compra", `<div style="max-width:720px">${compraHTML(false)}</div>`, "") || compraBind(), caja: () => vCaja(q) }[sec] || vResumen)();
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", render);
/* Móvil: las tablas anchas se convierten en fichas (cada fila una ficha con sus datos etiquetados) */
function tablasMovil() {
  $$(".content table.tbl").forEach((t) => {
    const ths = [...t.querySelectorAll("thead th")].map((h) => h.textContent.trim());
    if (ths.length < 5 && !t.classList.contains("esc-t")) return;
    t.classList.add("m-fichas");
    if (ths.length === 8 && t.querySelector("textarea.cell-in")) t.classList.add("m-cuad");
    t.querySelectorAll("tbody tr, tfoot tr").forEach((tr) => {
      let c = 0;
      [...tr.children].forEach((td) => {
        if (td.colSpan > 1 && tr.children.length === 1) { tr.classList.add("m-sec"); return; }
        const l = ths[c] || ""; c += td.colSpan || 1;
        if (l && !td.dataset.l) td.dataset.l = l;
        const tx = td.textContent.trim();
        td.classList.toggle("m-vacio", (tx === "—" || tx === "") && !td.querySelector("input,textarea,select,button,a,img,svg"));
      });
    });
  });
}
if (window.MutationObserver) { let tm; new MutationObserver(() => { clearTimeout(tm); tm = setTimeout(tablasMovil, 30); }).observe(root, { childList: true, subtree: true }); }
load(); render();
setInterval(() => { if (!NUBE && !$(".scrim") && !document.activeElement.matches("input,textarea,select")) { const y = window.scrollY; render(); window.scrollTo(0, y); } }, 60000); // refresca cada minuto
})();
