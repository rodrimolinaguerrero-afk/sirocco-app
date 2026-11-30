/* ===========================================================
   IA · Lee albaranes a partir de sus fotos (Gemini con Firebase AI Logic)
   Se carga solo si el negocio tiene "firebase" en sus datos.
   =========================================================== */
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import { getAI, getGenerativeModel, GoogleAIBackend, Schema } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-ai.js";
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app-check.js";

const R = window.SIROCCO;
const app = initializeApp(R.firebase, "ia");
// Google exige App Check para usar la IA: demuestra que la petición sale de nuestra web
if (R.recaptcha) initializeAppCheck(app, { provider: new ReCaptchaEnterpriseProvider(R.recaptcha), isTokenAutoRefreshEnabled: true });
const ai = getAI(app, { backend: new GoogleAIBackend(), useLimitedUseAppCheckTokens: true });

const linea = Schema.object({
  properties: {
    producto: Schema.string({ description: "Nombre del producto tal como aparece, limpio y en mayúscula inicial" }),
    cantidad: Schema.number({ description: "Cantidad comprada en la unidad indicada" }),
    unidad: Schema.string({ description: "Una de: kg, l, ud, caja, manojo" }),
    precio: Schema.number({ description: "Precio por unidad SIN IVA, ya aplicado el descuento" }),
    importe: Schema.number({ description: "Importe de la línea sin IVA" })
  },
  optionalProperties: ["importe"]
});
const esquema = Schema.object({
  properties: {
    proveedor: Schema.string({ description: "Nombre comercial del proveedor (quien emite el albarán)" }),
    numero: Schema.string({ description: "Número del albarán" }),
    fecha: Schema.string({ description: "Fecha del albarán en formato AAAA-MM-DD" }),
    lineas: Schema.array({ items: linea }),
    base: Schema.number({ description: "Base imponible total sin IVA" }),
    iva: Schema.number({ description: "Importe total de IVA" }),
    total: Schema.number({ description: "Total del albarán con IVA" })
  },
  optionalProperties: ["numero", "fecha", "base", "iva", "total"]
});

// Si un modelo está saturado o ya no existe, se prueba el siguiente
const MODELOS = [R.modeloIA, "gemini-3.8-flash", "gemini-3.5-flash", "gemini-flash-latest"].filter((m, i, l) => m && l.indexOf(m) === i);
const conf = { responseMimeType: "application/json", responseSchema: esquema, temperature: 0 };

const INSTRUCCIONES = `Eres un asistente que pasa a datos los albaranes de proveedores de un restaurante en España.
Te doy las fotos de un albarán (puede tener varias hojas; trátalas como un único albarán).
Devuelve el proveedor, el número, la fecha y TODAS las líneas de producto.
Reglas:
- "precio" es el precio por unidad SIN IVA y con el descuento ya aplicado. Si solo aparece el importe de la línea, calcula precio = importe / cantidad.
- "unidad": kg para kilos o gramos (convierte gramos a kg), l para litros, ud para unidades/piezas, caja para cajas o bultos, manojo para manojos.
- Usa punto decimal en los números. No inventes líneas: si algo no se lee, omítelo.
- No incluyas como líneas los portes, envases retornables ni subtotales.`;

window.IA = {
  async leerAlbaran(fotos) {
    const partes = fotos.map((d) => ({ inlineData: { mimeType: (d.match(/^data:([^;]+);/) || [])[1] || "image/jpeg", data: d.split(",")[1] } }));
    let ultimo;
    for (const m of MODELOS) {
      try {
        const r = await Promise.race([getGenerativeModel(ai, { model: m, generationConfig: conf }, { timeout: 70000 }).generateContent([INSTRUCCIONES, ...partes]), new Promise((_, no) => setTimeout(() => no(new Error("timeout")), 75000))]);
        return JSON.parse(r.response.text());
      } catch (e) {
        ultimo = e; console.warn("IA", m, e.message);
        if (!/\[(404|429|500|503)|high demand|no longer available|timeout|abort/i.test(e.message || "")) break;
      }
    }
    if (/high demand|timeout|\[(429|500|503)/i.test(ultimo?.message || "")) throw new Error("Google tiene la IA saturada ahora mismo. Prueba otra vez en unos minutos");
    throw ultimo;
  }
};
window.dispatchEvent(new Event("ia-lista"));
