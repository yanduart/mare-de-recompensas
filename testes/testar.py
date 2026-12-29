"""Verifica regras, mergulho, áudio, cenário e a chegada do chefe."""
from pathlib import Path
from tempfile import TemporaryDirectory
import os
import shutil
import sys
import time
from contextlib import contextmanager
import subprocess

RAIZ = Path(__file__).resolve().parents[1]
OCULTO = getattr(subprocess, "CREATE_NO_WINDOW", 0)


@contextmanager
def pasta_de_teste(prefix):
    """O Chrome no Windows pode liberar o perfil depois de a janela fechar."""
    temp = TemporaryDirectory(prefix=prefix)
    try:
        yield temp.name
    finally:
        for tentativa in range(11):
            try:
                temp.cleanup()
                break
            except PermissionError:
                if tentativa == 10:
                    raise
                time.sleep(.25)


def navegador():
    for nome in ("chrome", "msedge", "google-chrome", "chromium"):
        encontrado = shutil.which(nome)
        if encontrado:
            return encontrado
    for pasta in ("ProgramFiles", "ProgramFiles(x86)", "LOCALAPPDATA"):
        for nome in ("Google/Chrome/Application/chrome.exe",
                     "Microsoft/Edge/Application/msedge.exe"):
            caminho = Path(os.environ.get(pasta, "")) / nome
            if caminho.is_file():
                return str(caminho)
    raise SystemExit("Para gerar a prévia, use um computador com Chrome ou Edge.")


def gerar_previa(*, salvar=False):
    # Só a cópia temporária recebe um relógio controlado e um sorteio fixo.
    pagina = (RAIZ / "index.html").read_text(encoding="utf-8")
    controle = """
    <script>
      // Vitória anterior à criação do catálogo, no perfil temporário.
      localStorage.setItem('mare.vitoriasLeviata','2');
      window.addEventListener("error", e => {document.body.dataset.falha = e.message;});
      window.requestAnimationFrame = f => setTimeout(() => {
        if (!document.hidden) f(performance.now());
      }, 32);
      window.cancelAnimationFrame = clearTimeout;
      let mudancasDeAudio = 0, gruta = false;
      function alternarJanela(ocultar) {
        if (ocultar) {
          window.dispatchEvent(new Event('blur'));
          Object.defineProperty(document,'hidden',{value:true,configurable:true});
        } else delete document.hidden;
        document.dispatchEvent(new Event('visibilitychange'));
      }
      // Exercitar o percurso completo mesmo se o sistema pedir menos movimento.
      const consultar = window.matchMedia.bind(window);
      window.matchMedia = q => q.includes('prefers-reduced-motion') ? {matches:false} : consultar(q);
      window.addEventListener('DOMContentLoaded', () => {
        const menu = document.getElementById('menu');
        if (!menu.hidden) throw Error('Menu cobriu o amanhecer');
        // O tempo virtual exercita as telas sem sintetizar dois minutos de áudio.
        Trilha.compor = async avancar => {
          await avancar(.5);
          return new AudioBuffer({length:32000,sampleRate:32000});
        };
        const ambiente = AmbienteGruta.tocar;
        AmbienteGruta.tocar = (...args) => {
          if (gruta) throw Error('Ambiente duplicado');
          const parar = ambiente(...args);
          gruta = true;
          return () => { parar(); gruta = false; };
        };
        const tocar = Trilha.tocar;
        let temaMenu, mestre, inicios = 0;
        Trilha.tocar = (audio, faixa, posicao, noMenu, destino) => {
          if (noMenu) {
            temaMenu = faixa;
            mestre = destino;
            inicios++;
          }
          mudancasDeAudio++;
          const parar = tocar(audio, faixa, posicao, noMenu, destino);
          return () => { mudancasDeAudio++; parar(); };
        };
        const mar = document.getElementById('mar');
        const barra = document.getElementById('progresso');
        const original = Arte.exibir;
        const amanhecer = Amanhecer.pintar;
        let ceu, margem, nuvensMovem = false, ondasMovem = false;
        Amanhecer.pintar = (c, ...args) => {
          amanhecer(c,...args);
          if (document.getElementById('carregando').hidden) return;
          const linha = Math.round(c.canvas.height*.53);
          const alto = c.getImageData(0,0,100,linha-20).data;
          const costa = c.getImageData(0,linha+5,100,16).data;
          if (!ceu) { ceu = alto; margem = costa; }
          nuvensMovem ||= alto.some((v,i) => v !== ceu[i]);
          ondasMovem ||= costa.some((v,i) => v !== margem[i]);
          if (nuvensMovem && ondasMovem) Amanhecer.pintar = amanhecer;
        };
        let anterior, inicio, fundo = 0, salto = 0, naBarra = 0, progresso = 0;
        let erro;
        Arte.exibir = (ctx, figura, x, y, ...resto) => {
          if (ctx.canvas === mar && Arte.subs.includes(figura)) {
            const atual = Number(barra.getAttribute('aria-valuenow'));
            inicio ??= y;
            fundo = Math.max(fundo, y);
            if (anterior) salto = Math.max(salto, Math.hypot(anterior.x-x, anterior.y-y));
            anterior = {x, y};
            if (atual < progresso) erro = 'O progresso retrocedeu';
            progresso = atual;
            if (atual > 10 && atual < 100) {
              const topo = barra.getBoundingClientRect().top * mar.height / mar.clientHeight;
              const distancia = topo - y - 16*resto[0];
              if (distancia < 0 || distancia > 10 || Math.abs(x - mar.width/2) > 2)
                erro = 'O submarino saiu da barra durante a carga';
              naBarra++;
            }
          }
          return original(ctx, figura, x, y, ...resto);
        };
        const espera = new MutationObserver(() => {
          if (menu.hidden) return;
          espera.disconnect();
          if (barra.getAttribute('aria-valuenow') !== '100') throw Error('Carga incompleta');
          if (temaMenu?.duration !== 40 || temaMenu.numberOfChannels !== 2)
            throw Error('Tema do menu ausente ou incompleto');
          for (let canal = 0; canal < 2; canal++) {
            const sinal = temaMenu.getChannelData(canal);
            let pico = 0;
            for (const valor of sinal) pico = Math.max(pico, Math.abs(valor));
            if (!(pico > 0 && pico < 1)) throw Error('Nível inválido na música do menu');
          }
          setTimeout(() => {
            Arte.exibir = original;
            if (erro) throw Error(erro);
            if (!nuvensMovem || !ondasMovem) throw Error('Céu ou margem congelados no mergulho');
            if (!(fundo - inicio > mar.height*.12)) throw Error('O submarino não mergulhou');
            if (naBarra < 15) throw Error('A carga passou rápido demais');
            if (salto > mar.height*.07) throw Error('Salto entre quadros do mergulho');
            if (anterior.x > mar.width*.3 || anterior.y > mar.height*.6)
              throw Error('O submarino não chegou ao menu');
            if (inicios !== 1) throw Error('A música reiniciou entre o sol e o menu');
            testarCenario();
            alternarJanela(true);
            alternarJanela(false);
            if (inicios !== 1 || mudancasDeAudio !== 1) throw Error('A música parou ao trocar de janela');
            testarMenu();
          }, 1300);
        });
        espera.observe(menu, { attributes: true, attributeFilter: ['hidden'] });
        const botao = document.getElementById('mergulhar');
        setTimeout(() => {
          if (getComputedStyle(botao).visibility !== 'hidden' ||
              getComputedStyle(document.body).backgroundColor !== 'rgb(0, 0, 0)' || inicios)
            throw Error('Tela inicial não ficou preta e silenciosa');
        }, 1000);
        setTimeout(() => {
          if (getComputedStyle(botao).visibility !== 'visible' ||
              !mestre || mestre.context.state !== 'running' || !temaMenu)
            throw Error('A música não começou sozinha com o amanhecer');
          botao.click();
          if (document.getElementById('carregando').hidden) throw Error('Sem carregamento');
        }, 2650);
      });
      function testarMenu() {
        const obter = id => document.getElementById(id);
        const outraFase = obter('outraFase');
        obter('configurar').click();
        if (!obter('janela').open || obter('ajustes').hidden || obter('sair').hidden)
          throw Error('Engrenagem não abriu configurações');
        obter('diminuir').click();
        if (obter('nivel').value !== '90%') throw Error('Diminuir volume falhou');
        obter('aumentar').click();
        if (obter('nivel').value !== '100%') throw Error('Aumentar volume falhou');
        obter('volume').value = 35;
        obter('volume').dispatchEvent(new Event('input'));
        obter('alternarSom').click();
        if (obter('nivel').value !== '0%') throw Error('Não silenciou o jogo');
        obter('alternarSom').click();
        if (localStorage.getItem('mare.volume') !== '35' || obter('nivel').value !== '35%')
          throw Error('Volume não preservado');
        obter('sair').click();
        if (!obter('confirmarSaida').open) throw Error('Saiu sem confirmar');
        obter('cancelarSaida').click();
        obter('acao').click();
        obter('catalogo').click();
        if (obter('totalRecompensas').textContent !== '1/1' ||
            obter('conquista').classList.contains('bloqueado') ||
            !obter('detalheRecompensa').textContent.includes('2 vitórias'))
          throw Error('Perdeu vitórias anteriores');
        obter('acao').click();
        const historico = history.length;
        outraFase.addEventListener('close', () => {
          if (history.length !== historico || outraFase.querySelector('iframe'))
            throw Error('A gruta deixou uma página aberta ou alterou o histórico');
          if (obter('menu').hidden || outraFase.open || obter('janela').open ||
              obter('totalRecompensas').textContent !== '1/1')
            throw Error('Falha ao voltar da Maré de Diamante');
          if (gruta) throw Error('Eco da gruta vazou para a primeira fase');
          testarSegundoPlano();
        }, {once:true});
        window.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight'}));
        if (!outraFase.open) throw Error('A seta não abriu a fase 2');
        if (!gruta) throw Error('Ambiente ausente na gruta');
        alternarJanela(true);
        alternarJanela(false);
        if (!gruta) throw Error('Eco interrompido na troca de janela');
      }
      function testarSegundoPlano() {
        const $ = id => document.getElementById(id);
        const nova = Regras.nova;
        let partida;
        Regras.nova = (w,h) => partida = nova(w,h,()=>.5);
        $('iniciar').click();
        Regras.nova = nova;
        const x = partida.sub.x;
        const antes = partida.tempo;
        const audioAntes = mudancasDeAudio;
        window.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight'}));
        alternarJanela(true);
        setTimeout(() => {
          const decorrido = antes - partida.tempo;
          if ($('janela').open || decorrido < 1.1 || decorrido > 1.3 || !partida.itens.length)
            throw Error('A partida não avançou em segundo plano');
          if (partida.sub.x !== x) throw Error('Tecla presa ao perder o foco');
          alternarJanela(false);
          if (mudancasDeAudio !== audioAntes) throw Error('Trilha da partida interrompida');
          $('pausa').click();
          if (!$('sair').hidden || $('voltar').hidden) throw Error('Saída incorreta na pausa');
          alternarJanela(true);
          alternarJanela(false);
          if (!$('janela').open) throw Error('A pausa manual foi desfeita');
          $('voltar').click();
          testarChefe();
        },1200);
      }
      function testarCenario() {
        const tela = document.createElement('canvas');
        const mar = document.getElementById('mar');
        tela.width = mar.width;
        tela.height = mar.height;
        const c = tela.getContext('2d');
        c.imageSmoothingEnabled = false;
        const chefe = Regras.config.inicioChefe;
        function fundo(segundos, x, impacto, reduzido = false, relogio = segundos) {
          const jogo = {
            tempo: Regras.config.segundos - segundos, sub: {x, y: 110},
            baleia: segundos < chefe ? null : {idade: segundos-chefe, impacto}
          };
          Oceano.pintar(c, relogio, jogo, reduzido);
          return tela.toDataURL();
        }
        for (const instante of [2, chefe - 4, chefe + 4]) {
          if (fundo(instante, 30) !== fundo(instante, tela.width - 30))
            throw Error('O movimento do piloto arrastou o cenário');
        }
        if (fundo(2, 30) === fundo(3, 30)) throw Error('O recife parou antes da hora');
        const inicio = fundo(chefe, 40, 10);
        if (inicio === fundo(chefe + 4, 220, .1) || inicio === fundo(chefe + 59, 90, .9))
          throw Error('A corrente parou no confronto');
        if (inicio !== fundo(chefe, 220, .1, false, 140))
          throw Error('A pausa ou a caudada alterou o cenário');
        if (fundo(chefe,40,10,true) !== fundo(chefe+4,40,10,true))
          throw Error('Movimento reduzido não respeitado');

        // Isolar a cabine e a bandeira de bolhas e da iluminação do oceano.
        const navio = Naufragio.criar((w,h) => new OffscreenCanvas(w,h));
        function detalhe(idade) {
          Naufragio.pintar(c,navio,1,false,chefe+idade,idade);
          const m = navio.camada.getContext('2d');
          const topo = navio.camada.height - navio.navio.height;
          return {
            pano: m.getImageData(25,0,74,topo+32).data,
            janela: m.getImageData(229,topo+93,10,14).data
          };
        }
        const antes = detalhe(0), visita = detalhe(4), depois = detalhe(9);
        if (!antes.pano.some((v,i) => i%4 === 3 && v !== visita.pano[i]))
          throw Error('Bandeira parada');
        const escuros = pixels => pixels.filter((v,i) => i%4 === 1 && v < 40).length;
        if (escuros(visita.janela) < 40 || escuros(depois.janela) > 15)
          throw Error('O vulto não apareceu ou não saiu da janela');

        // Na mesma cena, compare o trecho com e sem a silhueta da arraia.
        // A pedra deve cobri-la por completo no pilar, mas não no vão.
        const preencher = c.fill.bind(c);
        c.fillStyle = '#073c7285';
        const corDaArraia = c.fillStyle;
        function compararArraia(t,x,y) {
          fundo(t,30);
          const com = c.getImageData(x,y,8,6).data;
          c.fill = (...args) => {
            if (c.fillStyle !== corDaArraia) preencher(...args);
          };
          fundo(t,30);
          c.fill = preencher;
          return c.getImageData(x,y,8,6).data.some((v,i) => v !== com[i]);
        }
        const meio = Oceano.percurso(chefe,chefe).relogio/2;
        const centro = Math.round(tela.width/2);
        const passo = (tela.width+180)/meio;
        const dt = 82/(passo+44*.74);
        if (!compararArraia(meio,centro-4,181) ||
            compararArraia(meio-dt,Math.round(centro-dt*passo)-4,176))
          throw Error('A arraia não passou por trás das pedras do arco');
      }
      function testarChefe() {
        const nova = Regras.nova;
        const alvo = Regras.config.inicioChefe + 3.35;
        Regras.config.segundos = Math.max(Regras.config.segundos, alvo + 1);
        Regras.nova = (w, h) => {
          const j = nova(w, h, () => 0.5);
          for (let i = 0; i < alvo * 60; i++) {
            const entrada = j.baleia?.alvos.length ? { dy: 1 } : {};
            Regras.passo(j, entrada, 1/60);
          }
          if (!j.baleia || j.fim) throw Error('Chefe não encontrado');
          return j;
        };
        document.getElementById('som').click();
        document.getElementById('iniciar').click();
        document.getElementById('configurar').click();
        const relogio = document.getElementById('tempo').textContent;
        setTimeout(() => {
          if (!document.getElementById('sair').hidden || document.getElementById('voltar').hidden)
            throw Error('Saída incorreta nas configurações durante a partida');
          if (document.getElementById('ajustes').hidden ||
              document.getElementById('tempo').textContent !== relogio)
            throw Error('Configurações não pausaram a partida');
          document.getElementById('acao').click();
          setTimeout(validarPrevia, 400);
        },1100);
      }
      function validarPrevia() {
        if (!document.getElementById('menu').hidden || document.getElementById('chefe').hidden)
          throw Error('O confronto não está na tela');
        const mar = document.getElementById('mar');
        const pixel = mar.getContext('2d').getImageData(10, 12, 1, 1).data;
        if (!pixel[2]) throw Error('Oceano invisível');
        // Preserve o quadro validado mesmo se o Chrome redimensionar a janela na captura.
        const quadro = new Image();
        quadro.id = mar.id;
        quadro.style.imageRendering = 'pixelated';
        quadro.onload = () => {
          mar.replaceWith(quadro);
          document.body.dataset.previa = 'pronta';
        };
        quadro.src = mar.toDataURL();
      }
    </script>
    """
    base = f'<base href="{RAIZ.as_uri()}/">'
    with pasta_de_teste("mare-") as temp:
        # A página da segunda fase roda em outro documento, inclusive em file://.
        gruta = Path(temp) / "diamante.html"
        origem = RAIZ / "fase-2"
        retorno = """
        <script>
          window.addEventListener('load', () => {
            const tela = document.getElementById('gruta');
            if (!tela.width || !document.body.innerText.includes('Em desenvolvimento') ||
                !tela.getContext('2d').getImageData(tela.width/2,20,1,1).data[2])
              throw Error('Gruta ausente');
            document.getElementById('voltar').click();
          });
        </script>"""
        html = (origem / "index.html").read_text(encoding="utf-8")
        gruta.write_text(html.replace('<head>',f'<head><base href="{origem.as_uri()}/">'+retorno),
                         encoding="utf-8")
        pagina = pagina.replace('data-src="fase-2/index.html"',f'data-src="{gruta.as_uri()}"')
        arquivo = Path(temp) / "confronto.html"
        arquivo.write_text(pagina.replace("<head>", "<head>" + base + controle),
                           encoding="utf-8")
        imagem = Path(temp) / "baleia.png"
        resultado = subprocess.run([
            navegador(), "--headless=new", "--no-first-run", "--disable-extensions",
            "--disable-background-networking", "--disable-webgl", f"--user-data-dir={temp}/perfil",
            "--window-size=1280,720", "--force-device-scale-factor=1",
            "--autoplay-policy=no-user-gesture-required",
            "--virtual-time-budget=14500", "--run-all-compositor-stages-before-draw",
            "--dump-dom", f"--screenshot={imagem}", arquivo.as_uri()
        ], capture_output=True, creationflags=OCULTO, timeout=40, check=True)
        if (b'data-previa="pronta"' not in resultado.stdout or b'data-falha=' in resultado.stdout
                or not imagem.is_file()):
            motivo = resultado.stdout.decode("utf-8", errors="replace").split("<body")[-1][:200]
            raise SystemExit(f"Falha na verificação do jogo. {motivo}")
        if salvar:
            destino = RAIZ / "previas/imagens/computador/baleia.png"
            destino.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(imagem, destino)
        print("Abertura, áudio, configurações, catálogo, gruta, segundo plano e confronto OK.")


def testar(*, salvar_previa=False):
    node = shutil.which("node")
    if not node:
        raise SystemExit("Você precisa do Node.js para rodar os testes.")
    from arquivo import testar_arquivo
    from telas import testar_telas
    casos = sorted((RAIZ / 'testes').glob('*.test.js'))
    subprocess.run([node, "--test", *casos], cwd=RAIZ, check=True)
    subprocess.run([sys.executable, "-B", "testes/progresso_test.py"], cwd=RAIZ, check=True)
    gerar_previa(salvar=salvar_previa)
    testar_arquivo()
    testar_telas()


if __name__ == "__main__":
    testar()
