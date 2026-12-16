"""Porta un'illustrazione nel formato delle scene: 5:4, al massimo 1200 × 960, WebP.

Uso, dalla cartella del gioco (serve la libreria Pillow):
    python3 -I strumenti/prepara_immagini.py ORIGINE NOME_DELLA_SCENA [CENTRO]

ORIGINE è l'immagine di partenza (png, jpg, webp). NOME_DELLA_SCENA è una delle scene di scene.js:
il file esce in sorgenti/img/<nome>.webp e da quel momento il gioco usa l'immagine al posto del
disegno fatto dal codice. CENTRO, facoltativo, dice dove sta il centro del ritaglio in orizzontale:
0 = bordo sinistro, 0.5 = centro (predefinito), 1 = bordo destro.

L'immagine non viene ingrandita: se è più piccola di 1200 × 960 resta della sua misura.
Sugli schermi larghi la scena è quadrata e mostra solo la parte centrale: le cose che contano
devono stare al centro.
"""
import re
import sys
from pathlib import Path

from PIL import Image

RADICE = Path(__file__).resolve().parent.parent
USCITA = RADICE / "sorgenti" / "img"
LARGO, ALTO, QUALITA = 1200, 960, 86


def main():
    if len(sys.argv) not in (3, 4) or not re.fullmatch(r"[A-Za-z][A-Za-z0-9_]*", sys.argv[2]):
        print(__doc__)
        sys.exit(1)
    origine, nome = Path(sys.argv[1]), sys.argv[2]
    centro = float(sys.argv[3]) if len(sys.argv) == 4 else 0.5
    if not 0 <= centro <= 1:
        sys.exit("CENTRO va da 0 a 1")
    im = Image.open(origine).convert("RGB")
    w, h = im.size
    if w / h > LARGO / ALTO:            # troppo larga: si tagliano i lati
        nw = round(h * LARGO / ALTO)
        x = round((w - nw) * centro)
        im = im.crop((x, 0, x + nw, h))
    else:                                # troppo alta: si taglia sopra e sotto, in parti uguali
        nh = round(w * ALTO / LARGO)
        y = (h - nh) // 2
        im = im.crop((0, y, w, y + nh))
    if im.size[0] > LARGO:
        im = im.resize((LARGO, ALTO), Image.LANCZOS)
    USCITA.mkdir(parents=True, exist_ok=True)
    dest = USCITA / f"{nome}.webp"
    im.save(dest, "WEBP", quality=QUALITA, method=6)   # senza metadati: Pillow non li copia
    print(f"{dest.relative_to(RADICE)}: {im.size[0]} × {im.size[1]}, {dest.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
