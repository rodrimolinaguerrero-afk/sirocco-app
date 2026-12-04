/* ===========================================================
   SIROCCO · App (clientes, equipo y dueño)
   Versión demo: los datos se guardan en este móvil.
   =========================================================== */
(function () {
"use strict";
const R = window.SIROCCO;
const KEY = "sirocco-demo-v1", UKEY = "sirocco-usuario";
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const app = $("#app");

/* ---------- Datos ---------- */
let S;
const NUBE = window.Nube;
const traducirMenu = (m) => { if (!window.IA || !window.IA.traducir || !(window.SIROCCO.en)) return; const l = [...m.primeros, ...m.segundos, ...m.postres, m.incluye].filter(Boolean); window.IA.traducir(l).then((en) => { if (!en || S.menuDia.fecha !== m.fecha) return; const tr = {}; l.forEach((x, i) => (tr[x] = en[i])); S.menuDia.tr = tr; save(); }).catch((e) => console.warn("[IA] traducción del menú", e)); };
const traducirSug = (x) => { if (!window.IA || !window.IA.traducir || !(window.SIROCCO.en)) return; const l = [x.n, x.d].filter(Boolean); window.IA.traducir(l).then((en) => { if (!en) return; const o = (S.sugerencias || []).find((y) => y.id === x.id); if (!o) return; o.tr = {}; l.forEach((t, i) => (o.tr[t] = en[i])); save(); }).catch((e) => console.warn("[IA] traducción sugerencia", e)); };
function vacio() { const s = SEED(); ["usuarios", "fichajes", "ausencias", "reservas", "compra", "albaranes", "facturas", "recetas", "avisos", "auditoria", "caja"].forEach((k) => (s[k] = [])); return s; }
function load() {
  if (NUBE) { if (!S) { S = vacio(); NUBE.start(S, alCambiarNube); } return; }
  try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
  if (!S || S.version !== SEED().version) { S = SEED(); save(); }
}
function save() { if (NUBE) return NUBE.sync(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast("No hay espacio para guardar más fotos"); } }
// Cuando llegan cambios de la nube, se repinta la pantalla sin perder lo que se está escribiendo
let repintarPend = false, repT;
function alCambiarNube(tipo, err) {
  if (tipo === "error") { console.error(err); return toast("No se ha podido guardar en la nube. Revisa la conexión."); }
  clearTimeout(repT); repT = setTimeout(() => { if ($(".sheet") || (document.activeElement && document.activeElement.matches("input,textarea,select") && document.activeElement.id !== "pw")) { repintarPend = true; return; } repintar(); }, 120);
}
let QUIETO = false; // repintado por datos de la nube: sin animaciones ni fundidos
function repintar() { repintarPend = false; const y = window.scrollY; QUIETO = true; try { render(true); } finally { QUIETO = false; } window.scrollTo(0, y); }
const fsrc = (f) => (String(f || "").startsWith("foto:") ? `data-foto="${f}" src="data:image/gif;base64,R0lGODlhAQABAAAAACw="` : `src="${f}"`);
const uid = () => Math.random().toString(36).slice(2, 9);
const me = () => { const u = S.usuarios.find((x) => x.id === localStorage.getItem(UKEY)); if (!u || !NUBE) return u; const r = NUBE.rol(); return r === "dueno" || (r === "equipo" && u.rol !== "dueno") ? u : null; };
const userName = (id) => (S.usuarios.find((u) => u.id === id) || {}).nombre || "—";
function aviso(texto, para = "dueno", ir = "") { S.avisos.unshift({ id: uid(), texto, para, ir, ts: Date.now(), leido: false }); S.avisos = S.avisos.slice(0, 40); }

/* ---------- Utilidades ---------- */
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const eur = (n) => (Math.round(n * 100) / 100).toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
const eur0 = (n) => (Number.isInteger(n) ? n.toLocaleString("es-ES") : n.toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 })) + " €";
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
const horas = (ms) => { const m = Math.max(0, Math.round(ms / 60000)); return `${Math.floor(m / 60)} h ${pad(m % 60)}`; };
const weekdayIdx = (s) => (new Date(s + "T12:00").getDay() + 6) % 7; // 0 = lunes
const ini = (n) => (n || "?").trim().charAt(0).toUpperCase();

/* ---------- Iconos ---------- */
const P = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  book: '<path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H19v15H5.5A1.5 1.5 0 0 0 4 19.5z"/><path d="M4 19.5A1.5 1.5 0 0 0 5.5 21H19v-3"/><path d="M8 7h7M8 11h5"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  phone: '<path d="M5 4h3.5l1.8 4.6-2.3 1.4a11.5 11.5 0 0 0 6 6l1.4-2.3L20 15.5V19a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14a6.5 6.5 0 0 1 3.5 6"/>',
  cart: '<path d="M3 4h2.2l2.3 11h10.8L21 7.5H7"/><circle cx="9.5" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/>',
  receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  camera: '<path d="M4 8h3l1.6-2.5h6.8L17 8h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.5"/>',
  chart: '<path d="M12 3a9 9 0 1 0 9 9h-9z"/><path d="M15 3.5A9 9 0 0 1 20.5 9H15z"/>',
  bag: '<path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  insta: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".9" fill="currentColor"/>',
  chev: '<path d="m9 5 7 7-7 7"/>', chevd: '<path d="m6 9 6 6 6-6"/>', back: '<path d="M15 5 8 12l7 7"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  share: '<path d="M12 3v12M7.5 7.5 12 3l4.5 4.5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
  down: '<path d="M12 3v12M7.5 10.5 12 15l4.5-4.5"/><path d="M4 19h16"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/>',
  logout: '<path d="M10 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h5"/><path d="M15 8l4 4-4 4M19 12H9"/>',
  alert: '<path d="M12 3 2.5 20h19z"/><path d="M12 10v4.5M12 17.5v.01"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.5v.01"/>',
  leaf: '<path d="M5 19c0-8 5-14 15-15-1 10-7 15-15 15z"/><path d="M5 19 13 11"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  file: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 13h6M9 17h4"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6"/>',
  coffee: '<path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 3.5v2.5M12 3.5v2.5"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 21h4"/>',
  play: '<path d="M8 5v14l11-7z"/>', pause: '<path d="M8 5v14M16 5v14"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
  wa: '<path d="M4 20l1.3-4A8 8 0 1 1 8 18.8z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1.2-1.4-1.9-1-1 .8a4 4 0 0 1-2.2-2.2l.8-1-1-1.9z"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="m4 19 5.5-5.5 4 4 3-3L21 19"/>',
  sparkle: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/>',
  chef: '<path d="M7 14.5V20h10v-5.5"/><path d="M7 14.5A4 4 0 0 1 6.5 6.6 5 5 0 0 1 16 5a4 4 0 0 1 1 9.5z"/><path d="M7 17h10"/>'
};
const logoHTML = (k) => (k === "light" ? R.logoLight : R.logoDark) ? `<img src="${k === "light" ? R.logoLight : R.logoDark}" alt="${esc(R.nombre)} · ${esc(R.lema)}">` : `<div class="wordmark ${k}"><span>${esc(R.nombre)}</span><small>${esc(R.lema)}</small></div>`;
const I = (n, cls = "") => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ""}</svg>`;

/* ---------- Avisos en pantalla y hojas ---------- */
let toastT;
function toast(t) { $$(".toast").forEach((e) => e.remove()); const el = document.createElement("div"); el.className = "toast"; el.textContent = t; document.body.appendChild(el); clearTimeout(toastT); toastT = setTimeout(() => el.remove(), 2600); }
function sheet(html, mount) {
  closeSheet();
  const scrim = document.createElement("div"); scrim.className = "scrim"; scrim.onclick = closeSheet;
  const sh = document.createElement("div"); sh.className = "sheet"; sh.setAttribute("role", "dialog"); sh.setAttribute("aria-modal", "true");
  sh.innerHTML = `<div class="grab"></div>${html}`;
  document.body.append(scrim, sh); document.body.style.overflow = "hidden";
  $$("[data-close]", sh).forEach((b) => (b.onclick = closeSheet));
  if (mount) mount(sh);
  return sh;
}
function closeSheet() { const habia = $(".sheet"); $$(".scrim,.sheet").forEach((e) => e.remove()); document.body.style.overflow = ""; if (habia && repintarPend) setTimeout(repintar, 50); }
function compressImg(file, max = 1100, q = 0.72) {
  return new Promise((res) => {
    const r = new FileReader();
    r.onload = () => { const im = new Image(); im.onload = () => { const k = Math.min(1, max / Math.max(im.width, im.height)); const c = document.createElement("canvas"); c.width = im.width * k; c.height = im.height * k; c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL("image/jpeg", q)); }; im.src = r.result; };
    r.readAsDataURL(file);
  });
}
function bindPhoto(sh, cb) {
  const inp = $("input[type=file]", sh); if (!inp) return;
  inp.onchange = async () => { if (!inp.files[0]) return; const data = await compressImg(inp.files[0]); const box = inp.closest(".photo-in"); $$("img", box).forEach((e) => e.remove()); const im = new Image(); im.src = data; box.prepend(im); cb(data); };
}

/* ---------- Estructura común ---------- */
const SIN_MENU = () => R.menuDia === false; // restaurante sin menú del día (Sirocco)
const TABS = {
  cliente: [["#/", "home", "Inicio"], ["#/carta", "book", "Carta"], ["#/reservar", "cal", "Reservar"], ["#/info", "pin", "Contacto"]],
  equipo: [["#/e", "clock", "Hoy"], ["#/e/reservas", "cal", "Reservas"], ["#/e/compra", "cart", "Compra"], ["#/e/yo", "user", "Yo"]],
  dueno: [["#/d", "home", "Panel"], ["#/e/reservas", "cal", "Reservas"], ["#/d/personal", "users", "Personal"], ["#/d/compras", "receipt", "Compras"], ["#/d/costes", "chart", "Costes"]]
};
function tabbar(kind, active) {
  const pend = kind === "dueno" ? S.avisos.filter((a) => !a.leido && a.para === "dueno").length : 0;
  return `<nav class="tabbar" aria-label="Secciones">${TABS[kind].map(([h, ic, t]) => `<a href="${h}" class="${h === active ? "on" : ""}" ${h === active ? 'aria-current="page"' : ""}>${I(ic)}${h === "#/d" && pend ? '<span class="dot"></span>' : ""}<span>${t}</span></a>`).join("")}</nav>`;
}
const demoBar = () => `<div class="demo-bar"><span>${I("info", "").replace("<svg", '<svg width="14" height="14" style="vertical-align:-2px;margin-right:4px"')}${NUBE ? "BETA · conectada en tiempo real" : "Demostración · datos de ejemplo"}</span>${!NUBE || NUBE.rol() === "dueno" ? `<button data-act="reset">Reiniciar</button>` : ""}</div>`;
function top(title, sub = "", { back = "", right = "" } = {}) {
  return `<header class="top">${back ? `<a class="icon-btn ghost" href="${back}" aria-label="Volver">${I("back")}</a>` : ""}<div style="flex:1;min-width:0">${sub ? `<div class="sub">${esc(sub)}</div>` : ""}<h1>${title}</h1></div>${right}</header>`;
}
if (window.I18N) I18N.extra = () => { const o = Object.assign({}, (S && S.menuDia && S.menuDia.tr) || {}); ((S && Array.isArray(S.sugerencias) && S.sugerencias) || []).concat((S && Array.isArray(S.anuncios) && S.anuncios) || []).forEach((x) => x.tr && Object.assign(o, x.tr)); return o; }; // traducción del menú del día y sugerencias
// Hasta que cargan las letras elegantes no se enseña el texto de la portada (evita el salto de letra)
if (document.fonts && document.fonts.status !== "loaded") { document.documentElement.classList.add("sin-letra"); const fin = () => document.documentElement.classList.remove("sin-letra"); document.fonts.ready.then(fin); setTimeout(fin, 900); }
let obsRv = null, obsCv = null, ultimaVista = "";
function animar() {
  if (!R.animado || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const v = $(".view"); if (!v) return; v.classList.add("entra");
  if (!("IntersectionObserver" in window)) return;
  if (obsRv) obsRv.disconnect();
  // Lo que va apareciendo al bajar: de arriba a abajo, uno detrás de otro
  obsRv = new IntersectionObserver((es) => { let k = 0; es.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top).forEach((e) => { e.target.style.transitionDelay = Math.min(k++, 10) * 70 + "ms"; e.target.classList.add("vis"); obsRv.unobserve(e.target); }); }, { rootMargin: "0px 0px -6% 0px" });
  $$(".view .cat-head, .view .cat-note, .view .plato").forEach((el) => { el.classList.add("rv", "rv-s"); obsRv.observe(el); });
  $$(".view .card, .view .p2-menu, .view .sg-big, .view .sg-mini, .view .p2-anu, .view .sec-title, .view .cta-oro, .view .dish, .view .list > *, .view .nv").forEach((el, i) => { if (el.classList.contains("rv")) return; const r = el.getBoundingClientRect(); if (r.top > innerHeight) { el.classList.add("rv"); obsRv.observe(el); } else el.style.setProperty("--i", Math.min(i, 8)); });
}
function page(html, kind, active) {
  const vista = html + "|" + (kind || "") + "|" + (active || "");
  if (QUIETO && vista === ultimaVista && $(".view")) return; // llegan datos pero la pantalla no cambia: no se toca nada (sin parpadeos)
  ultimaVista = vista;
  if (obsCv && !html.includes('id="cv"')) { obsCv.disconnect(); obsCv = null; }
  document.body.classList.toggle("en-portada", html.includes('id="cv"')); // la barra de abajo ya nace escondida en la portada
  app.innerHTML = `<div class="view${QUIETO ? " quieto" : ""}">${html}</div>${kind ? tabbar(kind, active) : ""}`;
  if (QUIETO) { $$(".view .rv").forEach((e) => e.classList.add("vis")); } else { window.scrollTo(0, 0); requestAnimationFrame(animar); }
  // Idioma (solo en la parte del cliente): botón ES/EN arriba y traducción de la pantalla
  if (window.I18N && I18N.activo()) {
    const cli = kind === "cliente" || (!kind && !location.hash.startsWith("#/e") && !location.hash.startsWith("#/d") && !location.hash.startsWith("#/acceso"));
    if (cli) { const sitio = $(".hero-top") || $("header.top"); if (sitio) { sitio.insertAdjacentHTML("beforeend", I18N.boton()); $("[data-lang]").onclick = () => { I18N.cambiar(); render(); }; } }
    I18N.activar(cli);
  }
}

/* ===========================================================
   CLIENTES
   =========================================================== */
function vInicio() {
  if (R.portada === "v2") return vInicio2();
  const m = S.menuDia;
  const dest = R.destacados;
  page(`
  <section class="hero" style="background-image:url(${R.hero})">
    <div class="hero-top"><span class="pill">${I("pin").replace("<svg", '<svg width="14" height="14"')} ${esc(R.localidad)}</span>${R.instagram ? `<a class="icon-btn ghost" style="color:#fff" href="https://instagram.com/${R.instagram}" target="_blank" rel="noopener" aria-label="Instagram">${I("insta")}</a>` : ""}</div>
    <div class="hero-body">
      <div class="hero-logo">${logoHTML("light")}</div>
      <p>${esc(R.calle)} · ${esc(R.localidad)}</p>
      <div class="grid2"><a class="btn light" href="#/reservar">${I("cal")} Reservar</a><a class="btn outline on-dark" href="#/carta">${I("book")} La carta</a></div>
    </div>
  </section>
  <div class="wrap">
    <div id="install"></div>
    ${misReservas().map((r) => `<a href="#/reservar" class="card mt" style="display:block;text-decoration:none;color:inherit"><div class="between"><div class="eyebrow">Tu reserva</div>${estadoReserva(r)}</div><h3 style="margin-top:6px">${esc(fechaLarga(r.fecha))} · ${r.hora}</h3><div class="small muted">${r.pax} ${r.pax === 1 ? "persona" : "personas"} · ${r.zona === "terraza" ? "Terraza" : "Salón"}${r.estado === "pendiente" ? " · Te avisaremos por WhatsApp" : ""}</div></a>`).join("")}
    <div class="grid2 mt">
      <a class="tile" href="#/menu"><span class="ic">${I("coffee")}</span><span><b>Menú del día</b><small>${m.fecha === today() ? "Publicado hoy" : "Ver el último"}</small></span></a>
      <a class="tile" href="${R.pedidos ? "#/llevar" : "#/info"}"><span class="ic">${I("bag")}</span><span><b>Para llevar</b><small>${R.pedidos ? "Haz tu pedido" : esc(R.paraLlevarCorto || R.paraLlevar)}</small></span></a>
      <a class="tile" href="tel:+34${R.telefonos[0].replace(/ /g, "")}"><span class="ic">${I("phone")}</span><span><b>Llamar</b><small>${R.telefonos[0]}</small></span></a>
      <a class="tile" href="${R.mapa}" target="_blank" rel="noopener"><span class="ic">${I("pin")}</span><span><b>Cómo llegar</b><small>Abrir en el mapa</small></span></a>
    </div>

    <div class="sec-title"><h2>Menú del día</h2><a href="#/menu">Ver</a></div>
    <a href="#/menu" style="text-decoration:none;color:inherit;display:block" class="menu-dia"><div class="plate">
      <div class="eyebrow" style="color:var(--sand)">${esc(fechaLarga(m.fecha))}</div>
      <h3>${esc(m.primeros[0] || "")}${m.segundos[0] ? " · " + esc(m.segundos[0]) : ""}</h3>
      <div class="small muted" style="margin-top:8px">${m.primeros.length + m.segundos.length} platos para elegir · <b style="color:var(--ink)">${eur(m.precio)}</b></div>
    </div></a>

    <div class="sec-title"><h2>De nuestra cocina</h2><a href="#/carta">Carta</a></div>
    <div class="rail">${dest.map(([n, img, p, d]) => `<a class="dish" href="#/carta" style="text-decoration:none;color:inherit"><div class="ph" style="background-image:url(${img})"></div><div class="bd"><div class="between" style="align-items:flex-start"><b>${n}</b><span class="price">${eur0(p)}</span></div><div class="small muted">${d}</div></div></a>`).join("")}</div>

    <div class="sec-title"><h2>Menús de grupo</h2></div>
    <div class="card tight">
      <div style="background:url(img/azulejo.jpg) center/cover;height:120px;display:flex;align-items:center;justify-content:center"><span style="background:#F4EFE4;border:3px solid var(--teal-dk);border-radius:12px;padding:10px 18px;font-family:var(--label);letter-spacing:.18em;font-size:17px;color:var(--teal)">${esc(R.grupos)}</span></div>
      <div style="padding:16px">
        <p class="small muted" style="margin:0 0 12px">Comidas y cenas para grupos. Pregúntanos por los menús y las fechas libres.</p>
        <div class="grid2"><a class="btn small outline" href="tel:+34${R.telefonos[0].replace(/ /g, "")}">${I("phone")} Pedir info</a><button class="btn small" data-act="share-grupo">${I("share")} Compartir</button></div>
      </div>
    </div>

    <div class="foot"><div class="foot-logo">${logoHTML("dark")}</div><div>${esc(R.direccion)}</div><div>${R.telefonos.join(" · ")}</div><a href="#/acceso" class="link" style="display:inline-block;margin-top:14px">Acceso equipo</a>${R.selector ? `<br><a href="#/vista" class="link" style="display:inline-block;margin-top:10px">Cambiar de vista</a>` : ""}</div>
  </div>`, "cliente", "#/");
  installCard();
}

/* ----- Portada (versión 2: clásica mejorada + sugerencias con foto) ----- */
const sugVisibles = () => (Array.isArray(S.sugerencias) ? S.sugerencias : []).filter((x) => x.on !== false && x.img);
function estadoLocal() {
  const H = R.horarioLocal; if (!H || !H.tramos || !H.tramos.length) return null;
  const now = new Date(), wd = now.getDay(), hm = String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");
  const abre = (d) => !(H.cerrado || []).includes(d);
  if (abre(wd)) for (const [a, b] of H.tramos) { if (hm >= a && hm < b) return { on: true, txt: `Abierto · cocina hasta las ${b}` }; if (hm < a) return { on: false, txt: `Cerrado · abrimos a las ${a}` }; }
  for (let i = 1; i <= 7; i++) { const d = (wd + i) % 7; if (abre(d)) return { on: false, txt: i === 1 ? `Cerrado · mañana desde las ${H.tramos[0][0]}` : `Cerrado · abrimos el ${DIAS_L[d]} a las ${H.tramos[0][0]}` }; }
  return null;
}
function vInicio2() {
  const m = S.menuDia, est = estadoLocal(), H = R.horarioLocal, sug = sugVisibles();
  const tel = "tel:+34" + R.telefonos[0].replace(/ /g, "");
  const lista = (t, a) => a.length ? `<div><div class="eyebrow">${t}</div>${a.map((x) => `<div class="p2-plato">${esc(x)}</div>`).join("")}</div>` : "";
  page(`
  <section class="cv" id="cv">
    <img class="cv-img${R.portadaFoto ? " propia" : ""}" src="${R.portadaFoto || R.hero}" alt="" draggable="false">
    <div class="cv-shade" aria-hidden="true"></div><div class="cv-frame" aria-hidden="true"></div>
    <div class="cv-top hero-top"><span class="cv-est">${esc(R.localidad)}</span></div>
    <div class="cv-bottom">
      ${est ? `<span class="cv-estado ${est.on ? "on" : ""}"><i></i>${est.txt}</span>` : ""}
      <span class="cv-rule" aria-hidden="true"></span>
      <h1 class="cv-name${R.logoLight ? " cv-logo" : ""}">${R.logoLight ? `<img src="${R.logoLight}" alt="${esc(R.nombre)}">` : esc(R.nombre)}</h1>
      ${R.logoLight ? "" : `<span class="cv-tag">${esc(R.lema || "")}</span>`}
      <a class="cv-addr" href="${R.mapa}" target="_blank" rel="noopener">${esc(R.calle)} · ${esc(R.localidad)}</a>
      <div class="cv-btns"><a class="cv-cta" href="#/reservar">Reservar mesa</a>
        <div class="cv-row">${SIN_MENU() ? `<a class="cv-cta ghost" href="${R.pedidos ? "#/llevar" : "#/carta"}">Para llevar</a>` : `<a class="cv-cta ghost" href="#/menu">Menú del día</a>`}<a class="cv-cta ghost" href="${tel}">Llamar</a></div></div>
      <nav class="cv-links" aria-label="Secciones"><a href="#/carta">Carta</a>${SIN_MENU() ? `<a href="${R.mapa}" target="_blank" rel="noopener">Ubicación</a>` : R.pedidos ? `<a href="#/llevar">Para llevar</a>` : ""}<a href="#/info">Contacto</a></nav>
      <a class="cv-mas" href="#hoy" id="cv-mas"><span>Hoy en la casa</span>${I("chevd")}</a>
    </div>
  </section>
  <section class="hoy-cab" id="hoy" ><div class="hoy-cab-in"><span class="hoy-fecha">${esc(fechaLarga(today()))}</span><h2>${SIN_MENU() ? "Sugerencias" : "Hoy en la casa"}</h2>${SIN_MENU() ? `<span class="hoy-sub">Fuera de carta · las cambia la cocina cada día</span>` : ""}</div></section>
  <div class="wrap hoy-wrap">
    ${SIN_MENU() ? `<div class="sug-arriba">${(() => { const sug = sugVisibles(); return sug.length ? `${SIN_MENU() ? "" : `<div class="sec-title"><h2>Sugerencias de hoy</h2><a href="#/carta">Toda la carta</a></div>
    <p class="small muted" style="margin:-6px 0 10px">Fuera de carta · las cambia la cocina cada día</p>`}
    <div class="p2-sugs">${sug.map((x, i) => i === 0 ? `<button class="sg-big" data-sug="${i}"><img src="${x.img}" alt="" loading="lazy"><span class="sg-sombra"></span><span class="sg-precio">${eur0(x.p)}</span><span class="sg-txt"><span class="sg-e">Fuera de carta</span><b>${esc(x.n)}</b>${x.d ? `<span>${esc(x.d)}</span>` : ""}</span></button>` : "").join("")}
    ${sug.length > 1 ? `<div class="sg-grid">${sug.slice(1).map((x, k) => `<button class="sg-mini" data-sug="${k + 1}"><img src="${x.img}" alt="" loading="lazy"><span class="sg-mini-bd"><b>${esc(x.n)}</b><span>${eur0(x.p)}${x.d ? " · " + esc(x.d) : ""}</span></span></button>`).join("")}</div>` : ""}</div>`
    : `<div class="sec-title"><h2>De nuestra cocina</h2><a href="#/carta">Carta</a></div>
    <div class="rail">${R.destacados.map(([n, img, p, d]) => `<a class="dish" href="#/carta" style="text-decoration:none;color:inherit"><div class="ph" style="background-image:url(${img})"></div><div class="bd"><div class="between" style="align-items:flex-start"><b>${n}</b><span class="price">${eur0(p)}</span></div><div class="small muted">${d}</div></div></a>`).join("")}</div>`; })()}</div>` : ""}
    ${!SIN_MENU() && (m.primeros.length || m.segundos.length) ? `<a href="#/menu" class="p2-menu">
      <div class="between" style="align-items:flex-start"><div><div class="eyebrow" style="color:#E3C48E">Menú del día</div><div class="small" style="opacity:.8;margin-top:2px">${m.fecha === today() ? "Hoy" : "Último publicado: " + esc(fechaLarga(m.fecha))}</div></div><b class="p2-precio">${eur(m.precio)}</b></div>
      <div class="p2-cols">${lista("Primeros", m.primeros)}${lista("Segundos", m.segundos)}</div>
      ${m.incluye ? `<div class="p2-incl">${esc(m.incluye)}</div>` : ""}
    </a>` : ""}
    ${SIN_MENU() ? "" : `${(() => { const sug = sugVisibles(); return sug.length ? `${SIN_MENU() ? "" : `<div class="sec-title"><h2>Sugerencias de hoy</h2><a href="#/carta">Toda la carta</a></div>
    <p class="small muted" style="margin:-6px 0 10px">Fuera de carta · las cambia la cocina cada día</p>`}
    <div class="p2-sugs">${sug.map((x, i) => i === 0 ? `<button class="sg-big" data-sug="${i}"><img src="${x.img}" alt="" loading="lazy"><span class="sg-sombra"></span><span class="sg-precio">${eur0(x.p)}</span><span class="sg-txt"><span class="sg-e">Fuera de carta</span><b>${esc(x.n)}</b>${x.d ? `<span>${esc(x.d)}</span>` : ""}</span></button>` : "").join("")}
    ${sug.length > 1 ? `<div class="sg-grid">${sug.slice(1).map((x, k) => `<button class="sg-mini" data-sug="${k + 1}"><img src="${x.img}" alt="" loading="lazy"><span class="sg-mini-bd"><b>${esc(x.n)}</b><span>${eur0(x.p)}${x.d ? " · " + esc(x.d) : ""}</span></span></button>`).join("")}</div>` : ""}</div>`
    : `<div class="sec-title"><h2>De nuestra cocina</h2><a href="#/carta">Carta</a></div>
    <div class="rail">${R.destacados.map(([n, img, p, d]) => `<a class="dish" href="#/carta" style="text-decoration:none;color:inherit"><div class="ph" style="background-image:url(${img})"></div><div class="bd"><div class="between" style="align-items:flex-start"><b>${n}</b><span class="price">${eur0(p)}</span></div><div class="small muted">${d}</div></div></a>`).join("")}</div>`; })()}`}
    <div id="install"></div>
    ${misReservas().map((r) => `<a href="#/reservar" class="card mt" style="display:block;text-decoration:none;color:inherit"><div class="between"><div class="eyebrow">Tu reserva</div>${estadoReserva(r)}</div><h3 style="margin-top:6px">${esc(fechaLarga(r.fecha))} · ${r.hora}</h3><div class="small muted">${r.pax} ${r.pax === 1 ? "persona" : "personas"} · ${r.zona === "terraza" ? "Terraza" : "Salón"}${r.estado === "pendiente" ? " · Te avisaremos por WhatsApp" : ""}</div></a>`).join("")}

    ${anuncioActivo() ? (() => { const x = anuncioActivo(); return `<button class="p2-anu mt" id="anu-ver">${x.img ? `<img src="${x.img}" alt="">` : ""}<span class="grow"><span class="p2-anu-e">${TIPO_ANU[x.tipo] || "Aviso"}</span><b>${esc(x.titulo)}</b></span>${I("chev")}</button>`; })() : ""}



    ${H ? `<div class="card mt p2-hor"><div class="between"><h2 class="serif" style="font-size:24px;margin:0">Horario</h2>${est ? `<span class="badge ${est.on ? "ok" : ""}">${est.on ? "Abierto ahora" : "Cerrado ahora"}</span>` : ""}</div>
      <div class="p2-hl">${H.dias ? `<div class="between"><span>${esc(H.dias)}</span><span></span></div>` : ""}${H.tramos.map(([a, b], i) => `<div class="between"><span class="muted">${H.tramos.length === 2 ? (i ? "Noche" : "Mediodía") : "Horario"}</span><b class="num">${a}–${b}</b></div>`).join("")}${(H.cerrado || []).length ? `<div class="between"><span class="muted">Cerrado</span><b>${H.cerrado.map((d) => DIAS_L[d]).join(", ")}</b></div>` : ""}</div></div>` : ""}

    <a class="cta-oro mt" href="#/reservar">${I("cal")} Reservar mesa</a>
    ${Array.isArray(R.menusNavidad) && R.menusNavidad.length ? `<div class="nv" style="margin-top:28px">
      <div class="nv-cab"><div class="nv-marco"><span class="nv-ey">Cenas de grupo</span><h2>Menús de Navidad</h2><span class="nv-sub">IVA y bebida incluidos</span></div></div>
      ${R.menusNavidad.map((x, i) => `<button class="nv-it" data-nv="${i}"><span class="nv-n">${["I", "II", "III", "IV"][i] || i + 1}</span><span class="grow"><b>${esc(x.resumen)}</b><span>${esc(x.sub || x.secciones[1][1].slice(0, 2).join(" · "))}</span></span><span class="nv-pr"><i class="num">${x.precio}</i><small>€ / pers.</small></span></button>`).join("")}
      <div class="nv-pie"><a class="nv-res" href="#/reservar">Reservar para un grupo ${I("chev")}</a><a class="nv-tel" href="${tel}" aria-label="Llamar">${I("phone")}</a></div>
    </div>` : `    <div class="sec-title"><h2>Grupos y celebraciones</h2></div>
    <div class="card tight">
      <div style="background:url(img/azulejo.jpg) center/cover;height:110px;display:flex;align-items:center;justify-content:center"><span style="background:#F4EFE4;border:3px solid var(--teal-dk);border-radius:12px;padding:10px 18px;font-family:var(--label);letter-spacing:.18em;font-size:16px;color:var(--teal)">${esc(R.grupos)}</span></div>
      <div style="padding:16px">
        <p class="small muted" style="margin:0 0 12px">Comidas y cenas para grupos. Pregúntanos por los menús y las fechas libres.</p>
        <div class="grid2"><a class="btn small outline" href="${tel}">${I("phone")} Pedir info</a><button class="btn small" data-act="share-grupo">${I("share")} Compartir</button></div>
      </div>
    </div>

`}
    <div class="foot"><div class="foot-logo">${logoHTML("dark")}</div><div>${esc(R.direccion)}</div><div>${R.telefonos.join(" · ")}</div><a href="#/acceso" class="link" style="display:inline-block;margin-top:14px">Acceso equipo</a>${R.selector ? `<br><a href="#/vista" class="link" style="display:inline-block;margin-top:10px">Cambiar de vista</a>` : ""}</div>
  </div>`, "cliente", "#/");
  $$("[data-sug]").forEach((b) => (b.onclick = () => fotoSug(+b.dataset.sug)));
  const av = $("#anu-ver"); if (av) av.onclick = () => verAnuncio(anuncioActivo());
  $$("[data-nv]").forEach((b) => (b.onclick = () => menuNavidad(R.menusNavidad[+b.dataset.nv])));
  document.body.classList.add("en-portada");
  const cv = $("#cv"); if (obsCv) obsCv.disconnect(); if (cv && "IntersectionObserver" in window) { obsCv = new IntersectionObserver(([e]) => { if (e.target.isConnected) document.body.classList.toggle("en-portada", e.intersectionRatio > 0.35); }, { threshold: [0, 0.35, 1] }); obsCv.observe(cv); }
  $("#cv-mas").onclick = (e) => { e.preventDefault(); $("#hoy").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); };
  installCard();
  // Aviso nuevo del restaurante: sale una sola vez al abrir la app
  const x = anuncioActivo(); if (x && !anuncioVisto(x.id)) setTimeout(() => { if (location.hash.replace("#", "") in { "": 1, "/": 1 } && !$(".p2-fv,.anu-pop")) verAnuncio(x); }, 600);
}

/* ----- Menús de Navidad ----- */
function menuNavidad(x) {
  const tel = "tel:+34" + R.telefonos[0].replace(/ /g, "");
  sheet(`<div class="nv-carta"><div class="nv-t1">Menú de grupo</div><div class="nv-t2">Navidad</div>
    ${x.secciones.map(([t, l, nota]) => `<div class="nv-sec"><div class="nv-h">${esc(t)}</div>${l.map((p) => `<div class="nv-p">${esc(p)}</div>`).join("")}${nota ? `<div class="nv-nota">(${esc(nota)})</div>` : ""}</div>`).join("")}
    <div class="nv-precio num">${eur0(x.precio)}</div><div class="nv-iva">IVA incluido</div></div>
    <div class="stack mt"><a class="btn block" href="#/reservar">${I("cal")} Reservar para un grupo</a>
    <div class="grid2"><a class="btn outline" href="${tel}">${I("phone")} Llamar</a><button class="btn outline" id="nv-sh">${I("share")} Compartir</button></div></div>`, (sh) => {
    $$("a[href^='#/']", sh).forEach((a) => a.addEventListener("click", () => closeSheet()));
    $("#nv-sh", sh).onclick = () => {
      const en = window.I18N && I18N.lang() === "en", url = location.origin + location.pathname;
      const t = `${R.nombre} · Menú de grupo Navidad ${eur0(x.precio)} (IVA y bebidas incluidas)\n\n` + x.secciones.map(([h, l]) => `${h.toUpperCase()}\n` + l.map((p) => "• " + p).join("\n")).join("\n\n") + `\n\nReservas: ${url}`;
      void en; if (navigator.share) navigator.share({ title: R.nombre, text: t }).catch(() => {}); else window.open("https://wa.me/?text=" + encodeURIComponent(t), "_blank");
    };
  });
}

/* ----- Avisos del restaurante a los clientes ----- */
const TIPO_ANU = { plato: "Nuevo en carta", oferta: "Oferta", evento: "Evento", aviso: "Aviso" };
const anuncioActivo = () => { const t = Date.now(); return (Array.isArray(S.anuncios) ? S.anuncios : []).filter((x) => x.desde <= t && x.hasta > t).sort((a, b) => b.desde - a.desde)[0] || null; };
const VISTOS = "anuncios-vistos";
const anuncioVisto = (id) => { try { return (JSON.parse(localStorage.getItem(VISTOS)) || []).includes(id); } catch (e) { return false; } };
function verAnuncio(x) {
  if (!x) return;
  try { const l = (JSON.parse(localStorage.getItem(VISTOS)) || []).filter((y) => y !== x.id); l.push(x.id); localStorage.setItem(VISTOS, JSON.stringify(l.slice(-30))); } catch (e) {}
  const v = document.createElement("div"); v.className = "anu-pop"; v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true"); v.setAttribute("aria-label", x.titulo);
  v.innerHTML = `<div class="anu-card">${x.img ? `<div class="anu-img"><img src="${x.img}" alt=""><button class="anu-x" aria-label="Cerrar">${I("x")}</button></div>` : `<div style="display:flex;justify-content:flex-end;padding:10px 10px 0"><button class="anu-x dark" aria-label="Cerrar">${I("x")}</button></div>`}
    <div class="anu-bd"><div class="anu-e">${TIPO_ANU[x.tipo] || "Aviso"}</div><h2>${esc(x.titulo)}</h2>${x.texto ? `<p>${esc(x.texto)}</p>` : ""}
    ${x.res || x.llevar ? `<div class="${x.res && x.llevar ? "grid2" : ""}" style="margin-top:16px">${x.res ? `<a class="btn block" href="#/reservar" data-anu="res">${I("cal")} Reservar</a>` : ""}${x.llevar ? `<a class="btn block outline" href="#/llevar" data-anu="llevar">${I("bag")} Para llevar</a>` : ""}</div>` : ""}
    <button class="anu-no">Ahora no</button></div></div>`;
  document.body.append(v); document.body.style.overflow = "hidden";
  history.pushState({ anuncio: 1 }, "");
  const quitar = () => { v.remove(); document.body.style.overflow = ""; removeEventListener("popstate", quitar); };
  addEventListener("popstate", quitar);
  const cerrar = () => history.back();
  $$(".anu-x,.anu-no", v).forEach((b) => (b.onclick = cerrar));
  v.onclick = (e) => { if (e.target === v) cerrar(); };
  $$("[data-anu]", v).forEach((a) => (a.onclick = (e) => { e.preventDefault(); if (a.dataset.anu === "res") AVISO_ORIGEN = x.id; quitar(); history.replaceState(null, "", a.getAttribute("href")); render(); window.scrollTo(0, 0); }));
}
function fotoSug(i) {
  const L = sugVisibles(); if (!L.length) return;
  const v = document.createElement("div"); v.className = "p2-fv"; v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true");
  v.innerHTML = `<div class="p2-fv-top"><button class="p2-x" aria-label="Cerrar">${I("x")}</button><span class="p2-n num">${i + 1} / ${L.length}</span><span style="width:44px"></span></div>
    <div class="p2-fv-track">${L.map((x) => `<div class="p2-fv-s"><div class="p2-fv-img"><img src="${x.img}" alt="${esc(x.n)}"></div><div class="p2-fv-info"><div class="between" style="align-items:baseline;gap:10px"><b class="serif">${esc(x.n)}</b><b class="num" style="white-space:nowrap">${eur0(x.p)}</b></div>${x.d ? `<p>${esc(x.d)}</p>` : ""}<a class="btn block" href="#/reservar">${I("cal")} Reservar para probarla</a></div></div>`).join("")}</div>
    `;
  document.body.append(v); document.body.style.overflow = "hidden";
  const tr = $(".p2-fv-track", v); requestAnimationFrame(() => (tr.scrollLeft = i * tr.clientWidth));
  tr.onscroll = () => { const k = Math.round(tr.scrollLeft / tr.clientWidth); $(".p2-n", v).textContent = `${k + 1} / ${L.length}`; };
  // El botón "atrás" del móvil cierra la foto en vez de salir de la app
  history.pushState({ foto: 1 }, "");
  const quitar = () => { v.remove(); document.body.style.overflow = ""; removeEventListener("popstate", quitar); removeEventListener("hashchange", quitar); };
  addEventListener("popstate", quitar); addEventListener("hashchange", quitar);
  $(".p2-x", v).onclick = () => history.back();
  $$(".p2-fv-info a", v).forEach((a) => (a.onclick = (e) => { e.preventDefault(); quitar(); history.replaceState(null, "", a.getAttribute("href")); render(); }));
}

// Pestañas de categorías (carta y para llevar): al tocar va a la sección y al deslizar se marca la que se está viendo
let obsCats = null;
function pestanasCarta() {
  const chips = $$(".cat-chip"); if (obsCats) obsCats.disconnect();
  const marcar = (id) => chips.forEach((c) => { const on = c.dataset.cat === id; if (on && !c.classList.contains("on")) c.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" }); c.classList.toggle("on", on); });
  chips.forEach((b) => (b.onclick = () => { const t = $("#cat-" + b.dataset.cat); marcar(b.dataset.cat); window.scrollTo({ top: t.offsetTop - 118, behavior: "smooth" }); }));
  obsCats = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) marcar(e.target.id.slice(4)); }), { rootMargin: "-140px 0px -70% 0px" });
  $$(".cat").forEach((x) => obsCats.observe(x));
}
function vCarta() {
  page(`${top("La carta", "Gastronomía mediterránea")}
  <nav class="cats" aria-label="Categorías">${CARTA.map((c, i) => `<button class="cat-chip ${i ? "" : "on"}" data-cat="${c.id}">${c.nombre}</button>`).join("")}</nav>
  ${CARTA.map((c) => `<section class="cat" id="cat-${c.id}">
     <div class="cat-head"><h2>${c.nombre}</h2>${c.ilu ? `<img src="${c.ilu}" alt="">` : ""}</div>
     ${c.nota ? `<p class="cat-note">${esc(c.nota)}</p>` : ""}
     ${c.platos.map(([n, d, p, img, ud]) => `<div class="plato"><div class="grow"><div class="n">${esc(n)}</div>${d ? `<div class="d">${esc(d)}</div>` : ""}</div>${img ? `<div class="thumb" style="background-image:url(${img})"></div>` : ""}<div class="price num">${eur0(p)}${ud ? `<span class="tiny muted"> ${ud}</span>` : ""}</div></div>`).join("")}
  </section>`).join("")}
  <div class="wrap"><div class="note mt">${I("info")}<div><b>Alérgenos:</b> pregunta a nuestro equipo por los alérgenos de cada plato. Tenemos pan, pasta y masa de pizza sin gluten, y queso sin lactosa. Precios con IVA incluido.</div></div></div>`, "cliente", "#/carta");
  pestanasCarta();
}

function vMenu() {
  const m = S.menuDia;
  const block = (t, arr) => arr.length ? `<div class="course"><div class="eyebrow">${t}</div>${arr.map((x) => `<div>${esc(x)}</div>`).join("")}</div>` : "";
  page(`${top("Menú del día", fechaLarga(m.fecha), { back: "#/" })}
  <div class="wrap"><div class="menu-dia" style="padding:6px 0"><div class="plate" style="padding:26px 20px">
    <div style="width:130px;margin:0 auto 6px">${logoHTML("dark")}</div>
    ${block("Primeros", m.primeros)}${block("Segundos", m.segundos)}${block("Postres", m.postres)}
    <div class="divider" style="margin:18px 30px"></div>
    <div class="price" style="font-size:32px;color:var(--teal)">${eur(m.precio)}</div>
    <div class="small muted">${esc(m.incluye)}</div>
  </div></div>
  <div class="grid2 mt"><a class="btn" href="#/reservar">${I("cal")} Reservar</a><button class="btn outline" data-act="share-menu">${I("share")} Compartir</button></div></div>`, "cliente", "#/");
}

let RS = null; // estado del formulario de reserva
let AVISO_ORIGEN = null; // si el cliente llega a reservar desde un aviso del restaurante
const turnoDe = (h) => (h < "17:00" ? "comida" : "cena");
function lleno(f, z, t) { const c = S.completo[f] || {}; return !!(c[z] || c[z + "-" + t]); }
function zonaCompleta(f, z, t) { return z === "cualquiera" ? lleno(f, "salon", t) && lleno(f, "terraza", t) : lleno(f, z, t); }
function completosSheet(f) {
  const c = S.completo[f] || {};
  const opt = (k, t) => `<label class="li" style="cursor:pointer"><input type="checkbox" data-ck="${k}" ${c[k] || c[k.split("-")[0]] ? "checked" : ""} style="width:22px;height:22px;accent-color:var(--red)"><div class="grow"><div class="t">${t}</div></div></label>`;
  sheet(`<h2>Completos · ${fechaCorta(f)}</h2><p class="small muted" style="margin-top:-6px">Lo que marques como completo deja de ofrecerse en la app de clientes, y el equipo verá un aviso si intenta apuntar ahí.</p>
    <div class="list">${opt("salon-comida", "Salón · mediodía")}${opt("salon-cena", "Salón · noche")}${opt("terraza-comida", "Terraza · mediodía")}${opt("terraza-cena", "Terraza · noche")}</div>
    <button class="btn block mt" id="ck-ok">${I("check")} Guardar</button>`, (sh) => {
    $("#ck-ok", sh).onclick = () => { const o = {}; $$("[data-ck]", sh).forEach((i) => (o[i.dataset.ck] = i.checked)); S.completo[f] = o; save(); closeSheet(); toast("Guardado"); render(); };
  });
}
function slots(turno, fecha) {
  const [a, b] = R.turnos[turno]; const out = []; let [h, m] = a.split(":").map(Number); const [h2, m2] = b.split(":").map(Number);
  const now = new Date(); const limite = fecha === today() ? now.getHours() * 60 + now.getMinutes() + 30 : -1;
  while (h * 60 + m <= h2 * 60 + m2) { if (h * 60 + m > limite) out.push(`${pad(h)}:${pad(m)}`); m += 15; if (m >= 60) { m -= 60; h++; } }
  return out;
}
const min = (h) => { const [x, y] = h.split(":").map(Number); return x * 60 + y; };
// Ruleta de horas (la usan el cliente y el equipo)
const ruedaHTML = (hs, sel, id = "wheel") => `<div class="wheel"><div class="wheel-hl"></div><div class="wheel-list" id="${id}" tabindex="0" aria-label="Elige la hora">${hs.map((h) => `<div class="wheel-it ${h === sel ? "on" : ""}" data-h="${h}">${h}</div>`).join("")}</div></div>`;
function rueda(w, hs, sel, onPick) {
  if (!w) return;
  const H = 44, its = $$(".wheel-it", w); let actual = sel;
  w.scrollTop = Math.max(0, hs.indexOf(sel)) * H;
  let tmr;
  const pick = () => { const i = Math.max(0, Math.min(hs.length - 1, Math.round(w.scrollTop / H))); if (actual !== hs[i] && navigator.vibrate) navigator.vibrate(5); actual = hs[i]; its.forEach((e, k) => e.classList.toggle("on", k === i)); onPick(actual); };
  w.addEventListener("scroll", () => { clearTimeout(tmr); tmr = setTimeout(pick, 60); }, { passive: true });
  its.forEach((e, k) => (e.onclick = () => w.scrollTo({ top: k * H, behavior: "smooth" })));
  w.addEventListener("keydown", (e) => { const i = hs.indexOf(actual); if (e.key === "ArrowDown") { e.preventDefault(); w.scrollTo({ top: Math.min(hs.length - 1, i + 1) * H, behavior: "smooth" }); } if (e.key === "ArrowUp") { e.preventDefault(); w.scrollTo({ top: Math.max(0, i - 1) * H, behavior: "smooth" }); } });
  if (!sel) setTimeout(pick, 0);
}
const MIS = "sirocco-mis-reservas";
const misReservas = () => { let ids = []; try { ids = JSON.parse(localStorage.getItem(MIS)) || []; } catch (e) {}
  ids = ids.flatMap((id) => { const r = S.reservas.find((x) => x.id === id); const o = r && r.estado === "rechazada" && r.cambioDe && S.reservas.find((x) => x.id === r.cambioDe && x.estado !== "anulada"); return o ? [o.id] : [id]; });
  return S.reservas.filter((r) => ids.includes(r.id) && r.fecha >= today() && r.estado !== "anulada").sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora)); };
const estadoReserva = (r) => r.estado === "pendiente" ? `<span class="badge warn">Pendiente de confirmar</span>` : r.estado === "rechazada" ? `<span class="badge bad">No disponible</span>` : `<span class="badge ok">${I("check").replace("<svg", '<svg width="13" height="13"')} Confirmada</span>`;
// Si se rechaza un cambio pedido por el cliente, vuelve a valer su reserva de antes
function restaurarCambio(r) {
  const o = r.cambioDe && S.reservas.find((x) => x.id === r.cambioDe && x.estado === "anulada" && x.cambiadaPor === r.id);
  if (!o) return null; o.estado = o.estadoAntes || "confirmada"; delete o.anuladaEn; delete o.cambiadaPor; return o;
}
const textoRechazo = (r, o) => o ? `Hola ${r.nombre}, lo sentimos: no podemos hacer el cambio a ${r.pax} ${r.pax === 1 ? "persona" : "personas"} en ${r.zona === "terraza" ? "terraza" : "salón"}. Mantienes tu reserva del ${fechaLarga(o.fecha)} a las ${o.hora}, ${o.pax} ${o.pax === 1 ? "persona" : "personas"} (${o.zona === "terraza" ? "terraza" : "salón"}). Si quieres, llámanos y lo intentamos.` : `Hola ${r.nombre}, lo sentimos: el ${fechaLarga(r.fecha)} a las ${r.hora} no tenemos mesa disponible. Si quieres, dinos otra hora u otro día y te buscamos sitio.`;
// El cliente puede cambiar su reserva hasta 1 hora antes
const puedeEditar = (r) => new Date(r.fecha + "T" + r.hora).getTime() - Date.now() > 60 * 60000;
function editarReserva(r) {
  if (!r) return;
  let pax = r.pax, zona = r.zona === "terraza" ? "terraza" : "salon";
  const t = turnoDe(r.hora), zl = (z) => z === "terraza" ? "terraza" : "salón";
  const pintar = (sh) => {
    $("#e-pax", sh).textContent = pax;
    $$("[data-ez]", sh).forEach((b) => b.classList.toggle("on", b.dataset.ez === zona));
    $("#e-mas", sh).style.display = pax >= 10 ? "" : "none";
  };
  sheet(`<h2>Cambiar reserva</h2><p class="small muted" style="margin-top:-4px">${esc(fechaLarga(r.fecha))} · ${r.hora} · a nombre de ${esc(r.nombre)}</p>
    <div class="stack">
      <div class="field"><span>Personas</span><div class="stepper"><button data-ep="-1" aria-label="Menos">−</button><b class="num" id="e-pax">${pax}</b><button data-ep="1" aria-label="Más">+</button></div></div>
      <p class="small muted" id="e-mas" style="margin:-6px 0 0">¿Sois más de 10? Llámanos y te buscamos sitio.</p>
      <div class="field"><span>Zona</span><div class="seg">${["salon", "terraza"].map((z) => { const f = z !== r.zona && lleno(r.fecha, z, t); return `<button data-ez="${z}" ${f ? "disabled" : ""}>${z === "terraza" ? "Terraza" : "Salón"}${f ? " · completa" : ""}</button>`; }).join("")}</div></div>
      <label class="leido"><input type="checkbox" id="e-leido"><span>He leído que el cambio <b>no vale hasta que el restaurante lo confirme</b>. Me avisarán por la app o por WhatsApp.</span></label>
      <button class="btn block" id="e-ok">${I("check")} Enviar cambio</button>
      <a class="btn block outline" href="tel:+34${R.telefonos[0].replace(/ /g, "")}">${I("phone")} Prefiero llamar</a>
    </div>`, (sh) => {
    pintar(sh);
    $$("[data-ep]", sh).forEach((b) => (b.onclick = () => { pax = Math.max(1, Math.min(10, pax + +b.dataset.ep)); pintar(sh); }));
    $$("[data-ez]", sh).forEach((b) => (b.onclick = () => { zona = b.dataset.ez; pintar(sh); }));
    $("#e-leido", sh).onchange = (e) => { const lb = e.target.closest(".leido"); lb.classList.toggle("on", e.target.checked); if (e.target.checked) lb.classList.remove("falta"); };
    $("#e-ok", sh).onclick = () => {
      if (pax === r.pax && zona === (r.zona === "terraza" ? "terraza" : "salon")) { closeSheet(); return; }
      const el = $("#e-leido", sh); if (!el.checked) { el.closest(".leido").classList.add("falta"); return toast("Marca que lo has leído para enviar el cambio"); }
      if (!puedeEditar(r)) { closeSheet(); toast("Falta menos de una hora. Llámanos para cambiarla"); return vReservar(); }
      const antes = `${r.pax}p ${zl(r.zona)}`;
      // Se anula la reserva antigua y se pide la nueva (así no hacen falta permisos nuevos en la nube)
      const n = Object.assign({}, r, { id: uid(), cambioDe: r.id, pax, zona, estado: "pendiente", origen: "app", creado: Date.now(), por: "App de clientes", nota: [r.nota, `Cambio desde la app (antes ${antes})`].filter(Boolean).join(" · ") });
      delete n.uid; delete n.anuladaEn; delete n.estadoAntes; delete n.confirmadaPor;
      r.estadoAntes = r.estado; r.estado = "anulada"; r.anuladaEn = Date.now(); r.cambiadaPor = n.id;
      S.reservas.push(n);
      try { const ids = (JSON.parse(localStorage.getItem(MIS)) || []).filter((x) => x !== r.id); ids.push(n.id); localStorage.setItem(MIS, JSON.stringify(ids)); } catch (e) {}
      aviso(`Cambio de reserva por confirmar: ${n.nombre}, ${fechaCorta(n.fecha)} ${n.hora} · ${antes} → ${pax}p ${zl(zona)}`, "todos", "#/e/reservas"); save();
      closeSheet(); toast("Cambio enviado. El restaurante te lo confirmará"); const y = window.scrollY; vReservar(); window.scrollTo(0, y);
    };
  });
}
function vReservar() {
  if (!RS) {
    RS = { fecha: today(), turno: new Date().getHours() >= 16 ? "cena" : "comida", hora: "", pax: 2, zona: "cualquiera", nombre: "", tel: "", nota: "" };
    // Si hoy ya no quedan horas en ese turno, empieza por el siguiente turno o por mañana
    if (!slots(RS.turno, RS.fecha).length) { if (RS.turno === "comida" && slots("cena", RS.fecha).length) RS.turno = "cena"; else { RS.fecha = addDays(today(), 1); RS.turno = "comida"; } }
  }
  const dias = Array.from({ length: 21 }, (_, i) => addDays(today(), i));
  const hs = slots(RS.turno, RS.fecha);
  if (!hs.includes(RS.hora)) RS.hora = hs[Math.min(hs.length - 1, RS.turno === "comida" ? 4 : 6)] || "";
  const full = zonaCompleta(RS.fecha, RS.zona, RS.turno);
  const mias = misReservas();
  page(`${top("Reservar mesa", `${R.nombre} · ${R.localidad}`)}
  <div class="wrap stack">
    ${mias.map((r) => `<div class="card mi-res"><div class="between"><div class="eyebrow">Tienes una reserva</div>${estadoReserva(r)}</div>
      <h3 style="margin-top:6px">${esc(fechaLarga(r.fecha))} · ${r.hora}</h3>
      <div class="small muted">${r.pax} ${r.pax === 1 ? "persona" : "personas"} · ${r.zona === "terraza" ? "Terraza" : "Salón"} · a nombre de ${esc(r.nombre)}</div>
      <div class="tiny muted" style="margin-top:6px">${r.estado === "pendiente" ? "El restaurante la está revisando. Te avisaremos por WhatsApp." : r.estado === "rechazada" ? "No había sitio a esa hora. Puedes pedir otra abajo." : "Te esperamos. Si no puedes venir, anúlala para liberar la mesa."}</div>
      ${r.estado === "rechazada" ? `<button class="btn small outline block mt-s" data-quitar="${r.id}">${I("x")} Quitar de mi lista</button>`
        : puedeEditar(r) ? `<div class="grid2 mt-s"><button class="btn small outline" data-editar="${r.id}">${I("edit")} Cambiar</button><button class="btn small outline" data-anular="${r.id}" style="color:var(--red)">${I("x")} Anular</button></div>`
        : `<div class="note mt-s" style="padding:10px 12px">${I("clock")}<div class="small">Falta menos de una hora. Para cambiarla, llámanos y lo intentamos.</div></div><div class="grid2 mt-s"><a class="btn small" href="tel:+34${R.telefonos[0].replace(/ /g, "")}">${I("phone")} Llamar</a><button class="btn small outline" data-anular="${r.id}" style="color:var(--red)">${I("x")} Anular</button></div>`}</div>`).join("")}
    ${mias.length ? `<div class="eyebrow" style="margin-top:8px">Hacer otra reserva</div>` : ""}
    <div class="field"><span>Día</span><div class="days">${dias.map((d) => { const dd = new Date(d + "T12:00"); const f = zonaCompleta(d, "cualquiera", RS.turno); return `<button class="day ${d === RS.fecha ? "on" : ""} ${f ? "full" : ""}" data-fecha="${d}" ${f ? "disabled" : ""} aria-label="${fechaLarga(d)}"><small>${d === today() ? "Hoy" : DIAS[dd.getDay()]}</small><b>${dd.getDate()}</b><small>${MESES[dd.getMonth()].slice(0, 3)}</small></button>`; }).join("")}</div></div>
    <div class="seg" role="tablist"><button class="${RS.turno === "comida" ? "on" : ""}" data-turno="comida">${I("sun").replace("<svg", '<svg width="16" height="16" style="vertical-align:-3px;margin-right:4px"')}Comida</button><button class="${RS.turno === "cena" ? "on" : ""}" data-turno="cena">Cena</button></div>
    <div class="field"><span>Hora</span>${hs.length ? `<div class="wheel sm"><div class="wheel-hl"></div><div class="wheel-list" id="wheel" tabindex="0" aria-label="Elige la hora">${hs.map((h) => `<div class="wheel-it ${h === RS.hora ? "on" : ""}" data-h="${h}">${h}</div>`).join("")}</div></div>` : `<div class="empty" style="padding:14px">Ya no quedan horas para ${RS.turno === "comida" ? "comer" : "cenar"} hoy. Prueba otro turno u otro día.</div>`}</div>
    <div class="field"><span>Personas</span><div class="stepper"><button data-pax="-1" aria-label="Menos">−</button><b class="num">${RS.pax}</b><button data-pax="1" aria-label="Más">+</button></div></div>
    <div class="field"><span>Zona</span><div class="seg"><button class="${RS.zona === "salon" ? "on" : ""}" data-zona="salon">Salón</button><button class="${RS.zona === "terraza" ? "on" : ""}" data-zona="terraza">Terraza</button><button class="${RS.zona === "cualquiera" ? "on" : ""}" data-zona="cualquiera">Me da igual</button></div></div>
    ${full ? `<div class="note warn">${I("alert")}<div>Esa zona está completa en ese turno. Prueba con otra zona u otro día, o llámanos al ${R.telefonos[0]}.</div></div>` : ""}
    <label class="field"><span>Nombre</span><input class="input" id="r-nombre" autocomplete="name" value="${esc(RS.nombre)}" placeholder="A nombre de…"></label>
    <label class="field"><span>Teléfono (WhatsApp)</span><input class="input" id="r-tel" type="tel" autocomplete="tel" inputmode="tel" value="${esc(RS.tel)}" placeholder="Te confirmamos por aquí"></label>
    <label class="field"><span>Comentario (opcional)</span><textarea class="input" id="r-nota" placeholder="Trona, celebración, alergias…">${esc(RS.nota)}</textarea></label>
    <label class="leido ${RS.leido ? "on" : ""}"><input type="checkbox" id="r-leido" ${RS.leido ? "checked" : ""}><span>He leído que <b>no tengo la mesa hasta que el restaurante confirme</b> la reserva. Me avisarán por la app o por WhatsApp.</span></label>
    <button class="btn block" id="r-ok" ${full || !hs.length ? "disabled" : ""}>${I("cal")} Solicitar reserva${RS.hora ? " · " + RS.hora : ""}</button>
    <p class="tiny muted" style="text-align:center;margin:0">Para grupos de más de 10 personas, llámanos al ${R.telefonos[0]}.</p>
  </div>`, "cliente", "#/reservar");
  const keep = () => { RS.nombre = $("#r-nombre").value; RS.tel = $("#r-tel").value; RS.nota = $("#r-nota").value; const l = $("#r-leido"); if (l) RS.leido = l.checked; };
  const ld = $("#r-leido"); if (ld) ld.onchange = () => { RS.leido = ld.checked; const lb = ld.closest(".leido"); lb.classList.toggle("on", ld.checked); if (ld.checked) lb.classList.remove("falta"); };
  const rr = () => { const y = window.scrollY; vReservar(); window.scrollTo(0, y); }; // repinta sin subir la pantalla
  $$("[data-editar]").forEach((b) => (b.onclick = () => { keep(); editarReserva(S.reservas.find((x) => x.id === b.dataset.editar)); }));
  $$("[data-quitar]").forEach((b) => (b.onclick = () => { try { const ids = (JSON.parse(localStorage.getItem(MIS)) || []).filter((x) => x !== b.dataset.quitar); localStorage.setItem(MIS, JSON.stringify(ids)); } catch (e) {} keep(); rr(); toast("Quitada de tu lista"); }));
  $$("[data-anular]").forEach((b) => (b.onclick = () => {
    if (!b.dataset.s) { b.dataset.s = 1; b.classList.add("danger"); b.style.color = "#fff"; b.innerHTML = "¿Seguro? Pulsa otra vez para anular"; return; }
    const r = S.reservas.find((x) => x.id === b.dataset.anular); r.estado = "anulada"; r.anuladaEn = Date.now();
    aviso(`${r.nombre} ha anulado su reserva del ${fechaCorta(r.fecha)} a las ${r.hora} (${r.pax}p)`, "todos", "#/e/reservas"); save();
    toast("Reserva anulada. ¡Gracias por avisar!"); keep(); rr();
  }));
  $$("[data-fecha]").forEach((b) => (b.onclick = () => { keep(); RS.fecha = b.dataset.fecha; rr(); $(`[data-fecha="${RS.fecha}"]`).scrollIntoView({ inline: "center", block: "nearest" }); }));
  $$("[data-turno]").forEach((b) => (b.onclick = () => { keep(); RS.turno = b.dataset.turno; RS.hora = ""; rr(); }));
  $$("[data-pax]").forEach((b) => (b.onclick = () => { keep(); RS.pax = Math.max(1, Math.min(10, RS.pax + +b.dataset.pax)); rr(); }));
  $$("[data-zona]").forEach((b) => (b.onclick = () => { keep(); RS.zona = b.dataset.zona; rr(); }));
  // Ruleta de horas
  const w = $("#wheel");
  if (w) {
    const H = 44, its = $$(".wheel-it", w), okBtn = $("#r-ok");
    w.scrollTop = Math.max(0, hs.indexOf(RS.hora)) * H;
    let tmr;
    const pick = () => { const i = Math.max(0, Math.min(hs.length - 1, Math.round(w.scrollTop / H))); if (RS.hora !== hs[i] && navigator.vibrate) navigator.vibrate(5); RS.hora = hs[i]; its.forEach((e, k) => e.classList.toggle("on", k === i)); okBtn.innerHTML = `${I("cal")} Solicitar reserva · ${RS.hora}`; };
    w.addEventListener("scroll", () => { clearTimeout(tmr); tmr = setTimeout(pick, 60); }, { passive: true });
    its.forEach((e, k) => (e.onclick = () => w.scrollTo({ top: k * H, behavior: "smooth" })));
    w.addEventListener("keydown", (e) => { const i = hs.indexOf(RS.hora); if (e.key === "ArrowDown") { e.preventDefault(); w.scrollTo({ top: Math.min(hs.length - 1, i + 1) * H, behavior: "smooth" }); } if (e.key === "ArrowUp") { e.preventDefault(); w.scrollTo({ top: Math.max(0, i - 1) * H, behavior: "smooth" }); } });
  }
  $("#r-ok").onclick = () => {
    keep();
    if (!RS.hora) return toast("Elige una hora");
    if (!RS.nombre.trim()) return toast("Pon un nombre para la reserva");
    if (RS.tel.replace(/\D/g, "").length < 9) return toast("Pon un teléfono para confirmarte");
    if (!RS.leido) { const l = $(".leido"); l.classList.add("falta"); l.scrollIntoView({ block: "center", behavior: "smooth" }); return toast("Marca que lo has leído para enviar la reserva"); }
    const r = { id: uid(), fecha: RS.fecha, hora: RS.hora, pax: RS.pax, nombre: RS.nombre.trim(), tel: RS.tel.trim(), zona: RS.zona === "cualquiera" ? (lleno(RS.fecha, "salon", turnoDe(RS.hora)) ? "terraza" : "salon") : RS.zona, nota: RS.nota.trim() + (RS.zona === "cualquiera" ? (RS.nota.trim() ? " · " : "") + "Le da igual la zona" : ""), por: "App de clientes", creado: Date.now(), origen: "app", estado: "pendiente" };
    if (AVISO_ORIGEN) r.desdeAviso = AVISO_ORIGEN;
    S.reservas.push(r); aviso(`Reserva por confirmar: ${r.nombre}, ${r.pax}p, ${fechaCorta(r.fecha)} ${r.hora}`, "todos", "#/e/reservas"); save();
    try { const ids = JSON.parse(localStorage.getItem(MIS) || "[]"); ids.push(r.id); localStorage.setItem(MIS, JSON.stringify(ids)); } catch (e) {}
    RS = null;
    page(`${top("Solicitud enviada", "", { back: "#/" })}<div class="wrap stack">
      <div class="card" style="text-align:center;padding:26px 18px">
        <div style="width:64px;height:64px;border-radius:50%;background:var(--sand-soft);color:var(--sand);display:flex;align-items:center;justify-content:center;margin:0 auto 12px">${I("clock").replace("<svg", '<svg width="30" height="30"')}</div>
        <h2>Gracias, ${esc(r.nombre.split(" ")[0])}</h2>
        <p class="muted" style="margin:10px 0 12px">${esc(fechaLarga(r.fecha))} a las <b style="color:var(--ink)">${r.hora}</b><br>${r.pax} ${r.pax === 1 ? "persona" : "personas"} · ${r.zona === "terraza" ? "Terraza" : "Salón"}</p>
        ${estadoReserva(r)}
      </div>
      <div class="note">${I("info")}<div>El restaurante revisará tu reserva y te la confirmará <b>en esta app y por WhatsApp</b> al ${esc(r.tel)}. La reserva no es definitiva hasta entonces.</div></div>
      <a class="btn outline block" href="#/">Volver al inicio</a></div>`, "cliente", "#/reservar");
  };
}

function vInfo() {
  page(`${top("Contacto", `${R.nombre} · ${R.localidad}`)}
  <div class="wrap stack">
    <div class="card tight"><div style="height:170px;background:url(${R.hero}) center 40%/cover"></div>
      <div style="padding:16px"><h3>${esc(R.calle)}</h3><p class="muted small" style="margin:4px 0 14px">${esc(R.cp)} ${esc(R.localidad)} · ${esc(R.provincia)}</p><a class="btn block" href="${R.mapa}" target="_blank" rel="noopener">${I("pin")} Cómo llegar</a></div></div>
    <div class="list">
      ${R.telefonos.map((t) => `<a class="li" href="tel:+34${t.replace(/ /g, "")}"><span class="ic" style="color:var(--teal)">${I("phone")}</span><div class="grow"><div class="t num">${t}</div><div class="s">Reservas y pedidos</div></div>${I("chev", "chev")}</a>`).join("")}
      ${R.instagram ? `<a class="li" href="https://instagram.com/${R.instagram}" target="_blank" rel="noopener"><span style="color:var(--teal)">${I("insta")}</span><div class="grow"><div class="t">@${R.instagram}</div><div class="s">Síguenos en Instagram</div></div>${I("chev", "chev")}</a>` : ""}
    </div>
    <div class="card"><div class="eyebrow">Para llevar</div><h3 style="margin-top:4px">${R.paraLlevar}</h3><p class="small muted" style="margin:6px 0 ${R.pedidos ? "14px" : "0"}">Llama y pásalo a recoger. Toda la carta disponible.</p>${R.pedidos ? `<a class="btn block" href="#/llevar">${I("bag")} Hacer pedido</a>` : ""}</div>
    <div class="card"><div class="eyebrow">Alérgenos</div><p class="small" style="margin:8px 0 10px">Trabajamos con estos 14 alérgenos. Pregunta a nuestro equipo por cualquier plato.</p><div class="chips">${ALERGENOS.map((a) => `<span class="pill">${a}</span>`).join("")}</div></div>
    <div class="foot"><a href="#/acceso" class="link">Acceso equipo</a></div>
  </div>`, "cliente", "#/info");
}


/* ===========================================================
   PEDIDOS PARA LLEVAR (se activa con pedidos: true en los datos del negocio)
   =========================================================== */
const PKEY_PED = "pedido-llevar";
const getPed = () => { try { return JSON.parse(localStorage.getItem(PKEY_PED)) || {}; } catch (e) { return {}; } };
const setPed = (p) => localStorage.setItem(PKEY_PED, JSON.stringify(p));
const platoKey = (c, i) => c + ":" + i;
const platoDe = (k) => { const [c, i] = k.split(":"); const cat = CARTA.find((x) => x.id === c); return cat && cat.platos[+i]; };
function lineasPed() { const p = getPed(); return Object.entries(p).filter(([k, q]) => q > 0 && platoDe(k)).map(([k, q]) => { const pl = platoDe(k); return { k, q, n: pl[0], p: pl[2], t: pl[2] * q }; }); }
const totalPed = () => lineasPed().reduce((a, l) => a + l.t, 0);
const unidadesPed = () => lineasPed().reduce((a, l) => a + l.q, 0);
function cartBar() {
  const n = unidadesPed(); const b = $("#cartbar"); if (!b) return;
  b.innerHTML = n ? `<a class="btn block" href="#/pedido" style="justify-content:space-between;padding:0 22px;box-shadow:0 10px 30px rgba(var(--teal-rgb),.35)"><span>${I("bag")} Ver pedido · ${n} ${n === 1 ? "plato" : "platos"}</span><b class="num">${eur(totalPed())}</b></a>` : "";
}
function vLlevar() {
  if (!R.pedidos) return go("#/info");
  const p = getPed();
  const ctl = (k) => { const q = p[k] || 0; return q ? `<div class="qty"><button data-m="${k}" aria-label="Quitar uno">−</button><b class="num">${q}</b><button data-p="${k}" aria-label="Añadir otro">+</button></div>` : `<button class="add-btn" data-p="${k}" aria-label="Añadir">${I("plus")}</button>`; };
  page(`${top("Para llevar", R.paraLlevar, { back: "#/" })}
  <nav class="cats" aria-label="Categorías">${CARTA.map((c, i) => `<button class="cat-chip ${i ? "" : "on"}" data-cat="${c.id}">${c.nombre}</button>`).join("")}</nav>
  ${CARTA.map((c) => `<section class="cat" id="cat-${c.id}"><div class="cat-head" style="min-height:64px"><h2>${c.nombre}</h2></div>${c.nota ? `<p class="cat-note">${esc(c.nota)}</p>` : ""}
    ${c.platos.map(([n, d, pr, img, ud], i) => `<div class="plato" style="align-items:center">${img ? `<div class="thumb" style="background-image:url(${img});width:58px;height:58px"></div>` : ""}<div class="grow"><div class="n" style="font-size:18px">${esc(n)}</div><div class="d">${eur0(pr)}${ud ? " " + ud : ""}</div></div><div data-ctl="${platoKey(c.id, i)}">${ctl(platoKey(c.id, i))}</div></div>`).join("")}</section>`).join("")}
  <div style="height:70px"></div><div id="cartbar" class="cartbar"></div>`, "cliente", "#/");
  cartBar();
  pestanasCarta();
  const cambia = (k, d) => { const pp = getPed(); pp[k] = Math.max(0, (pp[k] || 0) + d); if (!pp[k]) delete pp[k]; setPed(pp); p[k] = pp[k] || 0; const box = $(`[data-ctl="${k}"]`); box.innerHTML = ctl(k); enlazar(box); cartBar(); if (d > 0 && navigator.vibrate) navigator.vibrate(8); };
  const enlazar = (root) => { $$("[data-p]", root).forEach((b) => (b.onclick = () => cambia(b.dataset.p, 1))); $$("[data-m]", root).forEach((b) => (b.onclick = () => cambia(b.dataset.m, -1))); };
  enlazar(document);
}
function vPedido() {
  if (!R.pedidos) return go("#/info");
  const ls = lineasPed(); const tel = R.telefonos[0];
  if (!ls.length) return page(`${top("Tu pedido", "", { back: "#/llevar" })}<div class="wrap"><div class="empty">Todavía no has añadido nada.</div><a class="btn block" href="#/llevar">${I("book")} Ver la carta</a></div>`, "cliente", "#/");
  page(`${top("Tu pedido", "Para llevar", { back: "#/llevar" })}
  <div class="wrap stack">
    <div class="card" style="padding:6px 16px">
      ${ls.map((l) => `<div class="between" style="padding:12px 0;border-bottom:1px solid var(--line-2)"><div class="row" style="gap:12px"><span class="qty-badge num">${l.q}×</span><div><div style="font-weight:600">${esc(l.n)}</div><div class="tiny muted">${eur(l.p)} / ud.</div></div></div><div class="row" style="gap:8px"><b class="num" style="white-space:nowrap">${eur(l.t)}</b><button class="icon-btn ghost" data-del="${l.k}" aria-label="Quitar ${esc(l.n)}" style="width:36px;height:36px">${I("x")}</button></div></div>`).join("")}
      <div class="between" style="padding:16px 0 10px"><span class="eyebrow">Total</span><span class="price num" style="font-size:30px">${eur(totalPed())}</span></div>
    </div>
    <div class="note">${I("phone")}<div>Pulsa <b>Llamar</b> y dile al restaurante este pedido. Cuando vuelvas a la app, la lista seguirá aquí para que la tengas delante.</div></div>
    <a class="btn block" href="tel:+34${tel.replace(/ /g, "")}" style="min-height:56px;font-size:17px">${I("phone")} Llamar y pedir · ${tel}</a>
    ${R.whatsapp ? `<button class="btn outline block" id="p-wa">${I("wa")} Enviar por WhatsApp</button>` : ""}
    <div class="grid2"><a class="btn outline" href="#/llevar">${I("plus")} Añadir más</a><button class="btn outline" id="p-vaciar" style="color:var(--red)">${I("trash")} Vaciar</button></div>
    <p class="tiny muted" style="text-align:center;margin:0">${esc(R.paraLlevar)}. Pago al recoger.</p>
  </div>`, "cliente", "#/");
  $$("[data-del]").forEach((b) => (b.onclick = () => { const p = getPed(); delete p[b.dataset.del]; setPed(p); vPedido(); }));
  $("#p-vaciar").onclick = (e) => { const b = e.currentTarget; if (b.dataset.s) { setPed({}); go("#/llevar"); } else { b.dataset.s = 1; b.textContent = "¿Seguro?"; } };
  const wa = $("#p-wa"); if (wa) wa.onclick = () => { const t = `Hola, quiero hacer un pedido para llevar:\n${lineasPed().map((l) => `• ${l.q} × ${l.n} — ${eur(l.t)}`).join("\n")}\nTotal: ${eur(totalPed())}`; window.open(`https://wa.me/${R.whatsapp}?text=${encodeURIComponent(t)}`, "_blank"); };
}

/* ===========================================================
   ELIGE VISTA (solo BETA): Cliente · Equipo · Panel del restaurante
   =========================================================== */
const VISTA_K = "vista-elegida";
function vElige(paso) {
  const op = (k, ic, t, d, pin) => `<button class="el-op" data-vista="${k}"><span class="el-ic">${I(ic)}</span><span class="el-tx"><b>${t}${pin ? ` <span class="el-pin">${I("lock")} PIN</span>` : ""}</b><small>${d}</small></span>${I("next")}</button>`;
  if (!paso) {
    app.innerHTML = `<div class="login el">
      <div class="logo">${logoHTML("light")}</div>
      <p class="el-t">¿Cómo quieres entrar?</p>
      <div class="el-ops">
        ${op("cliente", "user", "Cliente", "La app que usan tus clientes: carta, reservas, para llevar", false)}
        ${op("equipo", "users", "Equipo", "Fichajes, reservas del día y lista de la compra", true)}
        ${op("panel", "chart", "Panel del restaurante", "Todo el negocio: reservas, personal, gastos, caja…", true)}
      </div>
      <p class="el-nota">Versión de prueba · ${esc(R.nombre)}</p></div>`;
    $$("[data-vista]").forEach((b) => (b.onclick = () => {
      const v = b.dataset.vista;
      const fija = () => { try { sessionStorage.setItem(VISTA_K, v); } catch (e) {} };
      if (v === "cliente") { fija(); return go("#/"); }
      const quien = v === "panel" ? "dueno" : "equipo";
      const yaDentro = NUBE && (NUBE.rol() === "dueno" || (quien === "equipo" && NUBE.rol() === "equipo"));
      if (!NUBE || yaDentro) { fija(); return v === "panel" ? (location.href = "panel.html") : go("#/acceso"); }
      go("#/vista?p=" + v); // así el botón «atrás» del móvil vuelve a esta pantalla
    }));
    return;
  }
  const panel = paso === "panel";
  app.innerHTML = `<div class="login el">
    <button class="icon-btn ghost" style="color:#fff" id="el-back" aria-label="Volver">${I("back")}</button>
    <div class="logo">${logoHTML("light")}</div>
    <p class="el-t">${panel ? "Panel del restaurante" : "Equipo"}</p>
    <p class="el-sub">Escribe el PIN ${panel ? "del dueño" : "del equipo"}. Este móvil lo recordará.</p>
    <input class="input el-in" id="el-pin" type="password" inputmode="numeric" autocomplete="current-password" placeholder="PIN" aria-label="PIN">
    <button class="btn block mt-s" id="el-ok" style="background:#fff;color:var(--ink)">Entrar</button>
    <button class="link" id="el-kb" style="color:rgba(255,255,255,.6);margin:16px auto 0;display:block">Usar teclado con letras</button></div>`;
  const inp = $("#el-pin");
  $("#el-back").onclick = () => go("#/vista");
  $("#el-kb").onclick = () => { inp.inputMode = inp.inputMode === "numeric" ? "text" : "numeric"; $("#el-kb").textContent = inp.inputMode === "numeric" ? "Usar teclado con letras" : "Usar teclado numérico"; inp.blur(); inp.focus(); };
  const ok = async () => {
    const b = $("#el-ok"); b.disabled = true; b.textContent = "Entrando…";
    try { await NUBE.entrar(panel ? "dueno" : "equipo", inp.value); try { sessionStorage.setItem(VISTA_K, paso); } catch (e) {} document.activeElement.blur(); if (panel) location.href = "panel.html"; else { toast("Conectado"); setTimeout(() => go("#/acceso"), 300); } }
    catch (e) { b.disabled = false; b.textContent = "Entrar"; inp.value = ""; toast("PIN incorrecto"); }
  };
  $("#el-ok").onclick = ok; inp.onkeydown = (e) => { if (e.key === "Enter") ok(); }; inp.focus();
}
/* ===========================================================
   ACCESO EQUIPO
   =========================================================== */
let LG = { uid: "", pin: "" };
let CONECTAR = "equipo";
function vConectar(msg) {
  app.innerHTML = `<div class="login">
    <a href="#/" class="icon-btn ghost" style="color:#fff" aria-label="Volver">${I("back")}</a>
    <div class="logo">${logoHTML("light")}</div>
    <p style="text-align:center;font-family:var(--label);letter-spacing:.2em;text-transform:uppercase;color:rgba(255,255,255,.6);margin:0 0 10px">${CONECTAR === "dueno" ? "Acceso del dueño" : "Conectar este móvil"}</p>
    <p style="text-align:center;color:rgba(255,255,255,.7);font-size:14px;margin:0 0 22px">${msg || (CONECTAR === "dueno" ? "Escribe la contraseña del dueño. Solo hace falta la primera vez en este móvil." : "Escribe la contraseña del equipo. Solo hace falta una vez en cada móvil; después cada uno entra con su PIN.")}</p>
    <label class="field"><span style="color:rgba(255,255,255,.7)">Contraseña</span><input class="input" id="pw" type="password" autocomplete="current-password" style="background:rgba(255,255,255,.08);border-color:rgba(255,255,255,.2);color:#fff"></label>
    <button class="btn block mt-s" id="pw-ok" style="background:#fff;color:var(--ink)">Conectar</button>
    <button class="link" id="pw-alt" style="color:rgba(255,255,255,.75);margin:18px auto 0;display:block">${CONECTAR === "dueno" ? "Soy del equipo" : "Soy el dueño"}</button>
  </div>`;
  const ok = async () => { const b = $("#pw-ok"); b.disabled = true; b.textContent = "Conectando…"; try { await NUBE.entrar(CONECTAR, $("#pw").value); document.activeElement.blur(); toast("Conectado"); setTimeout(render, 300); } catch (e) { b.disabled = false; b.textContent = "Conectar"; toast("Contraseña incorrecta"); } };
  $("#pw-ok").onclick = ok; $("#pw").onkeydown = (e) => { if (e.key === "Enter") ok(); }; $("#pw-alt").onclick = () => { CONECTAR = CONECTAR === "dueno" ? "equipo" : "dueno"; vConectar(); };
}
function vAcceso() {
  if (me()) return go(me().rol === "dueno" ? "#/d" : "#/e");
  if (NUBE) {
    const r = NUBE.rol();
    if (r !== "equipo" && r !== "dueno") return vConectar();
    if (!NUBE.listo()) { app.innerHTML = `<div class="login"><div class="logo">${logoHTML("light")}</div><p style="text-align:center;color:rgba(255,255,255,.7)">Cargando el equipo…</p></div>`; return; }
    if (!S.usuarios.length) return vConectar("Todavía no hay equipo en la base de datos. El dueño tiene que entrar en el panel del ordenador y cargar los datos.");
  }
  app.innerHTML = `<div class="login">
    <a href="#/" class="icon-btn ghost" style="color:#fff" aria-label="Volver">${I("back")}</a>
    <div class="logo">${logoHTML("light")}</div>
    <p style="text-align:center;font-family:var(--label);letter-spacing:.2em;text-transform:uppercase;color:rgba(255,255,255,.6);margin:0 0 20px">Equipo</p>
    <div class="who" role="radiogroup">${S.usuarios.map((u) => `<button class="${LG.uid === u.id ? "on" : ""}" data-u="${u.id}"><i>${ini(u.nombre)}</i>${esc(u.nombre)}</button>`).join("")}</div>
    <div class="pin-dots" id="dots">${[0, 1, 2, 3].map((i) => `<i class="${LG.pin.length > i ? "on" : ""}"></i>`).join("")}</div>
    <div class="keypad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, "", 0, "⌫"].map((k) => k === "" ? "<span></span>" : `<button data-k="${k}" aria-label="${k === "⌫" ? "Borrar" : k}">${k}</button>`).join("")}</div>
    ${S.usuarios.every((u) => /^(\d)\1{3}$/.test(u.pin)) ? `<p style="text-align:center;color:rgba(255,255,255,.55);font-size:12.5px;margin-top:auto;padding-top:24px">PIN de prueba: ${S.usuarios.map((u) => `${esc(u.nombre)} ${esc(u.pin)}`).join(" · ")}</p>` : ""}
  </div>`;
  if (!LG.uid) LG.uid = (S.usuarios.find((u) => u.rol !== "dueno") || S.usuarios[0]).id;
  $$("[data-u]").forEach((b) => (b.onclick = () => { LG = { uid: b.dataset.u, pin: "" }; vAcceso(); }));
  $$("[data-k]").forEach((b) => (b.onclick = () => {
    const k = b.dataset.k;
    LG.pin = k === "⌫" ? LG.pin.slice(0, -1) : (LG.pin + k).slice(0, 4);
    $$("#dots i").forEach((d, i) => d.classList.toggle("on", LG.pin.length > i));
    if (LG.pin.length === 4) {
      const u = S.usuarios.find((x) => x.id === LG.uid);
      if (u && u.pin === LG.pin) { localStorage.setItem(UKEY, u.id); LG = { uid: "", pin: "" }; if (NUBE && u.rol === "dueno" && NUBE.rol() !== "dueno") { CONECTAR = "dueno"; return vConectar(); } go(u.rol === "dueno" ? "#/d" : "#/e"); }
      else { LG.pin = ""; const d = $("#dots"); d.classList.add("shake"); setTimeout(() => { d.classList.remove("shake"); $$("#dots i").forEach((x) => x.classList.remove("on")); }, 380); }
    }
  }));
}

/* ===========================================================
   FICHAJES
   =========================================================== */
const fichDia = (u, f) => S.fichajes.filter((x) => x.uid === u && iso(new Date(x.ts)) === f).sort((a, b) => a.ts - b.ts);
function estado(u) { const l = fichDia(u, today()).slice(-1)[0]; return !l || l.tipo === "salida" ? "fuera" : l.tipo === "pausa" ? "pausa" : "dentro"; }
function trabajado(list, hasta = Date.now()) {
  let t = 0, ini = null;
  list.forEach((x) => { if (x.tipo === "entrada" || x.tipo === "vuelta") ini = x.ts; else if (ini) { t += x.ts - ini; ini = null; } });
  if (ini) t += hasta - ini; return t;
}
const TIPO = { entrada: "Entrada", pausa: "Pausa", vuelta: "Vuelta de pausa", salida: "Salida" };
function fichar(tipo) {
  const u = me(); S.fichajes.push({ id: uid(), uid: u.id, tipo, ts: Date.now() }); save();
  toast(`${TIPO[tipo]} registrada a las ${hora(Date.now())}`); render();
}

/* ===========================================================
   EQUIPO
   =========================================================== */
let clockT;
function vEquipoHoy() {
  // Tablón «Mi día»: el día que tiene por delante como una línea de tiempo
  const u = me(), st = estado(u.id), list = fichDia(u.id, today());
  const turno = (S.horario[u.id] || [])[weekdayIdx(today())] || "";
  const tramos = (turno.match(/\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}/g) || []).map((x) => x.split("-").map((h) => h.trim().padStart(5, "0")));
  const ahoraHM = hora(Date.now());
  const rsDia = S.reservas.filter((r) => r.fecha === today() && !["rechazada", "anulada"].includes(r.estado)).sort((a, b) => a.hora.localeCompare(b.hora));
  const zona = (z) => `<span style="font-size:11px;font-weight:700;color:${z === "terraza" ? "#8A6A35" : "var(--teal)"}">${z === "terraza" ? "TERRAZA" : "SALÓN"}</span>`;
  const servicio = (t) => {
    const rs = rsDia.filter((r) => turnoDe(r.hora) === t), px = (z) => rs.filter((r) => !z || r.zona === z).reduce((s, r) => s + r.pax, 0);
    const [ini, fin] = R.turnos[t], ahora = ahoraHM >= ini && ahoraHM <= fin, pasado = ahoraHM > fin;
    const full = [["salon", "SALÓN COMPLETO"], ["terraza", "TERRAZA COMPLETA"]].filter(([z]) => lleno(today(), z, t)).map((x) => x[1]);
    const tag = ahora ? `<span class="md-tag">AHORA</span>` : full.length ? `<span class="md-tag full">${full.length === 2 ? "TODO COMPLETO" : full[0]}</span>` : "";
    return { hora: ini, clase: pasado ? "pasado" : ahora ? "ahora" : "", html: `<a class="md-card" href="#/e/reservas" style="${pasado ? "opacity:.6" : ""}"><div class="between"><b style="font-size:15px">Servicio de ${t === "comida" ? "mediodía" : "noche"}</b>${tag}</div>
      <div class="small muted" style="margin-top:2px">${rs.length ? `${rs.length} ${rs.length === 1 ? "reserva" : "reservas"} · ${px()} personas · Salón ${px("salon")} · Terraza ${px("terraza")}` : "Sin reservas apuntadas"}</div>
      ${rs.length ? `<div class="md-rs">${rs.slice(0, 3).map((r) => `<div class="row" style="gap:10px"><span class="num muted" style="width:40px">${r.hora}</span><b style="flex:1;min-width:0">${esc(r.nombre)} · ${r.pax}${r.nota ? ` <span class="muted" style="font-weight:400">· ${esc(r.nota)}</span>` : ""}${r.estado === "pendiente" ? ` <span style="color:#9A6B1F;font-weight:600">· por confirmar</span>` : ""}</b>${zona(r.zona)}</div>`).join("")}${rs.length > 3 ? `<span class="small" style="font-weight:600;color:var(--teal)">+ ${rs.length - 3} ${rs.length - 3 === 1 ? "reserva" : "reservas"} más</span>` : ""}</div>` : ""}</a>` };
  };
  // Puntos de la línea de tiempo
  const P = [];
  const entrada = list.find((x) => x.tipo === "entrada"), salida = st === "fuera" && list.length ? list.slice(-1)[0] : null;
  if (tramos.length) P.push(entrada ? { hora: hora(entrada.ts), clase: "hecho", html: `<div class="md-mini"><b>Entrada</b> · fichado a las ${hora(entrada.ts)}</div>` } : { hora: tramos[0][0], clase: "", html: `<div class="md-mini"><b>Empiezas</b> a las ${tramos[0][0]}</div>` });
  const turnosHoy = tramos.length ? [...new Set(tramos.map(([i]) => (i < "17:00" ? "comida" : "cena")))] : ["comida", "cena"];
  turnosHoy.forEach((t, i) => {
    P.push(servicio(t));
    if (tramos.length && i < tramos.length - 1 && tramos[i + 1]) P.push({ hora: tramos[i][1], clase: ahoraHM > tramos[i + 1][0] ? "pasado" : "", html: `<div class="md-desc"><b>Descanso</b> · vuelves a las ${tramos[i + 1][0]}</div>` });
  });
  if (tramos.length) { const fin = tramos.slice(-1)[0][1]; P.push(salida ? { hora: hora(salida.ts), clase: "hecho", html: `<div class="md-mini"><b>Salida</b> · ${horas(trabajado(list))} trabajadas hoy</div>` } : { hora: fin, clase: "", html: `<div class="md-mini"><b>Salida</b> · termina tu turno</div>` }); }
  P.sort((x, y) => x.hora.localeCompare(y.hora)); // en orden de hora (si entras tarde, la entrada va después)
  // Además, hoy
  const extra = [];
  const pen = S.reservas.filter((r) => r.estado === "pendiente" && r.fecha >= today()).sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora));
  if (pen.length) extra.push(["#/e/reservas", "alert", "var(--red-soft)", "var(--red)", `<b>${pen.length} ${pen.length === 1 ? "reserva" : "reservas"} de la app</b> por confirmar`, `${esc(pen[0].nombre)} · ${pen[0].fecha === today() ? "hoy" : pen[0].fecha === addDays(today(), 1) ? "mañana" : fechaCorta(pen[0].fecha)} ${pen[0].hora} · ${pen[0].pax} personas`]);
  const recM = S.reservas.filter((r) => r.fecha === addDays(today(), 1) && !["rechazada", "anulada"].includes(r.estado) && (r.tel || "").replace(/\D/g, "").length >= 9 && !r.recordado);
  if (recM.length && new Date().getHours() >= 12) extra.push(["#/e/reservas", "wa", "var(--olive-soft)", "var(--olive)", `<b>Recordar ${recM.length} ${recM.length === 1 ? "reserva" : "reservas"} de mañana</b> por WhatsApp`, "En Reservas, un toque por cliente"]);
  const sp = pedidosSinPedir(), diaPed = [5, 0].includes(new Date().getDay());
  if (sp.length) extra.push(["#/e/compra?l=pedidos", "cart", "var(--sand-soft)", "#9A6B1F", `<b>${sp.length} ${sp.length === 1 ? "pedido" : "pedidos"}</b> sin pedir esta semana${diaPed ? " · <b>hoy toca repasarlos</b>" : ""}`, esc(sp.slice(0, 4).map((c) => c.producto).join(", ")) + (sp.length > 4 ? "…" : "")]);
  const nc = S.compra.filter((c) => !c.hecho && (c.lista || "compra") === "compra");
  if (nc.length) extra.push(["#/e/compra?l=compra", "cart", "var(--teal-soft)", "var(--teal)", `<b>${nc.length} ${nc.length === 1 ? "cosa" : "cosas"}</b> en la lista de la compra`, esc(nc.slice(0, 4).map((c) => c.producto).join(", ")) + (nc.length > 4 ? "…" : "")]);
  [[today(), "Hoy"], [addDays(today(), 1), "Mañana"]].forEach(([d, cu]) => S.ausencias.filter((x) => x.estado === "aprobada" && x.uid !== u.id && x.desde <= d && (x.hasta || x.desde) >= d).forEach((x) => extra.push(["", "cal", "var(--teal-soft)", "#2C6E91", `<b>${cu} falta ${esc(userName(x.uid))}</b>${x.tipo === "dia" && x.motivo ? " · " + esc(x.motivo.toLowerCase()) : x.tipo === "vacaciones" ? " · vacaciones" : ""}`, x.tipo === "vacaciones" ? `Vuelve el ${fechaCorta(addDays(x.hasta, 1))}` : x.nota ? esc(x.nota) : "Ha pedido el día"])));
  S.avisos.filter((x) => x.para === "todos" && !String(x.id).startsWith("rec-") && !/por confirmar/i.test(x.texto) && Date.now() - x.ts < 86400000).slice(0, 2).forEach((x) => extra.push([x.ir || "", "bell", "var(--line-2)", "var(--ink-2)", esc(x.texto), hace(x.ts)]));
  const fila = ([href, ic, bg, col, t, s]) => `<${href ? `a href="${href}"` : "div"} class="md-ex"><span class="md-ic" style="background:${bg};color:${col}">${I(ic)}</span><span style="flex:1;min-width:0;font-size:14px">${t}${s ? `<br><span class="muted" style="font-size:12.5px">${s}</span>` : ""}</span></${href ? "a" : "div"}>`;
  // Barra de fichaje
  const pausaDesde = st === "pausa" ? hora(list.slice(-1)[0].ts) : "";
  const barra = st === "dentro" ? `<div class="grow"><div class="tiny" style="opacity:.75">Trabajando desde las ${hora(entrada ? entrada.ts : list[0].ts)}</div><div class="md-h num" id="worked">${horas(trabajado(list))}</div></div><button class="md-b" data-f="pausa">Pausa</button><button class="md-b out" data-f="salida">Salir</button>`
    : st === "pausa" ? `<div class="grow"><div class="tiny" style="opacity:.75">En pausa desde las ${pausaDesde}</div><div class="md-h num" id="worked">${horas(trabajado(list))}</div></div><button class="md-b" data-f="vuelta">Volver de la pausa</button>`
    : `<div class="grow"><div class="tiny" style="opacity:.75">${list.length ? `Has salido a las ${hora(list.slice(-1)[0].ts)}` : tramos.length ? `Tu turno empieza a las ${tramos[0][0]}` : "Hoy no tienes turno asignado"}</div><div class="md-h num" id="clock">${hora(Date.now())}</div></div><button class="md-b" data-f="entrada">${list.length ? "Volver a entrar" : "Fichar entrada"}</button>`;
  page(`${demoBar()}${top(`Hola, ${esc(u.nombre)}`, fechaLarga(today()), { right: `<span class="badge">${esc(u.puesto)}</span>` })}
  <div class="wrap">
    <div class="md-bar">${barra}</div>
    <div class="between" style="margin:22px 0 10px;align-items:baseline"><h2 class="serif" style="font-size:26px;margin:0">Tu día</h2><span class="tiny muted">${tramos.length ? esc(turno) : "Hoy libras"}</span></div>
    <div class="md-tl">${P.map((x) => `<div class="md-it ${x.clase}"><span class="md-t num">${x.hora}</span><span class="md-dot"></span>${x.html}</div>`).join("")}</div>
    ${extra.length ? `<h2 class="serif" style="font-size:24px;margin:24px 0 10px">Además, hoy</h2><div class="md-list">${extra.map(fila).join("")}</div>` : ""}
    <div class="grid2 mt"><button class="btn outline" data-act="albaran">${I("camera")} Subir albarán</button>${SIN_MENU() ? `<button class="btn outline" data-act="sug-edit">${I("camera")} Sugerencias</button>` : `<button class="btn outline" data-act="menu-edit">${I("coffee")} Menú del día</button>`}</div>
    <p class="tiny muted" style="text-align:center;margin-top:12px">Los fichajes guardan la hora real. Si hay que corregir uno, queda anotado quién y por qué.</p>
  </div>`, "equipo", "#/e");
  $$("[data-f]").forEach((b) => (b.onclick = () => fichar(b.dataset.f)));
  clearInterval(clockT); clockT = setInterval(() => { const c = $("#clock"); if (c) c.textContent = hora(Date.now()); const w = $("#worked"); if (w) w.textContent = horas(trabajado(fichDia(u.id, today()))); if (!c && !w) clearInterval(clockT); }, 15000);
}

/* ----- Reservas (equipo y dueño) ----- */
let RF = today();
function vReservasEquipo() {
  const u = me();
  const dias = Array.from({ length: 21 }, (_, i) => addDays(today(), i - 1));
  const rs = S.reservas.filter((r) => r.fecha === RF && !["rechazada", "anulada"].includes(r.estado)).sort((a, b) => a.hora.localeCompare(b.hora));
  const c = S.completo[RF] || {};
  const grupo = (t, arr) => arr.length ? `<div class="eyebrow" style="margin:16px 0 8px">${t} · ${arr.reduce((a, r) => a + r.pax, 0)} pax</div><div class="list">${arr.map((r) => `<button class="li" data-r="${r.id}"><div class="ava" style="background:${r.zona === "terraza" ? "var(--sand-soft)" : "var(--teal-soft)"};color:${r.zona === "terraza" ? "var(--sand)" : "var(--teal)"};font-family:var(--sans);font-size:14px;font-weight:700">${r.hora}</div><div class="grow"><div class="t">${esc(r.nombre)} · ${r.pax}p ${r.estado === "pendiente" ? `<span class="badge warn" style="margin-left:4px">${r.cambioDe ? "Cambio por confirmar" : "Por confirmar"}</span>` : ""}</div><div class="s">${r.zona === "terraza" ? "Terraza" : "Salón"}${r.nota ? " · " + esc(r.nota) : ""}</div><div class="tiny muted">${r.origen === "app" ? "📱 " : ""}Apuntada por ${esc(r.por)} · ${hace(r.creado)}</div></div>${I("chev", "chev")}</button>`).join("")}</div>` : "";
  const comida = rs.filter((r) => r.hora < "17:00"), cena = rs.filter((r) => r.hora >= "17:00");
  page(`${demoBar()}${top("Reservas", fechaLarga(RF), { right: `<button class="icon-btn" data-act="nueva-reserva" aria-label="Nueva reserva">${I("plus")}</button>` })}
  <div class="wrap">
    <div class="days">${dias.map((d) => { const dd = new Date(d + "T12:00"); const n = S.reservas.filter((r) => r.fecha === d).length; return `<button class="day ${d === RF ? "on" : ""}" data-d="${d}"><small>${d === today() ? "Hoy" : DIAS[dd.getDay()]}</small><b>${dd.getDate()}</b><small>${n ? n + " res." : "·"}</small></button>`; }).join("")}</div>
    <div class="grid3 mt-s">
      <div class="stat"><small>Reservas</small><b class="num">${rs.length}</b></div>
      <div class="stat"><small>Salón</small><b class="num">${rs.filter((r) => r.zona === "salon").reduce((a, r) => a + r.pax, 0)}</b></div>
      <div class="stat"><small>Terraza</small><b class="num">${rs.filter((r) => r.zona === "terraza").reduce((a, r) => a + r.pax, 0)}</b></div>
    </div>
    ${(() => { const ls = [["salon", "comida", "Salón mediodía"], ["salon", "cena", "Salón noche"], ["terraza", "comida", "Terraza mediodía"], ["terraza", "cena", "Terraza noche"]].filter(([z, t]) => lleno(RF, z, t)).map((x) => x[2]); return `<button class="btn small block mt-s ${ls.length ? "danger" : "outline"}" data-full="1">${ls.length ? "Completo: " + ls.join(", ") : "Marcar salón o terraza completos"}</button>`; })()}
    ${(() => { const pen = S.reservas.filter((r) => r.estado === "pendiente" && r.fecha >= today()); return pen.length ? `<div class="note warn mt-s" style="flex-direction:column;gap:8px"><div class="row">${I("bell")}<b>${pen.length} ${pen.length === 1 ? "reserva por confirmar" : "reservas por confirmar"} desde la app</b></div>${pen.map((r) => `<button class="pill" data-r="${r.id}" style="justify-content:space-between;width:100%;min-height:40px"><span>${esc(r.nombre)} · ${r.pax}p · ${fechaCorta(r.fecha)} ${r.hora}</span><b>Revisar</b></button>`).join("")}</div>` : ""; })()}
    ${(() => { const l = S.reservas.filter((r) => r.fecha === addDays(today(), 1) && !["rechazada", "anulada"].includes(r.estado) && (r.tel || "").replace(/\D/g, "").length >= 9 && !r.recordado); return l.length ? `<button class="note mt-s" data-recs="1" style="width:100%;text-align:left;border:0;cursor:pointer">${I("wa")}<div><b>Recordar las reservas de mañana · ${l.length} sin enviar</b><div class="tiny">WhatsApp con el mensaje ya escrito</div></div></button>` : ""; })()}
    ${rs.length ? grupo("Comida", comida) + grupo("Cena", cena) : `<div class="empty">No hay reservas este día.</div>`}
    <button class="btn block mt" data-act="nueva-reserva">${I("plus")} Apuntar reserva</button>
  </div>`, me().rol === "dueno" ? "dueno" : "equipo", "#/e/reservas");
  $$("[data-d]").forEach((b) => (b.onclick = () => { RF = b.dataset.d; vReservasEquipo(); }));
  const on = $(".day.on"); on && on.scrollIntoView({ inline: "center", block: "nearest" });
  $$("[data-full]").forEach((b) => (b.onclick = () => completosSheet(RF)));
  $$("[data-recs]").forEach((x) => (x.onclick = recordatoriosSheet));
  $$("[data-r]").forEach((b) => (b.onclick = () => reservaSheet(S.reservas.find((r) => r.id === b.dataset.r))));
}
function parseDictado(t) {
  const o = {}; const s = t.toLowerCase();
  const p = s.match(/(\d+)\s*(p\b|pax|personas|persona)/); if (p) o.pax = +p[1];
  const h = s.match(/(\d{1,2})[:.,y ](\d{2})/) || s.match(/a las (\d{1,2})/);
  if (h) { let hh = +h[1]; const mm = h[2] ? h[2] : "00"; if (hh < 12 && /noche|cena/.test(s)) hh += 12; if (hh >= 1 && hh <= 4) hh += 12; o.hora = `${pad(hh)}:${mm}`; }
  if (/terraza|fuera/.test(s)) o.zona = "terraza"; else if (/sal[oó]n|dentro/.test(s)) o.zona = "salon";
  const n = t.replace(/(\d+)\s*(p\b|pax|personas|persona)/i, "").replace(/a las.*$/i, "").replace(/\d{1,2}[:.,]\d{2}.*/, "").replace(/(terraza|fuera|sal[oó]n|dentro)/gi, "").trim().split(/\s+/).slice(0, 3).join(" ");
  if (n) o.nombre = n.charAt(0).toUpperCase() + n.slice(1);
  return o;
}
function reservaSheet(r) {
  const nueva = !r; r = r || { fecha: RF >= today() ? RF : today(), hora: "", pax: 2, nombre: "", tel: "", zona: "salon", nota: "" };
  // Horas de cada turno cada 15 min (si la reserva ya tenía otra hora, también sale)
  const horasT = (t) => { const [a1, b1] = R.turnos[t]; const l = []; let [h, m] = a1.split(":").map(Number); const [h2, m2] = b1.split(":").map(Number); while (h * 60 + m <= h2 * 60 + m2) { l.push(`${pad(h)}:${pad(m)}`); m += 15; if (m >= 60) { m -= 60; h++; } } if (r.hora && turnoDe(r.hora) === t && !l.includes(r.hora)) l.push(r.hora); return l.sort(); };
  let tu = r.hora ? turnoDe(r.hora) : new Date().getHours() >= 16 ? "cena" : "comida", horaSel = r.hora;
  const SR = null; // dictado por voz quitado: no era práctico
  sheet(`<div class="between"><h2>${nueva ? "Nueva reserva" : "Reserva"}</h2>${nueva && SR ? `<button class="icon-btn" id="mic" aria-label="Dictar reserva">${I("mic")}</button>` : ""}</div>
    ${nueva && SR ? `<p class="small muted" style="margin:-6px 0 12px">Pulsa el micro y di: «Amelia 3 personas 14:15 terraza».</p>` : ""}
    <div class="stack">
      <label class="field"><span>Nombre</span><input class="input" id="s-n" value="${esc(r.nombre)}"></label>
      <label class="field"><span>Día</span><input class="input" type="date" id="s-f" value="${r.fecha}" min="${nueva || r.fecha >= today() ? today() : r.fecha}"></label>
      <div class="field"><span>Hora</span><div class="seg" role="tablist" style="margin-bottom:8px"><button type="button" class="${tu === "comida" ? "on" : ""}" data-stu="comida">Mediodía</button><button type="button" class="${tu === "cena" ? "on" : ""}" data-stu="cena">Noche</button></div><div id="s-rueda"></div></div>
      <div class="grid2"><label class="field"><span>Personas</span><input class="input" type="number" min="1" inputmode="numeric" id="s-p" value="${r.pax}"></label><label class="field"><span>Zona</span><select class="input" id="s-z"><option value="salon" ${r.zona === "salon" ? "selected" : ""}>Salón</option><option value="terraza" ${r.zona === "terraza" ? "selected" : ""}>Terraza</option></select></label></div>
      <label class="field"><span>Teléfono</span><input class="input" type="tel" id="s-t" value="${esc(r.tel)}"></label>
      <label class="field"><span>Nota</span><input class="input" id="s-o" value="${esc(r.nota)}"></label>
      ${!nueva && r.estado === "pendiente" ? `<div class="note warn">${I("bell")}<div><b>${r.cambioDe ? "El cliente pide un cambio." : "Pendiente de confirmar."}</b> ${r.cambioDe ? "Si no se puede, sigue valiendo su reserva de antes. " : ""}Al confirmar se abre WhatsApp con el mensaje para el cliente ya escrito.</div></div><div class="grid2"><button class="btn olive" id="s-conf">${I("check")} Confirmar</button><button class="btn outline" id="s-rech">${r.cambioDe ? "No se puede" : "No hay sitio"}</button></div>` : ""}
      ${!nueva ? `<div class="tiny muted">Apuntada por ${esc(r.por)} · ${new Date(r.creado).toLocaleString("es-ES", { dateStyle: "short", timeStyle: "short" })}</div>` : ""}
      <button class="btn block" id="s-ok">${I("check")} ${nueva ? "Guardar reserva" : "Guardar cambios"}</button>
      ${!nueva ? `<div class="grid2">${r.tel ? `<a class="btn outline" href="tel:${esc(r.tel.replace(/\s/g, ""))}">${I("phone")} Llamar</a>` : "<span></span>"}<button class="btn outline" id="s-del" style="color:var(--red)">${I("trash")} Anular</button></div>` : ""}
    </div>`, (sh) => {
    $("#s-ok", sh).onclick = () => {
      const o = { fecha: $("#s-f", sh).value, hora: horaSel, pax: +$("#s-p", sh).value || 1, nombre: $("#s-n", sh).value.trim(), tel: $("#s-t", sh).value.trim(), zona: $("#s-z", sh).value, nota: $("#s-o", sh).value.trim() };
      if (!o.nombre || !o.hora || !o.fecha) return toast("Faltan nombre, día u hora");
      if (o.fecha < today() && (nueva || o.fecha !== r.fecha)) return toast("No se pueden apuntar reservas en días que ya han pasado");
      const cambia = nueva || o.fecha !== r.fecha || o.zona !== r.zona || turnoDe(o.hora) !== turnoDe(r.hora);
      const okb = $("#s-ok", sh);
      if (cambia && lleno(o.fecha, o.zona, turnoDe(o.hora)) && !okb.dataset.forzar) { okb.dataset.forzar = 1; okb.classList.add("danger"); okb.innerHTML = `${I("alert")} ${o.zona === "terraza" ? "Terraza completa" : "Salón completo"} · ¿apuntar igualmente?`; return toast(`${o.zona === "terraza" ? "La terraza" : "El salón"} está completo en ese turno`); }
      if (nueva) S.reservas.push({ id: uid(), ...o, por: me().nombre, creado: Date.now(), origen: "equipo" }); else Object.assign(r, o);
      save(); closeSheet(); RF = o.fecha; toast("Reserva guardada"); render();
    };
    const pintaRueda = () => { const hs = horasT(tu); if (!hs.includes(horaSel)) horaSel = ""; $("#s-rueda", sh).innerHTML = ruedaHTML(hs, horaSel, "s-wheel"); rueda($("#s-wheel", sh), hs, horaSel, (h) => (horaSel = h)); };
    pintaRueda();
    $$("[data-stu]", sh).forEach((b) => (b.onclick = () => { tu = b.dataset.stu; $$("[data-stu]", sh).forEach((x) => x.classList.toggle("on", x === b)); horaSel = ""; pintaRueda(); }));
    const waCliente = (txt) => { const n = (r.tel || "").replace(/\D/g, ""); if (n.length >= 9) window.open(`https://wa.me/${n.length === 9 ? "34" + n : n}?text=${encodeURIComponent(txt)}`, "_blank"); };
    const conf = $("#s-conf", sh); if (conf) conf.onclick = () => { r.estado = "confirmada"; r.confirmadaPor = me().nombre; save(); closeSheet(); toast("Reserva confirmada"); waCliente(`Hola ${r.nombre}, te confirmamos tu reserva en ${R.nombre} para el ${fechaLarga(r.fecha)} a las ${r.hora}, ${r.pax} ${r.pax === 1 ? "persona" : "personas"} (${r.zona === "terraza" ? "terraza" : "salón"}). ¡Te esperamos! Si no puedes venir, avísanos por aquí.`); render(); };
    const rech = $("#s-rech", sh); if (rech) rech.onclick = () => { r.estado = "rechazada"; const o = restaurarCambio(r); save(); closeSheet(); toast(o ? "Cambio rechazado · sigue valiendo la reserva de antes" : "Reserva marcada como no disponible"); waCliente(textoRechazo(r, o)); render(); };
    const del = $("#s-del", sh); if (del) del.onclick = () => { if (del.dataset.sure) { S.reservas = S.reservas.filter((x) => x.id !== r.id); save(); closeSheet(); toast("Reserva anulada"); render(); } else { del.dataset.sure = 1; del.innerHTML = "Pulsa otra vez para anular"; } };
    const mic = $("#mic", sh); if (mic) mic.onclick = () => {
      const rec = new SR(); rec.lang = "es-ES"; rec.interimResults = false; mic.style.background = "var(--red-soft)";
      rec.onresult = (e) => { const t = e.results[0][0].transcript; const o = parseDictado(t); if (o.nombre) $("#s-n", sh).value = o.nombre; if (o.pax) $("#s-p", sh).value = o.pax; if (o.hora) { const hs = horasT(turnoDe(o.hora)); const cerca = hs.reduce((b, h) => (Math.abs(min(h) - min(o.hora)) < Math.abs(min(b) - min(o.hora)) ? h : b), hs[0]); tu = turnoDe(o.hora); $$("[data-stu]", sh).forEach((x) => x.classList.toggle("on", x.dataset.stu === tu)); horaSel = cerca; pintaRueda(); } if (o.zona) $("#s-z", sh).value = o.zona; toast("«" + t + "»"); };
      rec.onend = () => (mic.style.background = ""); rec.onerror = () => toast("No te he entendido, prueba otra vez"); rec.start();
    };
  });
}

function recordatoriosSheet() {
  const l = S.reservas.filter((r) => r.fecha === addDays(today(), 1) && !["rechazada", "anulada"].includes(r.estado) && (r.tel || "").replace(/\D/g, "").length >= 9).sort((x, y) => x.hora.localeCompare(y.hora));
  const url = (r) => { const n = r.tel.replace(/\D/g, ""); return `https://wa.me/${n.length === 9 ? "34" + n : n}?text=${encodeURIComponent(`Hola ${r.nombre}, te recordamos tu reserva en ${R.nombre} mañana, ${fechaLarga(r.fecha).toLowerCase()}, a las ${r.hora} para ${r.pax} ${r.pax === 1 ? "persona" : "personas"}. Si no puedes venir, avísanos por aquí. ¡Te esperamos!`)}`; };
  sheet(`<h2>Recordar reservas de mañana</h2><p class="small muted" style="margin-top:-6px">Pulsa cada una: se abre WhatsApp con el mensaje escrito y solo tienes que enviarlo.</p>
    <div class="list">${l.map((r) => `<a class="li" href="${url(r)}" target="_blank" rel="noopener" data-rec="${r.id}" style="${r.recordado ? "opacity:.55" : ""}"><div class="grow"><div class="t">${r.hora} · ${esc(r.nombre)} · ${r.pax}p</div><div class="s">${esc(r.tel)}</div></div><span class="badge ${r.recordado ? "ok" : ""}">${r.recordado ? "Enviado" : "Recordar"}</span></a>`).join("")}</div>`, (sh) => {
    $$("[data-rec]", sh).forEach((x) => x.addEventListener("click", () => { const r = S.reservas.find((y) => y.id === x.dataset.rec); r.recordado = Date.now(); save(); x.style.opacity = ".55"; const bd = $(".badge", x); bd.textContent = "Enviado"; bd.classList.add("ok"); }));
  });
}

/* ----- Lista de la compra ----- */
let LC = "compra", PW = 0; // PW: semana de pedidos que se está mirando (0 = esta) // "compra" (lista de la compra) o "pedidos" (lo que hay que pedir a los proveedores)
function vCompra() {
  if (LC === "habituales") return vHabituales();
  const ped = LC === "pedidos";
  // Las dos listas van por semanas (de lunes a domingo): así se ve qué se pidió o compró y no se repite
  const lun = addDays(today(), -weekdayIdx(today()) + PW * 7), dom = addDays(lun, 6);
  const semanaDe = (c) => { const d = c.creado ? iso(new Date(c.creado)) : today(); return addDays(d, -weekdayIdx(d)); };
  const deLista = (c) => (c.lista || "compra") === LC && semanaDe(c) === lun;
  // Lo que se quedó sin comprar o pedir de semanas anteriores sale arriba, para que no se olvide
  const atras = PW ? [] : S.compra.filter((c) => (c.lista || "compra") === LC && !c.hecho && semanaDe(c) < lun).sort((a, b) => (a.creado || 0) - (b.creado || 0));
  // Lista normal: lo que falta arriba, lo ya pedido tachado abajo
  const pend = S.compra.filter((c) => deLista(c) && !c.hecho).reverse(), hechos = S.compra.filter((c) => deLista(c) && c.hecho);
  const nPend = (l) => S.compra.filter((c) => (c.lista || "compra") === l && !c.hecho && semanaDe(c) <= addDays(today(), -weekdayIdx(today()))).length;
  const fila = (c) => `<button class="li" data-c="${c.id}"><span style="width:24px;height:24px;border-radius:7px;border:1.5px solid ${c.hecho ? "var(--olive)" : "#CFC4B1"};background:${c.hecho ? "var(--olive)" : "transparent"};color:#fff;display:flex;align-items:center;justify-content:center;flex:none">${c.hecho ? I("check").replace("<svg", '<svg width="16" height="16"') : ""}</span><div class="grow" style="${c.hecho ? "opacity:.5;text-decoration:line-through" : ""}"><div class="t">${esc(c.producto)}${c.cantidad && c.cantidad !== "—" ? ` <span class="muted" style="font-weight:400">· ${esc(c.cantidad)}</span>` : ""}</div><div class="s">lo apuntó ${esc(c.por)}${semanaDe(c) < lun ? ` · semana del ${fechaCorta(semanaDe(c))}` : ""}</div></div></button>`;
  page(`${demoBar()}${top(ped ? "Pedidos" : "Lista de la compra", ped ? "Para los proveedores" : "Lo que falta en la cocina")}
  <div class="wrap">
    <div class="seg" style="margin-bottom:12px"><button class="${ped ? "" : "on"}" data-lc="compra">Compra${nPend("compra") ? ` · ${nPend("compra")}` : ""}</button><button class="${ped ? "on" : ""}" data-lc="pedidos">Pedidos${nPend("pedidos") ? ` · ${nPend("pedidos")}` : ""}</button><button data-lc="habituales">Habituales</button></div>
    ${true ? `<div class="between" style="margin:2px 0 10px"><button class="icon-btn" data-pw="-1" aria-label="Semana anterior">${I("back")}</button><div style="text-align:center"><b>Semana del ${fechaCorta(lun)} al ${fechaCorta(dom)}</b>${PW ? `<div><button class="link small" data-pw="0">Volver a esta semana</button></div>` : `<div class="tiny muted">Esta semana</div>`}</div><button class="icon-btn" data-pw="1" aria-label="Semana siguiente" ${PW >= 0 ? "disabled style='opacity:.3'" : ""}>${I("next")}</button></div>` : ""}
    ${PW ? "" : `<p class="small muted" style="margin:0 0 10px">${ped ? "Si algo se acaba en el almacén, apúntalo." : "Apunta lo que se acabe."} Si ya está apuntado, la app te avisa para no ${ped ? "pedirlo" : "comprarlo"} dos veces.</p><form id="c-form" class="row" style="gap:8px;margin:4px 0 14px"><input class="input grow" id="c-p" placeholder="${ped ? "Añadir… (ej. pan de burger, harina)" : "Añadir… (ej. nuez moscada 2 bolsas)"}" autocomplete="off" enterkeyhint="done"><button class="btn" style="flex:none" aria-label="Añadir">${I("plus")}</button></form>`}
    ${atras.length ? `<div class="note warn" style="margin-bottom:10px">${I("alert")}<div><b>${atras.length === 1 ? "Se quedó 1 cosa" : `Se quedaron ${atras.length} cosas`} sin ${ped ? "pedir" : "comprar"}</b> de semanas anteriores. Márcala${atras.length === 1 ? "" : "s"} cuando ${ped ? "se pida" : "se compre"}${atras.length === 1 ? "" : "n"}.</div></div><div class="list" style="margin-bottom:16px">${atras.map(fila).join("")}</div>` : ""}
    ${pend.length ? `<div class="list">${pend.map(fila).join("")}</div>` : hechos.length || atras.length ? "" : `<div class="empty">${PW ? "Esa semana no se apuntó nada." : ped ? "No hay nada que pedir esta semana." : "No falta nada. Escribe arriba lo que se acabe."}</div>`}
    ${hechos.length ? `<div class="eyebrow" style="margin:22px 0 8px">${ped ? "Ya pedido" : "Ya comprado"} · ${hechos.length}</div><div class="list">${hechos.map(fila).join("")}</div>` : ""}
    <button class="btn outline block mt" id="c-wa" ${pend.length + atras.length ? "" : "disabled"}>${I("wa").replace("<svg", '<svg width="16" height="16"')} Enviar lista por WhatsApp</button>
    <p class="tiny muted" style="text-align:center">${pend.length + atras.length} ${pend.length + atras.length === 1 ? "cosa" : "cosas"} por ${ped ? "pedir" : "comprar"} · toca una para marcarla como ${ped ? "pedida" : "comprada"}</p>
  </div>`, me().rol === "dueno" ? "dueno" : "equipo", "#/e/compra");
  $$("[data-lc]").forEach((b) => (b.onclick = () => { LC = b.dataset.lc; PW = 0; vCompra(); }));
  $$("[data-pw]").forEach((b) => (b.onclick = () => { const n = +b.dataset.pw; PW = n ? Math.min(0, PW + n) : 0; vCompra(); }));
  const form = $("#c-form"); if (form) form.onsubmit = (e) => { e.preventDefault(); const txt = $("#c-p").value.trim(); if (!txt) return;
    const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim();
    const ya = S.compra.find((c) => (deLista(c) || atras.includes(c)) && norm(c.producto) === norm(txt));
    if (ya) { toast(ya.hecho ? `«${ya.producto}» ya se ${ped ? "pidió" : "compró"} esta semana (lo apuntó ${ya.por})` : `«${ya.producto}» ya está apuntado${semanaDe(ya) < lun ? " desde la semana del " + fechaCorta(semanaDe(ya)) : ""} (por ${ya.por})`); $("#c-p").value = ""; const el = $(`[data-c="${ya.id}"]`); if (el) { el.scrollIntoView({ block: "center" }); el.style.background = "var(--sand-soft)"; setTimeout(() => (el.style.background = ""), 1600); } return; }
    S.compra.push({ id: uid(), producto: txt, cantidad: "", por: me().nombre, hecho: false, lista: LC, creado: Date.now() }); if (!ped) recordarHabitual(txt); save(); vCompra(); setTimeout(() => $("#c-p") && $("#c-p").focus(), 50); };
  $$("[data-c]").forEach((b) => (b.onclick = () => { const c = S.compra.find((x) => x.id === b.dataset.c); c.hecho = !c.hecho; save(); vCompra(); }));
  $("#c-wa").onclick = () => { const t = `${ped ? "Pedido" : "Lista de la compra"} de ${R.nombre} · semana del ${fechaCorta(lun)} al ${fechaCorta(dom)}:\n` + atras.concat(pend).map((c) => `• ${c.producto}${c.cantidad && c.cantidad !== "—" ? " — " + c.cantidad : ""}`).join("\n"); window.open("https://wa.me/?text=" + encodeURIComponent(t), "_blank"); };
}
// Compra habitual: la app recuerda todo lo que se apunta en la lista de la compra y cuántas veces
const normP = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim();
function recordarHabitual(txt) { if (!S.habituales || Array.isArray(S.habituales)) S.habituales = {}; const k = normP(txt); const h = S.habituales[k] || { nombre: txt, n: 0 }; h.n++; h.ultima = Date.now(); S.habituales[k] = h; }
function vHabituales() {
  const H = S.habituales && !Array.isArray(S.habituales) ? S.habituales : {};
  const enLista = (k) => S.compra.some((c) => (c.lista || "compra") === "compra" && !c.hecho && normP(c.producto) === k);
  const items = Object.entries(H).sort((a, b) => b[1].n - a[1].n || (b[1].ultima || 0) - (a[1].ultima || 0));
  page(`${demoBar()}${top("Compra habitual", "Lo que se suele comprar")}
  <div class="wrap">
    <div class="seg" style="margin-bottom:12px"><button data-lc="compra">Compra</button><button data-lc="pedidos">Pedidos</button><button class="on" data-lc="habituales">Habituales</button></div>
    <p class="small muted" style="margin:0 0 12px">Todo lo que se apunta en la compra queda aquí. Antes de ir al súper, repásala para que no se olvide nada: pulsa <b>+</b> y pasa a la lista de la compra.</p>
    ${items.length ? `<div class="list">${items.map(([k, h]) => { const ya = enLista(k); return `<div class="li"><div class="grow"><div class="t">${esc(h.nombre)}</div><div class="s">${h.n} ${h.n === 1 ? "vez" : "veces"}${h.ultima ? ` · última ${hace(h.ultima)}` : ""}</div></div>${ya ? `<span class="badge ok">${I("check").replace("<svg", '<svg width="13" height="13"')} En la lista</span>` : `<button class="icon-btn" data-hadd="${esc(k)}" aria-label="Añadir ${esc(h.nombre)} a la compra" style="background:var(--teal);color:#fff">${I("plus")}</button>`}<button class="icon-btn" data-hdel="${esc(k)}" aria-label="Quitar ${esc(h.nombre)} de habituales" style="margin-left:4px;color:#9AA0A1">${I("x")}</button></div>`; }).join("")}</div>` : `<div class="empty">Aún no hay nada. Se irá llenando solo con lo que apuntéis en la lista de la compra.</div>`}
  </div>`, me().rol === "dueno" ? "dueno" : "equipo", "#/e/compra");
  $$("[data-lc]").forEach((b) => (b.onclick = () => { LC = b.dataset.lc; PW = 0; vCompra(); }));
  $$("[data-hadd]").forEach((b) => (b.onclick = () => { const h = H[b.dataset.hadd]; S.compra.push({ id: uid(), producto: h.nombre, cantidad: "", por: me().nombre, hecho: false, lista: "compra", creado: Date.now() }); recordarHabitual(h.nombre); save(); toast(`${h.nombre} añadido a la compra`); vHabituales(); }));
  $$("[data-hdel]").forEach((b) => (b.onclick = () => { if (!b.dataset.s) { b.dataset.s = 1; b.style.color = "var(--red)"; return toast("Pulsa otra vez la X para quitarlo de habituales"); } delete H[b.dataset.hdel]; save(); vHabituales(); }));
}
function compraSheet() { go("#/e/compra"); setTimeout(() => $("#c-p") && $("#c-p").focus(), 80); }

/* ----- Albarán ----- */
function albaranSheet() {
  const fotos = [], paraIA = []; const lineas = [["", "", "kg", ""]]; let numAlb = "", dupOk = false;
  const pintar = (sh) => {
    $("#lin", sh).innerHTML = lineas.map((l, i) => `<div style="display:grid;grid-template-columns:1fr 64px 70px 74px;gap:6px;margin-bottom:6px">
      <input class="input" style="min-height:44px;padding:8px 10px;font-size:15px" data-i="${i}" data-k="0" list="prods" placeholder="Producto" value="${esc(l[0])}">
      <input class="input" style="min-height:44px;padding:8px;font-size:15px" data-i="${i}" data-k="1" inputmode="decimal" placeholder="Cant." value="${l[1]}">
      <select class="input" style="min-height:44px;padding:8px;font-size:15px" data-i="${i}" data-k="2">${["kg", "l", "ud", "caja", "manojo"].map((u) => `<option ${u === l[2] ? "selected" : ""}>${u}</option>`).join("")}</select>
      <input class="input" style="min-height:44px;padding:8px;font-size:15px" data-i="${i}" data-k="3" inputmode="decimal" placeholder="€/ud" value="${l[3]}"></div>`).join("");
    $$("[data-i]", sh).forEach((e) => (e.oninput = e.onchange = () => { lineas[e.dataset.i][e.dataset.k] = e.value; tot(sh); }));
  };
  const num = (v) => parseFloat(String(v).replace(",", ".")) || 0;
  const tot = (sh) => ($("#tot", sh).textContent = eur(lineas.reduce((a, l) => a + num(l[1]) * num(l[3]), 0)));
  sheet(`<h2>Subir albarán</h2><div class="stack">
    <div class="field"><span>Fotos del albarán</span><div class="grid2"><label class="btn outline" style="cursor:pointer">${I("camera")} Hacer foto<input type="file" accept="image/*" capture="environment" id="f-cam" hidden></label><label class="btn outline" style="cursor:pointer">${I("image")} De la galería<input type="file" accept="${window.IA || NUBE ? "image/*,application/pdf" : "image/*"}" multiple id="f-gal" hidden></label></div>
    <div class="thumbs" id="thumbs"></div><div class="tiny muted">Puedes elegir varias fotos a la vez (por ejemplo, un albarán de varias hojas).</div>
    ${window.IA || NUBE ? `<button class="btn olive block mt-s" id="a-ia" disabled>${I("sparkle")} Leer el albarán con IA</button><div id="ia-res"></div>` : ""}</div>
    <div class="grid2"><label class="field"><span>Proveedor</span><select class="input" id="a-p">${S.proveedores.map((p) => `<option>${esc(p)}</option>`).join("")}</select></label><label class="field"><span>Fecha</span><input class="input" type="date" id="a-f" value="${today()}"></label></div>
    <div class="field"><span>Productos (cantidad · unidad · precio por unidad)</span><div id="lin"></div><button class="link" id="a-add" style="text-align:left">+ Añadir línea</button></div>
    <datalist id="prods">${productos().map((p) => `<option value="${esc(p.nombre)}">${sa(p.nombre) !== p.nombre.toLowerCase() ? esc(sa(p.nombre)) : ""}</option>`).join("")}</datalist>
    <div class="between card flat" style="padding:12px 16px"><span class="muted">Total albarán</span><b class="price num" id="tot">0,00 €</b></div>
    <button class="btn block" id="a-ok">${I("check")} Guardar albarán</button></div>`, (sh) => {
    pintar(sh);
    const pintarFotos = () => { $("#thumbs", sh).innerHTML = paraIA.map((f, i) => `<div class="thumb-f">${f.startsWith("data:application/pdf") ? `<div style="width:100%;height:100%;display:grid;place-items:center;background:var(--paper-2);font-weight:700;font-size:13px">PDF</div>` : `<img src="${fotos[i] || f}" alt="Foto ${i + 1}">`}<button data-qf="${i}" aria-label="Quitar foto ${i + 1}">${I("x")}</button></div>`).join(""); $$("[data-qf]", sh).forEach((b) => (b.onclick = () => { fotos.splice(+b.dataset.qf, 1); paraIA.splice(+b.dataset.qf, 1); pintarFotos(); if (iaBtn) iaBtn.disabled = !paraIA.length; })); };
    const iaBtn = $("#a-ia", sh);
    // Como en Belle Époque: a la IA se le manda la foto grande (2000 px) y se guarda una más ligera
    const leerArchivo = (f) => new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(f); });
    const subir = async (inp) => { const fs = [...inp.files]; if (!fs.length) return; inp.value = ""; toast(fs.length > 1 ? `Preparando ${fs.length} archivos…` : "Preparando foto…");
      for (const f of fs) {
        if (f.type === "application/pdf") { if (f.size > 8e6) { toast("Ese PDF es demasiado grande"); continue; } const d = await leerArchivo(f); paraIA.push(d); fotos.push(""); continue; }
        fotos.push(await compressImg(f, 1600, 0.74)); paraIA.push(window.IA || NUBE ? await compressImg(f, 2000, 0.85) : "");
      }
      pintarFotos(); if (iaBtn) iaBtn.disabled = !paraIA.length; };
    if (iaBtn) iaBtn.onclick = async () => {
      if (!window.IA) return toast("La IA aún se está cargando, prueba en unos segundos");
      iaBtn.disabled = true; let seg = 0; const pinta = () => (iaBtn.innerHTML = `${I("sparkle")} Leyendo el albarán… ${seg} s`); pinta(); const reloj = setInterval(() => { seg++; pinta(); }, 1000);
      try {
        const d = await window.IA.leerAlbaran(paraIA, productos().map((p) => p.nombre));
        const uds = { kg: "kg", kilo: "kg", kilos: "kg", kgs: "kg", g: "kg", gr: "kg", l: "l", lt: "l", litro: "l", litros: "l", cl: "l", ml: "l", ud: "ud", u: "ud", uds: "ud", unidad: "ud", unidades: "ud", pieza: "ud", piezas: "ud", docena: "ud", bandeja: "ud", paquete: "ud", botella: "ud", lata: "ud", saco: "ud", caja: "caja", cajas: "caja", bulto: "caja", bultos: "caja", manojo: "manojo", manojos: "manojo" };
        const r4 = (x) => String(Math.round(x * 10000) / 10000).replace(".", ",");
        const ls = (d.lineas || []).filter((l) => (l.nombreGenerico || l.descripcion) && (l.cantidad || l.cantidadBase)).map((l) => {
          const nombre = l.nombreGenerico || l.descripcion;
          const importe = l.importe ?? (l.precio != null && l.cantidad ? l.precio * l.cantidad * (1 - (l.descuento || 0) / 100) : null);
          // Si se sabe el peso o los litros totales, se guarda en kg/l: así el escandallo tiene el precio por kilo
          if ((l.unidadBase === "kg" || l.unidadBase === "l") && l.cantidadBase > 0 && importe != null) return [nombre, r4(l.cantidadBase), l.unidadBase, r4(importe / l.cantidadBase)];
          let u = String(l.unidad || "").toLowerCase().replace(/\.$/, ""), q = l.cantidad || l.cantidadBase;
          if (u === "g" || u === "gr") q = q / 1000; if (u === "ml") q = q / 1000; if (u === "cl") q = q / 100;
          return [nombre, r4(q), uds[u] || "ud", r4(importe != null ? importe / q : l.precio || 0)];
        });
        if (ls.length) { lineas.splice(0, lineas.length, ...ls); pintar(sh); tot(sh); }
        if (d.proveedor) { const sel = $("#a-p", sh); const pv = d.proveedor.toLowerCase(); const p = S.proveedores.find((x) => x.toLowerCase() === pv || pv.includes(x.toLowerCase()) || x.toLowerCase().includes(pv)); const nombre = p || d.proveedor; if (!p) { S.proveedores.push(nombre); sel.insertAdjacentHTML("beforeend", `<option>${esc(nombre)}</option>`); } sel.value = nombre; }
        if (d.fecha && /^\d{4}-\d{2}-\d{2}$/.test(d.fecha)) $("#a-f", sh).value = d.fecha;
        numAlb = d.numero || ""; dupOk = false;
        const suma = ls.reduce((s, l) => s + num(l[1]) * num(l[3]), 0); const ref = d.base ?? (d.total != null && d.iva != null ? d.total - d.iva : null);
        const cuadra = ref == null || Math.abs(ref - suma) < 0.06;
        $("#ia-res", sh).innerHTML = `<div class="note ${cuadra ? "" : "warn"} mt-s">${I(cuadra ? "check" : "alert")}<div><b>Leído en ${seg} s${d.numero ? " · albarán nº " + esc(d.numero) : ""}.</b> ${ls.length} productos · suma ${eur(suma)}${ref != null ? ` · base del albarán ${eur(ref)}` : ""}${d.total != null ? ` · total con IVA ${eur(d.total)}` : ""}.<br>${cuadra ? "Cuadra. Revisa las líneas con la foto y guarda." : "<b>No cuadra:</b> revisa las líneas comparando con la foto antes de guardar."}${d.notas ? `<br><span class="tiny">Nota de la IA: ${esc(d.notas)}</span>` : ""}</div></div>`;
        toast("Albarán leído. Revísalo y guarda");
      } catch (e) { console.error(e); $("#ia-res", sh).innerHTML = `<div class="note warn mt-s">${I("alert")}<div>${esc(e.message || e)}. Puedes apuntarlo a mano.</div></div>`; }
      clearInterval(reloj);
      iaBtn.disabled = false; iaBtn.innerHTML = `${I("sparkle")} Volver a leer con IA`;
    };
    $("#f-cam", sh).onchange = (e) => subir(e.target); $("#f-gal", sh).onchange = (e) => subir(e.target);
    $("#a-add", sh).onclick = () => { lineas.push(["", "", "kg", ""]); pintar(sh); };
    $("#a-ok", sh).onclick = () => {
      const ls = lineas.filter((l) => l[0].trim() && num(l[1]) && num(l[3])).map((l) => [l[0].trim(), num(l[1]), l[2], num(l[3])]);
      if (!ls.length && !paraIA.length) return toast("Haz la foto o apunta algún producto");
      const prov = $("#a-p", sh).value, fs = fotos.filter(Boolean);
      // Igual que en Belle Époque: avisa si ya hay un albarán de ese proveedor con el mismo número
      if (numAlb && !dupOk && S.albaranes.some((x) => x.numero && x.proveedor === prov && x.numero.replace(/\s/g, "").toLowerCase() === numAlb.replace(/\s/g, "").toLowerCase())) { dupOk = true; return toast("Ya hay un albarán de este proveedor con ese número. Si no es repetido, pulsa Guardar otra vez"); }
      const a = { id: uid(), proveedor: prov, fecha: $("#a-f", sh).value, por: me().nombre, lineas: ls, fotos: fs, foto: fs[0] || null, numero: numAlb || "" };
      // Aviso al jefe si algún producto llega más de un 10 % más caro que la última vez
      const antes = productos(); const subidas = ls.map(([n, , u, pr]) => { const p0 = antes.find((x) => sa(x.nombre) === sa(n) && x.ud === u); return p0 && p0.precio > 0 && pr > p0.precio * 1.1 && a.fecha >= p0.fecha ? { n, u, p0: p0.precio, pr, pc: Math.round((pr / p0.precio - 1) * 100), platos: S.recetas.filter((r) => r.ingredientes.some((g) => g[0].toLowerCase() === n.toLowerCase())).map((r) => r.plato) } : null; }).filter(Boolean);
      S.albaranes.push(a); aviso(`${me().nombre} subió un albarán de ${a.proveedor}`, "dueno", "#/d/compras");
      subidas.forEach((s) => aviso(`Sube el precio: ${s.n} de ${eur(s.p0)} a ${eur(s.pr)}/${s.u} (+${s.pc} %) · ${a.proveedor}${s.platos.length ? ` · afecta a ${s.platos.join(", ")}` : ""}`, "dueno", "#/d/costes")); save(); closeSheet(); toast("Albarán guardado"); render();
    };
  });
}

/* ----- Sugerencias de hoy (editor) ----- */
function sugSheet() {
  if (!Array.isArray(S.sugerencias)) S.sugerencias = [];
  const L = S.sugerencias;
  sheet(`<h2>Sugerencias de hoy</h2><p class="small muted" style="margin-top:-4px">Platos fuera de carta con su foto. Salen en la portada de la app de clientes; las ocultas no se ven.</p>
    <div class="list">${L.map((x) => `<div class="li" style="gap:10px"><img src="${x.img}" alt="" style="width:54px;height:54px;border-radius:10px;object-fit:cover;flex:none"><div class="grow"><div class="t">${esc(x.n)}</div><div class="s">${eur0(x.p)} · ${x.on !== false ? "Se ve hoy" : "Oculta"}</div></div><button class="btn small outline" data-sv="${x.id}">${x.on !== false ? "Ocultar" : "Mostrar"}</button><button class="btn small outline" data-se="${x.id}" aria-label="Editar ${esc(x.n)}">${I("edit")}</button></div>`).join("") || '<p class="small muted">Aún no hay sugerencias.</p>'}</div>
    <button class="btn block mt" id="s-add">${I("plus")} Añadir sugerencia</button>`, (sh) => {
    $$("[data-sv]", sh).forEach((b) => (b.onclick = () => { const x = L.find((y) => y.id === b.dataset.sv); x.on = x.on === false; save(); sugSheet(); }));
    $$("[data-se]", sh).forEach((b) => (b.onclick = () => sugForm(L.find((y) => y.id === b.dataset.se))));
    $("#s-add", sh).onclick = () => { if (L.length >= 8) return toast("Máximo 8 sugerencias. Quita alguna antigua"); sugForm(null); };
  });
}
function sugForm(x) {
  let foto = x ? x.img : "";
  sheet(`<h2>${x ? "Editar sugerencia" : "Nueva sugerencia"}</h2><div class="stack">
    <label class="photo-in">${foto ? `<img src="${foto}" alt="">` : ""}${I("camera")} Foto del plato<input type="file" accept="image/*"></label>
    <label class="field"><span>Nombre del plato</span><input class="input" id="sn" value="${esc(x ? x.n : "")}" placeholder="Lubina salvaje a la sal"></label>
    <label class="field"><span>Descripción corta (opcional)</span><input class="input" id="sd" value="${esc(x ? x.d || "" : "")}" placeholder="Del mercado · para 2"></label>
    <label class="field"><span>Precio (€)</span><input class="input" id="sp" inputmode="decimal" value="${x ? String(x.p).replace(".", ",") : ""}"></label>
    <button class="btn block olive" id="s-ok">${I("check")} Guardar</button>
    ${x ? `<button class="btn block outline" id="s-del" style="color:var(--red)">Quitar sugerencia</button>` : ""}
    <button class="btn block outline" id="s-back">Volver</button></div>`, (sh) => {
    const inp = $("input[type=file]", sh);
    inp.onchange = async () => { if (!inp.files[0]) return; foto = await compressImg(inp.files[0], 900, 0.7); const box = inp.closest(".photo-in"); $$("img", box).forEach((e) => e.remove()); const im = new Image(); im.src = foto; im.alt = ""; box.prepend(im); };
    $("#s-back", sh).onclick = sugSheet;
    $("#s-ok", sh).onclick = () => {
      const n = $("#sn", sh).value.trim(), d = $("#sd", sh).value.trim(), p = parseFloat($("#sp", sh).value.replace(",", ".")) || 0;
      if (!foto) return toast("Pon una foto del plato"); if (!n) return toast("Pon el nombre del plato");
      let o = x; if (!o) { o = { id: uid(), on: true }; S.sugerencias.unshift(o); }
      const cambia = o.n !== n || o.d !== d; Object.assign(o, { n, d, p, img: foto }); if (cambia) delete o.tr;
      save(); if (cambia) traducirSug(o); toast("Sugerencia guardada"); sugSheet();
    };
    const del = $("#s-del", sh); if (del) del.onclick = () => { if (!del.dataset.s) { del.dataset.s = 1; del.textContent = "¿Seguro? Pulsa otra vez"; return; } S.sugerencias = S.sugerencias.filter((y) => y.id !== x.id); save(); toast("Quitada"); sugSheet(); };
  });
}

/* ----- Menú del día (editor) ----- */
function menuSheet() {
  const m = S.menuDia;
  sheet(`<h2>Menú del día</h2><div class="stack">
    <label class="field"><span>Primeros (uno por línea)</span><textarea class="input" id="m1">${esc(m.primeros.join("\n"))}</textarea></label>
    <label class="field"><span>Segundos</span><textarea class="input" id="m2">${esc(m.segundos.join("\n"))}</textarea></label>
    <label class="field"><span>Postres</span><textarea class="input" id="m3" style="min-height:60px">${esc(m.postres.join("\n"))}</textarea></label>
    <div class="grid2"><label class="field"><span>Precio (€)</span><input class="input" id="mp" inputmode="decimal" value="${String(m.precio).replace(".", ",")}"></label><label class="field"><span>Incluye</span><input class="input" id="mi" value="${esc(m.incluye)}"></label></div>
    <button class="btn block olive" id="m-ok">${I("check")} Publicar menú de hoy</button>
    <button class="btn block outline" id="m-sug">${I("camera")} Sugerencias de hoy (${(Array.isArray(S.sugerencias) ? S.sugerencias : []).filter((x) => x.on !== false).length})</button></div>`, (sh) => {
    $("#m-sug", sh).onclick = sugSheet;
    const ls = (id) => $(id, sh).value.split("\n").map((x) => x.trim()).filter(Boolean);
    $("#m-ok", sh).onclick = () => { S.menuDia = { fecha: today(), primeros: ls("#m1"), segundos: ls("#m2"), postres: ls("#m3"), precio: parseFloat($("#mp", sh).value.replace(",", ".")) || 0, incluye: $("#mi", sh).value.trim() }; traducirMenu(S.menuDia); save(); closeSheet(); toast("Menú publicado en la app de clientes"); render(); };
  });
}

/* ----- Yo (horario, vacaciones, justificantes) ----- */
function vYo() {
  const u = me(); const h = S.horario[u.id] || [];
  const lunes = addDays(today(), -weekdayIdx(today()));
  const sem = Array.from({ length: 7 }, (_, i) => addDays(lunes, i));
  const hSem = sem.reduce((a, d) => a + trabajado(fichDia(u.id, d)), 0);
  const mias = S.ausencias.filter((a) => a.uid === u.id).sort((a, b) => b.creado - a.creado);
  page(`${demoBar()}${top(esc(u.nombre), esc(u.puesto))}
  <div class="wrap">
    <div class="grid2"><div class="stat teal"><small>Horas esta semana</small><b class="num">${horas(hSem)}</b></div><div class="stat"><small>Vacaciones que te quedan</small><b class="num">${saldoVac(u).quedan} <span style="font-size:14px;font-weight:500">de ${saldoVac(u).tot}</span></b></div></div>
    <div class="sec-title"><h2>Mi horario</h2><span class="tiny muted">Semana del ${fechaCorta(lunes)}</span></div>
    <div class="list">${sem.map((d, i) => `<div class="li" style="${d === today() ? "background:var(--teal-soft)" : ""}"><div style="width:44px"><div class="eyebrow" style="font-size:13px">${DIAS[(i + 1) % 7]}</div><b class="num">${new Date(d + "T12:00").getDate()}</b></div><div class="grow ${/libre/i.test(h[i] || "") ? "muted" : ""}" style="font-weight:${d === today() ? 700 : 500}">${esc(h[i] || "—")}</div><span class="tiny muted num">${trabajado(fichDia(u.id, d)) ? horas(trabajado(fichDia(u.id, d))) : ""}</span></div>`).join("")}</div>
    <div class="grid2 mt"><button class="btn" data-act="vacaciones">${I("sun")} Pedir vacaciones</button><button class="btn outline" data-act="pedir-dia">${I("cal")} Pedir día</button></div>
    <div class="sec-title"><h2>Mis solicitudes</h2></div>
    ${mias.length ? `<div class="list">${mias.map((a) => `<${a.tipo === "dia" && !a.foto && a.estado !== "rechazada" ? `button data-just="${a.id}"` : "div"} class="li"><div class="grow"><div class="t">${esc(tipoAus(a))}</div><div class="s">${fechaCorta(a.desde)}${a.hasta !== a.desde ? " – " + fechaCorta(a.hasta) : ""}${a.nota ? " · " + esc(a.nota) : ""}${a.tipo === "dia" ? (a.foto ? " · con justificante" : a.estado !== "rechazada" ? " · <u>añadir justificante</u>" : "") : ""}</div></div>${estadoBadge(a)}</${a.tipo === "dia" && !a.foto && a.estado !== "rechazada" ? "button" : "div"}>`).join("")}</div>` : `<div class="empty">Aún no has pedido nada.</div>`}
    <button class="btn outline block mt" data-act="logout">${I("logout")} Cerrar sesión</button>
    ${NUBE ? `<button class="link" data-act="desconectar" style="display:block;margin:14px auto 0">Desconectar este móvil</button>` : ""}
  </div>`, "equipo", "#/e/yo");
  $$("[data-just]").forEach((b) => (b.onclick = () => justificanteSheet(S.ausencias.find((x) => x.id === b.dataset.just))));
}
const tipoAus = (a) => a.tipo === "vacaciones" ? "Vacaciones" : a.tipo === "dia" ? "Día" + (a.motivo ? " · " + a.motivo : "") : "Justificante médico";
function justificanteSheet(a) {
  let foto = null;
  sheet(`<h2>Añadir justificante</h2><p class="small muted" style="margin-top:-6px">${esc(tipoAus(a))} · ${fechaLarga(a.desde)}</p><div class="stack">
    <label class="photo-in">${I("camera")} Foto del justificante (cámara o galería)<input type="file" accept="image/*"></label><div class="note">${I("info")}<div>Solo lo ve el dueño.</div></div>
    <button class="btn block" id="j-ok">${I("check")} Enviar</button></div>`, (sh) => {
    bindPhoto(sh, (d) => (foto = d));
    $("#j-ok", sh).onclick = () => { if (!foto) return toast("Haz la foto del justificante"); a.foto = foto; aviso(`${me().nombre} ha añadido el justificante del ${fechaCorta(a.desde)}`, "dueno", "#/d/personal?t=ausencias"); save(); closeSheet(); toast("Justificante enviado"); render(); };
  });
}
const estadoBadge = (a) => a.tipo === "medica" && a.estado !== "aprobada" && a.estado !== "rechazada" ? `<span class="badge ${a.estado === "recibido" ? "ok" : "warn"}">${a.estado === "recibido" ? "Recibido" : "Enviado"}</span>` : `<span class="badge ${a.estado === "aprobada" ? "ok" : a.estado === "rechazada" ? "bad" : "warn"}">${a.estado === "aprobada" ? "Aprobada" : a.estado === "rechazada" ? "Rechazada" : "Pendiente"}</span>`;
function ausenciaSheet(tipo) {
  let foto = null, motivo = ""; const dia = tipo === "dia";
  const MOTIVOS = ["Médico", "Asunto personal", "Trámite", "Otro"];
  sheet(`<h2>${dia ? "Pedir un día" : "Pedir vacaciones"}</h2>${dia ? `<p class="small muted" style="margin-top:-6px">Para una cita médica o algo a lo que no puedas faltar. El dueño lo aprueba y le sale en su calendario.</p>` : ""}<div class="stack">
    ${dia ? `<div class="grid2"><label class="field"><span>Desde</span><input class="input" type="date" id="v-d" min="${today()}" value="${addDays(today(), 2)}"></label><label class="field"><span>Hasta</span><input class="input" type="date" id="v-h" min="${today()}" value="${addDays(today(), 2)}"></label></div>
      <div class="field"><span>Motivo</span><div class="chips" id="v-m">${MOTIVOS.map((m) => `<button type="button" class="chip" data-m="${m}">${m}</button>`).join("")}</div></div>
      <label class="field"><span>Detalle (opcional)</span><input class="input" id="v-n" placeholder="Ej. cita en el centro de salud a las 10:00"></label>
      <label class="photo-in">${I("camera")} Justificante (opcional: puedes añadirlo después)<input type="file" accept="image/*"></label>`
    : `<div class="grid2"><label class="field"><span>Desde</span><input class="input" type="date" id="v-d" min="${today()}" value="${addDays(today(), 14)}"></label><label class="field"><span>Hasta</span><input class="input" type="date" id="v-h" min="${today()}" value="${addDays(today(), 20)}"></label></div>
      <label class="field"><span>Comentario (opcional)</span><input class="input" id="v-n"></label>`}
    <button class="btn block" id="v-ok">${I("check")} Enviar al dueño</button></div>`, (sh) => {
    bindPhoto(sh, (d) => (foto = d));
    $$("[data-m]", sh).forEach((b) => (b.onclick = () => { motivo = b.dataset.m; $$("[data-m]", sh).forEach((x) => x.classList.toggle("on", x === b)); }));
    $("#v-d", sh).onchange = () => { if ($("#v-h", sh).value < $("#v-d", sh).value) $("#v-h", sh).value = $("#v-d", sh).value; };
    $("#v-ok", sh).onclick = () => {
      const d = $("#v-d", sh).value, h = $("#v-h", sh).value || d; if (!d || h < d) return toast("Revisa las fechas"); if (d < today()) return toast("Ese día ya ha pasado");
      if (dia && !motivo) return toast("Elige el motivo");
      const det = $("#v-n", sh).value.trim();
      S.ausencias.push({ id: uid(), uid: me().id, tipo, desde: d, hasta: h, estado: "pendiente", motivo: dia ? motivo : "", nota: det, foto, creado: Date.now() });
      aviso(dia ? `${me().nombre} pide el ${fechaCorta(d)}${h !== d ? " al " + fechaCorta(h) : ""} · ${motivo}${det ? " (" + det + ")" : ""}` : `${me().nombre} pide vacaciones del ${fechaCorta(d)} al ${fechaCorta(h)}`, "dueno", "#/d/personal?t=ausencias");
      save(); closeSheet(); toast("Solicitud enviada al dueño"); render();
    };
  });
}

/* ===========================================================
   DUEÑO
   =========================================================== */
function vPanel() {
  const rs = S.reservas.filter((r) => r.fecha === today());
  const dentro = S.usuarios.filter((u) => u.rol !== "dueno" && estado(u.id) !== "fuera");
  const pend = S.ausencias.filter((a) => a.estado === "pendiente" || (a.tipo === "medica" && a.estado === "enviado")).length;
  const mal = cuadre(mesActivo()).filter((c) => c.estado !== "ok").length;
  const avisos = S.avisos.filter((a) => a.para === "dueno" || a.para === "todos").slice(0, 6);
  const hr = new Date().getHours();
  const lunH = addDays(today(), -weekdayIdx(today())), semC = (c) => { const d = c.creado ? iso(new Date(c.creado)) : today(); return addDays(d, -weekdayIdx(d)); };
  const cpN = (l) => S.compra.filter((c) => (c.lista || "compra") === l && !c.hecho && semC(c) <= lunH).length, cpViejo = S.compra.filter((c) => !c.hecho && semC(c) < lunH).length;
  page(`${demoBar()}${top(hr < 14 ? "Buenos días" : hr < 21 ? "Buenas tardes" : "Buenas noches", fechaLarga(today()), { right: `<button class="icon-btn" data-act="logout" aria-label="Cerrar sesión">${I("logout")}</button>` })}
  <div class="wrap">
    ${cpN("compra") + cpN("pedidos") ? `<a class="card" href="#/e/compra${cpN("compra") ? "" : "?l=pedidos"}" style="display:flex;align-items:center;gap:12px;text-decoration:none;color:inherit;border-left:3px solid #B98A3A;margin-bottom:12px;padding:14px 16px"><span style="color:#8A5E17;display:flex;flex:none;width:22px;height:22px">${I("cart").replace("<svg", '<svg width="22" height="22"')}</span><span style="flex:1;min-width:0"><b>Lista de la compra</b><span class="small muted" style="display:block">${[cpN("compra") ? `${cpN("compra")} por comprar` : "", cpN("pedidos") ? `${cpN("pedidos")} por pedir` : ""].filter(Boolean).join(" · ")}${cpViejo ? ` · <b style="color:#8A5E17">${cpViejo} de semanas anteriores</b>` : ""}</span></span><span style="flex:none;display:flex;color:var(--muted)">${I("chev").replace("<svg", '<svg width="18" height="18"')}</span></a>` : ""}
    <div class="grid2">
      <a class="stat teal" href="#/e/reservas" style="text-decoration:none"><small>Reservas hoy</small><b class="num">${rs.length}</b><div class="tiny" style="opacity:.8;margin-top:6px">${rs.reduce((a, r) => a + r.pax, 0)} comensales</div></a>
      <a class="stat" href="#/d/personal" style="text-decoration:none;color:inherit"><small>Trabajando ahora</small><b class="num">${dentro.length}</b><div class="tiny muted" style="margin-top:6px">${dentro.map((u) => esc(u.nombre)).join(", ") || "Nadie ha fichado"}</div></a>
      <a class="stat" href="#/d/personal?t=ausencias" style="text-decoration:none;color:inherit"><small>Solicitudes</small><b class="num">${pend}</b><div class="tiny muted" style="margin-top:6px">${pend ? "Por revisar" : "Todo al día"}</div></a>
      <a class="stat" href="#/d/compras" style="text-decoration:none;color:inherit"><small>Facturas</small><b class="num" style="color:${mal ? "var(--red)" : "inherit"}">${mal}</b><div class="tiny muted" style="margin-top:6px">${mal ? "No cuadran o faltan" : "Todo cuadra"}</div></a>
    </div>
    <div class="grid3 mt-s">
      ${SIN_MENU() ? `<button class="tile" style="min-height:96px;padding:12px" data-act="sug-edit"><span class="ic">${I("camera")}</span><b style="font-size:13.5px">Sugerencias</b></button>` : `<button class="tile" style="min-height:96px;padding:12px" data-act="menu-edit"><span class="ic">${I("coffee")}</span><b style="font-size:13.5px">Menú del día</b></button>`}
      <button class="tile" style="min-height:96px;padding:12px" data-act="albaran"><span class="ic">${I("camera")}</span><b style="font-size:13.5px">Albarán</b></button>
      <a class="tile" style="min-height:96px;padding:12px" href="#/e/compra"><span class="ic">${I("cart")}</span><b style="font-size:13.5px">Compra</b></a>
    </div>
    <div class="note mt-s">${I("info")}<div>En el ordenador tienes el <b>panel completo</b>: <span class="num">${esc(location.host)}/panel</span></div></div>
    <div class="sec-title"><h2>Avisos</h2>${avisos.some((a) => !a.leido) ? `<button class="link" data-act="leidos">Marcar leídos</button>` : ""}</div>
    ${avisos.length ? `<div class="list">${avisos.map((a) => `<a class="li" href="${a.ir || "#/d"}"><span style="color:${a.leido ? "#B9B0A0" : "var(--teal)"}">${I("bell")}</span><div class="grow"><div class="t" style="font-weight:${a.leido ? 500 : 650}">${esc(a.texto)}</div><div class="s">${hace(a.ts)}</div></div>${I("chev", "chev")}</a>`).join("")}</div>` : `<div class="empty">Aquí te saldrán las reservas nuevas desde la app, las solicitudes de vacaciones, los justificantes y los albaranes que suba el equipo.</div>`}
    <div class="sec-title"><h2>Costes de platos</h2><a href="#/d/costes">Ver</a></div>
    <div class="list">${S.recetas.slice(0, 3).map((r) => { const c = costeReceta(r); return `<a class="li" href="#/d/costes?r=${r.id}"><div class="grow"><div class="t">${esc(r.plato)}</div><div class="s">Coste ${eur(c.coste)} · Carta ${eur(r.precio)}</div></div>${fcBadge(c.fc)}</a>`; }).join("")}</div>
  </div>`, "dueno", "#/d");
}

/* ----- Personal ----- */
let PF = today();
function vPersonal(q) {
  const t = q.get("t") || "fichajes";
  const seg = `<div class="seg" style="margin-bottom:14px">${[["fichajes", "Fichajes"], ["horarios", "Horarios"], ["ausencias", "Ausencias"]].map(([k, n]) => `<button class="${t === k ? "on" : ""}" data-t="${k}">${n}</button>`).join("")}</div>`;
  const equipo = S.usuarios.filter((u) => u.rol !== "dueno");
  let body = "";
  if (t === "fichajes") {
    const dias = Array.from({ length: 14 }, (_, i) => addDays(today(), i - 13));
    body = `<div class="days">${dias.map((d) => { const dd = new Date(d + "T12:00"); return `<button class="day ${d === PF ? "on" : ""}" data-pf="${d}"><small>${d === today() ? "Hoy" : DIAS[dd.getDay()]}</small><b>${dd.getDate()}</b><small>${MESES[dd.getMonth()].slice(0, 3)}</small></button>`; }).join("")}</div>
    <div class="stack mt-s">${equipo.map((u) => { const l = fichDia(u.id, PF); const st = PF === today() ? estado(u.id) : null;
      return `<div class="card"><div class="between"><div class="row"><div class="ava" style="width:38px;height:38px;border-radius:50%;background:var(--sand-soft);color:var(--sand);display:flex;align-items:center;justify-content:center;font-family:var(--serif);font-weight:700;font-size:18px">${ini(u.nombre)}</div><div><b>${esc(u.nombre)}</b><div class="tiny muted">${esc((S.horario[u.id] || [])[weekdayIdx(PF)] || "")}</div></div></div><div class="right">${st ? `<span class="badge ${st === "dentro" ? "ok" : st === "pausa" ? "warn" : ""}">${st === "dentro" ? "Trabajando" : st === "pausa" ? "En pausa" : "Descansando"}</span>` : ""}<div class="num" style="font-weight:700;margin-top:4px">${l.length ? horas(trabajado(l, PF === today() ? Date.now() : new Date(PF + "T23:59").getTime())) : "—"}</div></div></div>
      ${l.length ? `<div class="chips" style="margin-top:12px">${l.map((x) => `<button class="pill" data-fx="${x.id}" style="min-height:38px">${TIPO[x.tipo].split(" ")[0]} <b class="num">${hora(x.ts)}</b>${x.editado ? ' <span style="color:var(--red)">✎</span>' : ""}</button>`).join("")}</div>` : `<div class="tiny muted" style="margin-top:8px">Sin fichajes</div>`}</div>`; }).join("")}</div>
    <button class="btn outline block mt" data-act="csv">${I("down")} Descargar registro del mes (Excel)</button>
    <p class="tiny muted" style="text-align:center">Toca un fichaje para corregirlo. Se guarda la hora original, quién lo cambió y el motivo.</p>
    ${S.auditoria.length ? `<div class="sec-title"><h2>Correcciones</h2></div><div class="list">${S.auditoria.slice(0, 8).map((a) => `<div class="li"><div class="grow"><div class="t">${esc(a.quien)}: ${a.antes} → ${a.despues}</div><div class="s">${esc(a.motivo)} · por ${esc(a.por)}, ${hace(a.at)}</div></div></div>`).join("")}</div>` : ""}`;
  } else if (t === "horarios") {
    body = `<p class="small muted" style="margin:0 0 12px">El horario de la semana que ve cada uno en su móvil. Toca una persona para cambiarlo.</p>
    <div class="list">${equipo.map((u) => `<button class="li" data-h="${u.id}" style="align-items:flex-start"><div class="grow"><div class="t">${esc(u.nombre)} <span class="tiny muted" style="font-weight:500">· ${esc(u.puesto)}</span></div><div class="s" style="display:grid;grid-template-columns:40px 1fr;gap:2px 8px;margin-top:6px">${(S.horario[u.id] || []).map((x, i) => `<span class="eyebrow" style="font-size:12px">${DIAS[(i + 1) % 7]}</span><span class="${/libre/i.test(x) ? "" : ""}" style="color:${/libre/i.test(x) ? "#9AA0A1" : "var(--ink-2)"}">${esc(x)}</span>`).join("")}</div></div>${I("edit", "chev")}</button>`).join("")}</div>`;
  } else {
    const pen = S.ausencias.filter((a) => a.estado === "pendiente").sort((a, b) => a.desde.localeCompare(b.desde));
    const resto = S.ausencias.filter((a) => a.estado !== "pendiente").sort((a, b) => b.desde.localeCompare(a.desde)).slice(0, 30);
    const tarjeta = (a) => `<div class="card"><div class="between" style="align-items:flex-start"><div><b>${esc(userName(a.uid))}</b> <span class="tiny" style="color:${COL_AUS[a.tipo] || COL_AUS.medica};font-weight:700">· ${esc(tipoAus(a))}</span><div class="small muted">${fechaCorta(a.desde)}${a.hasta !== a.desde ? " – " + fechaCorta(a.hasta) + " · " + (Math.round((new Date(a.hasta) - new Date(a.desde)) / 864e5) + 1) + " días" : ""}${a.nota ? " · " + esc(a.nota) : ""}</div></div>${estadoBadge(a)}</div>${a.foto ? `<button class="link small mt-s" data-jm="${a.id}">${I("file").replace("<svg", '<svg width="14" height="14" style="vertical-align:-2px"')} Ver justificante</button>` : ""}${a.estado === "pendiente" ? `<div class="grid2 mt-s"><button class="btn small olive" data-ap="${a.id}">${I("check")} Aprobar</button><button class="btn small outline" data-re="${a.id}">Rechazar</button></div>` : ""}</div>`;
    body = calAusHTML() + `<div class="eyebrow" style="margin:20px 0 8px">Por aprobar · ${pen.length}</div>${pen.length ? `<div class="stack">${pen.map(tarjeta).join("")}</div>` : `<div class="empty">Nada pendiente.</div>`}
    ${resto.length ? `<div class="eyebrow" style="margin:22px 0 8px">Historial</div><div class="stack">${resto.map(tarjeta).join("")}</div>` : ""}
    <p class="tiny muted" style="text-align:center;margin-top:14px">${I("info").replace("<svg", '<svg width="13" height="13" style="vertical-align:-2px"')} Los justificantes solo los ves tú.</p>`;
  }
  page(`${demoBar()}${top("Personal", `${equipo.length} personas en el equipo`)}<div class="wrap">${seg}${body}</div>`, "dueno", "#/d/personal");
  $$("[data-t]").forEach((b) => (b.onclick = () => go("#/d/personal?t=" + b.dataset.t)));
  $$("[data-pf]").forEach((b) => (b.onclick = () => { PF = b.dataset.pf; render(); }));
  const on = $(".day.on"); on && on.scrollIntoView({ inline: "center", block: "nearest" });
  $$("[data-fx]").forEach((b) => (b.onclick = () => corregirSheet(S.fichajes.find((f) => f.id === b.dataset.fx))));
  $$("[data-h]").forEach((b) => (b.onclick = () => horarioSheet(b.dataset.h)));
  $$("[data-ap]").forEach((b) => (b.onclick = () => { S.ausencias.find((a) => a.id === b.dataset.ap).estado = "aprobada"; save(); toast("Aprobado. Sale en el calendario"); render(); }));
  $$("[data-re]").forEach((b) => (b.onclick = () => { S.ausencias.find((a) => a.id === b.dataset.re).estado = "rechazada"; save(); render(); }));
  $$("[data-cm]").forEach((b) => (b.onclick = () => { CALM += +b.dataset.cm; render(); }));
  $$("[data-jm]").forEach((b) => (b.onclick = () => { const a = S.ausencias.find((x) => x.id === b.dataset.jm); sheet(`<h2>Justificante · ${esc(userName(a.uid))}</h2>${a.foto ? `<img ${fsrc(a.foto)} alt="Justificante" style="border-radius:14px;width:100%">` : ""}<p class="muted small">${fechaLarga(a.desde)}${a.hasta !== a.desde ? " al " + fechaLarga(a.hasta) : ""}${a.nota ? " · " + esc(a.nota) : ""}</p>${a.tipo === "medica" && a.estado === "enviado" ? `<button class="btn block olive" id="jm-ok">${I("check")} Marcar como recibido</button>` : ""}`, (sh) => { const ok = $("#jm-ok", sh); if (ok) ok.onclick = () => { a.estado = "recibido"; save(); closeSheet(); render(); }; }); }));
}
// Calendario de ausencias del mes (como el de ClickNoise): una fila por persona, una columna por día
const COL_AUS = { vacaciones: "#2E9E6A", dia: "#2C6E91", medica: "#B5543C" };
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
const cubreAus = (a, d) => a.estado !== "rechazada" && a.desde <= d && (a.hasta || a.desde) >= d;
function calAusHTML() {
  // 5 semanas a partir del lunes de esta semana (las flechas avanzan 4 semanas)
  const lun = new Date(today() + "T12:00"); lun.setDate(lun.getDate() - ((lun.getDay() + 6) % 7) + CALM * 28);
  const dias = Array.from({ length: 35 }, (_, i) => { const x = new Date(lun); x.setDate(lun.getDate() + i); return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`; });
  const MES = `${fechaCorta(dias[0])} – ${fechaCorta(dias[34])}`;
  return `<div class="card" style="padding:14px 0 10px"><div class="between" style="padding:0 14px 10px"><b style="font-size:16px;">${MES}</b><span class="row" style="gap:6px"><button class="icon-btn" data-cm="-1" aria-label="Mes anterior">${I("back")}</button><button class="icon-btn" data-cm="1" aria-label="Mes siguiente">${I("next")}</button></span></div>
    <div class="aus-cal-w"><table class="aus-cal"><thead><tr><th></th>${dias.map((d) => { const w = new Date(d + "T12:00").getDay(); return `<th class="${w === 0 || w === 6 ? "fin" : ""} ${d === today() ? "hoy" : ""}"><small>${+d.slice(8) === 1 ? ["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"][+d.slice(5, 7) - 1] : "DLMXJVS"[w]}</small>${+d.slice(8)}</th>`; }).join("")}</tr></thead>
    <tbody>${gente.map((u) => `<tr><th>${esc(u.nombre)}</th>${dias.map((d) => { const w = new Date(d + "T12:00").getDay(); const x = S.ausencias.find((a) => a.uid === u.id && cubreAus(a, d)); return `<td class="${w === 0 || w === 6 ? "fin" : ""} ${d === today() ? "hoy" : ""}">${x ? `<span class="aus-c ${x.estado === "pendiente" ? "pend" : ""}" style="--c:${COL_AUS[x.tipo] || COL_AUS.medica}" title="${esc(u.nombre)}: ${esc(tipoAus(x))}${x.nota ? " · " + esc(x.nota) : ""}${x.estado === "pendiente" ? " (pendiente)" : ""}"></span>` : ""}</td>`; }).join("")}</tr>`).join("")}</tbody></table></div>
    <div class="aus-ley" style="padding:10px 14px 0"><span><i style="background:${COL_AUS.vacaciones}"></i>Vacaciones</span><span><i style="background:${COL_AUS.dia}"></i>Día pedido</span><span><i class="pend"></i>Pendiente</span></div>
    <div class="vac-saldos">${gente.map((u) => { const s = saldoVac(u); return `<div class="vs ${s.quedan < 0 ? "mal" : ""}"><b>${esc(u.nombre)}</b><span class="vs-n num">${s.quedan}</span><small>días le quedan de ${s.tot}${s.pe ? ` · <em>${s.pe} pend.</em>` : ""}</small>${(() => { const p = diasPedidos(u.id); return `<div class="vs-p">${p.tot ? `<b>${p.tot} ${p.tot === 1 ? "día pedido" : "días pedidos"}</b><span>${esc(p.txt)}</span>` : `<span>Ningún día pedido</span>`}</div>`; })()}</div>`; }).join("")}</div></div>`;
}
function corregirSheet(f) {
  const d = new Date(f.ts);
  sheet(`<h2>Corregir fichaje</h2><p class="muted small" style="margin-top:-6px">${esc(userName(f.uid))} · ${TIPO[f.tipo]} · ${fechaLarga(iso(d))}</p><div class="stack">
    <label class="field"><span>Hora correcta</span><input class="input" type="time" id="cf-h" value="${hora(f.ts)}"></label>
    <label class="field"><span>Motivo (obligatorio)</span><input class="input" id="cf-m" placeholder="Ej. se olvidó de fichar la salida"></label>
    <div class="note warn">${I("info")}<div>La hora original (${hora(f.original || f.ts)}) no se borra: queda guardada junto con quién hizo el cambio y el motivo.</div></div>
    <button class="btn block" id="cf-ok">${I("check")} Guardar corrección</button></div>`, (sh) => {
    $("#cf-ok", sh).onclick = () => {
      const m = $("#cf-m", sh).value.trim(); const [hh, mm] = $("#cf-h", sh).value.split(":"); if (!m) return toast("Escribe el motivo");
      const nd = new Date(f.ts); nd.setHours(+hh, +mm, 0, 0);
      S.auditoria.unshift({ fid: f.id, quien: userName(f.uid), antes: hora(f.ts), despues: hora(nd.getTime()), motivo: m, por: me().nombre, at: Date.now() });
      if (!f.original) f.original = f.ts; f.ts = nd.getTime(); f.editado = true; save(); closeSheet(); toast("Corrección guardada"); render();
    };
  });
}
function horarioSheet(id) {
  const h = S.horario[id] || Array(7).fill("Libre");
  sheet(`<h2>Horario de ${esc(userName(id))}</h2><div class="stack">${h.map((x, i) => `<label class="field" style="flex-direction:row;align-items:center;gap:10px"><span style="width:40px" class="eyebrow">${DIAS[(i + 1) % 7]}</span><input class="input" data-hd="${i}" value="${esc(x)}" style="min-height:44px"></label>`).join("")}
    <p class="tiny muted" style="margin:0">Ejemplos: «12:00-16:30 · 19:30-23:30» o «Libre».</p><button class="btn block" id="h-ok">${I("check")} Guardar horario</button></div>`, (sh) => {
    $("#h-ok", sh).onclick = () => { S.horario[id] = $$("[data-hd]", sh).map((e) => e.value.trim() || "Libre"); save(); closeSheet(); toast("Horario actualizado"); render(); };
  });
}
function descargarCSV() {
  const mes = today().slice(0, 7);
  const filas = [["Empleado", "Fecha", "Tipo", "Hora", "Corregido", "Hora original"]];
  S.fichajes.filter((f) => iso(new Date(f.ts)).startsWith(mes)).sort((a, b) => a.ts - b.ts).forEach((f) => filas.push([userName(f.uid), iso(new Date(f.ts)), TIPO[f.tipo], hora(f.ts), f.editado ? "Sí" : "No", f.original ? hora(f.original) : ""]));
  const csv = "﻿" + filas.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";")).join("\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = `fichajes-sirocco-${mes}.csv`; a.click();
}

/* ----- Compras: albaranes, facturas y productos ----- */
const totAlb = (a) => a.lineas.reduce((s, l) => s + l[1] * l[3], 0);
function mesActivo() { const ms = S.albaranes.map((a) => a.fecha.slice(0, 7)).sort(); return ms.slice(-1)[0] || today().slice(0, 7); }
function cuadre(mes) {
  const provs = [...new Set(S.albaranes.filter((a) => a.fecha.startsWith(mes)).map((a) => a.proveedor).concat(S.facturas.filter((f) => f.mes === mes && f.tipo !== "gasto" && f.tipo !== "fijo").map((f) => f.proveedor)))];
  return provs.map((p) => {
    const al = S.albaranes.filter((a) => a.proveedor === p && a.fecha.startsWith(mes)); const sum = al.reduce((s, a) => s + totAlb(a), 0);
    const fl = S.facturas.filter((x) => x.tipo !== "gasto" && x.tipo !== "fijo" && x.proveedor === p && x.mes === mes); const f = fl.length ? (fl.length === 1 ? fl[0] : { importe: fl.reduce((s, x) => s + x.importe, 0) }) : null;
    const dif = f ? f.importe - sum : null;
    return { p, al, sum, f, dif, estado: !f ? "falta" : Math.abs(dif) < 0.05 ? "ok" : "mal" };
  }).sort((a, b) => ({ mal: 0, falta: 1, ok: 2 }[a.estado] - { mal: 0, falta: 1, ok: 2 }[b.estado]));
}
// Para buscar sin importar acentos ni mayúsculas ("melon" encuentra "Melón")
const sa = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim();
function productos() {
  const m = {};
  S.albaranes.slice().sort((a, b) => a.fecha.localeCompare(b.fecha)).forEach((a) => a.lineas.forEach(([n, q, u, p]) => { const k = sa(n); const prev = m[k]; m[k] = { nombre: n, ud: u, precio: p, prov: a.proveedor, fecha: a.fecha, antes: prev ? prev.precio : null }; }));
  return Object.values(m).sort((a, b) => a.nombre.localeCompare(b.nombre));
}
let CQ = "";
function vCompras(q) {
  const t = q.get("t") || "facturas"; const mes = mesActivo();
  const [yy, mm] = mes.split("-");
  const seg = `<div class="seg" style="margin-bottom:14px">${[["facturas", "Facturas"], ["albaranes", "Albaranes"], ["productos", "Precios"]].map(([k, n]) => `<button class="${t === k ? "on" : ""}" data-t="${k}">${n}</button>`).join("")}</div>`;
  let body = "";
  if (t === "facturas") {
    const cs = cuadre(mes); const total = cs.reduce((a, c) => a + c.sum, 0);
    body = `<div class="card dark" style="margin-bottom:14px"><div class="eyebrow light">Gasto en albaranes · ${MESES[+mm - 1]} ${yy}</div><div class="price num" style="font-size:34px;margin-top:6px">${eur(total)}</div><div class="small" style="opacity:.8;margin-top:4px">${S.albaranes.filter((a) => a.fecha.startsWith(mes)).length} albaranes de ${cs.length} proveedores</div></div>
    <p class="small muted" style="margin:0 0 10px">Al final de mes, mete el importe de la factura de cada proveedor. La app la compara con la suma de sus albaranes.</p>
    <div class="stack">${cs.map((c) => `<button class="card" data-pv="${esc(c.p)}" style="text-align:left;width:100%">
      <div class="between"><h3>${esc(c.p)}</h3>${c.estado === "ok" ? `<span class="badge ok">${I("check").replace("<svg", '<svg width="13" height="13"')} Cuadra</span>` : c.estado === "mal" ? `<span class="badge bad">No cuadra</span>` : `<span class="badge warn">Falta factura</span>`}</div>
      <div class="grid3" style="margin-top:12px"><div><div class="tiny muted">Albaranes (${c.al.length})</div><b class="num">${eur(c.sum)}</b></div><div><div class="tiny muted">Factura</div><b class="num">${c.f ? eur(c.f.importe) : "—"}</b></div><div><div class="tiny muted">Diferencia</div><b class="num" style="color:${c.estado === "mal" ? "var(--red)" : c.estado === "ok" ? "var(--olive)" : "inherit"}">${c.dif === null ? "—" : (c.dif > 0 ? "+" : "") + eur(c.dif)}</b></div></div>
      ${c.estado === "mal" ? `<div class="tiny" style="color:var(--red);margin-top:10px">${c.dif > 0 ? "La factura cobra más que los albaranes: puede faltar un albarán por subir o haber un precio distinto." : "La factura es menor que los albaranes: revisa si hay un abono o un albarán repetido."}</div>` : ""}
    </button>`).join("")}</div>`;
  } else if (t === "albaranes") {
    const al = S.albaranes.slice().sort((a, b) => b.fecha.localeCompare(a.fecha));
    body = `<div class="list">${al.map((a) => `<button class="li" data-al="${a.id}">${a.foto ? `<img ${fsrc(a.foto)} alt="" style="width:44px;height:44px;border-radius:10px;object-fit:cover">` : `<span class="ava" style="font-family:var(--sans);font-size:13px">${fechaCorta(a.fecha).split(" ")[0]}</span>`}<div class="grow"><div class="t">${esc(a.proveedor)}</div><div class="s">${fechaCorta(a.fecha)} · ${a.lineas.length} productos · subió ${esc(a.por)}</div></div><b class="num">${eur(totAlb(a))}</b></button>`).join("")}</div>
    <button class="btn block mt" data-act="albaran">${I("camera")} Subir albarán</button>`;
  } else {
    const ps = productos().filter((p) => sa(p.nombre).includes(sa(CQ)));
    body = `<label class="field"><span class="hidden">Buscar</span><div style="position:relative"><input class="input" id="pq" placeholder="Busca un producto: ¿cuánto sale el kilo?" value="${esc(CQ)}" style="padding-left:42px"><span style="position:absolute;left:14px;top:15px;color:var(--muted)">${I("search").replace("<svg", '<svg width="18" height="18"')}</span></div></label>
    <div class="list mt-s">${ps.map((p) => { const d = p.antes ? (p.precio - p.antes) / p.antes * 100 : 0; return `<button class="li" data-pr="${esc(p.nombre)}"><div class="grow"><div class="t">${esc(p.nombre)}</div><div class="s">${esc(p.prov)} · ${fechaCorta(p.fecha)}</div></div><div class="right"><b class="num">${eur(p.precio)}/${p.ud}</b>${p.antes && Math.abs(d) >= 0.5 ? `<div class="tiny" style="color:${d > 0 ? "var(--red)" : "var(--olive)"}">${d > 0 ? "▲" : "▼"} ${Math.abs(d).toFixed(1).replace(".", ",")} %</div>` : ""}</div></button>`; }).join("") || `<div class="empty">No encuentro ese producto en los albaranes.</div>`}</div>
    <p class="tiny muted" style="text-align:center">Los precios salen solos de los albaranes que sube el equipo.</p>`;
  }
  page(`${demoBar()}${top("Compras", "Albaranes y facturas")}<div class="wrap">${seg}${body}</div>`, "dueno", "#/d/compras");
  $$("[data-t]").forEach((b) => (b.onclick = () => go("#/d/compras?t=" + b.dataset.t)));
  $$("[data-pv]").forEach((b) => (b.onclick = () => facturaSheet(b.dataset.pv, mes)));
  $$("[data-al]").forEach((b) => (b.onclick = () => verAlbaran(S.albaranes.find((a) => a.id === b.dataset.al))));
  const pq = $("#pq"); if (pq) { pq.oninput = () => { CQ = pq.value; const pos = pq.selectionStart; render(); const n = $("#pq"); n.focus(); n.setSelectionRange(pos, pos); }; }
  $$("[data-pr]").forEach((b) => (b.onclick = () => racionSheet(productos().find((p) => p.nombre === b.dataset.pr))));
}
function verAlbaran(a) {
  sheet(`<div class="between"><h2>${esc(a.proveedor)}</h2><b class="price num">${eur(totAlb(a))}</b></div><p class="muted small" style="margin-top:-6px">${fechaLarga(a.fecha)} · subió ${esc(a.por)}</p>
  ${(a.fotos && a.fotos.length ? a.fotos : a.foto ? [a.foto] : []).map((f, i, arr) => `<img ${fsrc(f)} alt="Foto ${i + 1} de ${arr.length} del albarán" style="border-radius:14px;width:100%;margin-bottom:12px">`).join("")}
  <table class="tbl"><thead><tr><th>Producto</th><th class="r">Cant.</th><th class="r">Precio</th><th class="r">Total</th></tr></thead><tbody>${a.lineas.map((l) => `<tr><td>${esc(l[0])}</td><td class="r num">${String(l[1]).replace(".", ",")} ${l[2]}</td><td class="r num">${eur(l[3])}</td><td class="r num">${eur(l[1] * l[3])}</td></tr>`).join("")}</tbody></table>
  <button class="btn outline block mt" data-close>Cerrar</button>`);
}
function facturaSheet(p, mes) {
  const c = cuadre(mes).find((x) => x.p === p);
  sheet(`<h2>${esc(p)}</h2><p class="muted small" style="margin-top:-6px">${MESES[+mes.split("-")[1] - 1]} · ${c.al.length} albaranes · ${eur(c.sum)}</p>
  <div class="list" style="margin-bottom:14px">${c.al.map((a) => `<div class="li"><div class="grow"><div class="t">${fechaCorta(a.fecha)}</div><div class="s">${a.lineas.map((l) => esc(l[0])).join(", ")}</div></div><b class="num">${eur(totAlb(a))}</b></div>`).join("") || `<div class="empty">Sin albaranes este mes</div>`}</div>
  <div class="stack"><label class="field"><span>Importe de la factura (€)</span><input class="input" id="fi" inputmode="decimal" value="${c.f ? String(c.f.importe).replace(".", ",") : ""}" placeholder="0,00"></label>
  <button class="btn block" id="f-ok">${I("check")} Comprobar factura</button></div>`, (sh) => {
    $("#f-ok", sh).onclick = () => { const v = parseFloat($("#fi", sh).value.replace(",", ".")); if (!v) return toast("Pon el importe"); if (c.f) c.f.importe = v; else S.facturas.push({ id: uid(), proveedor: p, mes, importe: v }); save(); closeSheet(); const d = v - c.sum; toast(Math.abs(d) < 0.05 ? "La factura cuadra con los albaranes" : `Diferencia de ${eur(d)}`); render(); };
  });
}
function racionSheet(p) {
  const porPeso = p.ud === "kg" || p.ud === "l";
  sheet(`<h2>${esc(p.nombre)}</h2><p class="muted small" style="margin-top:-6px">Último precio: <b style="color:var(--ink)">${eur(p.precio)}/${p.ud}</b> · ${esc(p.prov)}, ${fechaCorta(p.fecha)}</p>
  <div class="stack"><label class="field"><span>${porPeso ? `¿Cuántos ${p.ud === "l" ? "ml" : "gramos"} lleva la ración?` : "¿Cuántas unidades?"}</span><input class="input" id="rg" inputmode="decimal" value="${porPeso ? 200 : 1}"></label>
  <label class="field"><span>Merma (%) · lo que se pierde al limpiar</span><input class="input" id="rm" inputmode="decimal" value="0"></label>
  <div class="card dark between"><span>Coste de la ración</span><b class="price num" id="rc" style="font-size:28px"></b></div></div>`, (sh) => {
    const calc = () => { const g = parseFloat($("#rg", sh).value.replace(",", ".")) || 0; const m = Math.min(95, parseFloat($("#rm", sh).value.replace(",", ".")) || 0); $("#rc", sh).textContent = eur((porPeso ? g / 1000 : g) * p.precio / (1 - m / 100)); };
    $$("input", sh).forEach((i) => (i.oninput = calc)); calc();
  });
}

/* ----- Costes / escandallos ----- */
function costeReceta(r) {
  const ps = productos(); let coste = 0; const filas = r.ingredientes.map(([n, q, merma, pm, um]) => {
    const p = ps.find((x) => sa(x.nombre) === sa(n)) || (pm ? { nombre: n, precio: pm, ud: um || "kg", manual: true } : null);
    const c = p ? ((p.ud === "kg" || p.ud === "l") ? q / 1000 : q) * p.precio / (1 - (merma || 0) / 100) : 0; coste += c;
    return { n, q, merma, p, c };
  });
  const rac = Math.max(1, +r.raciones || 1); filas.forEach((f) => (f.c = f.c / rac)); coste = coste / rac;
  return { coste, filas, rac, fc: r.precio ? coste / (r.precio / 1.1) * 100 : 0 };
}
const fcBadge = (fc) => `<span class="badge ${fc <= 30 ? "ok" : fc <= 38 ? "warn" : "bad"}">${fc.toFixed(0)} % coste</span>`;
function vCostes(q) {
  const id = q.get("r");
  if (id) return vReceta(S.recetas.find((r) => r.id === id));
  page(`${demoBar()}${top("Costes de platos", "Escandallos")}
  <div class="wrap">
    <div class="note">${I("chef")}<div>El coste de cada plato se calcula con los precios de los albaranes. Si un proveedor sube un precio, el coste se actualiza solo.</div></div>
    <div class="stack mt">${S.recetas.map((r) => { const c = costeReceta(r); return `<a class="card" href="#/d/costes?r=${r.id}" style="text-decoration:none;color:inherit;display:block">
      <div class="between" style="align-items:flex-start"><h3>${esc(r.plato)}</h3>${fcBadge(c.fc)}</div>
      <div class="grid3" style="margin-top:12px"><div><div class="tiny muted">Coste ración</div><b class="num">${eur(c.coste)}</b></div><div><div class="tiny muted">Precio carta</div><b class="num">${eur(r.precio)}</b></div><div><div class="tiny muted">Ganas</div><b class="num" style="color:var(--olive)">${eur(r.precio / 1.1 - c.coste)}</b></div></div>
      <div class="bar" style="margin-top:12px"><i style="width:${Math.min(100, c.fc)}%;background:${c.fc <= 30 ? "var(--olive)" : c.fc <= 38 ? "var(--sand)" : "var(--red)"}"></i></div></a>`; }).join("")}</div>
    <button class="btn block mt" data-act="receta-nueva">${I("plus")} Nuevo escandallo</button>
    <p class="tiny muted" style="text-align:center">«Ganas» = precio sin IVA (10 %) menos el coste de los ingredientes.</p>
  </div>`, "dueno", "#/d/costes");
}
function vReceta(r) {
  if (!r) return go("#/d/costes");
  const c = costeReceta(r);
  page(`${demoBar()}${top(esc(r.plato), "Escandallo", { back: "#/d/costes" })}
  <div class="wrap">
    <div class="grid3"><div class="stat"><small>Coste</small><b class="num" style="font-size:22px">${eur(c.coste)}</b></div><div class="stat"><small>Carta</small><b class="num" style="font-size:22px">${eur(r.precio)}</b></div><div class="stat teal"><small>% coste</small><b class="num" style="font-size:22px">${c.fc.toFixed(1).replace(".", ",")} %</b></div></div>
    <div class="sec-title"><h2>Ingredientes</h2><span class="tiny muted">1 ración</span></div>
    <div class="card" style="padding:4px 8px"><table class="tbl"><thead><tr><th>Producto</th><th class="r">Cant.</th><th class="r">Merma</th><th class="r">Coste</th></tr></thead><tbody>
      ${c.filas.map((f, i) => `<tr data-ing="${i}"><td><b style="font-weight:600">${esc(f.n)}</b>${f.p ? `<div class="tiny muted">${eur(f.p.precio)}/${f.p.ud}</div>` : `<div class="tiny" style="color:var(--red)">Sin precio en albaranes</div>`}</td><td class="r num">${String(f.q).replace(".", ",")} ${f.p && (f.p.ud === "kg") ? "g" : f.p && f.p.ud === "l" ? "ml" : "ud"}</td><td class="r num">${f.merma ? f.merma + " %" : "—"}</td><td class="r num"><b>${eur(f.c)}</b></td></tr>`).join("")}
      <tr><td colspan="3"><b>Total</b></td><td class="r num"><b>${eur(c.coste)}</b></td></tr></tbody></table></div>
    <p class="tiny muted">Toca un ingrediente para cambiarlo o quitarlo.</p>
    <div class="grid2"><button class="btn" id="ing-add">${I("plus")} Ingrediente</button><button class="btn outline" id="pr-ed">${I("edit")} Precio carta</button></div>
    <div class="note warn mt">${I("info")}<div>Para un restaurante se suele buscar que los ingredientes no pasen del 30–35 % del precio sin IVA. ${c.fc > 35 ? "Este plato está por encima: revisa el precio o la ración." : "Este plato está bien."}</div></div>
  </div>`, "dueno", "#/d/costes");
  $$("[data-ing]").forEach((tr) => (tr.onclick = () => ingSheet(r, +tr.dataset.ing)));
  $("#ing-add").onclick = () => ingSheet(r, -1);
  $("#pr-ed").onclick = () => sheet(`<h2>Precio en carta</h2><div class="stack"><input class="input" id="pp" inputmode="decimal" value="${String(r.precio).replace(".", ",")}"><button class="btn block" id="pp-ok">Guardar</button></div>`, (sh) => { $("#pp-ok", sh).onclick = () => { r.precio = parseFloat($("#pp", sh).value.replace(",", ".")) || r.precio; save(); closeSheet(); render(); }; });
}
function ingSheet(r, i) {
  const f = i >= 0 ? r.ingredientes[i] : ["", 100, 0]; const ps = productos();
  sheet(`<h2>${i >= 0 ? "Ingrediente" : "Añadir ingrediente"}</h2><div class="stack">
    <label class="field"><span>Producto (de los albaranes)</span><select class="input" id="ip">${ps.map((p) => `<option ${p.nombre === f[0] ? "selected" : ""}>${esc(p.nombre)}</option>`).join("")}</select></label>
    <div class="grid2"><label class="field"><span id="iu">Cantidad</span><input class="input" id="iq" inputmode="decimal" value="${String(f[1]).replace(".", ",")}"></label><label class="field"><span>Merma %</span><input class="input" id="im" inputmode="decimal" value="${f[2] || 0}"></label></div>
    <button class="btn block" id="i-ok">${I("check")} Guardar</button>${i >= 0 ? `<button class="btn outline block" id="i-del" style="color:var(--red)">${I("trash")} Quitar</button>` : ""}</div>`, (sh) => {
    const lab = () => { const p = ps.find((x) => x.nombre === $("#ip", sh).value); $("#iu", sh).textContent = p && p.ud === "kg" ? "Gramos" : p && p.ud === "l" ? "Mililitros" : "Unidades"; }; $("#ip", sh).onchange = lab; lab();
    $("#i-ok", sh).onclick = () => { const v = [$("#ip", sh).value, parseFloat($("#iq", sh).value.replace(",", ".")) || 0, parseFloat($("#im", sh).value.replace(",", ".")) || 0]; if (i >= 0) r.ingredientes[i] = v; else r.ingredientes.push(v); save(); closeSheet(); render(); };
    const d = $("#i-del", sh); if (d) d.onclick = () => { r.ingredientes.splice(i, 1); save(); closeSheet(); render(); };
  });
}
function recetaNueva() {
  const platos = CARTA.flatMap((c) => c.platos.map((p) => [p[0], p[2]])).filter(([n]) => !S.recetas.some((r) => r.plato === n));
  sheet(`<h2>Nuevo escandallo</h2><div class="stack"><label class="field"><span>Plato de la carta</span><select class="input" id="rn">${platos.map(([n, p]) => `<option value="${esc(n)}" data-p="${p}">${esc(n)} · ${eur0(p)}</option>`).join("")}</select></label><button class="btn block" id="rn-ok">${I("plus")} Crear</button></div>`, (sh) => {
    $("#rn-ok", sh).onclick = () => { const o = $("#rn", sh).selectedOptions[0]; const r = { id: uid(), plato: o.value, precio: +o.dataset.p, ingredientes: [] }; S.recetas.push(r); save(); closeSheet(); go("#/d/costes?r=" + r.id); };
  });
}

/* ===========================================================
   ACCIONES COMUNES, INSTALACIÓN Y ROUTER
   =========================================================== */
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-act]"); if (!b) return;
  const a = b.dataset.act;
  if (a === "reset" && NUBE) { if (b.dataset.sure) { b.textContent = "Restaurando…"; NUBE.cargarEjemplo(SEED()).then(() => toast("Datos de ejemplo restaurados")).catch((e) => toast("No se pudo: " + e.message)); } else { b.dataset.sure = 1; b.textContent = "¿Seguro? Se borra todo"; } }
  else if (a === "reset") { if (b.dataset.sure) { const u = localStorage.getItem(UKEY); S = SEED(); save(); localStorage.setItem(UKEY, u); toast("Datos de ejemplo restaurados"); render(); } else { b.dataset.sure = 1; b.textContent = "¿Seguro? Pulsa otra vez"; } }
  else if (a === "logout") { localStorage.removeItem(UKEY); go("#/"); }
  else if (a === "desconectar") { localStorage.removeItem(UKEY); NUBE.salir().then(() => go("#/")); }
  else if (a === "nueva-reserva") reservaSheet(null);
  else if (a === "compra-add") compraSheet();
  else if (a === "albaran") albaranSheet();
  else if (a === "menu-edit") menuSheet();
  else if (a === "sug-edit") sugSheet();
  else if (a === "vacaciones") ausenciaSheet("vacaciones");
  else if (a === "pedir-dia") ausenciaSheet("dia");
  else if (a === "csv") descargarCSV();
  else if (a === "receta-nueva") recetaNueva();
  else if (a === "leidos") { S.avisos.forEach((x) => (x.leido = true)); save(); render(); }
  else if (a === "share-menu" || a === "share-grupo") {
    const m = S.menuDia; const url = location.origin + location.pathname;
    const en = window.I18N && I18N.lang() === "en", T = (x) => (en ? I18N.t(x) : x);
    const t = en ? (a === "share-menu" ? `Today's set menu at ${R.nombre} (${eur(m.precio)}):\n${m.primeros.concat(m.segundos).map((x) => "• " + T(x)).join("\n")}\nShall we go? ${url}#/menu` : `How about ${R.nombre} for our group lunch or dinner? See the menu and book here: ${url}`) : a === "share-menu" ? `Menú del día en ${R.nombre} (${eur(m.precio)}):\n${m.primeros.concat(m.segundos).map((x) => "• " + x).join("\n")}\n¿Vamos? ${url}#/menu` : `¿Qué os parece ${R.nombre} para la comida o cena del grupo? Mirad la carta y reservad aquí: ${url}`;
    if (navigator.share) navigator.share({ title: R.nombre, text: t }).catch(() => {}); else window.open("https://wa.me/?text=" + encodeURIComponent(t), "_blank");
  }
  else if (a === "share-app") {
    const url = location.origin + location.pathname, en = window.I18N && I18N.lang() === "en";
    const t = en ? `${R.nombre} · ${R.localidad}. Menu, today's specials and bookings: ${url}` : `${R.nombre} · ${R.localidad}. Carta, sugerencias del día y reservas: ${url}`;
    if (navigator.share) navigator.share({ title: R.nombre, text: t }).catch(() => {}); else window.open("https://wa.me/?text=" + encodeURIComponent(t), "_blank");
  }
});

let deferredPrompt = null;
const standalone = () => window.matchMedia("(display-mode: standalone)").matches || navigator.standalone;
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferredPrompt = e; installCard(); });
window.addEventListener("appinstalled", () => { deferredPrompt = null; toast("App instalada. Búscala en tu pantalla de inicio"); installCard(); });
function installCard() {
  const box = $("#install"); if (!box) return;
  if (standalone()) return (box.innerHTML = "");
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  if (deferredPrompt) box.innerHTML = `<div class="card row mt" style="gap:14px"><img src="img/icon-192.png" alt="" style="width:48px;height:48px;border-radius:12px"><div class="grow" style="flex:1"><b>Instala la app de ${esc(R.nombre)}</b><div class="tiny muted">Reserva y mira el menú en un toque</div></div><button class="btn small" id="inst">Instalar</button></div>`;
  else if (ios) box.innerHTML = `<div class="note mt">${I("share")}<div><b>Tenla en tu iPhone:</b> pulsa <b>Compartir</b> en Safari y luego <b>«Añadir a pantalla de inicio»</b>.</div></div>`;
  else box.innerHTML = "";
  const b = $("#inst"); if (b) b.onclick = async () => { deferredPrompt.prompt(); await deferredPrompt.userChoice; deferredPrompt = null; installCard(); };
}

function go(h) { if (location.hash === h) render(); else location.hash = h; }
// Recordatorio de pedidos: viernes por la mañana y domingo por la tarde, si queda algo sin pedir esta semana
function pedidosSinPedir() { const lun = addDays(today(), -weekdayIdx(today())); return S.compra.filter((c) => c.lista === "pedidos" && !c.hecho && (() => { const d = c.creado ? iso(new Date(c.creado)) : today(); return addDays(d, -weekdayIdx(d)) === lun; })()); }
function recordatorioPedidos() {
  const ahora = new Date(), dia = ahora.getDay(), h = ahora.getHours();
  const franja = dia === 5 && h >= 8 && h < 14 ? "vie" : dia === 0 && h >= 16 && h < 23 ? "dom" : null;
  if (!franja || !me() || (NUBE && !NUBE.listo())) return;
  const id = `rec-${franja}-${today()}`; if (S.avisos.some((x) => x.id === id)) return;
  const l = pedidosSinPedir(); if (!l.length) return;
  S.avisos.unshift({ id, texto: `${franja === "vie" ? "Es viernes" : "Es domingo"}: ${l.length === 1 ? "queda 1 pedido" : `quedan ${l.length} pedidos`} sin pedir (${l.slice(0, 4).map((c) => c.producto).join(", ")}${l.length > 4 ? "…" : ""})`, para: "todos", ir: "#/e/compra?l=pedidos", ts: Date.now(), leido: false });
  S.avisos = S.avisos.slice(0, 40); save();
  if ("Notification" in window && Notification.permission === "granted") try { navigator.serviceWorker?.ready.then((r) => r.showNotification(R.nombre, { body: S.avisos[0].texto, icon: "img/icon-192.png" })); } catch (e) {}
}
function render() {
  closeSheet(); clearInterval(clockT); try { recordatorioPedidos(); } catch (e) {}
  if (window.I18N && I18N.activo()) I18N.activar(false); // el inglés solo se activa en las pantallas del cliente (lo hace page)
  const [path, qs] = (location.hash.slice(1) || "/").split("?"); const q = new URLSearchParams(qs || "");
  const u = me();
  if (path.startsWith("/e") || path.startsWith("/d")) {
    if (!u) return go("#/acceso");
    if (path.startsWith("/d") && u.rol !== "dueno") return go("#/e");
  }
  if (path === "/d" && u) { /* marcar como vistos al entrar en otra pantalla */ }
  const routes = {
    "/": vInicio, "/carta": vCarta, "/menu": () => (SIN_MENU() ? vCarta() : vMenu()), "/reservar": vReservar, "/info": vInfo, "/llevar": vLlevar, "/pedido": vPedido, "/acceso": vAcceso,
    "/e": () => (u.rol === "dueno" ? go("#/d") : vEquipoHoy()), "/e/reservas": vReservasEquipo, "/e/compra": () => { if (q.get("l")) { LC = q.get("l"); PW = 0; } vCompra(); }, "/e/yo": () => (u.rol === "dueno" ? go("#/d") : vYo()),
    "/d": vPanel, "/d/personal": () => vPersonal(q), "/d/compras": () => vCompras(q), "/d/costes": () => vCostes(q)
  };
  if (R.selector && path === "/vista" && ["equipo", "panel"].includes(q.get("p"))) return vElige(q.get("p"));
  if (R.selector && (path === "/vista" || (path === "/" && !location.hash.slice(2) && !(() => { try { return sessionStorage.getItem(VISTA_K); } catch (e) { return "x"; } })()))) return vElige();
  (routes[path] || vInicio)();
  if (path.startsWith("/d/")) { const ruta = "#" + path + (qs ? "?" + qs : ""); let ch = false; S.avisos.forEach((a) => { if (!a.leido && a.ir && a.ir.split("?")[0] === "#" + path) { a.leido = true; ch = true; } }); if (ch) save(); void ruta; }
}
window.addEventListener("hashchange", () => {
  // Con movimiento (tema de la BETA): la pantalla nueva entra con un fundido suave
  if (R.animado && document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) { const vt = document.startViewTransition(() => render()); [vt.ready, vt.finished, vt.updateCallbackDone].forEach((p) => p && p.catch(() => {})); }
  else render();
});
window.addEventListener("scroll", () => { const t = $(".top"); if (t) t.classList.toggle("scrolled", window.scrollY > 8); }, { passive: true });

load(); render();
if ("serviceWorker" in navigator) window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
})();
