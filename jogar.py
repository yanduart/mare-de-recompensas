"""Inicia o jogo local e mantém o progresso na pasta dados durante a partida."""
import json
import os
import secrets
import subprocess
import tempfile
import threading
import time
from contextlib import contextmanager
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

RAIZ = Path(__file__).resolve().parent
LIMITE = 2048
MAXIMO = 2**53 - 1  # maior inteiro seguro em JavaScript
CAMPOS = {"versao", "recorde", "vitoriasLeviata", "som", "volume"}


def decodificar(bruto):
    def objeto(pares):
        if len(pares) != len(dict(pares)):
            raise ValueError("Campo repetido")
        return dict(pares)

    if len(bruto) > LIMITE:
        raise ValueError("Arquivo grande demais")
    valor = json.loads(bruto.decode("utf-8"), object_pairs_hook=objeto)
    if (not isinstance(valor, dict) or valor.keys() != CAMPOS
            or type(valor["som"]) is not bool
            or any(type(valor[k]) is not int for k in CAMPOS - {"som"})
            or valor["versao"] != 1 or not 1 <= valor["volume"] <= 100
            or not 0 <= valor["recorde"] <= MAXIMO
            or not 0 <= valor["vitoriasLeviata"] <= MAXIMO):
        raise ValueError("Progresso inválido")
    return valor


def ler(arquivo):
    try:
        with arquivo.open("rb") as entrada:
            return decodificar(entrada.read(LIMITE + 1))
    except FileNotFoundError:
        return None


def gravar(arquivo, valor):
    saida = tempfile.NamedTemporaryFile(dir=arquivo.parent, delete=False)
    temporario = Path(saida.name)
    try:
        with saida:
            saida.write((json.dumps(valor, indent=2) + "\n").encode())
            saida.flush()
            os.fsync(saida.fileno())
        os.replace(temporario, arquivo)
    finally:
        temporario.unlink(missing_ok=True)


@contextmanager
def exclusivo(pasta):
    # Duas janelas podem iniciar processos diferentes. O Windows libera a trava
    # automaticamente também se um dos processos for encerrado à força.
    with (pasta / ".progresso.lock").open("a+b") as trava:
        if os.name == "nt":
            import msvcrt
            msvcrt.locking(trava.fileno(), msvcrt.LK_LOCK, 1)
        else:
            import fcntl
            fcntl.flock(trava, fcntl.LOCK_EX)
        yield


def progresso(raiz, novo=None):
    pasta = raiz / "dados"
    principal, copia = pasta / "progresso.json", pasta / "progresso.bak.json"
    if any(p.resolve() != p for p in (principal, copia, pasta / ".progresso.lock")):
        raise ValueError("Caminho redirecionado")
    if novo is None and not pasta.exists():
        return {}
    pasta.mkdir(exist_ok=True)
    with exclusivo(pasta):
        # Valida os dois antes de qualquer alteração. Um arquivo inválido fica intacto.
        atual, reserva = ler(principal), ler(copia)
        valor = dict(novo or atual or reserva or {})
        if valor:
            for k in ("recorde", "vitoriasLeviata"):
                valor[k] = max(v[k] for v in (valor, atual, reserva) if v)
            if valor != atual:
                gravar(principal, valor)
            if valor != reserva:
                gravar(copia, valor)
        return valor


class Pedido(BaseHTTPRequestHandler):
    timeout = 4

    def log_message(self, *args):
        pass  # A URL contém o identificador privado da sessão.

    def responder(self, status, valor=None):
        corpo = b"" if valor is None else json.dumps(valor).encode()
        self.send_response(status)
        if self.headers.get_all("Origin") == ["null"]:
            self.send_header("Access-Control-Allow-Origin", "null")
        if self.command == "OPTIONS" and status == 204:
            self.send_header("Access-Control-Allow-Methods", "GET, POST")
            self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Content-Type", "application/json")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(corpo)))
        self.end_headers()
        if corpo:
            self.wfile.write(corpo)
        elif status >= 400 and self.command == "POST":
            # No Windows, fechar com bytes pendentes pode apagar a resposta de erro.
            self.connection.settimeout(.1)
            try:
                self.rfile.read1(8192)
            except OSError:
                pass

    def atender(self):
        s = self.server
        fechar = self.path == s.rota + "/fechar" and self.command in ("POST", "OPTIONS")
        if (self.headers.get_all("Host") != [s.host] or self.headers.get_all("Origin") != ["null"]
                or (self.path != s.rota and not fechar) or "Transfer-Encoding" in self.headers):
            return self.responder(403)
        if self.command == "OPTIONS":
            return self.responder(204)
        novo = None
        if self.command == "POST":
            tamanhos = self.headers.get_all("Content-Length", [])
            if len(tamanhos) != 1 or not tamanhos[0].isascii() or not tamanhos[0].isdigit():
                return self.responder(400)
            if len(tamanhos[0]) > 4 or int(tamanhos[0]) > LIMITE:
                return self.responder(413)
            tamanho = int(tamanhos[0])
            if fechar and tamanho == 0:
                s.fechar = time.monotonic() + 2
                return self.responder(204)
            if (fechar or len(self.headers.get_all("Content-Type", [])) != 1
                    or self.headers.get_content_type() != "text/plain"):
                return self.responder(415)
            try:
                bruto = self.rfile.read(tamanho)
                if len(bruto) != tamanho:
                    return self.responder(400)
                novo = decodificar(bruto)
            except (ValueError, RecursionError):
                return self.responder(400)
        if self.command == "GET":
            s.fechar = None  # recarga da página durante a tolerância
        s.prazo = time.monotonic() + 7200
        try:
            valor = progresso(s.raiz, novo)
        except (ValueError, OSError, RecursionError):
            return self.responder(500)
        self.responder(200, valor)

    do_GET = do_POST = do_OPTIONS = atender


@contextmanager
def servidor(raiz=RAIZ):
    with ThreadingHTTPServer(("127.0.0.1", 0), Pedido) as local:
        local.raiz = Path(raiz).resolve()
        porta = local.server_port
        token = secrets.token_hex(24)
        local.host = f"127.0.0.1:{porta}"
        local.rota = "/" + token
        local.url = f"http://{local.host}{local.rota}"
        local.pagina = (local.raiz / "index.html").as_uri() + f"?save={porta}.{token}"
        local.fechar = None
        local.prazo = time.monotonic() + 60
        tarefa = threading.Thread(target=local.serve_forever, args=(0.1,), daemon=True)
        tarefa.start()
        try:
            yield local
        finally:
            local.shutdown()
            tarefa.join()


def navegador():
    for nome, programa in (("Chrome", "Google/Chrome/Application/chrome.exe"),
                           ("Edge", "Microsoft/Edge/Application/msedge.exe")):
        for base in ("ProgramFiles", "ProgramFiles(x86)", "LOCALAPPDATA"):
            if base in os.environ:
                caminho = Path(os.environ[base]) / programa
                if caminho.is_file():
                    return caminho, Path(os.environ["LOCALAPPDATA"]) / "MareDeRecompensas" / nome
    raise FileNotFoundError("Chrome ou Edge não encontrado. Abra index.html no seu navegador.")


def jogar():
    programa, perfil = navegador()
    with servidor() as local:
        processo = subprocess.Popen([str(programa), "--app=" + local.pagina,
                                     "--user-data-dir=" + str(perfil), "--no-first-run",
                                     "--no-default-browser-check", "--autoplay-policy=no-user-gesture-required"])
        # O Chrome pode repassar a janela a um processo já aberto e sair imediatamente.
        inicio = time.monotonic()
        dono_da_janela = False
        while True:
            agora = time.monotonic()
            if local.fechar is not None and agora >= local.fechar:
                break
            if processo.poll() is None:
                if agora - inicio >= 5:
                    dono_da_janela = True
            elif dono_da_janela or agora >= local.prazo:
                break
            time.sleep(.25)


if __name__ == "__main__":
    try:
        jogar()
    except OSError as erro:
        import ctypes
        ctypes.windll.user32.MessageBoxW(0, str(erro), "Maré de Recompensas", 16)
