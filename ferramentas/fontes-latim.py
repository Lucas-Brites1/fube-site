"""
Fontes latinas do site em woff2: Chakra Petch (títulos) e Barlow (texto) só com o latim que o site usa.

  fonts/ChakraPetch-Medium.ttf   -> fonts/ChakraPetch-Medium.woff2   (e SemiBold, Bold)
  fonts/Barlow-Medium.ttf        -> fonts/Barlow-Medium.woff2        (e SemiBold)

Os .ttf ficam na pasta como fonte deste recorte; o site só baixa os .woff2. O recorte leva o latim básico, o
Latin-1, o Latin Extended-A, a pontuação geral, setas, sinais de conta, ★ e os outros símbolos que aparecem em
js/ e no index.html. O cirílico e o chinês continuam nas fontes Noto (ferramentas/fontes-idiomas.py).
Um caractere fora do recorte aparece na fonte seguinte da lista (Noto Sans ou a do sistema): rode de novo se o site
passar a usar um símbolo novo. Os recortes saem sem hinting, que o Windows e os navegadores dispensam nesses tamanhos.

Uso (na pasta do site):  python -I ferramentas/fontes-latim.py
Precisa do fonttools e do brotli (pip install fonttools brotli).
"""
import glob
import os

from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont

SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONTES = ["ChakraPetch-Medium", "ChakraPetch-SemiBold", "ChakraPetch-Bold", "Barlow-Medium", "Barlow-SemiBold"]

# O recorte "latin" de sempre: latim básico e Latin-1 (português e espanhol), Œ œ ı, a pontuação geral, €, ™,
# as setas ← → ↑ ↓, o menos (−), ≈ e ★. O resto vem do texto do site (sem os acentos soltos, que só aparecem no código).
FAIXAS = [(0x20, 0xFF), (0x131, 0x131), (0x152, 0x153), (0x2000, 0x206F), (0x20AC, 0x20AC), (0x2122, 0x2122),
          (0x2190, 0x2193), (0x2212, 0x2212), (0x2248, 0x2248), (0x2605, 0x2605)]


def texto_do_site():
    out = set()
    arquivos = [os.path.join(SITE, "index.html")] + glob.glob(os.path.join(SITE, "js", "**", "*.js"), recursive=True)
    for arq in arquivos:
        if os.sep + "lang" + os.sep in arq and not arq.endswith(("en.js", "es.js")):
            continue  # russo e chinês ficam com a Noto
        with open(arq, encoding="utf-8") as f:
            out.update(c for c in f.read() if ord(c) < 0x2E80 and not 0x300 <= ord(c) <= 0x36F)
    return out


def main():
    unis = set()
    for a, b in FAIXAS:
        unis.update(range(a, b + 1))
    unis.update(ord(c) for c in texto_do_site())
    for nome in FONTES:
        origem = os.path.join(SITE, "fonts", nome + ".ttf")
        destino = os.path.join(SITE, "fonts", nome + ".woff2")
        fonte = TTFont(origem)
        op = Options()
        op.flavor = "woff2"
        op.layout_features = ["kern", "liga", "calt", "ccmp", "locl", "mark", "mkmk", "tnum", "lnum", "pnum", "case"]
        op.hinting = False
        op.desubroutinize = True
        op.notdef_outline = True
        sub = Subsetter(op)
        sub.populate(unicodes=sorted(unis & set(fonte.getBestCmap())))
        sub.subset(fonte)
        fonte.save(destino)
        print(f"{nome}.woff2: {os.path.getsize(destino) / 1024:.1f} kB (o .ttf tem {os.path.getsize(origem) / 1024:.1f} kB)")


if __name__ == "__main__":
    main()
