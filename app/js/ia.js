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

const modelo = getGenerativeModel(ai, {
  model: R.modeloIA || "gemini-2.5-flash",
  generationConfig: { responseMimeType: "application/json", responseSchema: esquema, temperature: 0 }
});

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
    const r = await modelo.generateContent([INSTRUCCIONES, ...partes]);
    return JSON.parse(r.response.text());
  }
};
window.dispatchEvent(new Event("ia-lista"));
