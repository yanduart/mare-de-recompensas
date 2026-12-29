"""Exercita o servidor do jogo em diretórios descartáveis e sem abrir o navegador."""
import json
import sys
import tempfile
import time
import unittest
from http.client import HTTPConnection
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import jogar

INICIAL = dict(versao=1, recorde=37, vitoriasLeviata=3, som=False, volume=38)


class TesteProgresso(unittest.TestCase):
    def setUp(self):
        temporaria = tempfile.TemporaryDirectory(prefix="mare-progresso-")
        self.addCleanup(temporaria.cleanup)
        self.raiz = Path(temporaria.name).resolve()
        self.principal = self.raiz / "dados/progresso.json"
        self.copia = self.raiz / "dados/progresso.bak.json"
        contexto = jogar.servidor(self.raiz)
        self.local = contexto.__enter__()
        self.addCleanup(contexto.__exit__, None, None, None)

    def requisicao(self, corpo=None, status=200, rota=None, **cabecalhos):
        conexao = HTTPConnection(self.local.host, timeout=5)
        try:
            cab = {"Origin": "null", "Content-Type": "text/plain;charset=UTF-8", **cabecalhos}
            if isinstance(corpo, dict):
                corpo = json.dumps(corpo)
            conexao.request("GET" if corpo is None else "POST", rota or self.local.rota,
                            body=corpo, headers=cab)
            resposta = conexao.getresponse()
            dados = resposta.read()
            self.assertEqual(resposta.status, status)
            if status == 200:
                self.assertEqual(resposta.getheader("Access-Control-Allow-Origin"), "null")
                return json.loads(dados)
        finally:
            conexao.close()

    def test_arquivo_e_recuperacao(self):
        self.assertEqual(self.requisicao(), {})
        self.assertEqual(self.requisicao(INICIAL), INICIAL)
        resultado = dict(INICIAL, recorde=90, som=True, volume=2)
        self.assertEqual(self.requisicao(dict(resultado, vitoriasLeviata=1)), resultado)
        self.assertEqual(self.requisicao(dict(resultado, recorde=1)), resultado)
        self.assertEqual(json.loads(self.copia.read_bytes()), resultado)
        self.principal.unlink()
        self.assertEqual(self.requisicao(), resultado)
        self.assertEqual(json.loads(self.principal.read_bytes()), resultado)

    def test_erros_preservam_arquivos(self):
        self.requisicao(INICIAL)
        original = self.principal.read_bytes()
        with patch.object(jogar.os, "replace", side_effect=OSError):
            self.requisicao(dict(INICIAL, recorde=100), 500)
        self.assertEqual(self.principal.read_bytes(), original)
        self.principal.write_bytes(b"{corrompido")
        self.requisicao(status=500)
        self.requisicao(INICIAL, 500)
        self.assertEqual(self.principal.read_bytes(), b"{corrompido")
        self.assertEqual(self.copia.read_bytes(), original)

    def test_restricoes(self):
        self.assertTrue(self.local.url.startswith("http://127.0.0.1:"))
        self.assertRegex(self.local.pagina, r"/index\.html\?save=\d+\.[0-9a-f]{32,}$")
        self.requisicao(status=403, rota="/outra")
        self.requisicao(status=403, Origin="https://example.org")
        self.requisicao(status=403, Host="example.org")
        self.requisicao(INICIAL, 415, **{"Content-Type": "application/json"})
        self.requisicao(" " * (jogar.LIMITE + 1), 413)
        for alteracao in ({"versao": True}, {"versao": 2}, {"som": 1}, {"recorde": -1},
                          {"recorde": 2**53}, {"vitoriasLeviata": 1.5}, {"volume": 0},
                          {"volume": 101}, {"chave": ""}):
            self.requisicao(dict(INICIAL, **alteracao), 400)
        self.requisicao('{"versao":1,' + json.dumps(INICIAL)[1:], 400)
        self.requisicao("{}", 400)
        self.assertFalse(self.principal.exists())

    def test_recarga_cancela_fechamento(self):
        self.requisicao("", 204, rota=self.local.rota + "/fechar")
        self.assertGreater(self.local.fechar, time.monotonic())
        self.requisicao()
        self.assertIsNone(self.local.fechar)


if __name__ == "__main__":
    unittest.main()
