"""Costruisce il gioco: un solo file HTML con testi, codice e, se ci sono, caratteri e immagini.

Uso, dalla cartella del gioco (servono Python 3 e Node.js):
    python3 -I strumenti/costruisci.py [--uscita FILE]

Senza --uscita il file prende il nome scritto in contenuti.js (gioco.id) e finisce nella cartella del gioco.

Prima di scrivere controlla il testo (non i caratteri e le immagini codificati) e si ferma se trova:
indirizzi di rete fuori dall'elenco degli ammessi, chiamate di rete, innerHTML, dati personali.

Parole da bloccare (nomi veri, indirizzi di posta): NON si scrivono qui, perché questo file finisce
nel repository. Si passano dal proprio computer con la variabile GIOCO_PERSONALI, separate da virgole:
    GIOCO_PERSONALI="Rossi,mario.rossi" python3 -I strumenti/costruisci.py

Caratteri propri (facoltativi): file .woff2 in sorgenti/font e un elenco in sorgenti/font/caratteri.json,
    [{"famiglia": "GiocoTesto", "peso": 400, "file": "testo-400.woff2"}, ...]
Le famiglie lette dallo stile sono GiocoTesto e GiocoMono. Senza quel file il gioco usa i caratteri
del dispositivo. Chi aggiunge un carattere ne rispetta la licenza e la scrive fra i materiali di terzi.

Immagini (facoltative): sorgenti/img/<nome della scena>.webp (o .jpg, .png) sostituisce il disegno
fatto dal codice per quella scena.
"""
import base64
import hashlib
import html
import json
import os
import re
import subprocess
import sys
from pathlib import Path

RADICE = Path(__file__).resolve().parent.parent
SORG = RADICE / "sorgenti"

JS = ["contenuti.js", "glossario.js", "testi.js", "motore.js", "scene.js", "interfaccia.js"]
TIPI_IMG = {".webp": "image/webp", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png"}

# Indirizzi che possono comparire nel testo senza essere richieste di rete.
# Se un gioco deve mostrare un indirizzo finto (per esempio in un'email di esempio), lo si aggiunge qui.
INDIRIZZI_AMMESSI = {
    "http://www.w3.org/2000/svg",   # spazio dei nomi dei disegni SVG
}
VIETATI = [
    (r"\bfetch\s*\(", "chiamata fetch"), (r"XMLHttpRequest", "XMLHttpRequest"), (r"WebSocket", "WebSocket"),
    (r"sendBeacon", "sendBeacon"), (r"EventSource", "EventSource"), (r"importScripts", "importScripts"),
    (r"serviceWorker", "serviceWorker"), (r"<iframe", "iframe"), (r"<link\b", "link esterno"),
    (r"<a\s", "collegamento cliccabile"), (r"\bhref\s*=", "href"), (r"innerHTML", "innerHTML"),
    (r"\bimport\s*\(", "import dinamico"), (r"</script", "chiusura di script dentro il codice"),
]
PERSONALI = [r"/home/", r"/Users/", r"C:\\\\Users", r"sk-[A-Za-z0-9_-]{8,}", r"[\w.+-]+@[\w-]+\.[a-z]{2,}"] + [
    re.escape(p.strip()) for p in os.environ.get("GIOCO_PERSONALI", "").split(",") if p.strip()]


def leggi(nome):
    return (SORG / nome).read_text(encoding="utf-8")


def errore(msg):
    print("FERMO: " + msg)
    sys.exit(1)


def controlla(testo, dove):
    for m in re.finditer(r"https?://[^\s\"'<>)\\]+", testo):
        if m.group(0) not in INDIRIZZI_AMMESSI:
            errore(f"indirizzo di rete non ammesso in {dove}: {m.group(0)}")
    for schema, nome in VIETATI:
        if nome.startswith("chiusura di script") and dove != "codice":
            continue
        if re.search(schema, testo, flags=re.I if nome in ("iframe", "link esterno") else 0):
            errore(f"{nome} in {dove}")
    for schema in PERSONALI:
        m = re.search(schema, testo, flags=re.I)
        if m:
            errore(f"possibile dato personale in {dove}: «{m.group(0)}»")


def dati_del_gioco():
    """Legge CONTENUTI.gioco da contenuti.js, con Node: così il nome del gioco sta in un posto solo."""
    try:
        r = subprocess.run(["node", "-e", "process.stdout.write(JSON.stringify(require(process.argv[1]).gioco))",
                            str(SORG / "contenuti.js")], capture_output=True, text=True, check=True)
    except FileNotFoundError:
        errore("non trovo Node.js: serve per leggere contenuti.js")
    except subprocess.CalledProcessError as e:
        errore("contenuti.js non si legge: " + e.stderr.strip()[:300])
    g = json.loads(r.stdout)
    for campo in ("id", "marchio", "titolo", "descrizione", "lingua", "coloreTema", "badge"):
        if not g.get(campo):
            errore(f"in contenuti.js manca gioco.{campo}")
    if not re.fullmatch(r"[a-z0-9][a-z0-9-]{1,40}", g["id"]):
        errore("gioco.id: solo lettere minuscole, cifre e trattini")
    if not re.fullmatch(r"#[0-9a-fA-F]{6}", g["coloreTema"]):
        errore("gioco.coloreTema: un colore scritto come #rrggbb")
    return g


def facce_dei_caratteri():
    elenco = SORG / "font" / "caratteri.json"
    if not elenco.is_file():
        return "", "del dispositivo"
    facce = []
    for c in json.loads(elenco.read_text(encoding="utf-8")):
        if not re.fullmatch(r"[A-Za-z][A-Za-z0-9]*", c["famiglia"]) or not re.fullmatch(r"[\w.-]+\.woff2", c["file"]):
            errore("caratteri.json: nome di famiglia o di file non valido")
        dati = (SORG / "font" / c["file"]).read_bytes()
        facce.append("@font-face{font-family:%s;font-weight:%d;font-style:normal;font-display:swap;"
                     "src:url(data:font/woff2;base64,%s) format('woff2')}"
                     % (c["famiglia"], int(c["peso"]), base64.b64encode(dati).decode()))
    return "\n".join(facce), f"{len(facce)} file propri"


def main():
    args = sys.argv[1:]
    uscita = None
    if args[:1] == ["--uscita"] and len(args) == 2:
        uscita = Path(args[1]).resolve()
    elif args:
        print(__doc__)
        sys.exit(1)

    g = dati_del_gioco()
    uscita = uscita or RADICE / (g["id"] + ".html")
    modello = leggi("indice.html")
    stile = leggi("stile.css")
    codice = "\n".join(leggi(n) for n in JS)

    # le righe «module.exports» servono solo alle prove con node
    codice = re.sub(r'^if \(typeof module !== "undefined"\) module\.exports = \w+;\s*$', "", codice, flags=re.M)

    controlla(modello, "modello")
    controlla(stile, "stile")
    controlla(codice, "codice")

    facce, quali_caratteri = facce_dei_caratteri()

    immagini = {}
    cartella = SORG / "img"
    if cartella.is_dir():
        for f in sorted(cartella.iterdir()):
            if f.suffix.lower() in TIPI_IMG and re.fullmatch(r"[A-Za-z][A-Za-z0-9_]*", f.stem):
                immagini[f.stem] = "data:%s;base64,%s" % (TIPI_IMG[f.suffix.lower()], base64.b64encode(f.read_bytes()).decode())
    voci = ",".join('"%s":"%s"' % (k, v) for k, v in immagini.items())
    codice_img = "var IMMAGINI = {%s};\n" % voci

    testo = {"@@LINGUA@@": g["lingua"], "@@COLORE@@": g["coloreTema"], "@@DESCRIZIONE@@": g["descrizione"],
             "@@TITOLO@@": g["titolo"], "@@BADGE@@": g["badge"]}
    pezzi = {"/*@@CARATTERI@@*/": facce, "/*@@STILE@@*/": stile}
    for segnaposto in list(testo) + list(pezzi) + ["/*@@CODICE@@*/"]:
        if modello.count(segnaposto) != 1:
            errore(f"segnaposto {segnaposto} assente o ripetuto nel modello")
    pagina = modello
    for k, v in testo.items():
        pagina = pagina.replace(k, html.escape(v, quote=True))
    for k, v in pezzi.items():
        pagina = pagina.replace(k, v)
    ordine = codice.split("var App = (function", 1)
    if len(ordine) != 2:
        errore("non trovo l'inizio dell'interfaccia nel codice")
    pagina = pagina.replace("/*@@CODICE@@*/", ordine[0] + codice_img + "var App = (function" + ordine[1])

    uscita.write_text(pagina, encoding="utf-8")
    dati = uscita.read_bytes()
    print(f"{uscita.name}: {len(dati) // 1024} KB, impronta {hashlib.sha256(dati).hexdigest()[:16]}, "
          f"caratteri: {quali_caratteri}, "
          f"immagini: {', '.join(immagini) if immagini else 'nessuna (scene disegnate dal codice)'}")


if __name__ == "__main__":
    main()
