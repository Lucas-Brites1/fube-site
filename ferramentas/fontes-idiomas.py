"""
Fontes de reserva dos idiomas do site (cirílico e chinês): Chakra Petch e Barlow só têm latim.

Recorta as fontes que o jogo já usa (fube/Assets/Fube/Resources/Fonts, licença OFL) em woff2 pequenos para o site:
  NotoSans-Medium/Bold.ttf    -> fonts/NotoSans-Medium.woff2, NotoSans-Bold.woff2      (só cirílico e grego)
  NotoSansSC-Medium/Bold.ttf  -> fonts/NotoSansSC-Medium.woff2, NotoSansSC-Bold.woff2  (só os caracteres do site)

O chinês leva só os caracteres de js/lang/zh-Hans.js (e do nome "简体中文" do seletor), mais a pontuação CJK e as
formas de largura cheia. Rode de novo depois de mudar as traduções em chinês: um caractere novo que ficar fora do
recorte aparece na fonte chinesa do sistema.

Uso (na pasta do site):  python -I ferramentas/fontes-idiomas.py [pasta das fontes do jogo]
Precisa do fonttools e do brotli (pip install fonttools brotli).
"""
import os
import re
import sys

from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont

SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JOGO = os.path.join(SITE, "..", "fube", "Assets", "Fube", "Resources", "Fonts")


def faixa(*pares):
    out = set()
    for a, b in pares:
        out.update(chr(c) for c in range(a, b + 1))
    return out


def recortar(origem, destino, texto, nome, avisar=True):
    fonte = TTFont(origem)
    cmap = fonte.getBestCmap()
    fora = sorted(c for c in texto if ord(c) not in cmap and not c.isspace())
    op = Options()
    op.flavor = "woff2"
    op.hinting = False
    op.layout_features = ["*"]
    op.name_IDs = ["*"]
    op.notdef_outline = True
    op.glyph_names = False
    sub = Subsetter(op)
    sub.populate(unicodes=sorted(ord(c) for c in texto if ord(c) in cmap))
    sub.subset(fonte)
    fonte.flavor = "woff2"
    fonte.save(destino)
    print(f"{nome}: {len(texto)} caracteres, {os.path.getsize(destino) / 1024:.0f} KB")
    if fora and avisar:
        print(f"  sem glifo na fonte do jogo (vão na fonte do sistema): {''.join(fora)}")


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    pasta = sys.argv[1] if len(sys.argv) > 1 else JOGO
    destino = os.path.join(SITE, "fonts")

    # cirílico (com o estendido) e grego: o resto do texto vem da Chakra Petch e da Barlow
    cirilico = faixa((0x0370, 0x03FF), (0x0400, 0x052F), (0x1C80, 0x1C88), (0x1F00, 0x1FFF), (0x2DE0, 0x2DFF), (0xA640, 0xA69F))
    for peso in ("Medium", "Bold"):
        recortar(os.path.join(pasta, f"NotoSans-{peso}.ttf"), os.path.join(destino, f"NotoSans-{peso}.woff2"), cirilico, f"NotoSans-{peso}", avisar=False)

    # chinês: o que o site escreve, mais a pontuação CJK e a largura cheia
    with open(os.path.join(SITE, "js", "lang", "zh-Hans.js"), encoding="utf-8") as f:
        zh = f.read()
    cjk = re.compile(r"[\u2E80-\u2FDF\u3000-\u312F\u31C0-\u31EF\u3200-\u32FF\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF\uFE30-\uFE4F\uFF00-\uFFEF]")
    texto = set(cjk.findall(zh + "简体中文")) | faixa((0x3000, 0x303F), (0xFF01, 0xFF5E))
    for peso in ("Medium", "Bold"):
        recortar(os.path.join(pasta, f"NotoSansSC-{peso}.ttf"), os.path.join(destino, f"NotoSansSC-{peso}.woff2"), texto, f"NotoSansSC-{peso}")


if __name__ == "__main__":
    main()
