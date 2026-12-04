/* Deslizar hacia abajo para actualizar (el iPhone no lo hace solo cuando la app está instalada) */
(function () {
  if (!("ontouchstart" in window)) return;
  const UMBRAL = 80;
  const ind = document.createElement("div");
  ind.className = "tirar"; ind.setAttribute("aria-hidden", "true");
  ind.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v5h-5"/></svg>';
  document.addEventListener("DOMContentLoaded", () => document.body.appendChild(ind));
  let y0 = null, dy = 0;
  const bloqueado = () => document.querySelector(".scrim, .sheet.open, .sheet-bg, .shell.side-open, .modal-bg, dialog[open]") || document.documentElement.classList.contains("con-modal");
  document.addEventListener("touchstart", (e) => {
    y0 = window.scrollY <= 0 && e.touches.length === 1 && !bloqueado() ? e.touches[0].clientY : null; dy = 0;
  }, { passive: true });
  document.addEventListener("touchmove", (e) => {
    if (y0 === null) return;
    dy = e.touches[0].clientY - y0;
    if (dy <= 0 || window.scrollY > 0) { ind.style.opacity = 0; return; }
    const d = Math.min(dy * 0.5, UMBRAL + 20);
    ind.style.transition = "none";
    ind.style.opacity = Math.min(1, d / 50);
    ind.style.transform = `translate(-50%, ${d}px) rotate(${d * 3}deg)`;
    ind.classList.toggle("listo", dy * 0.5 >= UMBRAL);
  }, { passive: true });
  document.addEventListener("touchend", () => {
    if (y0 === null) return;
    const recarga = dy * 0.5 >= UMBRAL && window.scrollY <= 0; y0 = null;
    ind.style.transition = "transform .25s ease, opacity .25s ease";
    if (recarga) { ind.classList.add("gira"); ind.style.transform = `translate(-50%, ${UMBRAL - 20}px)`; setTimeout(() => location.reload(), 350); }
    else { ind.style.opacity = 0; ind.style.transform = "translate(-50%, 0)"; }
  }, { passive: true });
})();
