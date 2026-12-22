"""Gera src/cena/letras.js: o contorno de ACI/MAR em dois formatos.

As duas linhas têm a mesma largura. Isso é obtido pelo eixo de largura da própria
fonte (não por esticar o desenho), então a espessura das hastes continua correta.

Uso: python3 ferramentas/letras.py   (requer fonttools e brotli)
"""
import json
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

RAIZ = Path(__file__).resolve().parent.parent / "src"
FONTE = RAIZ / "fontes" / "anybody.woff2"
ENTRELETRA, ENTRELINHA = 0.045, 0.075  # em alturas de maiúscula


def linha(texto, largura):
    """Devolve (avanços, glifos, escala) da linha na largura pedida do eixo wdth."""
    f = instantiateVariableFont(TTFont(FONTE), {"wght": 900, "wdth": largura})
    glifos, mapa = f.getGlyphSet(), f.getBestCmap()
    altura = f["OS/2"].sCapHeight or 700
    x, pecas = 0, []
    from fontTools.pens.boundsPen import BoundsPen
    for i, c in enumerate(texto):
        g = glifos[mapa[ord(c)]]
        b = BoundsPen(glifos); g.draw(b)
        x0, _, x1, _ = b.bounds
        if i: x += ENTRELETRA * altura
        pecas.append((g, x - x0)); x += x1 - x0
    return x / altura, pecas, altura, glifos


def ajustar(texto, alvo, a=50, b=150):
    """Busca a largura do eixo em que a linha mede o alvo."""
    for _ in range(14):
        m = (a + b) / 2
        if linha(texto, m)[0] < alvo: a = m
        else: b = m
    return (a + b) / 2


def bloco(largura_aci):
    # MAR é mais largo que ACI: no formato estreito é ele que define o limite
    alvo = max(linha("ACI", largura_aci)[0], linha("MAR", 50)[0])
    d = ""
    for n, (texto, w) in enumerate((("ACI", ajustar("ACI", alvo)), ("MAR", ajustar("MAR", alvo)))):
        _, pecas, alt, glifos = linha(texto, w)
        assert abs(linha(texto, w)[0] - alvo) < 0.01, f"{texto} não cabe na largura"
        base = 1 + n * (1 + ENTRELINHA)
        for g, dx in pecas:
            caneta = SVGPathPen(glifos, ntos=lambda v: f"{v:.4f}".rstrip("0").rstrip("."))
            g.draw(TransformPen(caneta, (1 / alt, 0, 0, -1 / alt, dx / alt, base)))
            d += caneta.getCommands()
    return {"largura": round(alvo, 4), "altura": 2 + ENTRELINHA, "d": d}


saida = {"paisagem": bloco(150), "retrato": bloco(68)}
(RAIZ / "cena" / "letras.js").write_text(
    "// Gerado por ferramentas/letras.py. Unidade: altura da maiúscula = 1.\n"
    f"export const letras = {json.dumps(saida, indent=2)};\n", encoding="utf-8")
for k, v in saida.items(): print(k, v["largura"], v["altura"], len(v["d"]))
