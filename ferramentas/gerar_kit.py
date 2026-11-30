import sys, time, subprocess, urllib.request, os, json, base64, io, zipfile, html, shutil
sys.stdout.reconfigure(encoding="utf-8")
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw

# gera kit-pixel-art/ (modelos .aseprite, paleta, fotos e COMECE-AQUI.html) e kit-pixel-art.zip a partir do jogo rodando
# uso, na pasta do projeto: python ferramentas/gerar_kit.py . ferramentas   (precisa de playwright, pillow e do aseprite.exe)
import tempfile
raiz, S = sys.argv[1], sys.argv[2]
ASE = os.environ.get("ASEPRITE", r"C:\dev\aseprite\build\bin\aseprite.exe")
KIT = os.path.join(raiz, "kit-pixel-art")
DV, DN, DI = (os.path.join(KIT, d) for d in ("vagas", "npc", "_imagens"))
for d in (DV, DI): shutil.rmtree(d, ignore_errors=True)  # pastas 100% geradas: refaz do zero (vaga que saiu do jogo não fica para trás)
for d in (DV, DN, DI): os.makedirs(d, exist_ok=True)

porta = 8799
srv = subprocess.Popen([sys.executable, "-m", "http.server", str(porta), "--bind", "127.0.0.1", "--directory", raiz], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
for _ in range(60):
    try: urllib.request.urlopen(f"http://127.0.0.1:{porta}/README.md", timeout=1); break
    except Exception: time.sleep(.5)
erros = []
LISTA = """() => { const E = __esquina;
  return { P: E.P, vagas: [...E.VAGAS.values()].map(v => ({ nome: v.nome, desc: v.desc, w: v.w, h: v.h, larg: v.larg, alt: v.alt, ref: v.original.toDataURL('image/png') })) }; }"""
FACE = """(nome) => { const E = __esquina, V = E.camera.position.constructor, alvo = E.VAGAS.get(nome).texturas[0]; let res = null;
  E.cena.traverse((o) => { if (res || !o.isMesh) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material], idx = mats.findIndex((m) => m && m.map === alvo); if (idx < 0) return;
    const g = o.geometry, pos = g.attributes.position, ind = g.index, id = (i) => ind ? ind.getX(i) : i;
    const gr = Array.isArray(o.material) ? g.groups.find((k) => k.materialIndex === idx) : { start: 0, count: ind ? ind.count : pos.count }; if (!gr) return;
    o.updateMatrixWorld(true); const c = new V(), a = new V(), b = new V(), d = new V(); let k = 0;
    for (let i = gr.start; i < gr.start + gr.count; i++) { a.fromBufferAttribute(pos, id(i)).applyMatrix4(o.matrixWorld); c.add(a); k++; }
    c.multiplyScalar(1 / k);
    a.fromBufferAttribute(pos, id(gr.start)).applyMatrix4(o.matrixWorld); b.fromBufferAttribute(pos, id(gr.start + 1)).applyMatrix4(o.matrixWorld); d.fromBufferAttribute(pos, id(gr.start + 2)).applyMatrix4(o.matrixWorld);
    const n = b.clone().sub(a).cross(d.clone().sub(a)).normalize(); res = { c: [c.x, c.y, c.z], n: [n.x, n.y, n.z] }; });
  return res; }"""
CAM = """([c, n, dist, alt]) => { const k = __esquina.camera; window.__camLivre = true; k.fov = 70; k.updateProjectionMatrix();
  k.position.set(c[0] + n[0] * dist, alt, c[2] + n[2] * dist); k.lookAt(c[0], c[1], c[2]); }"""

def distancia(nome):
    if nome in ("calcadao-cartaz", "calcadao-mapa"): return 1.5
    if nome.startswith("beco-") and nome.endswith("-fundo"): return 4.4
    if nome.startswith("beco-grafite-"): return 2.2
    if nome.startswith("banca"): return 3.2
    return 4.6

try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
        pg = b.new_page(viewport={"width": 480, "height": 360})
        pg.on("pageerror", lambda e: erros.append(f"pageerror: {e}"))
        pg.on("console", lambda m: erros.append(f"console.{m.type}: {m.text}") if m.type in ("error", "warning") else None)
        pg.goto(f"http://127.0.0.1:{porta}/index.html")
        t0 = time.time()
        while pg.text_content("#jogar") != "Jogar":
            if time.time() - t0 > 300: break
            pg.wait_for_timeout(1000)
        pg.evaluate("() => document.getElementById('jogar').click()"); pg.wait_for_timeout(500)
        pg.add_style_tag(content="#topo, #dlg, #dica, #mapa-box, #prompt { visibility: hidden !important; }")
        pg.evaluate("() => { __esquina.jogador.g.visible = false; }")
        dados = pg.evaluate(LISTA)
        for v in dados["vagas"]:
            ref = os.path.join(DI, f"{v['nome']}-referencia.png")
            open(ref, "wb").write(base64.b64decode(v["ref"].split(",", 1)[1]))
            v["refArq"] = ref
            f = pg.evaluate(FACE, v["nome"])
            if f:
                c, n = f["c"], f["n"]
                pg.evaluate(CAM, [c, n, distancia(v["nome"]), max(1.2, c[1] - .4)]); pg.wait_for_timeout(500)
                png = pg.screenshot(type="jpeg", quality=82)
                open(os.path.join(DI, f"{v['nome']}-no-jogo.jpg"), "wb").write(png)
            print("vaga", v["nome"], v["w"], "x", v["h"], "| face" if f else "| sem face", flush=True)
        b.close()
finally:
    srv.terminate()

P = dados["P"]; vagas = dados["vagas"]
# paleta do jogo em formato GIMP (o Aseprite carrega .gpl)
cores = []
for k, val in P.items():
    if isinstance(val, str): cores.append((k, val))
    else: cores += [(f"{k} {t}", c) for t, c in val.items()]
with open(os.path.join(KIT, "paleta-esquina.gpl"), "w", encoding="utf-8", newline="\n") as g:
    g.write("GIMP Palette\nName: Esquina\nColumns: 9\n#\n")
    for nome, hexa in cores:
        r, gg, bb = (int(hexa[i:i + 2], 16) for i in (1, 3, 5)); g.write(f"{r:3d} {gg:3d} {bb:3d}\t{nome}\n")

# guia do NPC: chão, linha de 1,70 m (85 px acima do chão a 50 px/m), centro e uma silhueta neutra de escala
guia = Image.new("RGBA", (48, 96), (0, 0, 0, 0)); d = ImageDraw.Draw(guia)
sil = (120, 200, 230, 255)
d.ellipse((17, 12, 30, 25), outline=sil); d.rectangle((16, 27, 31, 58), outline=sil); d.rectangle((17, 59, 22, 94), outline=sil); d.rectangle((25, 59, 30, 94), outline=sil)
for x in range(0, 48, 2): d.point((x, 11), fill=(255, 210, 63, 255))
for y in range(0, 96, 3): d.point((24, y), fill=(255, 61, 139, 255))
d.line((0, 95, 47, 95), fill=(255, 61, 139, 255))
guia_arq = os.path.join(DI, "guia-npc.png"); guia.save(guia_arq)
# esquema da folha exportada: 2 linhas (parado, fala), quadros de 48 x 96
esq = Image.new("RGB", (4 * 48 + 1, 2 * 96 + 1), (246, 241, 231)); d = ImageDraw.Draw(esq)
for l, (rot, n, cor) in enumerate((("parado", 4, (46, 230, 214)), ("fala", 2, (255, 79, 163)))):
    for k in range(4):
        x0, y0 = k * 48, l * 96
        if k < n:
            d.rectangle((x0, y0, x0 + 48, y0 + 96), fill=cor, outline=(26, 20, 38)); d.text((x0 + 5, y0 + 6), f"{rot}", fill=(26, 20, 38)); d.text((x0 + 5, y0 + 20), f"{k + 1}", fill=(26, 20, 38))
        else:
            d.rectangle((x0, y0, x0 + 48, y0 + 96), outline=(184, 167, 154)); d.text((x0 + 5, y0 + 6), "vazio", fill=(184, 167, 154))
esq = esq.resize((esq.width * 2, esq.height * 2), Image.NEAREST); esq.save(os.path.join(DI, "esquema-folha-npc.png"))

# modelos .aseprite (camada de referência não sai na exportação)
lista = os.path.join(tempfile.gettempdir(), "kit_lista.txt")
with open(lista, "w", encoding="utf-8", newline="\n") as g:
    for v in vagas: g.write(f"{v['nome']}|{v['w']}|{v['h']}|{v['refArq']}|{os.path.join(DV, v['nome'] + '.aseprite')}\n")
r = subprocess.run([ASE, "-b", "--script-param", f"lista={lista}", "--script-param", f"paleta={os.path.join(KIT, 'paleta-esquina.gpl')}",
                    "--script-param", f"guia={guia_arq}", "--script-param", f"npc={os.path.join(DN, 'npc.aseprite')}", "--script", os.path.join(S, "kit_modelos.lua")],
                   capture_output=True, text=True, timeout=300)
print("aseprite:", r.returncode, (r.stdout or "").count("ok "), "arquivos", (r.stderr or "")[:400])
# confere o formato da folha que a exportação do Aseprite gera (por linhas + separar etiquetas)
teste = os.path.join(tempfile.gettempdir(), "kit_teste_folha.png")
r2 = subprocess.run([ASE, "-b", os.path.join(DN, "npc.aseprite"), "--sheet", teste, "--sheet-type", "rows", "--split-tags"], capture_output=True, text=True, timeout=120)
if os.path.exists(teste): print("folha exportada do modelo:", Image.open(teste).size, "(esperado 192 x 192)")

def mpx(v):
    return f"{v['w'] / v['larg']:.0f}" if v["larg"] else "?"
cards = []
for v in vagas:
    n = html.escape(v["nome"])
    fis = f"{v['larg']:.2f} x {v['alt']:.2f} m".replace(".", ",") if v["larg"] else ""
    foto = f'<img class="foto" src="_imagens/{n}-no-jogo.jpg" alt="Onde aparece no jogo: {html.escape(v["desc"])}">' if os.path.exists(os.path.join(DI, f"{v['nome']}-no-jogo.jpg")) else ""
    esc = max(1, min(4, 256 // max(v["w"], 1)))
    cards.append(f"""<article class="vaga">
  <h3><code>{n}</code></h3>
  <p>{html.escape(v['desc'])}</p>
  <p class="medidas">{v['w']} x {v['h']} px &middot; {fis} &middot; {mpx(v)} px por metro</p>
  <div class="imgs"><img class="ref" src="_imagens/{n}-referencia.png" width="{v['w'] * esc}" height="{v['h'] * esc}" alt="Arte atual da vaga {n}">{foto}</div>
  <p class="arq">Modelo: <code>vagas/{n}.aseprite</code> &middot; exporte como <code>{n}.png</code></p>
</article>""")

pagina = f"""<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Kit de pixel art da Esquina</title>
<style>
  :root {{ --tinta: #1A1426; --papel: #F6F1E7; --choque: #FF3D8B; --sinal: #FFD23F; --ciano: #2EE6D6; --cinza: #6A6378; }}
  * {{ box-sizing: border-box; }}
  body {{ margin: 0; background: var(--papel); color: var(--tinta); font: 16px/1.55 system-ui, "Segoe UI", sans-serif; }}
  main {{ max-width: 980px; margin: 0 auto; padding: 32px 16px 64px; }}
  h1 {{ font-size: 2rem; margin: 0 0 8px; }}
  h2 {{ margin: 40px 0 12px; padding-top: 12px; border-top: 3px solid var(--tinta); }}
  h3 {{ margin: 0 0 4px; font-size: 1rem; }}
  code {{ background: #fff; border: 1px solid #d9d2e3; padding: 1px 5px; border-radius: 4px; font-size: .92em; overflow-wrap: anywhere; }}
  .lead {{ font-size: 1.1rem; max-width: 70ch; }}
  ol, ul {{ padding-left: 1.3em; max-width: 75ch; }}
  li {{ margin: 6px 0; }}
  .aviso {{ background: #fff; border-left: 6px solid var(--choque); padding: 10px 14px; max-width: 75ch; }}
  .grade {{ display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 440px), 1fr)); gap: 16px; }}
  .vaga {{ background: #fff; border: 2px solid var(--tinta); border-radius: 8px; padding: 14px; }}
  .vaga p {{ margin: 4px 0; }}
  .medidas, .arq {{ color: var(--cinza); font-size: .9rem; }}
  .imgs {{ display: flex; flex-wrap: wrap; gap: 10px; align-items: flex-start; margin: 10px 0; }}
  .ref {{ image-rendering: pixelated; max-width: 100%; height: auto; border: 1px solid #d9d2e3; }}
  .foto {{ width: 100%; max-width: 400px; height: auto; border-radius: 4px; }}
  .npc {{ display: flex; flex-wrap: wrap; gap: 16px; align-items: flex-start; }}
  .npc img {{ image-rendering: pixelated; border: 1px solid #d9d2e3; background: #fff; max-width: 100%; height: auto; }}
</style>
</head>
<body>
<main>
<h1>Kit de pixel art da Esquina</h1>
<p class="lead">A Esquina é o portfólio do Herllon em forma de jogo: uma rua 3D em que paredes, grafites, cartazes, letreiros e revistas são texturas em pixel art. Com este kit você redesenha essas texturas no Aseprite e cria um personagem seu, que fica no beco do grafite com um link para o seu portfólio.</p>

<h2>Em 4 passos</h2>
<ol>
  <li>Abra o modelo da vaga em <code>vagas/</code> (por exemplo <code>vagas/beco-grafite-letreiro.aseprite</code>). A tela já vem no tamanho certo e com a paleta do jogo.</li>
  <li>Desenhe na camada <b>sua arte</b>. A camada de referência mostra a arte atual do jogo e não sai no PNG. Se quiser partir dela, selecione tudo nela, copie e cole na sua camada.</li>
  <li>Exporte em PNG com o nome exato da vaga: <code>Arquivo &gt; Exportar como</code> (<i>File &gt; Export As</i>), escala 100%.</li>
  <li>Mande o PNG e o <code>.aseprite</code> para o Herllon num zip.</li>
</ol>
<p class="aviso">Pelo WhatsApp, mande como <b>Documento</b>. Como foto, o WhatsApp comprime a imagem e borra os pixels. Google Drive também serve.</p>

<h2>Como desenhar</h2>
<ul>
  <li><b>Tamanho:</b> mantenha o tamanho da tela. Se quiser mais detalhe, use o dobro exato (192 x 96 vira 384 x 192); a peça no jogo continua do mesmo tamanho físico.</li>
  <li><b>Pixel cheio ou vazio:</b> nada de semitransparência nem antisserrilhado. Nas vagas, pinte a tela inteira: são paredes e placas.</li>
  <li><b>Paleta:</b> <code>paleta-esquina.gpl</code> tem as cores do jogo e já vem carregada nos modelos. É ponto de partida, não regra.</li>
  <li><b>Estilo do jogo:</b> rua brasileira com neon de Tóquio. Contorno em tinta escura (#1A1426) em vez de preto puro, sombra pintada em 2 ou 3 tons, detalhe desenhado e sem ruído aleatório.</li>
  <li><b>Densidade:</b> cada vaga diz quantos pixels cabem em 1 metro no jogo. As paredes do fundo dos becos têm cerca de 25 px por metro; grafite e cartazes, cerca de 45.</li>
</ul>

<h2>Seu personagem (NPC)</h2>
<div class="npc">
  <img src="_imagens/guia-npc.png" width="144" height="288" alt="Guia do quadro do NPC: chão, linha de 1,70 m e centro">
  <img src="_imagens/esquema-folha-npc.png" width="386" height="386" alt="Esquema da folha exportada: linha de cima parado, linha de baixo fala">
</div>
<ul>
  <li>Abra <code>npc/npc.aseprite</code>: quadros de 48 x 96 px, com 50 px = 1 metro. Uma pessoa de 1,70 m tem uns 85 px; a guia marca o chão, a linha de 1,70 m e o centro.</li>
  <li>Desenhe de frente: o sprite sempre vira para a câmera, como as árvores do jogo. Pés na última linha de pixels e fundo transparente.</li>
  <li>Etiqueta <b>parado</b>: 2 a 4 quadros (respiração, piscada), a 4 quadros por segundo. Etiqueta <b>fala</b>: 2 quadros de boca, a 8 por segundo. Pode mudar a quantidade de quadros dentro de cada etiqueta.</li>
  <li>Exporte em <code>Arquivo &gt; Exportar folha de sprites</code> (<i>File &gt; Export Sprite Sheet</i>): tipo de folha <b>Por linhas</b> (<i>By Rows</i>), marque <b>Separar etiquetas</b> (<i>Split Tags</i>), camadas visíveis, sem borda e sem recorte, e salve como <code>npc.png</code>. Sai uma linha por etiqueta, como no esquema acima.</li>
  <li>Mande junto: o nome que deve aparecer, 2 ou 3 falas curtas e o link do seu portfólio.</li>
</ul>

<h2>Testar antes de mandar</h2>
<p>Abra o jogo no navegador (o Herllon te passa o link) e arraste o PNG para cima da página. A arte aparece no lugar na hora, só no seu navegador; recarregar a página desfaz. O nome do arquivo diz onde ela entra. Para o NPC, arraste o <code>npc.png</code> e vá até o beco do grafite, na rua do lado leste.</p>

<h2>Vagas</h2>
<div class="grade">
{chr(10).join(cards)}
</div>

<h2>Para o Herllon: pôr a arte no jogo</h2>
<ol>
  <li>Copie os PNGs para a pasta <code>arte/</code> do projeto, com o nome da vaga.</li>
  <li>Liste os nomes em <code>arte/arte.json</code>, em <code>"vagas"</code>: por exemplo <code>"vagas": ["beco-grafite-letreiro", "banca-revistas"]</code>.</li>
  <li>NPC: <code>"npc": {{ "arquivo": "npc.png", "nome": "Nome, artista do beco", "falas": ["Primeira fala.", "Segunda fala."], "link": "https://portfolio-dele", "rotuloLink": "Ver portfólio" }}</code>. Opcionais: <code>"pos": [x, z]</code> para mudar o lugar; <code>"quadro": [48, 96]</code> e <code>"pxPorMetro": 50</code> se ele mudar o tamanho do quadro.</li>
  <li>Para refazer este kit depois de criar vagas novas, rode o gerador de novo (o roteiro está descrito no README do projeto).</li>
</ol>
</main>
</body>
</html>
"""
open(os.path.join(KIT, "COMECE-AQUI.html"), "w", encoding="utf-8", newline="\n").write(pagina)

zipa = os.path.join(raiz, "kit-pixel-art.zip")
with zipfile.ZipFile(zipa, "w", zipfile.ZIP_DEFLATED) as z:
    for pasta, _, arqs in os.walk(KIT):
        for a in arqs: z.write(os.path.join(pasta, a), os.path.relpath(os.path.join(pasta, a), raiz))
print("zip:", zipa, os.path.getsize(zipa) // 1024, "KB")
print("ERROS:", erros or "nenhum")
