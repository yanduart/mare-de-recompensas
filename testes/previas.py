"""Gera uma galeria offline com capturas do jogo para computador e celular."""
import io
import json
import subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from testar import OCULTO, RAIZ, navegador, testar, pasta_de_teste
import portatil

try:
    from PIL import Image
except ImportError:
    raise SystemExit("Para gerar a galeria, instale o Pillow com python -m pip install Pillow.")

PREVIAS = RAIZ / "previas"
TELAS = {"computador": (1280, 720), "celular": (844, 390)}


def verificar_viagem(pasta, chrome, viagem):
    teste = """
    <script>
      window.requestAnimationFrame = f => setTimeout(()=>f(performance.now()),32);
      addEventListener('DOMContentLoaded',()=>{
        setTimeout(()=>{
          const tempo = document.getElementById('tempo');
          if (tempo.textContent !== '1:37') throw Error('Prévia do arco não abriu');
          for (const [cena,valor] of [['recife','1:45'],['leme','1:19'],['fuga','1:08'],['leviata','1:00']]) {
            document.querySelector('[data-cena="'+cena+'"]').click();
            if (tempo.textContent !== valor) throw Error('Cena ausente: '+cena);
          }
          setTimeout(()=>{
            if (tempo.textContent !== '0:56') throw Error('Relógio da prévia parado');
            document.querySelector('[data-cena="final"]').click();
            setTimeout(()=>{
              if (document.getElementById('janela').open &&
                  !document.getElementById('conquista').hidden &&
                  !localStorage.getItem('mare.vitoriasLeviata')) document.body.dataset.animada = 'sim';
            },5200);
          },4100);
        },650);
      });
    </script>
    """
    pagina = pasta/'viagem.html'
    base = f'<base href="{RAIZ.as_uri()}/">'
    pagina.write_text(viagem.replace('<head>', '<head>'+base+teste,1),encoding='utf8')
    resultado = subprocess.run([
        chrome, '--headless=new', '--disable-extensions', '--no-first-run',
        '--disable-background-networking', f'--user-data-dir={pasta / "perfil-viagem"}',
        '--window-size=1280,720','--virtual-time-budget=10600','--dump-dom',
        pagina.as_uri()+'?previa#ruinas'
    ], capture_output=True, creationflags=OCULTO, timeout=45, check=True)
    if b'data-animada="sim"' not in resultado.stdout:
        raise RuntimeError('Falha na navegação ou animação da prévia.')
    print('Prévia animada OK')


def pagina_dupla(cena):
    # Cada quadro tem seu próprio viewport. As regras de CSS de celular continuam ativas.
    quadros = "".join(
        f'<iframe title="{nome}" width="{w}" height="{h}" src="jogo.html#{cena}"></iframe>'
        for nome, (w, h) in TELAS.items()
    )
    return """<!doctype html><meta charset="utf-8">
    <style>body{margin:0;display:flex;overflow:hidden}iframe{border:0;flex:none}</style>
    <script>
      const prontos = new Set();
      addEventListener('message', e => {
        if (e.data.erro) document.body.dataset.erro = e.data.erro;
        if (e.data.ok) prontos.add(e.source);
        document.body.dataset.quadros = prontos.size;
        if (prontos.size === 2) document.body.dataset.pronta = 'sim';
      });
    </script><body>""" + quadros


def capturar(pasta, chrome, cena):
    nome, titulo = cena
    pagina = pasta / f"{nome}.html"
    pagina.write_text(pagina_dupla(nome), encoding="utf-8")
    captura = pagina.with_suffix(".png")
    largura = sum(w for w, h in TELAS.values())
    altura = max(h for w, h in TELAS.values())
    # Um perfil independente por execução evita disputar janelas e dados salvos.
    processo = subprocess.run([
        chrome, "--headless=new", "--disable-extensions", "--no-first-run",
        "--disable-background-networking", f"--user-data-dir={pasta / nome}",
        f"--window-size={largura},{altura}", "--force-device-scale-factor=1",
        "--virtual-time-budget=2000", "--run-all-compositor-stages-before-draw",
        "--dump-dom", f"--screenshot={captura}", pagina.as_uri(),
    ], capture_output=True, creationflags=OCULTO, timeout=45)
    if (processo.returncode or b'data-erro=' in processo.stdout
            or b'data-pronta="sim"' not in processo.stdout or not captura.is_file()):
        corpo = processo.stdout.decode("utf-8", errors="replace").split("<body")[-1][:230]
        raise RuntimeError(f"Falha na cena {titulo}. {corpo} {processo.stderr[-300:]!r}")

    dados = {}
    with Image.open(captura) as faixa:
        if faixa.size != (largura, altura):
            raise RuntimeError(f"Tamanho inesperado em {titulo}. {faixa.size}")
        x = 0
        for dispositivo, (w, h) in TELAS.items():
            imagem = faixa.crop((x, 0, x+w, h)).convert("RGB")
            x += w
            if imagem.convert("L").getextrema()[1] < 32:
                raise RuntimeError(f"A cena {titulo} ficou escura demais em {dispositivo}.")
            arquivo = io.BytesIO()
            imagem.save(arquivo, format="PNG")
            dados[dispositivo] = arquivo.getvalue()
    print(f"{titulo} OK", flush=True)
    return dados


def gerar():
    chrome = navegador()
    # A galeria e o gerador usam a mesma lista de nomes.
    lista = (PREVIAS / "cenas.js").read_text(encoding="utf-8")
    cenas = json.loads(lista.split("=", 1)[1].strip().rstrip(";"))
    roteiro = (RAIZ / "testes/capturar.js").read_text(encoding="utf-8")
    inicio = (RAIZ / "index.html").read_text(encoding="utf-8")
    controle = (f'<base href="{RAIZ.as_uri()}/">'
                '<style>*{animation:none!important;transition:none!important}</style>'
                f'<script>{roteiro}</script>')
    with pasta_de_teste("mare-previas-") as temp:
        pasta = Path(temp)
        (pasta / "jogo.html").write_text(
            inicio.replace("<head>", "<head>" + controle, 1), encoding="utf-8")
        verificar_viagem(pasta, chrome, inicio)
        with ThreadPoolExecutor(max_workers=2) as grupo:
            fotos = list(grupo.map(lambda cena: capturar(pasta, chrome, cena), cenas))

    for dispositivo in TELAS:
        if len({foto[dispositivo] for foto in fotos}) != len(cenas):
            raise RuntimeError(f"Duas cenas idênticas em {dispositivo}. Confira o roteiro.")
    for dispositivo in TELAS:
        destino = PREVIAS / "imagens" / dispositivo
        destino.mkdir(parents=True, exist_ok=True)
        for (nome, _), foto in zip(cenas, fotos):
            (destino / f"{nome}.png").write_bytes(foto[dispositivo])
    print(f"{len(cenas) * len(TELAS)} capturas atualizadas em {PREVIAS}")


if __name__ == "__main__":
    testar(salvar_previa=True)
    portatil.gerar()
    gerar()
