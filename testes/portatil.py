"""Empacota os recursos locais num único HTML para levar ao celular e ao tablet."""
from base64 import b64encode
from pathlib import Path
import re

RAIZ = Path(__file__).resolve().parents[1]
DESTINO = RAIZ / 'distribuicao' / 'Mare-de-Recompensas.html'


def pagina(pasta):
    html = (pasta / 'index.html').read_text(encoding='utf8')
    scripts = []

    def estilo(tag):
        css = (pasta / tag[1]).read_text(encoding='utf8')
        return '<style>' + css + '</style>'

    def codigo(tag):
        # Os scripts defer conservam a ordem e precisam de todos os elementos da página.
        if tag[1] != 'previas/viagem.js':
            js = (pasta / tag[1]).read_text(encoding='utf8')
            scripts.append('<script>\n' + js + '\n</script>')
        return ''

    html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', estilo, html)
    html = re.sub(r'<script defer src="([^"]+)"></script>', codigo, html)
    return html.replace('</body>', '\n'.join(scripts) + '\n</body>')


def montar(*, site=False):
    gruta = b64encode(pagina(RAIZ / 'fase-2').encode()).decode()
    html = pagina(RAIZ).replace('data-src="fase-2/index.html"',
        f'data-src="data:text/html;charset=utf-8;base64,{gruta}"')
    if site:
        return html.replace('</head>', '  <link rel="manifest" href="manifest.webmanifest">\n</head>')

    # O HTML que viaja sozinho precisa dos ícones embutidos. O site usa arquivos
    # separados para o navegador guardar o ícone das abas e da tela inicial.
    def embutir(tag):
        caminho = tag[1]
        if caminho.endswith('.ico'):
            return ''
        dados = b64encode((RAIZ / caminho).read_bytes()).decode()
        return tag[0].replace(caminho, 'data:image/png;base64,' + dados)

    return re.sub(r'<link rel="(?:icon|apple-touch-icon)"[^>]*href="([^"]+)"[^>]*>', embutir, html)


def gerar():
    DESTINO.parent.mkdir(exist_ok=True)
    DESTINO.write_text(montar(), encoding='utf8')
    print('Versão portátil gerada em', DESTINO)


if __name__ == '__main__':
    gerar()
