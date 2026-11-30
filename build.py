"""Construye una carpeta por cliente en dist/: código común (app/) + datos e imágenes del cliente (sitios/<cliente>/)."""
import json, os, re, shutil, time

VERSION = time.strftime("%Y%m%d%H%M")
shutil.rmtree("dist", ignore_errors=True)
for sitio in sorted(os.listdir("sitios")):
    origen, destino = os.path.join("sitios", sitio), os.path.join("dist", sitio)
    shutil.copytree("app", destino)
    shutil.copytree(origen, destino, dirs_exist_ok=True, ignore=shutil.ignore_patterns("sitio.json"))
    datos = json.load(open(os.path.join(origen, "sitio.json"), encoding="utf-8"))
    datos.update({"SITIO": sitio, "VERSION": VERSION})
    for f in ["index.html", "panel.html", "sw.js"]:
        ruta = os.path.join(destino, f)
        t = open(ruta, encoding="utf-8").read()
        t = re.sub(r"\?v=\d+", "?v=" + VERSION, t)
        for k, v in datos.items():
            t = t.replace("{{" + k + "}}", v)
        assert "{{" not in t, f"Falta un dato en {ruta}"
        open(ruta, "w", encoding="utf-8").write(t)
    print("Construido:", destino)
