"""Confere migração do navegador e recuperação do save em um perfil limpo."""
from pathlib import Path
import json
import subprocess
import sys

from testar import RAIZ, OCULTO, navegador, pasta_de_teste

sys.path.insert(0, str(RAIZ))
import jogar


def testar_arquivo():
    pagina = (RAIZ / 'index.html').read_text(encoding='utf8')
    with pasta_de_teste('mare-arquivo-') as temp:
        raiz = Path(temp)
        for etapa in ('migrar','restaurar'):
            preparar = """
            localStorage.setItem('mare.recorde','1170');
            localStorage.setItem('mare.vitoriasLeviata','3');
            localStorage.setItem('mare.som','nao');
            localStorage.setItem('mare.volume','60');
            """ if etapa == 'migrar' else ''
            prova = """<script>
              addEventListener('error', e => document.body.dataset.falha = e.message);
              addEventListener('unhandledrejection', e => document.body.dataset.falha = String(e.reason));
              // Faça a abertura avançar no relógio virtual do Chrome.
              window.AudioContext = undefined;
              window.requestAnimationFrame = f => setTimeout(() => f(performance.now()), 40);
              window.cancelAnimationFrame = clearTimeout;
              const timer = setInterval(() => {
                const botao = document.getElementById('gerir');
                if (!botao?.onclick || document.getElementById('menu').hidden) return;
                clearInterval(timer);
                const $ = id => document.getElementById(id);
                if ($('melhor').textContent !== '1170' || $('totalRecompensas').textContent !== '1/1')
                  throw Error('Recorde ou conquista ausentes');
                if (localStorage.getItem('mare.recorde') && !MIGRAR) throw Error('Gravou no navegador');
                if (MIGRAR) {
                  $('volume').value = 40;
                  $('volume').dispatchEvent(new Event('input'));
                  $('volume').dispatchEvent(new Event('change'));
                  if (localStorage.getItem('mare.volume')!=='60') throw Error('Volume no navegador');
                } else {
                  // Simule uma janela que não deixa a página fechar nem voltar.
                  const tentativa = () => setTimeout(async () => {
                    if ($('despedida').hidden) throw Error('Não encerrou o jogo');
                    $('acao').click();
                    if ($('menu').hidden) throw Error('O menu não voltou');
                    $('configurar').click();
                    $('volume').value = 34;
                    $('volume').dispatchEvent(new Event('input'));
                    await Progresso.gravar();
                    if ($('gerir').classList.contains('erro')) throw Error('Save indisponível');
                    document.body.dataset.teste = 'pronto';
                  }, 750);
                  window.close = history.back = tentativa;
                  $('configurar').click();
                  $('sair').click();
                  $('encerrarJogo').click();
                  return;
                }
                document.body.dataset.teste = 'pronto';
              },50);
            </script>""".replace('MIGRAR', 'true' if etapa == 'migrar' else 'false')
            inicio = f'<head><base href="{RAIZ.as_uri()}/"><script>{preparar}</script>{prova}'
            (raiz / 'index.html').write_text(pagina.replace('<head>', inicio, 1), encoding='utf8')
            with jogar.servidor(raiz) as local:
                r = subprocess.run([navegador(), '--headless=new', '--disable-webgl', '--no-first-run',
                    '--disable-extensions', '--disable-background-networking', f'--user-data-dir={raiz/etapa}',
                    '--virtual-time-budget=4000', '--dump-dom', local.pagina + '#menu'],
                    capture_output=True, creationflags=OCULTO, timeout=40, check=True)
            if b'data-teste="pronto"' not in r.stdout or b'data-falha=' in r.stdout:
                raise RuntimeError(etapa + ': ' + r.stdout.decode(errors='replace').split('<body')[-1][:230])
            dados = json.loads((raiz / 'dados/progresso.json').read_text())
            if dados != dict(versao=1, recorde=1170, vitoriasLeviata=3, som=True, volume=40 if etapa == "migrar" else 34):
                raise RuntimeError(f'Progresso incorreto em {etapa}: {dados}')
    print('Migração, restauração e progresso após saída bloqueada OK.')


if __name__ == '__main__':
    testar_arquivo()
