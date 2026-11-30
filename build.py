"""Construye una carpeta por cliente en dist/: código común (app/) + datos e imágenes del cliente (sitios/<cliente>/)."""
import json, os, re, shutil, time

VERSION = time.strftime("%Y%m%d%H%M")
shutil.rmtree("dist", ignore_errors=True)
for sitio in sorted(os.listdir("sitios")):
    origen, destino = os.path.join("sitios", sitio), os.path.join("dist", sitio)
    shutil.copytree("app", destino)
    shutil.copytree(origen, destino, dirs_exist_ok=True, ignore=shutil.ignore_patterns("sitio.json", "*.rules"))
    datos = json.load(open(os.path.join(origen, "sitio.json"), encoding="utf-8"))
    datos.update({"SITIO": sitio, "VERSION": VERSION})
    fb = datos.pop("FIREBASE", "")
    sdk = "https://www.gstatic.com/firebasejs/10.14.1/"
    scripts = "".join(f'<script src="{sdk}{m}-compat.js"></script>\n' for m in ["firebase-app", "firebase-auth", "firebase-firestore"]) if fb else ""
    nube = (f'<script src="js/nube.js?v={VERSION}"></script>\n<script type="module" src="js/ia.js?v={VERSION}"></script>') if fb else ""
    for f in ["index.html", "panel.html", "sw.js"]:
        ruta = os.path.join(destino, f)
        t = open(ruta, encoding="utf-8").read()
        t = re.sub(r"\?v=\d+", "?v=" + VERSION, t)
        t = t.replace("<!--FIREBASE-->", scripts).replace("<!--NUBE-->", nube)
        for k, v in datos.items():
            t = t.replace("{{" + k + "}}", v)
        assert "{{" not in t, f"Falta un dato en {ruta}"
        open(ruta, "w", encoding="utf-8").write(t)
    print("Construido:", destino)
