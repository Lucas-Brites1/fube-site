# Copia as bandeiras 4x3 dos países ISO 3166-1 do pacote flag-icons para img/bandeiras/, mais a licença (MIT).
# uso: python -I ferramentas/bandeiras.py <pasta do flag-icons>  (ex.: ..\terceiros\flag-icons-7.8.0)
#
# Só entram as 249 bandeiras com iso=true no country.json (xk, eu, un e as regiões ficam de fora), com o nome
# em minúsculas (br.svg). Cada SVG é enxugado sem mudar o desenho: saem comentários, metadados e espaços entre
# as tags, e os números dos caminhos (d e points) ficam com 2 casas. O viewBox é 640×480 e a maior bandeira do
# site tem 32 px, então 0,005 de diferença não aparece. transform não é mexido. Um SVG com script, evento ou
# link para fora para tudo, sem copiar nada.

import json
import os
import re
import sys

SAIDA = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "img", "bandeiras")
PERIGO = re.compile(r"<script|<foreignObject|\son\w+\s*=|(?:xlink:)?href\s*=\s*[\"'](?!#)", re.I)
NUMERO = re.compile(r"-?\d*\.\d{3,}")


def arredonda(m):
    x = round(float(m.group(0)), 2)
    s = f"{x:.2f}".rstrip("0").rstrip(".")
    if s.startswith("0."):
        s = s[1:]
    elif s.startswith("-0."):
        s = "-" + s[2:]
    return "0" if s in ("", "-", "-0") else s


def enxuga(svg):
    svg = re.sub(r"<!--.*?-->", "", svg, flags=re.S)
    svg = re.sub(r"<metadata.*?</metadata>", "", svg, flags=re.S)
    svg = re.sub(r">\s+<", "><", svg).strip()
    # só os números dos caminhos; transform fica como está (escala arredondada mudaria o desenho)
    return re.sub(r'(\s(?:d|points)=")([^"]*)(")', lambda m: m.group(1) + NUMERO.sub(arredonda, m.group(2)) + m.group(3), svg)


def main():
    if len(sys.argv) != 2:
        sys.exit("uso: python -I ferramentas/bandeiras.py <pasta do flag-icons>")
    base = sys.argv[1]
    paises = json.load(open(os.path.join(base, "country.json"), encoding="utf-8"))
    codigos = sorted(p["code"].lower() for p in paises if p.get("iso"))
    os.makedirs(SAIDA, exist_ok=True)
    antes = depois = 0
    saidas = {}
    for c in codigos:
        svg = open(os.path.join(base, "flags", "4x3", c + ".svg"), encoding="utf-8").read()
        if PERIGO.search(svg):
            sys.exit(f"{c}.svg tem script, evento ou link para fora: nada foi copiado")
        novo = enxuga(svg)
        saidas[c] = novo
        antes += len(svg.encode())
        depois += len(novo.encode())
    for c, novo in saidas.items():
        with open(os.path.join(SAIDA, c + ".svg"), "w", encoding="utf-8", newline="\n") as f:
            f.write(novo)
    licenca = open(os.path.join(base, "LICENSE"), encoding="utf-8").read()
    with open(os.path.join(SAIDA, "LICENSE"), "w", encoding="utf-8", newline="\n") as f:
        f.write("Bandeiras do pacote flag-icons 7.8.0 (https://github.com/lipis/flag-icons), copiadas por\n"
                "ferramentas/bandeiras.py: só as 4x3 dos países ISO 3166-1, enxugadas sem mudar o desenho.\n\n" + licenca)
    print(f"{len(saidas)} bandeiras em img/bandeiras/: {antes // 1024} KB no pacote, {depois // 1024} KB no site")


if __name__ == "__main__":
    main()
