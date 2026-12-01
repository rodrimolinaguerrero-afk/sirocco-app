/* ===========================================================
   IA · Lee albaranes a partir de sus fotos (Gemini con Firebase AI Logic)
   Mismo sistema que la app de Belle Époque: App Check (Fraud Defense),
   esquema de respuesta fijo, modo «pensar poco» y lista de productos conocidos.
   Se carga solo si el negocio tiene "firebase" en sus datos.
   =========================================================== */
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import { getAI, getGenerativeModel, GoogleAIBackend, VertexAIBackend, Schema } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-ai.js";
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app-check.js";

const R = window.SIROCCO;
const app = initializeApp(R.firebase, "ia");
// Google exige App Check para usar la IA: demuestra que la petición sale de nuestra web
if (R.recaptcha) initializeAppCheck(app, { provider: new ReCaptchaEnterpriseProvider(R.recaptcha), isTokenAutoRefreshEnabled: true });
// "vertex" = Vertex AI (plan Blaze, como Belle Époque: más estable). Si no, Gemini Developer API (gratis).
const ai = getAI(app, { backend: R.iaBackend === "vertex" ? new VertexAIBackend("global") : new GoogleAIBackend(), useLimitedUseAppCheckTokens: true });

const n = (s) => Object.assign(s, { nullable: true });
const esquema = Schema.object({
  properties: {
    proveedor: n(Schema.string({ description: "Nombre comercial del proveedor que EMITE el albarán (no el cliente)" })),
    cif: n(Schema.string({ description: "CIF/NIF del proveedor" })),
    numero: n(Schema.string({ description: "Número de albarán" })),
    fecha: n(Schema.string({ description: "Fecha del albarán en formato AAAA-MM-DD" })),
    lineas: Schema.array({
      items: Schema.object({
        properties: {
          descripcion: Schema.string({ description: "Texto del producto tal cual aparece" }),
          nombreGenerico: n(Schema.string({ description: "Nombre limpio y genérico del producto en español" })),
          cantidad: n(Schema.number()),
          unidad: n(Schema.string({ description: "kg, g, l, cl, ml, ud, caja, docena, manojo, bandeja, paquete, botella, lata, saco…" })),
          precio: n(Schema.number({ description: "Precio unitario sin IVA" })),
          descuento: n(Schema.number({ description: "Descuento en % si lo hay" })),
          importe: n(Schema.number({ description: "Importe de la línea sin IVA" })),
          cantidadBase: n(Schema.number({ description: "Cantidad total en kg (sólidos) o litros (líquidos)" })),
          unidadBase: n(Schema.enumString({ enum: ["kg", "l", "ud"] }))
        }
      })
    }),
    base: n(Schema.number({ description: "Base imponible total (sin IVA)" })),
    iva: n(Schema.number({ description: "Cuota total de IVA" })),
    total: n(Schema.number({ description: "Total a pagar (con IVA)" })),
    notas: n(Schema.string())
  }
});

const hoy = () => new Date().toISOString().slice(0, 10);
const prompt = (catalogo) => `Eres el administrativo de un restaurante en España (${R.nombre}, ${R.localidad}). Lee este albarán de proveedor (puede tener varias páginas o fotos, son el mismo documento) y extrae los datos. Hoy es ${hoy()}.

Reglas:
- El proveedor es quien EMITE el albarán. El cliente es el restaurante${R.cif ? ` (NIF ${R.cif})` : ""}: nunca pongas al restaurante como proveedor${R.cif ? " ni su NIF como cif" : ""}.
- Los datos del proveedor pueden estar arriba, abajo (pie de página) o solo en un logotipo. "proveedor": el nombre comercial con el que se le conoce; si solo hay razón social, esa.
- "numero": el número de albarán tal cual, con su serie si la tiene. Palabras como "Duplicado" o "Copia" NO son parte del número.
- Fechas españolas día/mes/año → AAAA-MM-DD. Si el año se lee mal, usa el más probable (los albaranes son de estos días) y avísalo en "notas".
- Números con punto decimal (1.234,56 → 1234.56; 22,7500 → 22.75).
- Una entrada en "lineas" por cada artículo. Copia "descripcion" tal cual. Las filas de debajo de un artículo con LOTE, ORIGEN, FAO, caducidad, etc. son datos de ESE artículo: no son líneas nuevas.
- "cantidad" y "unidad": si hay columnas de CAJAS/BULTOS y de KILOS, usa los KILOS (unidad "kg"). Si no hay columna de unidad: fruta, verdura, pescado, marisco y carne se venden casi siempre por kg (una cantidad con decimales como 4,50 o 0,74 es kg); si parece por piezas o manojos usa "ud" y explícalo en "notas".
- "precio" es el precio por unidad e "importe" el total de la línea, ambos SIN IVA salvo que el albarán solo muestre precios con IVA (indícalo en notas). Si hay descuento (DTO, %Dto), ponlo en "descuento".
- "base": base imponible total; "iva": suma de cuotas de IVA; "total": total a pagar.
- "cantidadBase" y "unidadBase": cantidad total en kg (sólidos) o litros (líquidos), deducida de la unidad o de la descripción (2 × "ACEITE 5L" → 10 l; 3 × "BOLSA 2,5KG" → 7.5 kg). Si se vende por piezas y no se sabe el peso, unidadBase "ud" y cantidadBase = número de piezas.
- "nombreGenerico": nombre corto y claro, sin marca ni formato ("PECHUGA POLLO FIL." → "Pechuga de pollo").${catalogo.length ? ` Si el producto es uno de esta lista de productos ya conocidos, usa EXACTAMENTE ese nombre:\n${catalogo.join(" | ")}` : ""}
- Portes, envases o recargos del pie: añádelos como líneas aparte.
- Si un dato no aparece o no se lee, pon null. No inventes nada.`;

// Si el primero está saturado o se acaba su cupo gratis del día, se prueba el siguiente
const MODELOS = [R.modeloIA, "gemini-3.8-flash", "gemini-3.5-flash-lite", "gemini-flash-lite-latest"].filter((m, i, l) => m && l.indexOf(m) === i);
const MODELO = MODELOS[0];
const conf = { responseMimeType: "application/json", responseSchema: esquema };
const modelo = (nombre, ahorro, c = conf) => getGenerativeModel(ai, { model: nombre, generationConfig: ahorro ? { ...c, thinkingConfig: { thinkingLevel: "low" } } : c });

// Factura de proveedor (para compararla con sus albaranes)
const esquemaFactura = Schema.object({
  properties: {
    proveedor: n(Schema.string({ description: "Nombre comercial del proveedor que EMITE la factura" })),
    numero: n(Schema.string({ description: "Número de factura" })),
    fecha: n(Schema.string({ description: "Fecha de la factura AAAA-MM-DD" })),
    base: n(Schema.number({ description: "Base imponible total, sin IVA" })),
    iva: n(Schema.number({ description: "Cuota total de IVA" })),
    total: n(Schema.number({ description: "Total a pagar con IVA" })),
    albaranes: Schema.array({ items: Schema.object({ properties: { numero: n(Schema.string()), fecha: n(Schema.string({ description: "AAAA-MM-DD" })), importe: n(Schema.number({ description: "Importe sin IVA de ese albarán" })) } }) }),
    notas: n(Schema.string())
  }
});
const promptFactura = () => `Eres el administrativo de un restaurante en España (${R.nombre}). Lee esta factura de proveedor (puede tener varias páginas) y extrae: proveedor (quien la emite, nunca el restaurante), número, fecha (AAAA-MM-DD), base imponible sin IVA, IVA y total. Muchas facturas agrupan varios albaranes: si aparecen, pon en "albaranes" cada uno con su número tal cual, su fecha y su importe sin IVA. Números con punto decimal. Si algo no se lee, null. No inventes nada.`;
const conLimite = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error("timeout")), ms))]);

function textoError(e) {
  const m = String(e?.message || e).toLowerCase();
  if (m === "timeout") return "La IA está tardando demasiado. Vuelve a intentarlo en un momento o apúntalo a mano";
  if (m.includes("app check") || m.includes("appcheck") || m.includes("401")) return "Google no ha aceptado el permiso de App Check (la clave de Fraud Defense)";
  if (m.includes("high demand") || m.includes("overloaded") || m.includes("503") || m.includes("500")) return "Google tiene la IA saturada ahora mismo. Prueba otra vez en unos minutos";
  if (m.includes("per day") || m.includes("perday")) return "Se ha gastado la lectura gratis de hoy. Mañana se renueva; mientras tanto, apúntalo a mano";
  if (m.includes("429") || m.includes("quota") || m.includes("resource_exhausted")) return "Se ha superado el límite de uso de la IA. Espera un minuto y vuelve a probar";
  if (m.includes("404") || m.includes("not found") || m.includes("no longer available")) return `El modelo «${MODELO}» ya no está disponible`;
  if (m.includes("json")) return "La IA devolvió una respuesta que no se pudo entender. Vuelve a intentarlo";
  if (m.includes("fetch") || m.includes("network")) return "Sin conexión con la IA. Comprueba internet y vuelve a intentarlo";
  return "No se pudo leer el albarán. Vuelve a intentarlo o apúntalo a mano";
}

async function leer(partes, c) {
  let r, ultimo;
  for (const nombre of MODELOS) {
    try {
      try { r = await conLimite(modelo(nombre, true, c).generateContent(partes), 90000); }
      catch (e) { const m = String(e?.message || e).toLowerCase(); if (!m.includes("thinking") || m.includes("429")) throw e; r = await conLimite(modelo(nombre, false, c).generateContent(partes), 90000); }
      break;
    } catch (e) { ultimo = e; r = null; console.warn("[IA]", nombre, e?.message); if (!/429|quota|500|503|high demand|overloaded|timeout|404|not found|no longer/i.test(String(e?.message || e))) break; }
  }
  if (!r) throw ultimo;
  return JSON.parse(r.response.text().replace(/^```(json)?|```$/g, "").trim());
}
const partesDe = (fotos) => fotos.map((d) => ({ inlineData: { mimeType: (d.match(/^data:([^;]+);/) || [])[1] || "image/jpeg", data: d.split(",")[1] } }));

const esquemaPrecio = Schema.object({ properties: { precio: Schema.number({ description: "Precio estimado en euros, sin IVA, por la unidad pedida" }), nota: n(Schema.string({ description: "Explicación muy corta de la estimación" })) } });
window.IA = {
  /** Traduce al inglés una lista de textos cortos (platos del menú del día). Devuelve la lista en el mismo orden. */
  async traducir(lista) {
    const txt = `Translate these Spanish restaurant menu items into natural British English for a menu (keep dish names that are usually left in Spanish, like "paella" or "gazpacho"). Return exactly ${lista.length} items in the same order.\n` + lista.map((x, i) => `${i + 1}. ${x}`).join("\n");
    const d = await leer([{ text: txt }], { responseMimeType: "application/json", responseSchema: Schema.object({ properties: { items: Schema.array({ items: Schema.string() }) } }) });
    return d.items && d.items.length === lista.length ? d.items : null;
  },
  /** Estima el precio de un ingrediente que no está en los albaranes. ud: "kg", "l" o "ud" */
  async estimarPrecio(nombre, ud) {
    const por = ud === "l" ? "litro" : ud === "ud" ? "unidad (una pieza tal como se usa en cocina; p. ej. un diente de ajo, un huevo, un limón)" : "kilo";
    const txt = `Eres el jefe de compras de un restaurante en España. Estima el precio medio de compra para hostelería (mayorista o cash, sin IVA, precios actuales) de «${nombre}» por ${por}. Devuelve solo el precio en euros y una nota muy corta (por ejemplo, "una cabeza de ajo ≈ 10 dientes a 0,30 €").`;
    try { return await leer([{ text: txt }], { responseMimeType: "application/json", responseSchema: esquemaPrecio }); }
    catch (e) { console.error("[IA] Error estimando precio", e); throw new Error(textoError(e).replace("leer el albarán", "estimar el precio")); }
  },
  async leerFactura(fotos) {
    try { const d = await leer([{ text: promptFactura() }, ...partesDe(fotos)], { responseMimeType: "application/json", responseSchema: esquemaFactura }); return { ...d, albaranes: d.albaranes || [] }; }
    catch (e) { console.error("[IA] Error leyendo la factura", e); throw new Error(textoError(e).replace("el albarán", "la factura")); }
  },
  /** fotos: dataURLs (imágenes o PDF). catalogo: nombres de productos ya conocidos. */
  async leerAlbaran(fotos, catalogo = []) {
    const partes = [{ text: prompt(catalogo.slice(0, 600)) }, ...fotos.map((d) => ({ inlineData: { mimeType: (d.match(/^data:([^;]+);/) || [])[1] || "image/jpeg", data: d.split(",")[1] } }))];
    let r, ultimo;
    for (const nombre of MODELOS) {
      try {
        try { r = await conLimite(modelo(nombre, true).generateContent(partes), 90000); }
        catch (e) {
          const m = String(e?.message || e).toLowerCase();
          if (!m.includes("thinking") || m.includes("429")) throw e;
          r = await conLimite(modelo(nombre, false).generateContent(partes), 90000); // el modelo no admite el modo ahorro
        }
        break;
      } catch (e) {
        ultimo = e; r = null; console.warn("[IA]", nombre, e?.message);
        if (!/429|quota|500|503|high demand|overloaded|timeout|404|not found|no longer/i.test(String(e?.message || e))) break;
      }
    }
    try {
      if (!r) throw ultimo;
      const d = JSON.parse(r.response.text().replace(/^```(json)?|```$/g, "").trim());
      return { ...d, lineas: d.lineas || [] };
    } catch (e) {
      console.error("[IA] Error leyendo el albarán", e);
      throw new Error(textoError(e));
    }
  }
};
window.dispatchEvent(new Event("ia-lista"));
