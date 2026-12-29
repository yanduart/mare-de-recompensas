"""Monta apenas os arquivos necessários para o site público do jogo."""
import json
from pathlib import Path
import shutil

from portatil import RAIZ, montar

SITE = RAIZ / "distribuicao" / "site"
RECURSOS = (
    "manifest.webmanifest",
    "icones/mare.ico",
    "icones/mare-16.png",
    "icones/mare-32.png",
    "icones/mare-180.png",
    "icones/mare-192.png",
    "icones/mare-512.png",
    "apresentacao/capa.png",
    "apresentacao/logo.png",
    "apresentacao/qr-code.png",
)


def gerar_site(destino=SITE):
    destino = Path(destino)
    # Nunca envie arquivos antigos ou atalhos que tenham entrado na pasta local.
    permitidos = {"index.html", *RECURSOS, "icones", "apresentacao"}
    if destino.resolve() != destino.absolute():
        raise ValueError("O destino do site deve ser uma pasta real.")
    for arquivo in destino.rglob("*"):
        if arquivo.relative_to(destino).as_posix() not in permitidos or arquivo.is_symlink():
            raise ValueError(f"Arquivo inesperado na pasta do site: {arquivo}")

    html = montar(site=True)
    manifesto = json.loads((RAIZ / "manifest.webmanifest").read_text(encoding="utf8"))
    if manifesto["orientation"] != "landscape" or any(i["src"] not in RECURSOS for i in manifesto["icons"]):
        raise ValueError("Confira a orientação e os ícones no manifesto.")
    if 'data-src="data:text/html' not in html or 'href="manifest.webmanifest"' not in html:
        raise ValueError("Confira a inclusão da fase 2 e do manifesto no HTML.")

    destino.mkdir(exist_ok=True, parents=True)
    for nome in RECURSOS:
        origem = RAIZ / nome
        if origem.resolve() != origem:
            raise ValueError(f"Recurso redirecionado: {nome}")
        arquivo = destino / nome
        arquivo.parent.mkdir(exist_ok=True)
        shutil.copyfile(origem, arquivo)
    (destino / "index.html").write_bytes(html.encode("utf8"))
    print(f"Site gerado em {destino} com {len(RECURSOS) + 1} arquivos.")


if __name__ == "__main__":
    gerar_site()
